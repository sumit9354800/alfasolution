"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { House, Layers, Briefcase, Newspaper, MessageCircle } from "lucide-react";

const TABS = [
  { href: "/", label: "Home", icon: House },
  { href: "/services", label: "Services", icon: Layers },
  { href: "/work", label: "Work", icon: Briefcase },
  { href: "/blog", label: "Insights", icon: Newspaper },
  { href: "/contact", label: "Contact", icon: MessageCircle },
];

const ICON_SLOT = 52; // px width of a closed tab

const tabFor = (path: string) => {
  const i = TABS.findIndex((t) => (t.href === "/" ? path === "/" : path === t.href || path.startsWith(`${t.href}/`)));
  return i; // -1 on pages without a tab (About, Pricing…)
};

/**
 * Floating tab bar for phones (hidden from md up).
 * The open tab grows to fill the spare width and shows its label; the rest are icon-only.
 * The pill moves the moment you tap (it doesn't wait for the next page to load).
 */
export function MobileTabBar() {
  const pathname = usePathname();
  const routeTab = tabFor(pathname);
  // Tab chosen by a tap, shown at once while the next page loads.
  const [tapped, setTapped] = useState<{ tab: number; from: string } | null>(null);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    // Route changed (tap, back, forward or any link): the route decides again.
    setLastPath(pathname);
    setTapped(null);
  }
  const active = tapped && tapped.from === pathname ? tapped.tab : routeTab;
  const open = active >= 0;

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-3 z-50 md:hidden"
      style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <ul className="flex h-[60px] items-center rounded-full bg-ink p-1.5 shadow-[0_12px_32px_rgb(25_29_39/0.35)] ring-1 ring-white/10">
        {TABS.map(({ href, label, icon: Icon }, i) => {
          const isActive = i === active;
          // Open tab: all the width left after the closed ones. Closed tabs: a fixed icon slot,
          // or an equal share when no tab is open.
          const width = !open
            ? "20%"
            : isActive
              ? `calc(100% - ${(TABS.length - 1) * ICON_SLOT}px)`
              : `${ICON_SLOT}px`;
          return (
            <li key={href} className="h-full transition-[width] duration-[400ms] ease-[cubic-bezier(.2,.8,.2,1)]" style={{ width }}>
              <Link
                href={href}
                onClick={() => setTapped({ tab: i, from: pathname })}
                aria-current={isActive && i === routeTab ? "page" : undefined}
                aria-label={label}
                className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-full transition-colors duration-300 ${
                  isActive ? "bg-accent-light text-ink" : "text-white/80 active:text-white"
                }`}
              >
                <Icon className="h-[22px] w-[22px] shrink-0" strokeWidth={isActive ? 2.2 : 1.9} aria-hidden="true" />
                {/* Label (hidden on very narrow phones, where only the icon fits) */}
                <span
                  className={`overflow-hidden whitespace-nowrap font-display text-[0.95rem] font-semibold transition-[max-width,opacity,margin] duration-[400ms] ease-[cubic-bezier(.2,.8,.2,1)] ${
                    isActive ? "ml-2 max-w-[7rem] opacity-100 max-[350px]:ml-0 max-[350px]:max-w-0 max-[350px]:opacity-0" : "ml-0 max-w-0 opacity-0"
                  }`}
                >
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
