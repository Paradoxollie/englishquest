"use client";

import type { ReactNode } from "react";
import { GameBackButton } from "./game-back-button";
import { useGameFocusMode } from "./use-game-focus-mode";

export function GameFrame({ playing, onBack, children }: {
  playing: boolean;
  onBack?: () => void;
  children: ReactNode;
}) {
  useGameFocusMode(playing);

  return (
    <div className="eq-game-frame-shell" data-playing={playing || undefined}>
      {playing && onBack && <div className="eq-game-frame-bar"><GameBackButton onBack={onBack} /></div>}
      {children}
    </div>
  );
}
