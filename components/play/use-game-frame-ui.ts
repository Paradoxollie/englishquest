"use client";

import { useEffect, type RefObject } from "react";

export function useGameFrameUi(ref: RefObject<HTMLIFrameElement | null>) {
  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    const viewport = window.visualViewport;
    const header = frame.closest(".eq-shell")?.querySelector(".eq-header");
    let dialog: HTMLDialogElement | null = null;
    let animationFrame = 0;

    const fitDialog = () => {
      if (!dialog?.open || !dialog.isConnected) return;
      const bounds = frame.getBoundingClientRect();
      const viewportTop = viewport?.offsetTop ?? 0;
      const visibleTop = Math.max(bounds.top, viewportTop, header?.getBoundingClientRect().bottom ?? 0);
      const visibleBottom = Math.min(bounds.bottom, viewportTop + (viewport?.height ?? window.innerHeight));
      const top = Math.ceil(visibleTop - bounds.top) + 8;
      const availableHeight = Math.floor(visibleBottom - bounds.top) - top - 8;
      if (availableHeight < 100) return;
      dialog.dataset.frameViewport = "true";
      dialog.style.setProperty("--launch-dialog-top", `${top}px`);
      dialog.style.setProperty("--launch-dialog-height", `${availableHeight}px`);
    };

    function scheduleFit() {
      if (!dialog?.open) return;
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(fitDialog);
    }

    const applyTheme = () => {
      const root = frame.contentDocument?.documentElement;
      if (root) root.dataset.theme = document.documentElement.dataset.theme || "light";
    };
    const observeDialog = () => {
      dialog = frame.contentDocument?.querySelector<HTMLDialogElement>("dialog:is(.launch-dialog, #level-guide)[open]") ?? null;
      scheduleFit();
    };
    const dialogObserver = new MutationObserver(observeDialog);
    const loadFrame = () => {
      applyTheme();
      dialogObserver.disconnect();
      const root = frame.contentDocument?.documentElement;
      if (root) dialogObserver.observe(root, { attributes: true, subtree: true, attributeFilter: ["open"] });
      observeDialog();
    };
    frame.addEventListener("load", loadFrame);
    window.addEventListener("scroll", scheduleFit, { passive: true });
    window.addEventListener("resize", scheduleFit);
    viewport?.addEventListener("scroll", scheduleFit);
    viewport?.addEventListener("resize", scheduleFit);
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    loadFrame();
    return () => {
      frame.removeEventListener("load", loadFrame);
      window.removeEventListener("scroll", scheduleFit);
      window.removeEventListener("resize", scheduleFit);
      viewport?.removeEventListener("scroll", scheduleFit);
      viewport?.removeEventListener("resize", scheduleFit);
      cancelAnimationFrame(animationFrame);
      themeObserver.disconnect();
      dialogObserver.disconnect();
    };
  }, [ref]);
}
