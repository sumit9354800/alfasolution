import "server-only";
import { randomBytes } from "node:crypto";
import { execute, query, queryOne } from "../db";
import { env } from "../env";

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export const EMPLOYEE_STATUSES = { active: "Active", inactive: "Inactive" } as const;
export type EmployeeStatus = keyof typeof EMPLOYEE_STATUSES;

export type Employee = {
  id: number;
  emp_code: string;
  full_name: string;
  designation: string;
  department: string | null;
  photo: string | null;
  blood_group: string | null;
  phone: string | null;
  email: string | null;
  emergency_name: string | null;
  emergency_phone: string | null;
  joining_date: Date | null;
  valid_till: Date;
  status: EmployeeStatus;
  verify_token: string;
  card_issued_at: Date;
  notes: string | null;
  created_at: Date;
  updated_at: Date;
};

/** 32 URL-safe random characters: impossible to guess, so verify links can't be enumerated. */
export const newVerifyToken = () => randomBytes(24).toString("base64url");

export const verifyUrl = (token: string) => `${env.siteUrl}/verify/${token}`;

export async function listEmployees(opts: { q?: string; status?: string } = {}) {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (opts.status === "active" || opts.status === "inactive") {
    where.push("status = ?");
    params.push(opts.status);
  }
  if (opts.q) {
    where.push("(full_name LIKE ? OR emp_code LIKE ? OR designation LIKE ? OR department LIKE ?)");
    const like = `%${opts.q}%`;
    params.push(like, like, like, like);
  }
  return query<Employee>(
    `SELECT * FROM employees ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY status = 'inactive', full_name`,
    params
  );
}

export const getEmployee = (id: number) => queryOne<Employee>("SELECT * FROM employees WHERE id = ?", [id]);

export function getEmployeeByToken(token: string) {
  // Tokens are base64url; anything else can't match, so skip the query.
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return Promise.resolve(null);
  return queryOne<Employee>("SELECT * FROM employees WHERE verify_token = ?", [token]);
}

/** Next code in the AS-<year>-<number> series, e.g. AS-2026-014. */
export async function nextEmployeeCode() {
  const year = new Date().getFullYear();
  const prefix = `AS-${year}-`;
  const row = await queryOne<{ n: number | null }>(
    "SELECT MAX(CAST(SUBSTRING(emp_code, ?) AS UNSIGNED)) AS n FROM employees WHERE emp_code LIKE ?",
    [prefix.length + 1, `${prefix}%`]
  );
  return `${prefix}${String(Number(row?.n ?? 0) + 1).padStart(3, "0")}`;
}

export async function employeeCodeTaken(code: string, exceptId?: number) {
  const row = await queryOne<{ id: number }>("SELECT id FROM employees WHERE emp_code = ? AND id <> ?", [code, exceptId ?? 0]);
  return Boolean(row);
}

export async function reissueCard(id: number) {
  await execute("UPDATE employees SET verify_token = ?, card_issued_at = CURRENT_TIMESTAMP WHERE id = ?", [newVerifyToken(), id]);
}

export async function setEmployeeStatus(id: number, status: EmployeeStatus) {
  await execute("UPDATE employees SET status = ? WHERE id = ?", [status, id]);
}

/** What a scanned card shows: verified, expired, no longer employed, or not recognised. */
export type VerifyState = "valid" | "expired" | "inactive" | "unknown";

export function verifyState(employee: Employee | null, today = new Date()): VerifyState {
  if (!employee) return "unknown";
  if (employee.status !== "active") return "inactive";
  const end = new Date(employee.valid_till);
  end.setHours(23, 59, 59, 999);
  return end < today ? "expired" : "valid";
}
