"use client";

import Image from "next/image";
import { Hero3D, type Hero3DAnim } from "@/components/heros/hero-3d";

export const MASCOT_POSES = {
  "maya-explique": { src: "/art/bd/heros/maya-explique.webp", alt: "Maya, l'héroïne d'English Quest, explique la consigne.", heroId: "maya", anim: "repos" as Hero3DAnim },
  "maya-salut": { src: "/art/bd/heros/maya-salut.webp", alt: "Maya fait coucou.", heroId: "maya", anim: "victoire" as Hero3DAnim },
  "sam-bravo": { src: "/art/bd/heros/sam-bravo.webp", alt: "Sam saute de joie.", heroId: "sam", anim: "victoire" as Hero3DAnim },
  "sam-oups": { src: "/art/bd/heros/sam-oups.webp", alt: "Sam se gratte la tête, un peu gêné.", heroId: "sam", anim: "repos" as Hero3DAnim },
  "duo-victoire": { src: "/art/bd/heros/duo-victoire.webp", alt: "Maya et Sam fêtent la victoire.", heroId: "maya", anim: "victoire" as Hero3DAnim },
} as const;

export type MascotPose = keyof typeof MASCOT_POSES;

/**
 * Mascotte animée en 3D HD v3 (avec repli instantané sur l'illustration BD pendant le chargement).
 * Utilisée sur les écrans de fin des 14 jeux et dans les quiz de cours.
 */
export function Mascot({
  pose,
  size = 160,
  decorative = true,
  className = "",
  priority = false,
}: {
  pose: MascotPose;
  size?: number;
  decorative?: boolean;
  className?: string;
  priority?: boolean;
}) {
  const { src, alt, heroId, anim } = MASCOT_POSES[pose];
  const fallbackImg = (
    <Image src={src} alt={decorative ? "" : alt} width={size} height={size} sizes={`${size * 2}px`} priority={priority} />
  );
  return (
    <span className={`eq-mascot ${className}`} style={{ width: size, height: size, display: "inline-block", position: "relative" }}>
      <Hero3D
        heroId={heroId}
        animation={anim}
        interactive
        angle={-0.32}
        label={decorative ? undefined : alt}
        fallback={fallbackImg}
      />
    </span>
  );
}
