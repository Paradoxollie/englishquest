"use client";

import Image from "next/image";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Hero3D, heroIdFromFaceUrl } from "@/components/heros/hero-3d";
import { characterPortraitSrc, characterSilhouetteUrl } from "@/lib/shop/characters";
import { COLLECTION_ALBUMS } from "@/lib/shop/collection";
import { getCharacterOrnamentAnchor } from "@/lib/shop/ornament-anchors";
import type { ShopItem } from "@/types/shop";
import { OrnamentArt } from "./ornament-art";
import styles from "./character-art.module.css";

type FigureProps = {
  face: string | null;
  ornament?: Pick<ShopItem, "item_key" | "image_url"> | null;
  inCard?: boolean;
  eager?: boolean;
  showControls?: boolean;
  fallback?: ReactNode;
};

export function CharacterFigure({ face, ornament = null, inCard = false, eager = false, showControls = false, fallback }: FigureProps) {
  const full = characterSilhouetteUrl(face);
  const hero3dId = !inCard ? heroIdFromFaceUrl(face) : null;
  const [failed, setFailed] = useState<string | null>(null);
  const silhouette = full && failed !== full ? full : null;
  const src = silhouette ?? (face && characterPortraitSrc(face));
  const activeOrnament = !inCard && ornament?.image_url ? ornament : null;
  const anchor = activeOrnament && silhouette ? getCharacterOrnamentAnchor(face) : null;

  const img = silhouette || !fallback ? src && (
    <Image src={src} alt="" fill sizes={inCard ? "(max-width: 650px) 47vw, 270px" : "(max-width: 650px) 52vw, 350px"}
      loading={eager ? "eager" : "lazy"} unoptimized={!src.startsWith("/art/")}
      onError={silhouette ? () => setFailed(silhouette) : undefined} draggable={false} />
  ) : fallback;

  const fallback2d = anchor && activeOrnament ? (
    <span className={styles.anchorBox} style={{ "--char-ratio": anchor.ratio } as CSSProperties}>
      <OrnamentArt item={activeOrnament} variant="anchored" anchor={anchor} eager={eager} />
      {img}
    </span>
  ) : (
    <>
      {activeOrnament && <OrnamentArt item={activeOrnament} variant="portrait" eager={eager} />}
      {img}
    </>
  );

  // Pour les héros 3D HD, les ailes / le halo / l'aura sont ancrés directement en 3D sur le squelette du dos !
  if (hero3dId) {
    return (
      <span
        className={`${styles.figure} ${styles.sceneFigure} ${silhouette ? styles.silhouette : styles.portrait}`}
        data-character-art="3d"
        data-has-ornament={activeOrnament ? "true" : undefined}
        style={{ pointerEvents: "auto" }}
      >
        <Hero3D
          heroId={hero3dId}
          animation="repos"
          ornament={activeOrnament}
          interactive
          showControls={showControls}
          fallback={fallback2d}
        />
      </span>
    );
  }

  return (
    <span
      className={`${styles.figure} ${inCard ? styles.cardFigure : styles.sceneFigure} ${silhouette ? styles.silhouette : styles.portrait}`}
      aria-hidden="true"
      data-character-art={silhouette ? "silhouette" : "portrait"}
      data-has-ornament={activeOrnament ? "true" : undefined}
    >
      {fallback2d}
    </span>
  );
}

export function CharacterCardArt({ face, albumKey, fallback }: {
  face: string | null;
  albumKey?: string | null;
  fallback?: ReactNode;
}) {
  const album = COLLECTION_ALBUMS.find(entry => entry.key === albumKey) ?? COLLECTION_ALBUMS[0];
  return (
    <span className={styles.plate} aria-hidden="true">
      <Image className={styles.setting} src={album.cover} alt="" fill sizes="(max-width: 650px) 47vw, 270px" />
      <CharacterFigure face={face} inCard fallback={fallback} />
    </span>
  );
}
