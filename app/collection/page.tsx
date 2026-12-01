import { permanentRedirect } from "next/navigation";

export default async function CollectionPage({ searchParams }: {
  searchParams: Promise<{ album?: string; personnage?: string }>;
}) {
  const { album, personnage } = await searchParams;
  const params = new URLSearchParams();
  if (typeof album === "string" && album) params.set("album", album);
  if (typeof personnage === "string" && personnage) params.set("objet", personnage);
  permanentRedirect(`/recompenses${params.size ? `?${params}` : ""}`);
}
