"use client";

import { useId, useRef, type ReactNode } from "react";

export function LaunchDialog({ label, title = label, trigger, children }: {
  label: string;
  title?: string;
  trigger?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  const opener = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button ref={opener} type="button" className="launch-action" aria-haspopup="dialog" aria-controls={id}
        aria-label={trigger ? label : undefined}
        onClick={() => dialog.current?.showModal()}>{trigger ?? label}</button>
      <dialog ref={dialog} id={id} className="launch-dialog" aria-labelledby={`${id}-title`}
        onClose={() => opener.current?.focus({ preventScroll: true })}>
        <header className="launch-dialog-head">
          <h2 id={`${id}-title`}>{title}</h2>
          <form method="dialog"><button type="submit" className="launch-action" autoFocus>Fermer</button></form>
        </header>
        <div className="launch-dialog-body">{children}</div>
      </dialog>
    </>
  );
}
