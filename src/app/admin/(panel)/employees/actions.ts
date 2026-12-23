"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { adminAction, ValidationError, zodFieldErrors } from "@/server/admin-action";
import { execute } from "@/server/db";
import { logActivity } from "@/server/audit";
import {
  BLOOD_GROUPS,
  employeeCodeTaken,
  newVerifyToken,
  nextEmployeeCode,
  reissueCard,
  setEmployeeStatus,
} from "@/server/repos/employees";

const phone = z
  .string()
  .trim()
  .max(20)
  .refine((v) => v === "" || /^\+?[0-9][0-9\s-]{6,17}$/.test(v), "Enter a valid phone number.");
const date = z.string().trim().refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Enter a valid date.");

const schema = z.object({
  emp_code: z
    .string()
    .trim()
    .toUpperCase()
    .max(30)
    .refine((v) => v === "" || /^[A-Z0-9][A-Z0-9-]{1,29}$/.test(v), "Use letters, numbers and dashes only."),
  full_name: z.string().trim().min(2, "Enter the employee’s full name.").max(120),
  designation: z.string().trim().min(2, "Enter the designation, e.g. Full Stack Developer.").max(120),
  department: z.string().trim().max(120),
  photo: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === "" || v.startsWith("/") || /^https:\/\//.test(v), "Upload a photo or paste an https:// link."),
  blood_group: z.string().refine((v) => v === "" || (BLOOD_GROUPS as readonly string[]).includes(v), "Choose a blood group."),
  phone,
  email: z.string().trim().toLowerCase().max(191).refine((v) => v === "" || z.string().email().safeParse(v).success, "Enter a valid email."),
  emergency_name: z.string().trim().max(120),
  emergency_phone: phone,
  joining_date: date,
  valid_till: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the date this card is valid until."),
  notes: z.string().trim().max(2000),
});

async function parse(form: FormData, exceptId?: number) {
  const raw = Object.fromEntries([...form.entries()].filter(([k]) => !k.startsWith("$")).map(([k, v]) => [k, typeof v === "string" ? v : ""]));
  const result = schema.safeParse(raw);
  if (!result.success) throw new ValidationError(zodFieldErrors(result.error));
  const d = result.data;
  if (d.emp_code && (await employeeCodeTaken(d.emp_code, exceptId))) {
    throw new ValidationError({ emp_code: "Another employee already has this ID." });
  }
  const n = (v: string) => v || null;
  return {
    code: d.emp_code,
    values: [
      d.full_name,
      d.designation,
      n(d.department),
      n(d.photo),
      n(d.blood_group),
      n(d.phone),
      n(d.email),
      n(d.emergency_name),
      n(d.emergency_phone),
      n(d.joining_date),
      d.valid_till,
      n(d.notes),
    ] as const,
  };
}

const COLUMNS = "full_name = ?, designation = ?, department = ?, photo = ?, blood_group = ?, phone = ?, email = ?, emergency_name = ?, emergency_phone = ?, joining_date = ?, valid_till = ?, notes = ?";

export async function createEmployee(_: ActionState, form: FormData) {
  let id = 0;
  const result = await adminAction("employees.manage", async (user) => {
    const { code, values } = await parse(form);
    const empCode = code || (await nextEmployeeCode());
    const r = await execute(
      `INSERT INTO employees (emp_code, full_name, designation, department, photo, blood_group, phone, email, emergency_name, emergency_phone, joining_date, valid_till, notes, verify_token)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [empCode, ...values, newVerifyToken()]
    );
    id = r.insertId;
    await logActivity(user.id, "create", "employee", id, `Added employee ${values[0]} (${empCode})`);
  });
  if (result.status === "success") redirect(`/admin/employees/${id}?created=1`);
  return result;
}

export async function updateEmployee(id: number, _: ActionState, form: FormData) {
  return adminAction("employees.manage", async (user) => {
    const { code, values } = await parse(form, id);
    await execute(`UPDATE employees SET ${code ? "emp_code = ?, " : ""}${COLUMNS} WHERE id = ?`, code ? [code, ...values, id] : [...values, id]);
    await logActivity(user.id, "update", "employee", id, `Updated employee ${values[0]}`);
    revalidatePath(`/admin/employees/${id}`);
    return { status: "success", message: "Employee saved. Download the card again to print the latest details.", at: Date.now() };
  });
}

export async function changeEmployeeStatus(id: number, status: string, _: ActionState, _form: FormData) {
  return adminAction("employees.manage", async (user) => {
    if (status !== "active" && status !== "inactive") throw new ValidationError({}, "Unknown status.");
    await setEmployeeStatus(id, status);
    await logActivity(user.id, "update", "employee", id, status === "inactive" ? "Marked employee inactive — card no longer verifies" : "Marked employee active");
    revalidatePath(`/admin/employees/${id}`);
    return {
      status: "success",
      message: status === "inactive" ? "Marked inactive. Scanning this card now shows “Not a current employee”." : "Marked active. The card verifies again.",
      at: Date.now(),
    };
  });
}

export async function reissueEmployeeCard(id: number, _: ActionState, _form: FormData) {
  return adminAction("employees.manage", async (user) => {
    await reissueCard(id);
    await logActivity(user.id, "update", "employee", id, "Re-issued ID card — the old card's QR code no longer verifies");
    revalidatePath(`/admin/employees/${id}`);
    return { status: "success", message: "New card issued. Download and print it — the old card’s QR code no longer works.", at: Date.now() };
  });
}

export async function deleteEmployee(id: number, _: ActionState, _form: FormData) {
  const result = await adminAction("employees.manage", async (user) => {
    await execute("DELETE FROM employees WHERE id = ?", [id]);
    await logActivity(user.id, "delete", "employee", id, `Deleted employee #${id}`);
  });
  if (result.status === "success") redirect("/admin/employees");
  return result;
}
