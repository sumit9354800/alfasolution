"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Layers, Briefcase, Newspaper, MessageCircle } from "lucide-react";

const TABS = [
  { href: "/", label: "Home", icon: House },
  { href: "/services", label: "Services", icon: Layers },
  { href: "/work", label: "Work", icon: Briefcase },
  { href: "/blog", label: "Insights", icon: Newspaper },
  { href: "/contact", label: "Contact", icon: MessageCircle },
];

/**
 * Floating tab bar for phones (hidden from md up). The current section expands
 * into a pill that shows its label; the others show only their icon.
 */
export function MobileTabBar() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-3 z-50 md:hidden"
      style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <ul className="flex items-center justify-between rounded-full bg-ink p-1.5 shadow-[0_12px_32px_rgb(25_29_39/0.35)] ring-1 ring-white/10">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={label}
                className={`flex h-12 items-center rounded-full px-3.5 transition-colors duration-300 ease-out ${
                  active ? "bg-accent-light text-ink" : "text-white/85 hover:text-white"
                }`}
              >
                <Icon className="h-[22px] w-[22px] shrink-0" strokeWidth={active ? 2.2 : 1.9} aria-hidden="true" />
                {/* Label slides open for the active tab */}
                <span
                  className={`grid transition-[grid-template-columns,margin] duration-300 ease-out ${
                    active ? "ml-2 grid-cols-[1fr]" : "ml-0 grid-cols-[0fr]"
                  }`}
                >
                  <span className="overflow-hidden whitespace-nowrap font-display text-[0.95rem] font-semibold">{label}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}