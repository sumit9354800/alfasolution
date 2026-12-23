import { FormSection, ImageField, SelectField, TextArea, TextField } from "@/components/admin/form";
import { BLOOD_GROUPS, type Employee } from "@/server/repos/employees";
import { toDateInput } from "@/lib/format";

/** Default validity for a new card: two years from today. */
function inTwoYears() {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 2);
  return toDateInput(d);
}

export function EmployeeFields({ employee, suggestedCode }: { employee?: Employee | null; suggestedCode?: string }) {
  return (
    <div className="space-y-8">
      <FormSection title="On the card" description="Printed on the front of the ID card and shown when someone scans the QR code.">
        <div className="grid gap-5 sm:grid-cols-2">
          <ImageField
            name="photo"
            label="Photo"
            defaultValue={employee?.photo}
            className="sm:col-span-2"
            hint="Passport-style photo, face centred, plain background. JPG or PNG."
          />
          <TextField name="full_name" label="Full name" required defaultValue={employee?.full_name} hint="As it should appear on the card, e.g. Sumit Kumar." />
          <TextField name="designation" label="Designation" required defaultValue={employee?.designation} placeholder="Full Stack Developer" />
          <TextField name="department" label="Department" defaultValue={employee?.department} placeholder="Development" />
          <TextField
            name="emp_code"
            label="Employee ID"
            defaultValue={employee?.emp_code}
            placeholder={suggestedCode}
            hint={employee ? undefined : `Leave empty to use ${suggestedCode}.`}
          />
          <SelectField
            name="blood_group"
            label="Blood group"
            defaultValue={employee?.blood_group ?? ""}
            placeholder="Not known — leave off the card"
            options={BLOOD_GROUPS.map((g) => ({ value: g, label: g }))}
          />
          <TextField name="valid_till" label="Card valid till" type="date" required defaultValue={employee ? toDateInput(employee.valid_till) : inTwoYears()} />
        </div>
      </FormSection>

      <FormSection title="Back of the card" description="Who to call in an emergency. Printed on the back, never shown when the card is scanned.">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="emergency_name" label="Emergency contact name" defaultValue={employee?.emergency_name} placeholder="e.g. Father — Rajesh Kumar" />
          <TextField name="emergency_phone" label="Emergency contact phone" defaultValue={employee?.emergency_phone} />
          <TextField name="joining_date" label="Joining date" type="date" defaultValue={employee ? toDateInput(employee.joining_date) : ""} />
        </div>
      </FormSection>

      <FormSection title="Internal" description="Only visible to admins. Not printed and not shown when scanned.">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="phone" label="Phone" defaultValue={employee?.phone} />
          <TextField name="email" label="Work email" type="email" defaultValue={employee?.email} />
          <TextArea name="notes" label="Notes" rows={3} defaultValue={employee?.notes} className="sm:col-span-2" />
        </div>
      </FormSection>
    </div>
  );
}
