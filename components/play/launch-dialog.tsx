"use client";

import { useId, useRef, type ReactNode } from "react";

export function LaunchDialog({ label, title = label, children }: {
  label: string;
  title?: string;
  children: ReactNode;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className="launch-action" aria-haspopup="dialog" aria-controls={id}
        onClick={() => dialog.current?.showModal()}>{label}</button>
      <dialog ref={dialog} id={id} className="launch-dialog" aria-labelledby={`${id}-title`}>
        <header className="launch-dialog-head">
          <h2 id={`${id}-title`}>{title}</h2>
          <form method="dialog"><button type="submit" className="launch-action" autoFocus>Fermer</button></form>
        </header>
        <div className="launch-dialog-body">{children}</div>
      </dialog>
    </>
  );
}
