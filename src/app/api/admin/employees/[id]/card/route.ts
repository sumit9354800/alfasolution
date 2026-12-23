import { AuthError, requirePermission } from "@/server/auth/guard";
import { getEmployee } from "@/server/repos/employees";
import { renderIdCardPdf } from "@/server/id-card-pdf";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission("employees.manage");
    const id = Number((await params).id);
    const employee = Number.isInteger(id) && id > 0 ? await getEmployee(id) : null;
    if (!employee) return new Response("Not found", { status: 404 });
    const pdf = await renderIdCardPdf(employee);
    const inline = new URL(request.url).searchParams.get("inline") === "1";
    const file = `ID-card-${employee.emp_code}-${employee.full_name}`.replace(/[^\w-]+/g, "-");
    return new Response(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${file}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    if (error instanceof AuthError) return new Response(error.message, { status: 403 });
    console.error("[id card] failed", error);
    return new Response("Could not generate the ID card", { status: 500 });
  }
}
