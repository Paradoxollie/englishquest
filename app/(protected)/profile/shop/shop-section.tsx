"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CharacterCardArt } from "@/components/rewards/character-art";
import { compareCharacterProgression } from "@/lib/shop/characters";
import { CheckIcon, GoldIcon } from "@/components/ui/icons";
import { withNextParam } from "@/lib/navigation/safe-next";
import { COLLECTION_ALBUMS, getAlbumProgress, isCollectionItemAvailable } from "@/lib/shop/collection";
import { formatGold } from "@/lib/shop/format-gold";
import type { ShopItem, ShopItemType } from "@/types/shop";
import { ItemArt, PlayerCard } from "./collection-art";
import { ItemDetails } from "./item-details";
import { useWardrobe } from "./wardrobe-state";

const categories = [
  { type: "avatar", name: "Personnages", slot: "Personnage" },
  { type: "ornament", name: "Ailes & Auras", slot: "Ailes & Aura" },
  { type: "background", name: "Décors", slot: "Décor" },
  { type: "title", name: "Titres", slot: "Titre" },
  { type: "ship_skin", name: "Vaisseaux", slot: "Vaisseau" },
] as const;

const scopes = [
  { value: "all", label: "Tout" },
  { value: "mine", label: "Mes objets" },
  { value: "missing", label: "À obtenir" },
] as const;
type ShopScope = typeof scopes[number]["value"];

export function ShopSection({ initialKey, initialCategory, initialAlbum, initialScope }: {
  initialKey?: string;
  initialCategory: ShopItemType | "all";
  initialAlbum?: string;
  initialScope: ShopScope;
}) {
  const state = useWardrobe();
  const router = useRouter();
  const initialItem = state.items.find(item => item.item_key === initialKey);
  const [selectedId, setSelectedId] = useState<string | null>(initialItem?.id ?? null);
  const [type, setType] = useState<ShopItemType | "all">(initialItem?.item_type ?? initialCategory);
  const [albumKey, setAlbumKey] = useState<string>(() => COLLECTION_ALBUMS.find(album => album.key === initialAlbum)?.key ?? "");
  const [scope, setScope] = useState(initialScope);
  const catalogue = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const selected = state.items.find(item => item.id === selectedId);
  const available = (item: ShopItem) => state.signedIn && (state.outfit[item.item_type]?.id === item.id ||
    isCollectionItemAvailable(item, state.items, state.ownedIds, state.level));
  const items = state.items.filter(item =>
    (scope === "all" || (scope === "mine") === available(item)) && (!albumKey || item.collection_key === albumKey) &&
    (type === "all" || item.item_type === type)
  );
  if (type === "avatar") items.sort(compareCharacterProgression);
  const album = COLLECTION_ALBUMS.find(entry => entry.key === albumKey);
  const progress = album && getAlbumProgress(state.items, state.ownedIds, state.level, album.key);
  const catalogueName = type === "all" ? "Tous les objets" : categories.find(c => c.type === type)?.name;
  const starterCharacters = !state.outfit.avatar
    ? state.items.filter(item =>
        (item.item_key === "eq_depart_maya" || item.item_key === "eq_depart_sam") && available(item)
      )
    : [];

  function openDetails(id: string, trigger: HTMLButtonElement) {
    opener.current = trigger;
    setSelectedId(id);
  }

  function closeDetails() {
    setSelectedId(null);
    const trigger = opener.current;
    opener.current = null;
    requestAnimationFrame(() => (trigger?.isConnected ? trigger : catalogue.current)?.focus({ preventScroll: true }));
  }

  function showCategory(nextType: ShopItemType | "all", album = "") {
    setType(nextType);
    setAlbumKey(album);
    setScope("all");
    setSelectedId(null);
    opener.current = null;
    requestAnimationFrame(() => catalogue.current?.focus());
  }

  return (
    <section id="boutique" className="wardrobe" aria-labelledby="shop-heading">
      <div className="wardrobe-heading">
        <div>
          <h1 id="shop-heading" className="eq-h1">Récompenses</h1>
          <p className="eq-muted">Tes cours et tes parties te rapportent des pièces d’or pour débloquer de nouveaux objets.</p>
        </div>
        {state.signedIn ? <div className="wardrobe-wallet">
          <span><GoldIcon /> <b>{formatGold(state.gold)}</b></span>
          <span>Niveau {state.level}</span>
        </div> : <Link className="eq-btn eq-btn-ghost" href={withNextParam("/auth/login", "/recompenses")} prefetch={false}>Se connecter</Link>}
      </div>

      {state.signedIn && <div className="wardrobe-equipped">
        <PlayerCard outfit={state.outfit} username={state.username} />
        <div className="wardrobe-loadout">
          <h2>Mon équipement</h2>
          <div className="wardrobe-slots">
            {categories.map(({ type, slot }) => {
              const item = state.outfit[type];
              return (
                <button key={type} type="button" className="wardrobe-slot"
                  aria-label={item ? `${slot} équipé, ${item.name}. Voir l’objet` : `Choisir un ${slot.toLowerCase()}`}
                  aria-haspopup={item ? "dialog" : undefined}
                  onClick={event => item ? openDetails(item.id, event.currentTarget) : showCategory(type)}>
                  <span>{slot}</span><strong>{item?.name ?? (type === "avatar" ? "Maya par défaut" : "Choisir")}</strong>
                </button>
              );
            })}
          </div>
          {starterCharacters.length > 0 && (
            <div className="wardrobe-starters" role="group" aria-label="Essayer un personnage de départ">
              {starterCharacters.map(item => (
                <button type="button" key={item.id} aria-haspopup="dialog" aria-label={`Essayer ${item.name}`}
                  onClick={event => openDetails(item.id, event.currentTarget)}>
                  <span aria-hidden="true"><ItemArt item={item} eager /></span>
                  {item.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>}

      <div id="personnages" className="wardrobe-catalog" ref={catalogue} tabIndex={-1} aria-label="Catalogue des récompenses">
        <div className="wardrobe-filters">
          {state.signedIn && <div className="wardrobe-scope" role="group" aria-label="Objets à afficher">
            {scopes.map(({ value, label }) => (
              <button key={value} type="button" aria-pressed={scope === value} onClick={() => setScope(value)}>{label}</button>
            ))}
          </div>}
          <label id="albums" className="wardrobe-album-filter">
            <span id="wardrobe-album-label">Album</span>
            <select aria-labelledby="wardrobe-album-label" value={albumKey} onChange={event => setAlbumKey(event.target.value)}>
              <option value="">Tous les albums</option>
              {COLLECTION_ALBUMS.map(entry => <option key={entry.key} value={entry.key}>{entry.name}</option>)}
            </select>
          </label>
        </div>
        <div className="wardrobe-categories" role="group" aria-label="Catégorie">
          <button type="button" aria-pressed={type === "all"} onClick={() => setType("all")}>Toutes</button>
          {categories.map(entry => (
            <button type="button" key={entry.type} aria-pressed={type === entry.type} onClick={() => setType(entry.type)}>{entry.name}</button>
          ))}
        </div>
        {album && progress && (
          <div className="wardrobe-album-progress">
            <strong>{album.name}</strong>
            <span>{state.signedIn ? `${progress.owned} / ${progress.total} pièces obtenues` : `${progress.total} pièces`}</span>
            {state.signedIn && <progress aria-label={`Progression dans ${album.name}`} value={progress.owned} max={progress.total || 1} />}
          </div>
        )}
        {state.unavailable ? (
          <div className="wardrobe-empty" role="alert">
            <p>Le catalogue des récompenses n’a pas pu être chargé.</p>
            <button type="button" onClick={() => router.refresh()} className="wardrobe-text-link">Réessayer</button>
          </div>
        ) : items.length === 0 ? (
          <div className="wardrobe-empty" role="status">
            <p>{scope === "mine" ? "Tu n’as pas encore d’objet dans cette sélection." : scope === "missing" ? "Tu as déjà tous les objets de cette sélection." : "Aucun objet dans cette sélection."}</p>
            <button type="button" onClick={() => showCategory("all")} className="wardrobe-text-link">Voir tous les objets</button>
          </div>
        ) : (
          <ul className="wardrobe-grid" aria-label={`${catalogueName}, ${items.length} objets`}>
            {items.map(item => {
              const equipped = state.outfit[item.item_type]?.id === item.id;
              const obtained = available(item);
              const locked = !obtained && state.signedIn && item.required_level > state.level;
              const priceVisible = !obtained && !item.is_collection_reward && item.price_gold > 0;
              const status = equipped ? "Équipé" : obtained ? "Possédé" : item.is_collection_reward ? "Album complet requis" : priceVisible ? formatGold(item.price_gold) : "Offert";
              return (
                <li key={item.id}>
                  <button type="button" className="wardrobe-tile" onClick={event => openDetails(item.id, event.currentTarget)} aria-haspopup="dialog"
                    aria-label={`${item.name}, ${status}${obtained ? "" : `, niveau ${item.required_level}`}. Voir l’aperçu`}>
                    <span className={`wardrobe-tile-art is-${item.item_type}`} aria-hidden="true">
                      {item.item_type === "avatar" ? <CharacterCardArt face={item.image_url} albumKey={item.collection_key}
                        fallback={<ItemArt item={item} />} /> : <ItemArt item={item} />}
                    </span>
                    <span className="wardrobe-tile-info">
                      <strong>{item.name}</strong>
                      <span className="wardrobe-tile-meta">
                        <span className={equipped ? "is-equipped" : obtained ? "is-obtained" : "is-price"}>
                          {obtained && <CheckIcon />}
                          {priceVisible ? <><GoldIcon />{item.price_gold.toLocaleString("fr-FR")}</> : status}
                        </span>
                        {!obtained && !item.is_collection_reward && <span className={locked ? "is-locked" : undefined}>Niv. {item.required_level}</span>}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {selected && <ItemDetails key={selected.id} item={selected} onClose={closeDetails}
        openAlbum={key => showCategory("all", key)} openItem={setSelectedId} />}
    </section>
  );
}
