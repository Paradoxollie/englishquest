/**
 * Tactical Megabonk x Brawl Stars upgrades for Hero Surge.
 * Pedagogical Golden Rule:
 *   - ZERO upgrade ever auto-kills or spoils word drones (no spinning blades that kill enemies!).
 *   - Every upgrade adds tangible arena gameplay (knockback shockwave, holo-clone decoy, frost dash, etc.).
 *   - Every upgrade has 3 ranks (1/3 -> 2/3 -> 3/3 MAX) with a special Ultimate Evolution at 3/3,
 *     and is NEVER offered again once at 3/3.
 */

export const UPGRADES = [
  {
    id: "shockwave",
    iconId: "shockwave",
    titleEn: "SHOCKWAVE PULSE",
    titleFr: "Onde de Choc",
    effectFr: "Déclenche automatiquement une onde qui repousse au loin les drones proches et détruit leurs tirs",
    evoTitleEn: "SUPERNOVA WAVE",
    evoTitleFr: "Onde Supernova",
    evoEffectFr: "Onde géante toutes les 3,2 s qui projette tous les drones en arrière et les étourdit brièvement !",
    tag: "CROWD CONTROL",
    accent: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.32)",
    maxRank: 3,
    apply(state) {
      const next = Math.min(3, (state.upgrades.shockwave || 0) + 1);
      state.upgrades.shockwave = next;
      state.shockwaveTimer = 0.15;
      if (next >= 3) {
        state.evolutions.shockwave = true;
      }
    },
  },
  {
    id: "holo",
    iconId: "holo",
    titleEn: "HOLO-CLONE",
    titleFr: "Clone Hologramme",
    effectFr: "Ton Dash (et toutes les 9 s) pose un double holographique qui attire tous les tirs ennemis",
    evoTitleEn: "TWIN MIRAGE",
    evoTitleFr: "Mirage Électrique",
    evoEffectFr: "Recharge Dash -30 % + Clone longue durée (6,5 s) qui libère une onde givrante en disparaissant !",
    tag: "TACTICAL DECOY",
    accent: "#06b6d4",
    glow: "rgba(6, 182, 212, 0.32)",
    maxRank: 3,
    apply(state) {
      const next = Math.min(3, (state.upgrades.holo || 0) + 1);
      state.upgrades.holo = next;
      state.holoAutoTimer = 0.2;
      if (next >= 3) {
        state.evolutions.holo = true;
      }
    },
  },
  {
    id: "cryo",
    iconId: "cryo",
    titleEn: "FROST DASH",
    titleFr: "Givre Temporel",
    effectFr: "Ton Dash ralentit les drones et tirs de 55 % pour te laisser lire au calme",
    evoTitleEn: "ABSOLUTE ZERO",
    evoTitleFr: "Zéro Absolu",
    evoEffectFr: "Ton Dash efface tous les tirs ennemis à l'écran et fige les drones pendant 5 s !",
    tag: "ICE CONTROL",
    accent: "#38bdf8",
    glow: "rgba(56, 189, 248, 0.32)",
    maxRank: 3,
    apply(state) {
      const next = Math.min(3, (state.upgrades.cryo || 0) + 1);
      state.upgrades.cryo = next;
      state.cryoTimer = Math.max(state.cryoTimer || 0, next >= 3 ? 5.0 : 2.8);
      if (next >= 3) {
        state.evolutions.cryo = true;
        state.enemyShots = [];
      }
    },
  },
  {
    id: "power",
    iconId: "power",
    titleEn: "ARMOR BREAKER",
    titleFr: "Canon Brise-Armure",
    effectFr: "Brise les blindés (2 PV) en 1 seul tir, élargit tes tirs et donne +30 pts par cible",
    evoTitleEn: "OVERCHARGED CANNON",
    evoTitleFr: "Canon Survolté",
    evoEffectFr: "Tirs géants qui pulvérisent les projectiles ennemis sur leur passage et doublent les dégâts aux Boss !",
    tag: "HEAVY POWER",
    accent: "#ea580c",
    glow: "rgba(234, 88, 12, 0.32)",
    maxRank: 3,
    apply(state) {
      const next = Math.min(3, (state.upgrades.power || 0) + 1);
      state.upgrades.power = next;
      if (next >= 3) {
        state.evolutions.power = true;
      }
    },
  },
  {
    id: "shield",
    iconId: "shield",
    titleEn: "AEGIS SHIELD",
    titleFr: "Bouclier Égide",
    effectFr: "Absorbe 1 erreur ou tir ennemi sans perdre de cœur et se régénère tout seul",
    evoTitleEn: "MIRROR AEGIS",
    evoTitleFr: "Égide Miroir",
    evoEffectFr: "Recharge éclair (6,5 s) et déclenche une onde répulsive glaçante quand il bloque un coup !",
    tag: "DEFENSE",
    accent: "#3b82f6",
    glow: "rgba(59, 130, 246, 0.32)",
    maxRank: 3,
    apply(state) {
      const next = Math.min(3, (state.upgrades.shield || 0) + 1);
      state.upgrades.shield = next;
      state.player.shieldReady = true;
      state.player.shieldCooldown = 0;
      if (next >= 3) {
        state.evolutions.shield = true;
      }
    },
  },
  {
    id: "homing",
    iconId: "homing",
    titleEn: "RAPID BLASTER",
    titleFr: "Cadence Véloce",
    effectFr: "Cadence de tir +24 %, vitesse de course +10 % et projectiles plus véloces",
    evoTitleEn: "TWIN VOLLEY",
    evoTitleFr: "Double Rafale",
    evoEffectFr: "Chaque attaque tire désormais une double salve ultra-rapide !",
    tag: "FIRE RATE",
    accent: "#a855f7",
    glow: "rgba(168, 85, 247, 0.32)",
    maxRank: 3,
    apply(state) {
      const next = Math.min(3, (state.upgrades.homing || 0) + 1);
      state.upgrades.homing = next;
      if (next >= 3) {
        state.evolutions.homing = true;
      }
    },
  },
  {
    id: "supercharge",
    iconId: "supercharge",
    titleEn: "HYPER CORE",
    titleFr: "Réacteur Super",
    effectFr: "+35 % de Super immédiat et charge +30 % plus rapide par bonne réponse",
    evoTitleEn: "INFINITE CORE",
    evoTitleFr: "Réacteur Infini",
    evoEffectFr: "Charge le Super à 100 % tout de suite et conserve 45 % d'énergie après chaque Super !",
    tag: "ULTIMATE",
    accent: "#10b981",
    glow: "rgba(16, 185, 129, 0.32)",
    maxRank: 3,
    apply(state) {
      const next = Math.min(3, (state.upgrades.supercharge || 0) + 1);
      state.upgrades.supercharge = next;
      if (next >= 3) {
        state.evolutions.supercharge = true;
        state.player.superCharge = 100;
      } else {
        state.player.superCharge = Math.min(100, state.player.superCharge + 35);
      }
    },
  },
  {
    id: "heart",
    iconId: "heart",
    titleEn: "VITAL MAGNET",
    titleFr: "Cœur & Aimant XP",
    effectFr: "+1 Cœur (+1 max si plein) et aimant à gemmes d'XP élargi",
    evoTitleEn: "PHOENIX HEART",
    evoTitleFr: "Cœur de Phénix",
    evoEffectFr: "Soin complet (+1 Cœur max) et régénère +1 Cœur toutes les 8 bonnes réponses !",
    tag: "SURVIVAL",
    accent: "#e11d48",
    glow: "rgba(225, 29, 72, 0.32)",
    maxRank: 3,
    apply(state) {
      const next = Math.min(3, (state.upgrades.heart || 0) + 1);
      state.upgrades.heart = next;
      state.upgrades.magnet = (state.upgrades.magnet || 0) + 1;
      if (next >= 3) {
        state.evolutions.heart = true;
        state.maxLives = Math.min(7, state.maxLives + 1);
        state.lives = state.maxLives;
      } else if (state.lives < state.maxLives) {
        state.lives = Math.min(state.maxLives, state.lives + 1);
      } else {
        state.maxLives = Math.min(6, state.maxLives + 1);
        state.lives = state.maxLives;
      }
    },
  },
];

export const UPGRADES_BY_ID = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));

export function pickUpgradeChoices(state, rng = Math.random, count = 3) {
  // STRICT RULE: Once an upgrade reaches maxRank (3/3), it is NEVER offered again!
  const pool = UPGRADES.filter((u) => (state.upgrades[u.id] || 0) < u.maxRank);
  if (pool.length === 0) return [];
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length)).map((u) => {
    const currentRank = state.upgrades[u.id] || 0;
    const nextRank = currentRank + 1;
    const rarity = nextRank === u.maxRank ? "legendary" : nextRank === 2 ? "epic" : "rare";
    const rarityLabel = nextRank === u.maxRank ? "LEGENDARY · MAX" : nextRank === 2 ? "EPIC" : "RARE";
    return {
      ...u,
      currentRank,
      nextRank,
      rarity,
      rarityLabel,
      isUltimateStep: nextRank === u.maxRank,
    };
  });
}
