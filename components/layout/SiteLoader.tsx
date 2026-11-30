"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const MIN_VISIBLE_MS = 150;
const FADE_MS = 350;
/** Never block on full window.load / large images — hard cap for first paint. */
const MAX_BOOT_MS = 800;

export const SITE_LOADER_EVENT = "haram:show-site-loader";

/** Show the full-screen Haram Travel loader (same as refresh / first paint). */
export function showSiteLoader() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(SITE_LOADER_EVENT));
}

/**
 * Full-screen reload / first-paint loader with the Haram Travel logo.
 * Also reappears when `showSiteLoader()` is called (e.g. Inquire & Book Now).
 * Boot dismiss uses DOMContentLoaded / max timeout — not window.load.
 */
export function SiteLoader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const startedAt = useRef(Date.now());
  const mode = useRef<"boot" | "nav">("boot");
  const pathnameRef = useRef(pathname);
  const fadeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const removeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const maxTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const visibleRef = useRef(true);
  const finishedBoot = useRef(false);

  visibleRef.current = visible;

  function clearTimers() {
    if (fadeTimer.current) clearTimeout(fadeTimer.current);
    if (removeTimer.current) clearTimeout(removeTimer.current);
    if (maxTimer.current) clearTimeout(maxTimer.current);
    fadeTimer.current = undefined;
    removeTimer.current = undefined;
    maxTimer.current = undefined;
  }

  function dismiss() {
    clearTimers();
    const remaining = Math.max(0, MIN_VISIBLE_MS - (Date.now() - startedAt.current));
    fadeTimer.current = setTimeout(() => {
      setFading(true);
      removeTimer.current = setTimeout(() => {
        setVisible(false);
        setFading(false);
      }, FADE_MS);
    }, remaining);
  }

  // First paint / hard refresh — do not wait for window.load (hero images).
  useEffect(() => {
    mode.current = "boot";
    startedAt.current = Date.now();
    finishedBoot.current = false;

    function finish() {
      if (finishedBoot.current) return;
      finishedBoot.current = true;
      dismiss();
    }

    if (document.readyState === "interactive" || document.readyState === "complete") {
      // Yield so first paint can happen, then dismiss quickly.
      requestAnimationFrame(() => requestAnimationFrame(finish));
    } else {
      document.addEventListener("DOMContentLoaded", finish, { once: true });
    }

    maxTimer.current = setTimeout(finish, MAX_BOOT_MS);

    return () => {
      document.removeEventListener("DOMContentLoaded", finish);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- boot once on mount
  }, []);

  // Triggered navigations (Inquire & Book Now, etc.)
  useEffect(() => {
    function onShow() {
      clearTimers();
      finishedBoot.current = true;
      mode.current = "nav";
      startedAt.current = Date.now();
      pathnameRef.current = window.location.pathname;
      setFading(false);
      setVisible(true);
    }

    window.addEventListener(SITE_LOADER_EVENT, onShow);
    return () => window.removeEventListener(SITE_LOADER_EVENT, onShow);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stable listeners
  }, []);

  // Hide after client navigation completes
  useEffect(() => {
    if (pathnameRef.current === pathname) return;
    pathnameRef.current = pathname;
    if (mode.current === "nav" && visibleRef.current) {
      dismiss();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- pathname-driven dismiss
  }, [pathname]);

  if (!visible) return null;

  return (
    <div
      className={`site-loader fixed inset-0 z-[100] flex flex-col items-center justify-center bg-cream ${
        fading ? "site-loader-out" : ""
      }`}
      aria-busy="true"
      aria-live="polite"
      role="status"
    >
      <div className="site-loader-mark flex flex-col items-center gap-5">
        <Image
          src="/images/haram-travel-logo.png"
          alt="Haram Travel"
          width={260}
          height={76}
          priority
          className="site-loader-logo h-14 w-auto md:h-16"
        />
        <div className="site-loader-bar" aria-hidden />
        <span className="sr-only">Loading Haram Travel</span>
      </div>
    </div>
  );
}
