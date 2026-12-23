import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePageAccess } from "@/server/auth/guard";
import { idParam } from "@/server/admin-action";
import { getEmployee, verifyState, verifyUrl } from "@/server/repos/employees";
import { ActionForm, ConfirmSubmit, SubmitButton } from "@/components/admin/form";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { formatDate, formatDateTime } from "@/lib/format";
import { changeEmployeeStatus, deleteEmployee, reissueEmployeeCard, updateEmployee } from "../actions";
import { EmployeeFields } from "../EmployeeFields";

const STATE_TEXT = {
  valid: { tone: "success", label: "Verifies", text: "Scanning the card shows “Verified employee”." },
  expired: { tone: "warning", label: "Expired", text: "The card date has passed. Scanning shows “Card expired”. Extend “Card valid till” and print a new card." },
  inactive: { tone: "neutral", label: "Not valid", text: "Scanning the card shows “Not a current employee”." },
  unknown: { tone: "neutral", label: "", text: "" },
} as const;

export default async function EmployeePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  await requirePageAccess("employees.manage");
  const id = idParam((await params).id);
  const employee = id ? await getEmployee(id) : null;
  if (!employee || !id) notFound();
  const { created } = await searchParams;
  const state = verifyState(employee);
  const cardUrl = `/api/admin/employees/${id}/card`;
  const link = verifyUrl(employee.verify_token);
  const active = employee.status === "active";

  return (
    <>
      <PageHeader
        back={{ href: "/admin/employees", label: "Employees" }}
        title={employee.full_name}
        description={`${employee.designation} · ${employee.emp_code}`}
        actions={
          <>
            <a href={`${cardUrl}?inline=1`} target="_blank" rel="noopener" className="btn btn-outline btn-sm">Open card</a>
            <a href={cardUrl} className="btn btn-dark btn-sm">Download ID card (PDF)</a>
          </>
        }
      />
      {created ? (
        <p role="status" className="mb-6 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-success">
          Employee added and ID card created. Download the PDF to print it.
        </p>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        <ActionForm action={updateEmployee.bind(null, id)} className="space-y-6">
          <EmployeeFields employee={employee} />
          <SubmitButton>Save changes</SubmitButton>
        </ActionForm>

        <div className="space-y-6">
          <Card title="ID card" padded={false}>
            <iframe src={`${cardUrl}?inline=1#toolbar=0&view=FitH`} title={`ID card for ${employee.full_name}`} className="block h-[560px] w-full border-0 bg-paper" />
            <p className="border-t border-line px-5 py-3 text-xs text-slate">
              Front and back, actual size 54 × 86 mm. Card issued {formatDateTime(employee.card_issued_at)}.
            </p>
          </Card>

          <Card title="QR verification">
            <div className="flex items-center gap-2">
              <Badge tone={STATE_TEXT[state].tone}>{STATE_TEXT[state].label}</Badge>
              <span className="text-sm text-slate">Valid till {formatDate(employee.valid_till, "long")}</span>
            </div>
            <p className="mt-3 text-sm text-slate">{STATE_TEXT[state].text}</p>
            <a href={link} target="_blank" rel="noopener" className="mt-3 block break-all text-sm text-accent hover:underline">
              {link}
            </a>
            <p className="mt-1 text-xs text-slate">This is the page the QR code opens. Anyone can open it; it shows only the photo, name, designation and ID.</p>
          </Card>

          <Card title={active ? "Employee left or card misused?" : "Rejoined?"}>
            <p className="text-sm text-slate">
              {active
                ? "Mark the employee inactive. Their card stays in their hands, but scanning it will show “Not a current employee”."
                : "Mark the employee active again and the same card verifies again."}
            </p>
            <ActionForm action={changeEmployeeStatus.bind(null, id, active ? "inactive" : "active")} className="mt-4">
              <SubmitButton variant={active ? "danger" : "dark"} pendingLabel="Updating…">
                {active ? "Mark inactive" : "Mark active"}
              </SubmitButton>
            </ActionForm>
          </Card>

          <Card title="Card lost or stolen?">
            <p className="text-sm text-slate">
              Issue a new card. It gets a new QR code, and the old card’s QR code stops working straight away.
            </p>
            <ActionForm action={reissueEmployeeCard.bind(null, id)} className="mt-4">
              <ConfirmSubmit label="Issue a new card" confirmLabel="Click again — the old card stops working" />
            </ActionForm>
          </Card>

          <Card title="Delete employee">
            <p className="text-sm text-slate">
              Removes the record completely; their card will show “Card not recognised”. To keep a history, mark them inactive instead.
            </p>
            <ActionForm action={deleteEmployee.bind(null, id)} className="mt-4">
              <ConfirmSubmit label="Delete employee" />
            </ActionForm>
          </Card>

          <p className="text-xs text-slate">
            Need the team list? <Link href="/admin/employees" className="text-accent hover:underline">Back to all employees</Link>
          </p>
        </div>
      </div>
    </>
  );
}
