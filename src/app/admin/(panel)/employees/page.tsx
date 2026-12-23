import Link from "next/link";
import { requirePageAccess } from "@/server/auth/guard";
import { EMPLOYEE_STATUSES, listEmployees, verifyState } from "@/server/repos/employees";
import { Badge, FilterTabs, PageHeader, Table, Td, Toolbar } from "@/components/admin/ui";
import { formatDate, initials } from "@/lib/format";

export default async function EmployeesPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  await requirePageAccess("employees.manage");
  const { q = "", status = "active" } = await searchParams;
  const employees = await listEmployees({ q, status: status === "all" ? undefined : status });
  const tab = (key: string, label: string) => ({ key, label, href: `/admin/employees?status=${key}${q ? `&q=${encodeURIComponent(q)}` : ""}` });

  return (
    <>
      <PageHeader
        title="Employees"
        description="Add team members, print their ID cards and control whether their card verifies when scanned."
        actions={<Link href="/admin/employees/new" className="btn btn-dark btn-sm">Add employee</Link>}
      />
      <FilterTabs items={[tab("active", "Active"), tab("inactive", "Inactive"), tab("all", "All")]} active={status} />
      <Toolbar action="/admin/employees" q={q} placeholder="Search name, ID, designation or department">
        <input type="hidden" name="status" value={status} />
      </Toolbar>
      <Table head={["Employee", "ID", "Department", "Card valid till", "Status"]} empty={q ? "No employees match your search." : "No employees here yet. Add one to create their ID card."}>
        {employees.map((e) => {
          const state = verifyState(e);
          return (
            <tr key={e.id} className="hover:bg-paper">
              <Td>
                <Link href={`/admin/employees/${e.id}`} className="flex items-center gap-3">
                  <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-paper text-xs font-semibold text-slate">
                    {e.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={e.photo} alt="" className="h-full w-full object-cover" />
                    ) : (
                      initials(e.full_name)
                    )}
                  </span>
                  <span>
                    <span className="block font-semibold hover:text-accent">{e.full_name}</span>
                    <span className="block text-xs text-slate">{e.designation}</span>
                  </span>
                </Link>
              </Td>
              <Td className="tabular-nums">{e.emp_code}</Td>
              <Td className="text-slate">{e.department ?? "—"}</Td>
              <Td className={state === "expired" ? "text-warning" : "text-slate"}>
                {formatDate(e.valid_till)}
                {state === "expired" ? " (expired)" : ""}
              </Td>
              <Td>
                <Badge tone={e.status === "active" ? "success" : "neutral"}>{EMPLOYEE_STATUSES[e.status]}</Badge>
              </Td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}
