// Pont 3D HD officiel d'English Quest Omega pour Word Run et Hero Surge 360°.
// Charge à la demande les héros 3D validés (`/art/heros-3d/<id>.glb`), attache les ornements 3D
// (ailes, halo astral, aura électrique) directement sur le squelette du dos, et laisse proprement
// l'illustration du site pour les héros pas encore sculptés en 3D.
import { lirePersonnage } from "/art/heros-3d/lire-glb.mjs";
import { attacherOrnement3D } from "/art/heros-3d/ornements-3d.mjs";

const MOTEUR = "/essais/word-run/vendor/three.module.js";
const HEROS_DISPOS = new Set(["alma", "atlas", "basile", "leo", "maya", "nora", "ollie", "ollie-chef", "sam", "sora", "toby"]);
const HAUT_PAPIER = 98 / 48;
const TROIS_QUARTS = 1.0;
const borne = (v, a, b) => Math.min(b, Math.max(a, v));

const GLB_VERSION = "20261208";
const fichiers = new Map();
function octets(id) {
  if (!HEROS_DISPOS.has(id)) return Promise.resolve(null);
  if (!fichiers.has(id)) {
    fichiers.set(
      id,
      fetch(`/art/heros-3d/${id}.glb?v=${GLB_VERSION}`)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((b) => (b ? new Uint8Array(b) : null))
        .catch(() => null),
    );
  }
  return fichiers.get(id);
}

class Heros {
  constructor(T, lu) {
    this.racine = lu.personnage;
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
function wordRun(T, id, accessoires, papier, lirePapier) {
  const objet = papier(id, accessoires);
  if (!HEROS_DISPOS.has(id)) return objet;
  const planche = objet.body.children[0];
  const poserPapier = objet.setPose;
  const jeterPapier = objet.disposeTextures;
  const porte = new T.Group();
  porte.rotation.y = TROIS_QUARTS;
  objet.body.add(porte);
  let heros = null, ornement3d = null, jete = false, avant = performance.now();
  const ornSpec = accessoires && [...accessoires].find((k) => /^(ailes-|aura-)/.test(k))
    || (accessoires && accessoires.has && accessoires.has("wings") ? "ailes-plume-encre" : null);

  creer(T, id).then(async (h) => {
    if (!h) return;
    if (jete) return h.liberer();
    heros = h;
    porte.add(h.racine);
    if (ornSpec) {
      // Cache les ailes cubes 2D par défaut si des ailes 3D réelles sont attachées au squelette.
      if (objet.wingsL) objet.wingsL.visible = false;
      if (objet.wingsR) objet.wingsR.visible = false;
      try {
        const orn = await attacherOrnement3D(T, h.racine, ornSpec, { estAnnule: () => jete });
        if (!jete && orn) ornement3d = orn;
        else orn?.dispose();
      } catch {}
    }
  }).catch(() => {});

  objet.setPose = (pose, cycle, visibilite, joueur) => {
    poserPapier(pose, cycle, visibilite);
    if (!heros) return;
    planche.visible = false;
    if (ornement3d) {
      if (objet.wingsL) objet.wingsL.visible = false;
      if (objet.wingsR) objet.wingsR.visible = false;
    }
    const maintenant = performance.now();
    const dt = Math.min(0.1, (maintenant - avant) / 1000);
    avant = maintenant;
    const cadre = lirePapier ? lirePapier(id).stride0 : null;
    const taille = (cadre && cadre.ready ? cadre.height : 0.86) * HAUT_PAPIER;
    porte.scale.setScalar(borne(taille / heros.hauteur, 0.5, 2.6));
    let anim = "course";
    if (pose === "jump") {
      anim = "saut";
      heros.poser("saut", borne(0.5 + (joueur ? joueur.vy : 0) / 1120, 0.02, 0.98), dt);
    } else if (pose === "slide") {
      anim = "glissade";
      heros.poser("glissade", (maintenant / 1000 / heros.durees.glissade) % 1, dt);
    } else {
      heros.poser("course", ((cycle % 1) + 1) % 1, dt);
    }
    ornement3d?.update(dt, anim, false);
    heros.racine.visible = visibilite > 0.84;
  };
  objet.disposeTextures = () => {
    jete = true;
    jeterPapier();
    ornement3d?.dispose();
    ornement3d = null;
    if (heros) heros.liberer();
    heros = null;
  };
  return objet;
}

// --------------------------------------------------------------- Hero Surge 360°
const vignette = { prete: false, orientation360: false, toile: null, hauteur: 1, axe: 0, sol: 0 };
let arene = null;

function ecartAngle(a, b) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function recadrerArene(e) {
  if (!e || !e.heros || !e.camera) return;
  const cote = 420, pente = 0.44;
  const avecAiles = Boolean(e.ornementSpec);
  const champ = avecAiles
    ? Math.max(e.heros.hauteur * 2.30, e.heros.largeur * 2.15)
    : Math.max(e.heros.hauteur * 1.62, e.heros.largeur * 1.48);
  e.camera.left = -champ / 2;
  e.camera.right = champ / 2;
  e.camera.top = champ / 2;
  e.camera.bottom = -champ / 2;
  e.camera.updateProjectionMatrix();
  const centre = champ * (avecAiles ? 0.30 : 0.34);
  e.camera.position.set(0, centre + 20 * Math.sin(pente), 20 * Math.cos(pente));
  e.camera.lookAt(0, centre, 0);
  vignette.hauteur = e.heros.hauteur * Math.cos(pente) / champ * cote;
  vignette.axe = cote / 2;
  vignette.sol = (0.5 + centre * Math.cos(pente) / champ) * cote;
}

async function synchroniserOrnementArene(e, spec) {
  const normalise = spec || null;
  if (e.ornementSpec === normalise && (e.ornement3d || !normalise)) return;
  e.ornementSpec = normalise;
  e.ornementSeq = (e.ornementSeq || 0) + 1;
  const seq = e.ornementSeq;
  if (e.ornement3d) {
    e.ornement3d.dispose();
    e.ornement3d = null;
  }
  recadrerArene(e);
  if (!normalise || !e.heros || !e.T) return;
  try {
    const orn = await attacherOrnement3D(e.T, e.heros.racine, normalise, {
      estAnnule: () => arene !== e || e.ornementSeq !== seq,
    });
    if (arene === e && e.ornementSeq === seq) {
      e.ornement3d = orn;
      recadrerArene(e);
    } else {
      orn?.dispose();
    }
  } catch {}
}

async function ouvrirArene(e) {
  const T = await import(MOTEUR);
  const heros = await creer(T, e.id);
  if (!heros || arene !== e) return;
  const cote = 420;
  const toile = document.createElement("canvas");
  toile.width = toile.height = cote;
  const rendu = new T.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, preserveDrawingBuffer: true });
  rendu.setPixelRatio(1);
  rendu.setSize(cote, cote, false);
  rendu.setClearColor(0x000000, 0);
  rendu.outputColorSpace = T.SRGBColorSpace;
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
  const scene = new T.Scene();
  const porte = new T.Group();
  porte.rotation.order = "YXZ";
  const angleInit = Math.PI * 0.32;
  porte.rotation.y = angleInit;
  porte.add(heros.racine);
  scene.add(porte);
  Object.assign(e, {
    T, heros, rendu, scene, camera, porte,
    yaw: angleInit, bank: 0, dashPhase: 0, atkTimer: 0, lastShots: 0,
    ornement3d: null, ornementSeq: 0,
    avant: performance.now(),
  });
  vignette.orientation360 = true;
  vignette.toile = toile;
  recadrerArene(e);
  if (e.ornementDemande) {
    void synchroniserOrnementArene(e, e.ornementDemande);
  }
}

function surge(etat, aimState, ornament = null) {
  if (!HEROS_DISPOS.has(etat.heroId)) {
    vignette.prete = false;
    vignette.orientation360 = false;
    return;
  }
  if (!arene || arene.id !== etat.heroId) {
    if (arene) {
      arene.ornement3d?.dispose();
      if (arene.heros) { arene.heros.liberer(); arene.rendu.dispose(); }
    }
    vignette.prete = false;
    vignette.orientation360 = false;
    arene = { id: etat.heroId, ornementDemande: ornament || null, ornementSpec: null };
    ouvrirArene(arene).catch(() => {});
  }
  const e = arene;
  e.ornementDemande = ornament || null;
  if (!e.heros) return;
  if (e.ornementSpec !== e.ornementDemande) {
    void synchroniserOrnementArene(e, e.ornementDemande);
  }
  const maintenant = performance.now();
  const dt = Math.min(0.1, (maintenant - e.avant) / 1000);
  e.avant = maintenant;
  const j = etat.player;
  const vitesse = Math.hypot(j.vx || 0, j.vy || 0);
  const enDash = (j.dashTimer || 0) > 0;

  const nbProj = Array.isArray(etat.projectiles) ? etat.projectiles.length : 0;
  if (nbProj > e.lastShots && vitesse <= 22 && !enDash) e.atkTimer = 0.28;
  e.lastShots = nbProj;
  if (e.atkTimer > 0) e.atkTimer = Math.max(0, e.atkTimer - dt);

  let dx = j.facingX || 0, dy = j.facingY || 0;
  if (aimState && aimState.active && typeof j.aimAngle === "number") {
    dx = Math.cos(j.aimAngle);
    dy = Math.sin(j.aimAngle);
  } else if (vitesse > 22) {
    dx = j.vx;
    dy = j.vy;
  }
  if (Math.hypot(dx, dy) > 0.05) {
    const cibleYaw = Math.atan2(dx, dy);
    const diff = ecartAngle(e.yaw, cibleYaw);
    const pas = Math.min(1, dt * (enDash ? 22 : 14));
    e.yaw += diff * pas;
    const bankCible = vitesse > 40 ? borne(-diff * 0.24, -0.22, 0.22) : 0;
    e.bank += (bankCible - e.bank) * Math.min(1, dt * 10);
  } else {
    e.bank *= Math.max(0, 1 - dt * 10);
  }
  e.porte.rotation.set(0, e.yaw, e.bank);

  let anim = "repos";
  if (enDash && e.heros.actions.esquive) {
    anim = "esquive";
    e.dashPhase = (e.dashPhase + dt * 3.8) % 1;
    e.heros.poser("esquive", e.dashPhase, dt);
  } else if (vitesse > 22) {
    anim = "course";
    e.dashPhase = 0;
    const pas = (j.walkCycle / (2 * Math.PI)) * (e.heros.quadrupede ? 1.55 : 1.0);
    e.heros.poser("course", ((pas % 1) + 1) % 1, dt);
  } else if (e.atkTimer > 0 && e.heros.actions.attaque) {
    anim = "attaque";
    e.heros.poser("attaque", borne(1 - e.atkTimer / 0.28, 0, 0.99), dt);
  } else {
    e.dashPhase = 0;
    e.heros.poser("repos", (maintenant / 1000 / e.heros.durees.repos) % 1, dt);
  }
  e.ornement3d?.update(dt, anim, false);
  e.rendu.render(e.scene, e.camera);
  vignette.prete = true;
}

window.Heros3D = { wordRun, surge, vignette, actif: true, heros: HEROS_DISPOS };
