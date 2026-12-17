"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Thin copper bar at the top of the screen that starts the moment an internal link is clicked
 * and completes when the new page is on screen — so a tap always gets instant feedback.
 */
export function NavProgress() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0); // 0 = hidden
  const [lastPath, setLastPath] = useState(pathname);
  const timer = useRef<number>(0);

  // New page is on screen: finish the bar.
  if (lastPath !== pathname) {
    setLastPath(pathname);
    if (progress > 0) setProgress(100);
  }

  // Start on clicks of internal links that lead to another page.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a");
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      window.clearInterval(timer.current);
      setProgress(12);
      // Creep towards 90% while waiting; the route change completes it.
      timer.current = window.setInterval(() => setProgress((p) => (p >= 90 || p === 0 || p === 100 ? p : p + (90 - p) * 0.12)), 200);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.clearInterval(timer.current);
    };
  }, []);

  // After completing, fade out and reset.
  useEffect(() => {
    if (progress !== 100) return;
    window.clearInterval(timer.current);
    const t = window.setTimeout(() => setProgress(0), 350);
    return () => window.clearTimeout(t);
  }, [progress]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[3px]">
      <div
        className="h-full bg-gradient-to-r from-accent to-accent-light shadow-[0_0_10px_rgb(217_165_119/0.7)]"
        style={{
          width: `${progress}%`,
          opacity: progress === 0 || progress === 100 ? 0 : 1,
          transition:
            progress === 0
              ? "none"
              : progress === 100
                ? "width 200ms ease-out, opacity 300ms ease 150ms"
                : "width 200ms ease-out, opacity 150ms ease",
        }}
      />
    </div>
  );
}