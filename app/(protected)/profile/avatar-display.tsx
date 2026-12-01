"use client";

import { PlayerCard, PlayerPortrait } from "./shop/collection-art";
import { useWardrobe } from "./shop/wardrobe-state";

export function AvatarDisplay() {
  const { outfit } = useWardrobe();
  return <PlayerPortrait outfit={outfit} />;
}

export function TitleDisplay() {
  const { outfit } = useWardrobe();
  return outfit.title ? <p className="wardrobe-equipped-title">{outfit.title.name}</p> : null;
}

export function ProfilePlayerCard() {
  const { outfit, username } = useWardrobe();
  return <PlayerCard outfit={outfit} username={username} />;
}
