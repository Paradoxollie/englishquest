import Link from "next/link";
import { loadProfileCollection } from "@/app/(protected)/profile/shop/collection-data";
import { ShopSection } from "@/app/(protected)/profile/shop/shop-section";
import { WardrobeProvider } from "@/app/(protected)/profile/shop/wardrobe-state";
import { getLevelProgress } from "@/lib/profile/economy";
import { publicPageMetadata } from "@/lib/site/metadata";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getServerUser } from "@/lib/supabase/auth-cache";
import "@/app/(protected)/profile/collection-profile.css";

export const dynamic = "force-dynamic";

export const metadata = publicPageMetadata({
  path: "/recompenses",
  title: "Récompenses English Quest",
  description: "Recrute des héros, débloque des ailes, des décors et des vaisseaux avec l’or gagné dans English Quest, puis complète tes albums.",
  image: "/art/collection/couverture.webp",
  imageAlt: "Maya et Sam sur les quais de Londres.",
});

export default async function RewardsPage({ searchParams }: {
  searchParams: Promise<{ objet?: string; categorie?: string; album?: string; vue?: string }>;
}) {
  const [params, user] = await Promise.all([searchParams, getServerUser()]);
  const userId = user?.id ?? null;
  const [collection, profile] = await Promise.all([
    loadProfileCollection(userId),
    userId ? createSupabaseAdminClient().from("profiles").select("gold,level,xp,username").eq("id", userId).maybeSingle() : null,
  ]);
  const player = profile?.data;
  const scope = userId && params.vue === "mes-objets" ? "mine" : "all";
  const category = params.categorie === "vaisseaux" ? "ship_skin" : params.categorie === "ailes" ? "ornament"
    : params.categorie === "personnages" ? "avatar" : "all";

  return (
    <div className="eq-container eq-section eq-shop">
      {userId && !player ? (
        <div className="eq-card">
          <h1 className="eq-h1">Récompenses</h1>
          <p>Ton profil est momentanément indisponible.</p>
          <Link prefetch={false} className="wardrobe-text-link" href="/profile">Ouvrir mon profil</Link>
        </div>
      ) : (
        <WardrobeProvider collection={collection} gold={player?.gold ?? 0}
          level={player ? player.level ?? getLevelProgress(player.xp).level : 0} xp={player?.xp ?? 0}
          username={player?.username ?? "English Quest"} userId={userId}>
          <ShopSection key={JSON.stringify([params.objet, params.categorie, params.album, scope])}
            initialKey={params.objet} initialCategory={category} initialAlbum={params.album} initialScope={scope} />
        </WardrobeProvider>
      )}
    </div>
  );
}
