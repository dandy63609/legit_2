"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

const SCROLL_KEYS = new Set(["PageDown", "PageUp", "Home", "End", "ArrowDown", "ArrowUp", " ", "Tab"]);

/**
 * Eases mouse-wheel scrolling and in-page links on this page. Touch scrolling stays native,
 * and nothing runs for people who prefer reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.11 });

    // Runs before Next's own link handling, which would jump straight to the section
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest?.<HTMLAnchorElement>("a[href*='#']");
      if (!link || link.pathname !== window.location.pathname) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      e.preventDefault();
      window.history.pushState(null, "", link.hash);
      lenis.scrollTo(target, { duration: 1.2 });
    };
    // The glide writes the scroll position every frame, so it has to let go as soon as something
    // else scrolls the page: the keyboard, the scrollbar, a focus jump or the Back button.
    const letGo = () => lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    const onKeyDown = (e: KeyboardEvent) => {
      if (lenis.isScrolling === "smooth" && SCROLL_KEYS.has(e.key)) letGo();
    };
    const onScroll = () => {
      if (lenis.isScrolling === "smooth" && Math.abs(window.scrollY - lenis.animatedScroll) > 4) letGo();
    };

    window.addEventListener("click", onClick, true);
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("scroll", onScroll);
      lenis.destroy();
    };
  }, []);

  return null;
}
