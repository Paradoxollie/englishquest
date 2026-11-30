"use client";

import { useEffect, type RefObject } from "react";

/** The two same-origin game documents share the reader's site theme. */
export function useGameFrameTheme(ref: RefObject<HTMLIFrameElement | null>) {
  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    const applyTheme = () => {
      const root = frame.contentDocument?.documentElement;
      if (root) root.dataset.theme = document.documentElement.dataset.theme || "light";
    };
    frame.addEventListener("load", applyTheme);
    const observer = new MutationObserver(applyTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    applyTheme();
    return () => {
      frame.removeEventListener("load", applyTheme);
      observer.disconnect();
    };
  }, [ref]);
}
