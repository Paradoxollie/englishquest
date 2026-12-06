// Essai local : les héros joués dans Word Run et Hero Surge, de quatre façons au choix (`?heros=`).
//   peint : la statuette tirée du dessin par un générateur, peinte avec les dessins (genere.py) — par défaut ;
//           seuls certains héros l'ont
//   anime : le dessin du site découpé et animé (marionnette.py) ; seuls certains héros l'ont
//   3d    : les héros modelés en 3D
//   2d    : les dessins du site, tels que le jeu les anime aujourd'hui
// Ce module n'est servi que par `servir.mjs` (127.0.0.1) : rien ici ne part sur le site publié.
// Les jeux gardent leur dessin tant que le héros n'est pas chargé, ou s'il manque.
import { lirePersonnage } from "/heros-3d/lire-glb.mjs";

const MOTEUR = "/essais/word-run/vendor/three.module.js";
const CLE_STYLE = "eq_style_heros";
const CHOIX = new URLSearchParams(location.search).get("heros");
function lirePreferenceStyle() {
  try {
    const v = localStorage.getItem(CLE_STYLE);
    if (v === "2d" || v === "3d") return v;
  } catch { /* stockage bloqué */ }
  return location.pathname.includes("word-run") ? "2d" : "3d";
}
const MODE = ["2d", "2d-hd", "3d", "anime", "peint", "peint-v3"].includes(CHOIX)
  ? CHOIX
  : (lirePreferenceStyle() === "2d" ? "2d-hd" : "peint-v3");
const DOSSIER = { "3d": "modeles", anime: "marionnettes", peint: "generes", "peint-v3": "generes" }[MODE];
const HAUT_PAPIER = 98 / 48;                    // côté de la planche de papier de Word Run, en unités du monde
const TROIS_QUARTS = 1.0;                       // le héros 3D court vers la droite, le visage tourné vers nous
const BIAIS = -0.2;                             // le héros dessiné se tourne à peine : ses pièces se décalent en profondeur
const borne = (v, a, b) => Math.min(b, Math.max(a, v));

const fichiers = new Map();
function octets(id) {
  if (!fichiers.has(id)) {
    const cible = MODE === "peint-v3" ? `/heros-3d/generes/${id}-v3.glb` : `/heros-3d/${DOSSIER}/${id}.glb`;
    fichiers.set(id, fetch(cible)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((b) => (b ? new Uint8Array(b) : null))
      .catch(() => null));
  }
  return fichiers.get(id);
}

/** Un héros prêt à être posé : `poser(mouvement, phase, dt)` choisit un mouvement et l'instant voulu (0 à 1). */
class Heros {
  constructor(T, lu) {
    this.racine = lu.personnage;
    this.dessin = lu.dessin;
    this.melangeur = lu.melangeur;
    this.actions = lu.mouvements;
    this.poids = {};
    this.durees = {};
    for (const [nom, action] of Object.entries(this.actions)) {
      action.setLoop(T.LoopRepeat, Infinity);
      action.play();
      action.setEffectiveWeight(0);
      this.poids[nom] = 0;
      this.durees[nom] = Math.max(action.getClip().duration, 0.01);
    }
    const boite = new T.Box3().setFromObject(this.racine);
    this.hauteur = Math.max(boite.max.y, 0.3);
    this.largeur = Math.max(boite.max.x - boite.min.x, boite.max.z - boite.min.z, 0.3);
    this.os = [];
    this.racine.traverse((o) => { if (o.isBone) this.os.push(o); });
    this.quadrupede = this.os.some((o) => o.userData.nom === "pied_av.G");
    this.point = new T.Vector3();
    this.envol = this.mesurerEnvol();
  }

  // Dans le fichier, le saut soulève tout le héros. En jeu c'est la physique qui le porte : on mesure donc
  // de combien son point le plus bas décolle à chaque instant du saut, pour le lui retirer.
  mesurerEnvol() {
    if (!this.actions.saut) return [0];
    const releve = [];
    for (let i = 0; i <= 20; i++) {
      for (const [nom, action] of Object.entries(this.actions)) action.setEffectiveWeight(nom === "saut" ? 1 : 0);
      this.actions.saut.time = Math.min(i / 20, 0.999) * this.durees.saut;
      this.melangeur.update(0);
      this.racine.updateMatrixWorld(true);
      let bas = Infinity;
      for (const os of this.os) bas = Math.min(bas, os.getWorldPosition(this.point).y);
      releve.push(bas);
    }
    for (const action of Object.values(this.actions)) action.setEffectiveWeight(0);
    return releve.map((bas) => bas - releve[0]);
  }

  poser(nom, phase, dt) {
    if (!this.actions[nom]) nom = this.actions.course ? "course" : Object.keys(this.actions)[0];
    const dureeFondu = (this.quadrupede && (nom === "saut" || nom === "glissade")) ? 0.05 : 0.09;
    for (const [autre, action] of Object.entries(this.actions)) {
      const cible = autre === nom ? 1 : 0;
      const ecart = cible - this.poids[autre];
      this.poids[autre] += dt > 0 ? Math.sign(ecart) * Math.min(Math.abs(ecart), dt / dureeFondu) : ecart;
      action.setEffectiveWeight(this.poids[autre]);
    }
    const u = borne(phase, 0, 0.999);
    this.actions[nom].time = u * this.durees[nom];
    this.melangeur.update(0);
    let envol = 0;
    if (nom === "saut") {
      const i = u * (this.envol.length - 1), a = Math.floor(i);
      envol = this.envol[a] + (this.envol[Math.min(a + 1, this.envol.length - 1)] - this.envol[a]) * (i - a);
    }
    this.racine.position.y = -envol * this.poids[nom];
  }

  liberer() {
    this.melangeur.stopAllAction();
    this.racine.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.dispose();
      if (o.material.map) o.material.map.dispose();
      o.material.dispose();
    });
    this.racine.removeFromParent();
  }
}

async function creer(T, id) {
  const donnees = await octets(id);
  return donnees ? new Heros(T, await lirePersonnage(T, donnees)) : null;
}

// ----------------------------------------------------------------- Word Run
// Le jeu garde son héros de papier (ombre, bouclier, couronne, ailes) ; on y ajoute le modèle et, dès qu'il
// est chargé, il remplace la planche. `joueur` donne la vitesse verticale, qui règle l'instant du saut.
function wordRun(T, id, accessoires, papier, lirePapier) {
  const objet = papier(id, accessoires);
  const planche = objet.body.children[0];
  const poserPapier = objet.setPose;
  const jeterPapier = objet.disposeTextures;
  const porte = new T.Group();
  porte.rotation.y = TROIS_QUARTS;
  objet.body.add(porte);
  let heros = null, jete = false, avant = performance.now();
  creer(T, id).then((h) => {
    if (!h) return;
    if (jete) return h.liberer();
    heros = h;
    porte.rotation.y = h.dessin ? BIAIS : TROIS_QUARTS;
    porte.add(h.racine);
  }).catch((erreur) => console.warn("Héros indisponible pour " + id, erreur));

  objet.setPose = (pose, cycle, visibilite, joueur) => {
    poserPapier(pose, cycle, visibilite);
    if (!heros) return;
    planche.visible = false;
    const maintenant = performance.now();
    const dt = Math.min(0.1, (maintenant - avant) / 1000);
    avant = maintenant;
    const cadre = lirePapier ? lirePapier(id).stride0 : null;
    const taille = (cadre && cadre.ready ? cadre.height : 0.86) * HAUT_PAPIER;
    porte.scale.setScalar(borne(taille / heros.hauteur, 0.5, 2.6));
    if (pose === "jump") heros.poser("saut", borne(0.5 + (joueur ? joueur.vy : 0) / 1120, 0.02, 0.98), dt);
    else if (pose === "slide") heros.poser("glissade", (maintenant / 1000 / heros.durees.glissade) % 1, dt);
    else heros.poser("course", ((cycle % 1) + 1) % 1, dt);
    // Les épaules du héros dessiné pivotent un peu à chaque foulée, et il se tourne vers nous quand il saute.
    if (heros.dessin) {
      const vise = pose === "jump" ? BIAIS - 0.16 : pose === "slide" ? BIAIS + 0.06 : BIAIS + 0.07 * Math.sin(2 * Math.PI * cycle);
      porte.rotation.y += (vise - porte.rotation.y) * Math.min(1, dt * 9);
    }
    heros.racine.visible = visibilite > 0.84;
  };
  objet.disposeTextures = () => {
    jete = true;
    jeterPapier();
    if (heros) heros.liberer();
    heros = null;
  };
  return objet;
}

// --------------------------------------------------------------- Hero Surge
// Le jeu dessine sur une toile 2D : le héros 3D est rendu à part dans une vignette avec un VRAI 360°
// (rotation fluide selon déplacement/visée, légère inclinaison en virage, dash & attaque).
const vignette = { prete: false, orientation360: false, toile: null, hauteur: 1, axe: 0, sol: 0 };
let arene = null;

function ecartAngle(a, b) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

async function ouvrirArene(e) {
  const T = await import(MOTEUR);
  const heros = await creer(T, e.id);
  if (!heros || arene !== e) return;
  const est360 = !heros.dessin;
  const cote = 420, pente = est360 ? 0.44 : 0;
  const toile = document.createElement("canvas");
  toile.width = toile.height = cote;
  const rendu = new T.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, preserveDrawingBuffer: true });
  rendu.setPixelRatio(1);
  rendu.setSize(cote, cote, false);
  rendu.setClearColor(0x000000, 0);
  rendu.outputColorSpace = T.SRGBColorSpace;
  const champ = Math.max(heros.hauteur * 1.62, heros.largeur * 1.48);
  const camera = new T.OrthographicCamera(-champ / 2, champ / 2, champ / 2, -champ / 2, 0.1, 60);
  const centre = champ * 0.34;
  camera.position.set(0, centre + 20 * Math.sin(pente), 20 * Math.cos(pente));
  camera.lookAt(0, centre, 0);
  const scene = new T.Scene();
  const porte = new T.Group();
  porte.rotation.order = "YXZ";
  const angleInit = est360 ? Math.PI * 0.32 : BIAIS;
  porte.rotation.y = angleInit;
  porte.add(heros.racine);
  scene.add(porte);
  Object.assign(e, {
    heros, rendu, scene, camera, porte, est360,
    yaw: angleInit, bank: 0, dashPhase: 0, atkTimer: 0, lastShots: 0,
    avant: performance.now(),
  });
  vignette.orientation360 = est360;
  vignette.toile = toile;
  vignette.hauteur = heros.hauteur * Math.cos(pente) / champ * cote;
  vignette.axe = cote / 2;
  vignette.sol = (0.5 + centre * Math.cos(pente) / champ) * cote;
}

function surge(etat, aimState) {
  if (!arene || arene.id !== etat.heroId) {
    if (arene && arene.heros) { arene.heros.liberer(); arene.rendu.dispose(); }
    vignette.prete = false;
    vignette.orientation360 = false;
    arene = { id: etat.heroId };
    ouvrirArene(arene).catch((erreur) => console.warn("Héros indisponible pour " + etat.heroId, erreur));
  }
  const e = arene;
  if (!e.heros) return;
  const maintenant = performance.now();
  const dt = Math.min(0.1, (maintenant - e.avant) / 1000);
  e.avant = maintenant;
  const j = etat.player;
  const vitesse = Math.hypot(j.vx || 0, j.vy || 0);
  const enDash = (j.dashTimer || 0) > 0;

  // Détecte un tir récent (projectiles ou flash de tir) pour jouer un bref coup d'attaque à l'arrêt.
  const nbProj = Array.isArray(etat.projectiles) ? etat.projectiles.length : 0;
  if (nbProj > e.lastShots && vitesse <= 22 && !enDash) e.atkTimer = 0.28;
  e.lastShots = nbProj;
  if (e.atkTimer > 0) e.atkTimer = Math.max(0, e.atkTimer - dt);

  // Vrai 360° continu : orientation fluide vers la direction de course (ou vers la visée active).
  if (e.est360) {
    let dx = j.facingX || 0, dy = j.facingY || 0;
    if (aimState && aimState.active && typeof j.aimAngle === "number") {
      dx = Math.cos(j.aimAngle);
      dy = Math.sin(j.aimAngle);
    } else if (vitesse > 22) {
      dx = j.vx;
      dy = j.vy;
    }
    if (Math.hypot(dx, dy) > 0.05) {
      // +X = droite (+PI/2), +Y écran = bas/vers caméra (0), -Y écran = haut/dos (PI)
      const cibleYaw = Math.atan2(dx, dy);
      const diff = ecartAngle(e.yaw, cibleYaw);
      const pas = Math.min(1, dt * (enDash ? 22 : 14));
      e.yaw += diff * pas;
      // Légère inclinaison dynamique dans les virages (banking façon League of Legends).
      const bankCible = vitesse > 40 ? borne(-diff * 0.24, -0.22, 0.22) : 0;
      e.bank += (bankCible - e.bank) * Math.min(1, dt * 10);
    } else {
      e.bank *= Math.max(0, 1 - dt * 10);
    }
    e.porte.rotation.set(0, e.yaw, e.bank);
  }

  if (enDash && e.heros.actions.esquive) {
    e.dashPhase = (e.dashPhase + dt * 3.8) % 1;
    e.heros.poser("esquive", e.dashPhase, dt);
  } else if (vitesse > 22) {
    e.dashPhase = 0;
    const pas = (j.walkCycle / (2 * Math.PI)) * (e.heros.quadrupede ? 1.55 : 1.0);
    e.heros.poser("course", ((pas % 1) + 1) % 1, dt);
  } else if (e.atkTimer > 0 && e.heros.actions.attaque) {
    e.heros.poser("attaque", borne(1 - e.atkTimer / 0.28, 0, 0.99), dt);
  } else {
    e.dashPhase = 0;
    e.heros.poser("repos", (maintenant / 1000 / e.heros.durees.repos) % 1, dt);
  }
  if (e.heros.dessin) e.porte.rotation.y = BIAIS + 0.07 * Math.sin(j.walkCycle);
  e.rendu.render(e.scene, e.camera);
  vignette.prete = true;
}

// --------------------------------------------------------------- Hero Surge en 2D HD (8 poses fluides)
// Quand le joueur choisit « 2D », Hero Surge anime aussi nos cycles 2D HD (8 vraies poses) dès que le héros bouge !
const cycles2dHd = new Map();
function chargerCycle2dHd(id) {
  if (!cycles2dHd.has(id)) {
    const entree = { prete: false, image: null, toile: null, ctx: null, haut: 224 };
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth === 2048 && img.naturalHeight === 1024) {
        const toile = document.createElement("canvas");
        toile.width = toile.height = 256;
        entree.toile = toile;
        entree.ctx = toile.getContext("2d");
        entree.image = img;
        entree.prete = true;
      }
    };
    img.src = `/animation-2d/${id}/${id}-cycle.webp`;
    cycles2dHd.set(id, entree);
  }
  return cycles2dHd.get(id);
}

function surge2dHd(etat) {
  const c = chargerCycle2dHd(etat.heroId);
  const j = etat.player;
  const vitesse = Math.hypot(j.vx || 0, j.vy || 0);
  if (!c.prete || vitesse <= 22) {
    // À l'arrêt (ou héros pas encore passé en 2D HD), le jeu affiche son portrait 2D net au repos.
    vignette.prete = false;
    vignette.orientation360 = false;
    return;
  }
  const pas = ((j.walkCycle / (2 * Math.PI)) % 1 + 1) % 1;
  const idx = Math.floor(pas * 32) % 32;
  const sx = (idx % 8) * 256, sy = Math.floor(idx / 8) * 256;
  c.ctx.clearRect(0, 0, 256, 256);
  c.ctx.drawImage(c.image, sx, sy, 256, 256, 0, 0, 256, 256);
  vignette.toile = c.toile;
  vignette.hauteur = etat.heroId === "ollie" ? 156 : 210;
  vignette.axe = 128;
  vignette.sol = 236;
  vignette.orientation360 = false;
  vignette.prete = true;
}

if (MODE === "2d-hd") {
  // Dans Word Run, `window.wordRunMedia` sert déjà les cycles 2D HD en natif ; dans Hero Surge, `surge2dHd` les anime !
  window.Heros3D = {
    wordRun: (_T, id, accessoires, papier) => papier(id, accessoires),
    surge: surge2dHd,
    vignette,
    actif: true,
    mode: MODE,
  };
} else if (MODE !== "2d") {
  window.Heros3D = { wordRun, surge, vignette, actif: true, mode: MODE };
}

// Sélecteur joueur 2D / 3D (mémorisé dans le navigateur) + tiroir discret « Atelier » pour les modes de comparaison.
addEventListener("DOMContentLoaded", () => {
  const barre = document.createElement("nav");
  barre.setAttribute("aria-label", "Style des héros : 2D ou 3D");
  barre.style.cssText = "position:fixed;left:10px;bottom:10px;z-index:99999;display:flex;gap:4px;align-items:center;" +
    "font:700 13px/1.2 system-ui,sans-serif;color:#17131f;background:#fffaee;border:2.5px solid #17131f;border-radius:999px;" +
    "padding:4px 5px;box-shadow:3px 3px 0 #17131f;opacity:.96";

  const titre = document.createElement("span");
  titre.textContent = "Héros";
  titre.style.cssText = "padding:3px 6px 3px 8px;font-weight:800;letter-spacing:.01em";
  barre.append(titre);

  const aller = (mode, pref) => {
    if (pref) { try { localStorage.setItem(CLE_STYLE, pref); } catch {} }
    const adresse = new URL(location.href);
    adresse.searchParams.set("heros", mode);
    location.href = adresse.toString();
  };

  for (const [mode, nom, pref] of [["2d-hd", "2D HD", "2d"], ["peint-v3", "3D", "3d"]]) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = nom;
    const actif = MODE === mode;
    btn.setAttribute("aria-pressed", String(actif));
    btn.style.cssText = "font:inherit;padding:5px 12px;border-radius:999px;cursor:pointer;color:#17131f;" +
      (actif ? "background:#f6c332;border:2px solid #17131f" : "background:transparent;border:2px solid transparent");
    btn.addEventListener("click", () => aller(mode, pref));
    barre.append(btn);
  }

  // Tiroir discret pour garder tous les anciens prototypes comparables en un clic.
  const plus = document.createElement("button");
  plus.type = "button";
  plus.textContent = "Atelier ▾";
  plus.setAttribute("aria-expanded", "false");
  plus.style.cssText = "font:600 11px/1.2 system-ui,sans-serif;padding:5px 8px;border-radius:999px;border:1px solid rgba(23,19,31,.25);" +
    "background:transparent;color:#5a5266;cursor:pointer;margin-left:2px";
  const tiroir = document.createElement("div");
  tiroir.hidden = true;
  tiroir.style.cssText = "display:flex;gap:3px;align-items:center;padding-left:4px;border-left:1px solid rgba(23,19,31,.2)";
  for (const [mode, nom] of [["peint", "3D v2"], ["anime", "Marionnette"], ["3d", "3D modelé"], ["2d", "2D origine"]]) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = nom;
    const actif = MODE === mode;
    btn.style.cssText = "font:600 11px/1.2 system-ui,sans-serif;padding:4px 8px;border-radius:999px;cursor:pointer;color:#17131f;" +
      (actif ? "background:#ffd966;border:1.5px solid #17131f" : "background:transparent;border:1px solid transparent");
    btn.addEventListener("click", () => aller(mode, null));
    tiroir.append(btn);
  }
  if (!["2d-hd", "peint-v3"].includes(MODE)) {
    tiroir.hidden = false;
    plus.setAttribute("aria-expanded", "true");
  }
  plus.addEventListener("click", () => {
    tiroir.hidden = !tiroir.hidden;
    plus.setAttribute("aria-expanded", String(!tiroir.hidden));
  });
  barre.append(plus, tiroir);
  document.body.append(barre);
});
