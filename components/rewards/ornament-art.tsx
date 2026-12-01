"use client";

import { useState } from "react";
import type { ShopItem } from "@/types/shop";
import styles from "./ornament-art.module.css";

type OrnamentVariant = "scene" | "tile" | "portrait" | "avatar";

type OrnamentKind = "ink" | "copper" | "electric" | "phoenix" | "aurora" | "astral";

function detectOrnamentKind(item: Pick<ShopItem, "item_key" | "image_url">): OrnamentKind {
  const haystack = `${item.item_key ?? ""} ${item.image_url ?? ""}`.toLowerCase();
  if (haystack.includes("electrique") || haystack.includes("aura-")) return "electric";
  if (haystack.includes("astral") || haystack.includes("halo")) return "astral";
  if (haystack.includes("phenix") || haystack.includes("solaire")) return "phoenix";
  if (haystack.includes("aurore") || haystack.includes("boreale")) return "aurora";
  if (haystack.includes("cuivre") || haystack.includes("steampunk")) return "copper";
  return "ink";
}

const MODE_CLASS: Record<OrnamentKind, string> = {
  ink: styles.modeInk,
  copper: styles.modeCopper,
  electric: styles.modeElectric,
  phoenix: styles.modePhoenix,
  aurora: styles.modeAurora,
  astral: styles.modeAstral,
};

export function OrnamentArt({
  item,
  variant = "scene",
  eager = false,
}: {
  item: Pick<ShopItem, "item_key" | "image_url"> | null | undefined;
  variant?: OrnamentVariant;
  eager?: boolean;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const src = item?.image_url ?? null;
  if (!src || src === failedUrl) return null;

  const kind = detectOrnamentKind(item!);
  const loading = eager ? "eager" : "lazy";
  const onError = () => setFailedUrl(src);

  return (
    <span className={`${styles.root} ${styles[variant]} ${MODE_CLASS[kind]}`} aria-hidden="true" data-ornament-kind={kind}>
      <span className={styles.stage}>
        {kind === "electric" ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={`${styles.layer} ${styles.auraBack}`} src={src} alt="" loading={loading} decoding="async" draggable={false} onError={onError} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={`${styles.layer} ${styles.auraFront}`} src={src} alt="" loading={loading} decoding="async" draggable={false} />
          </>
        ) : kind === "astral" ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={`${styles.layer} ${styles.astralWingLeft}`} src={src} alt="" loading={loading} decoding="async" draggable={false} onError={onError} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={`${styles.layer} ${styles.astralWingRight}`} src={src} alt="" loading={loading} decoding="async" draggable={false} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={`${styles.layer} ${styles.astralHalo}`} src={src} alt="" loading={loading} decoding="async" draggable={false} />
          </>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={`${styles.layer} ${styles.wingLeft}`} src={src} alt="" loading={loading} decoding="async" draggable={false} onError={onError} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={`${styles.layer} ${styles.wingRight}`} src={src} alt="" loading={loading} decoding="async" draggable={false} />
          </>
        )}
      </span>
    </span>
  );
}
