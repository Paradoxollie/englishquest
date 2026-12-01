"use client";

import { ArrowLeftIcon } from "@/components/ui/icons";

export function GameBackButton({ onBack }: { onBack: () => void }) {
  return (
    <button type="button" className="eq-game-quit" data-testid="game-quit" onClick={event => {
      const game = event.currentTarget.closest(".eq-game");
      onBack();
      requestAnimationFrame(() => {
        game?.querySelector<HTMLButtonElement>('[data-testid="game-start"]')?.focus();
      });
    }}>
      <ArrowLeftIcon className="eq-game-quit-icon" /> Retour au menu
    </button>
  );
}
