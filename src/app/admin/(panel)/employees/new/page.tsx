import { requirePageAccess } from "@/server/auth/guard";
import { nextEmployeeCode } from "@/server/repos/employees";
import { ActionForm, SubmitButton } from "@/components/admin/form";
import { PageHeader } from "@/components/admin/ui";
import { createEmployee } from "../actions";
import { EmployeeFields } from "../EmployeeFields";

export default async function NewEmployeePage() {
  await requirePageAccess("employees.manage");
  const suggestedCode = await nextEmployeeCode();
  return (
    <>
      <PageHeader back={{ href: "/admin/employees", label: "Employees" }} title="Add employee" description="Their ID card is created as soon as you save." />
      <ActionForm action={createEmployee} className="space-y-6">
        <EmployeeFields suggestedCode={suggestedCode} />
        <SubmitButton>Add employee &amp; create ID card</SubmitButton>
      </ActionForm>
    </>
  );
}
