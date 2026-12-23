import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, CircleAlert, CircleX } from "lucide-react";
import { getSetting } from "@/server/settings";
import { getEmployeeByToken, verifyState } from "@/server/repos/employees";
import { canOptimizeImage, formatDate, formatDateTime, initials } from "@/lib/format";

export const metadata: Metadata = {
  title: "Verify employee ID",
  robots: { index: false, follow: false },
};

const STATES = {
  valid: {
    icon: BadgeCheck,
    tone: "bg-emerald-600",
    title: "Verified employee",
    body: (company: string) => `This person is a current employee of ${company}.`,
  },
  expired: {
    icon: CircleAlert,
    tone: "bg-amber-500",
    title: "Card expired",
    body: (company: string) => `This ID card is past its validity date. Please confirm with ${company} before relying on it.`,
  },
  inactive: {
    icon: CircleX,
    tone: "bg-red-600",
    title: "Not a current employee",
    body: (company: string) => `This ID card is no longer valid. The holder is not currently employed by ${company}.`,
  },
  unknown: {
    icon: CircleX,
    tone: "bg-red-600",
    title: "Card not recognised",
    body: (company: string) => `This QR code doesn’t match any ID card issued by ${company}. The card may be fake or replaced.`,
  },
} as const;

export default async function VerifyPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [employee, general] = await Promise.all([getEmployeeByToken(token), getSetting("site.general")]);
  const state = verifyState(employee);
  const company = general.companyName || "Alfa Solution";
  const s = STATES[state];
  const Icon = s.icon;
  const showDetails = employee && state !== "unknown";

  return (
    <section className="bg-paper">
      <div className="container-site flex min-h-[70vh] items-start justify-center py-10 sm:py-16">
        <div className="w-full max-w-md overflow-hidden rounded-[var(--radius-frame)] border border-line bg-white shadow-xl shadow-ink/5">
          <div className={`${s.tone} px-6 py-5 text-white`}>
            <div className="flex items-center gap-3">
              <Icon className="h-9 w-9 shrink-0" aria-hidden="true" />
              <div>
                <h1 className="font-display text-2xl font-semibold leading-tight text-white">{s.title}</h1>
                <p className="mt-0.5 text-sm text-white/90">{s.body(company)}</p>
              </div>
            </div>
          </div>

          {showDetails ? (
            <div className="px-6 py-7 text-center">
              <div className="relative mx-auto h-32 w-32 overflow-hidden rounded-full bg-paper ring-4 ring-accent-light">
                {employee.photo ? (
                  <Image src={employee.photo} alt={`Photo of ${employee.full_name}`} fill sizes="128px" className="object-cover" unoptimized={!canOptimizeImage(employee.photo)} />
                ) : (
                  <span className="flex h-full items-center justify-center font-display text-3xl text-slate">{initials(employee.full_name)}</span>
                )}
              </div>
              <p className="mt-5 font-display text-2xl font-semibold">{employee.full_name}</p>
              {state === "valid" ? <p className="mt-1 font-medium text-accent">{employee.designation}</p> : null}
              <dl className="mx-auto mt-6 grid max-w-xs grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line text-left text-sm">
                <div className="bg-white px-4 py-3">
                  <dt className="text-xs text-slate">Employee ID</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">{employee.emp_code}</dd>
                </div>
                <div className="bg-white px-4 py-3">
                  <dt className="text-xs text-slate">Valid till</dt>
                  <dd className="mt-0.5 font-semibold">{formatDate(employee.valid_till)}</dd>
                </div>
              </dl>
              <p className="mt-6 text-sm text-slate">Check that the photo matches the person holding the card.</p>
            </div>
          ) : null}

          <div className="border-t border-line bg-paper px-6 py-4 text-center text-xs text-slate">
            <p>
              Checked live with {company} on {formatDateTime(new Date())} IST.
            </p>
            {general.phone ? (
              <p className="mt-1">
                Questions? Call <a href={`tel:${general.phone.replace(/\s+/g, "")}`} className="font-semibold text-ink">{general.phone}</a>
              </p>
            ) : null}
            <Link href="/" className="mt-2 inline-block text-accent hover:underline">
              {company}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
