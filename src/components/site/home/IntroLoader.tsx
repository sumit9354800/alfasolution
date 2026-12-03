"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { INTRO_KEY as KEY } from "./intro-key";
const DURATION = 1500; // ms for the counter to reach 100

/**
 * Full-screen intro shown once per browser session on the homepage.
 * The overlay is in the server HTML so there is no flash of content first;
 * a tiny inline script hides it before paint for returning visitors,
 * reduced-motion users, and (via <noscript>) when JavaScript is off.
 * A CSS fail-safe removes it after a few seconds even if this script never runs.
 */
export function IntroLoader() {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const finishRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    // Returning visitor / reduced motion: the inline script already hid the overlay via CSS.
    if (document.documentElement.hasAttribute("data-nointro")) return;
    document.documentElement.style.overflow = "hidden";
    let raf = 0;
    let timer = 0;
    const start = performance.now();

    const finish = () => {
      cancelAnimationFrame(raf);
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {
        // Storage can be blocked; the intro then simply shows again next visit.
      }
      setProgress(100);
      setLeaving(true);
      document.documentElement.style.overflow = "";
      timer = window.setTimeout(() => setGone(true), 750);
    };
    finishRef.current = finish;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else timer = window.setTimeout(finish, 250);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      document.documentElement.style.overflow = "";
    };
  }, []);

  if (gone) return null;

  return (
      <div
        id="intro-loader"
        role="status"
        aria-label="Loading Alfa Solution"
        className={`intro-loader ${leaving ? "intro-leave" : ""}`}
      >
        <div className="intro-grid" aria-hidden="true" />
        <div className="relative flex flex-col items-center px-6 text-center">
          <div className="intro-mark relative h-20 w-64 sm:h-24 sm:w-80">
            <Image src="/images/logo-white.png" alt="Alfa Solution" fill sizes="320px" priority className="object-contain" />
          </div>
          <p className="mt-5 text-sm text-white/60">Designing what’s next for your business</p>
          <div className="mt-8 h-[3px] w-56 overflow-hidden rounded-full bg-white/10 sm:w-72">
            <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-light" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-3 font-display text-sm tabular-nums text-white/70">{progress}%</p>
        </div>
        <button
          type="button"
          onClick={() => finishRef.current()}
          className="absolute bottom-6 right-6 rounded-full border border-white/25 px-4 py-2 text-sm text-white/80 transition-colors hover:border-white hover:text-white"
        >
          Skip intro
        </button>
      </div>
  );
}
