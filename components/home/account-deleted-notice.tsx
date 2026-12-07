"use client";

import { useSearchParams } from "next/navigation";

export function AccountDeletedNotice() {
  const params = useSearchParams();
  if (params.get("compte") !== "supprime") {
    return null;
  }

  return (
    <p role="status" className="eq-container pt-4">
      <span className="eq-chip eq-chip-mint">Ton compte a été supprimé. Merci d&apos;avoir joué.</span>
    </p>
  );
}
