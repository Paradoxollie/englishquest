// Système universel d'ornements 3D (ailes, halo astral, aura électrique) pour English Quest Omega.
// S'ancre automatiquement sur le squelette et la surface dorsale exacte de chaque personnage 3D :
// - Bipèdes (`poitrine` + surface arrière `-Z`, halo sur `tete`, aura sur `colonne`)
// - Quadrupèdes (`poitrail` + surface dorsale `+Y` en posture Pégase dégagée de la tête et de la queue, halo sur `tete`)
// Zéro table d'ancrage par héros : fonctionne sur les 6 héros actuels et tous les futurs modèles 3D.

const ORNEMENT_URL_BASE = "/art/ornements/";

export const ORNEMENTS_CATALOGUE = [
  { key: "ailes-plume-encre", label: "Plume & encre", url: "/art/ornements/ailes-plume-encre.webp" },
  { key: "ailes-cuivre-steampunk", label: "Cuivre steampunk", url: "/art/ornements/ailes-cuivre-steampunk.webp" },
  { key: "ailes-phenix-solaire", label: "Phénix solaire", url: "/art/ornements/ailes-phenix-solaire.webp" },
  { key: "ailes-aurore-boreale", label: "Aurore boréale", url: "/art/ornements/ailes-aurore-boreale.webp" },
  { key: "ailes-halo-astral", label: "Halo astral", url: "/art/ornements/ailes-halo-astral.webp" },
  { key: "aura-electrique-studio", label: "Aura électrique", url: "/art/ornements/aura-electrique-studio.webp" },
];

export function detecterTypeOrnement(spec) {
  const cle = typeof spec === "string" ? spec : `${spec?.item_key ?? ""} ${spec?.image_url ?? ""}`;
  const s = cle.toLowerCase();
  if (s.includes("electrique") || s.includes("aura-")) return "electric";
  if (s.includes("astral") || s.includes("halo")) return "astral";
  if (s.includes("phenix") || s.includes("solaire")) return "phoenix";
  if (s.includes("aurore") || s.includes("boreale")) return "aurora";
  if (s.includes("cuivre") || s.includes("steampunk")) return "copper";
  return "ink";
}

export function resoudreUrlOrnement(spec, prefix = "") {
  if (!spec) return null;
  let url = typeof spec === "string" ? spec.trim() : (spec.image_url || spec.item_key || "").trim();
  if (!url) return null;
  if (!url.includes("/") && !url.startsWith("http") && !url.startsWith("data:")) {
    const clean = url.replace(/\.webp$/i, "");
    url = `${ORNEMENT_URL_BASE}${clean}.webp`;
  }
  if (prefix && url.startsWith("/") && !url.startsWith(prefix)) {
    return `${prefix}${url}`;
  }
  return url;
}

// ------------------------------------------------------------------ Chargement & découpe automatique des textures
const cacheImages = new Map();
const cacheDecoupes = new Map();

function chargerImage(url) {
  if (!cacheImages.has(url)) {
    cacheImages.set(
      url,
      new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.decoding = "async";
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Ornement introuvable : ${url}`));
        img.src = url;
      }),
    );
  }
  return cacheImages.get(url);
}

function creerToile(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function decouperAiles(img, kind) {
  const cle = `${img.src}|${kind}`;
  if (cacheDecoupes.has(cle)) return cacheDecoupes.get(cle);

  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const src = creerToile(w, h);
  const sctx = src.getContext("2d", { willReadFrequently: true });
  sctx.drawImage(img, 0, 0, w, h);
  const data = sctx.getImageData(0, 0, w, h).data;

  // Pour le Halo astral, on efface la couronne du haut afin de ne garder que les 2 ailes pures.
  const estDansHalo = (x, y) => kind === "astral" && y < h * 0.24 && x > w * 0.24 && x < w * 0.76;

  const midX = Math.floor(w / 2);
  const extraireMoitie = (x0, x1, racineADroite) => {
    let minX = x1, maxX = x0, minY = h, maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = x0; x < x1; x++) {
        if (estDansHalo(x, y)) continue;
        if (data[(y * w + x) * 4 + 3] > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) {
      minX = x0; maxX = x1 - 1; minY = 0; maxY = h - 1;
    }

    const cropW = maxX - minX + 1;
    const cropH = maxY - minY + 1;

    // Mesure du centre vertical de l'attache interne (les 14 % les plus proches du dos).
    const bande = Math.max(6, Math.round(cropW * 0.15));
    const bx0 = racineADroite ? maxX - bande : minX;
    const bx1 = racineADroite ? maxX : minX + bande;
    let sumY = 0, sumA = 0;
    for (let y = minY; y <= maxY; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (estDansHalo(x, y)) continue;
        const a = data[(y * w + x) * 4 + 3];
        if (a > 24) {
          sumY += (y - minY) * a;
          sumA += a;
        }
      }
    }
    const rootTopFrac = sumA > 0 ? (sumY / sumA) / cropH : 0.5;
    const rootYFrac = Math.min(0.74, Math.max(0.28, 1 - rootTopFrac));

    // Marge de sécurité transparente sur les bords libres (0 px sur le bord d'attache interne !).
    const pad = 4;
    const padL = racineADroite ? pad : 0;
    const padR = racineADroite ? 0 : pad;
    const outW = cropW + padL + padR;
    const outH = cropH + pad * 2;
    const out = creerToile(outW, outH);
    const octx = out.getContext("2d");
    octx.drawImage(src, minX, minY, cropW, cropH, padL, pad, cropW, cropH);

    // Nettoyage de la zone du halo sur le bord supérieur si nécessaire
    if (kind === "astral") {
      const cutY = Math.max(0, Math.round(h * 0.24) - minY + pad);
      const gx0 = Math.max(0, Math.round(w * 0.24) - minX + padL);
      const gx1 = Math.min(outW, Math.round(w * 0.76) - minX + padL);
      if (cutY > 0 && gx1 > gx0) octx.clearRect(gx0, 0, gx1 - gx0, cutY);
    }

    return { canvas: out, aspect: outW / outH, rootYFrac };
  };

  // Moitié gauche de l'image = côté -X du personnage (son aile droite) ; moitié droite = côté +X (son aile gauche).
  const gaucheImg = extraireMoitie(0, midX, true);
  const droiteImg = extraireMoitie(midX, w, false);
  const res = {
    canvasNegX: gaucheImg.canvas,
    canvasPosX: droiteImg.canvas,
    aspect: (gaucheImg.aspect + droiteImg.aspect) * 0.5,
    rootYFrac: (gaucheImg.rootYFrac + droiteImg.rootYFrac) * 0.5,
  };
  cacheDecoupes.set(cle, res);
  return res;
}

let cacheTextureHalo = null;
function obtenirTextureHalo(T) {
  if (cacheTextureHalo) return cacheTextureHalo;
  const c = creerToile(512, 64);
  const g = c.getContext("2d");
  // Dégradé or lumineux fidèle au style BD d'ailes-halo-astral.webp
  const grad = g.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0.00, "#24160b");
  grad.addColorStop(0.14, "#24160b");
  grad.addColorStop(0.18, "#fff2a6");
  grad.addColorStop(0.45, "#f7c73d");
  grad.addColorStop(0.75, "#e09b1c");
  grad.addColorStop(0.84, "#24160b");
  grad.addColorStop(1.00, "#24160b");
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 64);

  // Motifs losanges & gravures géométriques dorées autour de l'anneau
  g.strokeStyle = "#3a230d";
  g.lineWidth = 2.5;
  for (let i = 0; i < 8; i++) {
    const cx = i * 64 + 32;
    g.fillStyle = "#fff6bf";
    g.beginPath();
    g.moveTo(cx, 18);
    g.lineTo(cx + 12, 32);
    g.lineTo(cx, 46);
    g.lineTo(cx - 12, 32);
    g.closePath();
    g.fill();
    g.stroke();

    // Petits points et chevrons latéraux
    g.fillStyle = "#3a230d";
    g.beginPath();
    g.arc(cx - 21, 32, 2.3, 0, Math.PI * 2);
    g.arc(cx + 21, 32, 2.3, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = T.RepeatWrapping;
  tex.wrapT = T.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cacheTextureHalo = tex;
  return tex;
}

let cacheGlowTex = null;
function obtenirTextureHaloLueur(T) {
  if (cacheGlowTex) return cacheGlowTex;
  const c = creerToile(256, 256);
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(128, 128, 72, 128, 128, 124);
  grad.addColorStop(0.0, "rgba(255, 240, 150, 0)");
  grad.addColorStop(0.45, "rgba(255, 226, 110, 0.36)");
  grad.addColorStop(0.70, "rgba(255, 200, 68, 0.22)");
  grad.addColorStop(1.0, "rgba(255, 190, 40, 0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  cacheGlowTex = tex;
  return tex;
}

// ------------------------------------------------------------------ Analyse anatomique automatique (pose de repos)
function quantile(arr, q, fallback) {
  if (!arr.length) return fallback;
  const sorted = arr.slice().sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor(sorted.length * q)));
  return sorted[idx];
}

export function mesurerAnatomie(T, personnage) {
  if (personnage.userData.__anatomieOrnement) return personnage.userData.__anatomieOrnement;

  let meshCorps = null;
  let maxVerts = 0;
  const osParNom = new Map();

  personnage.traverse((o) => {
    if (o.isBone && o.userData?.nom) {
      osParNom.set(o.userData.nom, o);
    }
    if (o.isSkinnedMesh && o.material && !o.material.isMeshBasicMaterial) {
      const count = o.geometry?.attributes?.position?.count || 0;
      if (count > maxVerts) {
        maxVerts = count;
        meshCorps = o;
      }
    }
  });

  if (!meshCorps || !meshCorps.skeleton) {
    return null;
  }

  const skeleton = meshCorps.skeleton;
  const bones = skeleton.bones;
  const inverses = skeleton.boneInverses;
  const bindMatrix = meshCorps.bindMatrix;

  const boneIdxParNom = new Map();
  const boneRestPos = new Map();
  const boneIbmParNom = new Map();
  const tmpMat = new T.Matrix4();
  const tmpPos = new T.Vector3();

  for (let j = 0; j < bones.length; j++) {
    const nom = bones[j]?.userData?.nom;
    if (!nom) continue;
    boneIdxParNom.set(nom, j);
    boneIbmParNom.set(nom, inverses[j].clone());
    tmpMat.copy(inverses[j]).invert();
    tmpPos.setFromMatrixPosition(tmpMat);
    boneRestPos.set(nom, tmpPos.clone());
  }

  const quadrupede = boneIdxParNom.has("pied_av.G") || boneIdxParNom.has("poitrail");
  const posAttr = meshCorps.geometry.attributes.position;
  const jntAttr = meshCorps.geometry.attributes.skinIndex;
  const wgtAttr = meshCorps.geometry.attributes.skinWeight;

  const v = new T.Vector3();
  const pts = [];
  let minY = Infinity, maxY = -Infinity;
  const stride = posAttr.count > 18000 ? 2 : 1;

  for (let k = 0; k < posAttr.count; k += stride) {
    v.fromBufferAttribute(posAttr, k).applyMatrix4(bindMatrix);
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;

    let bestJ = 0, bestW = -1;
    if (jntAttr && wgtAttr) {
      for (let s = 0; s < 4; s++) {
        const w = wgtAttr.getComponent(k, s);
        if (w > bestW) {
          bestW = w;
          bestJ = jntAttr.getComponent(k, s);
        }
      }
    }
    const bnom = bones[bestJ]?.userData?.nom || "";
    pts.push({ x: v.x, y: v.y, z: v.z, bone: bnom });
  }

  const H = Math.max(maxY - minY, 0.5);

  // Mesure exacte du sommet de la tête (inclut oreilles, afro, casquette, lunettes) pour le Halo astral.
  const teteOs = osParNom.get("tete") || osParNom.get("cou") || osParNom.get("poitrine") || osParNom.get("poitrail");
  const teteNom = teteOs?.userData?.nom || "tete";
  const tetePos = boneRestPos.get(teteNom) || new T.Vector3(0, maxY * 0.8, 0);
  const headPts = pts.filter((p) => p.bone === "tete" || p.bone.startsWith("oreille"));
  let headTopY = maxY;
  let headCtrX = tetePos.x;
  let headCtrZ = tetePos.z;
  if (headPts.length > 20) {
    headTopY = Math.max(maxY * 0.96, quantile(headPts.map((p) => p.y), 0.995, maxY));
    const avgX = headPts.reduce((s, p) => s + p.x, 0) / headPts.length;
    const avgZ = headPts.reduce((s, p) => s + p.z, 0) / headPts.length;
    headCtrX = tetePos.x * 0.5 + avgX * 0.5;
    if (quadrupede) {
      headCtrZ = tetePos.z * 0.45 + avgZ * 0.55;
    } else {
      // Sur bipède, borne le recul Z pour ne pas décaler le halo vers une queue de cheval (ex. Sora).
      const dz = Math.max(-0.03 * H, Math.min(0.04 * H, avgZ - tetePos.z));
      headCtrZ = tetePos.z + dz;
    }
  }

  let wingBoneName, wingAnchor, halfWidth, auraBoneName, auraAnchor;

  if (!quadrupede) {
    wingBoneName = boneIdxParNom.has("poitrine") ? "poitrine" : (boneIdxParNom.has("colonne") ? "colonne" : bones[0]?.userData?.nom);
    const pPoitrine = boneRestPos.get("poitrine") || new T.Vector3(0, H * 0.64, 0);
    const pCou = boneRestPos.get("cou") || new T.Vector3(0, pPoitrine.y + H * 0.10, 0);
    const yAnchor = pPoitrine.y + (pCou.y - pPoitrine.y) * 0.46;

    const torsoSet = new Set(["poitrine", "colonne", "clavicule.G", "clavicule.D", "cape1", "cape2"]);
    const band = pts.filter((p) => torsoSet.has(p.bone) && Math.abs(p.x) < 0.085 * H && Math.abs(p.y - yAnchor) < 0.055 * H);
    const backZ = quantile(band.map((p) => p.z), 0.08, -0.14 * H);
    const wPts = pts.filter((p) => torsoSet.has(p.bone) && Math.abs(p.y - yAnchor) < 0.055 * H && p.z < 0);
    halfWidth = quantile(wPts.map((p) => Math.abs(p.x)), 0.85, 0.14 * H);

    // Enfonce légèrement la racine de ~2 cm dans la surface dorsale : zéro jour visible à 360° !
    wingAnchor = new T.Vector3(0, yAnchor, backZ + 0.018 * H);
    auraBoneName = boneIdxParNom.has("colonne") ? "colonne" : wingBoneName;
    const pCol = boneRestPos.get(auraBoneName) || new T.Vector3(0, H * 0.54, 0);
    auraAnchor = new T.Vector3(0, Math.max(pCol.y, H * 0.52), backZ * 0.15);
  } else {
    wingBoneName = boneIdxParNom.has("poitrail") ? "poitrail" : (boneIdxParNom.has("dos") ? "dos" : bones[0]?.userData?.nom);
    const pPoitrail = boneRestPos.get("poitrail") || new T.Vector3(0, H * 0.38, 0.02);
    const pDos = boneRestPos.get("dos") || new T.Vector3(0, H * 0.38, -0.05);

    // Mesure l'arrière exact de la tête et l'avant de la queue pour poser les ailes en plein milieu du garrot !
    const headMinZ = headPts.length ? quantile(headPts.map((p) => p.z), 0.03, pPoitrail.z + 0.06) : pPoitrail.z + 0.08;
    const tailPts = pts.filter((p) => p.bone === "queue1" || p.bone === "queue2");
    const tailMaxZ = tailPts.length ? quantile(tailPts.map((p) => p.z), 0.96, pDos.z - 0.14) : pDos.z - 0.16;

    const zIdeal = pPoitrail.z * 0.45 + pDos.z * 0.55;
    const zAnchor = Math.max(tailMaxZ + 0.075, Math.min(headMinZ - 0.032, zIdeal));

    const torsoSet = new Set(["poitrail", "dos"]);
    const topBand = pts.filter((p) => torsoSet.has(p.bone) && Math.abs(p.x) < 0.085 && Math.abs(p.z - zAnchor) < 0.065);
    const yDorsal = quantile(topBand.map((p) => p.y), 0.92, pPoitrail.y + 0.12);
    const wPts = pts.filter((p) => torsoSet.has(p.bone) && Math.abs(p.z - zAnchor) < 0.07 && p.y > pDos.y - 0.05);
    halfWidth = quantile(wPts.map((p) => Math.abs(p.x)), 0.85, 0.13);

    // Enfonce la racine de 2,5 cm dans la fourrure dorsale pour une greffe Pégase parfaite !
    wingAnchor = new T.Vector3(0, yDorsal - 0.025, zAnchor);
    auraBoneName = boneIdxParNom.has("dos") ? "dos" : wingBoneName;
    auraAnchor = new T.Vector3(0, H * 0.48, (pPoitrail.z + pDos.z) * 0.5);
  }

  const info = {
    quadrupede,
    H,
    halfWidth,
    wingBone: osParNom.get(wingBoneName) || bones[0],
    wingIbm: boneIbmParNom.get(wingBoneName) || new T.Matrix4(),
    wingAnchor,
    headBone: teteOs || bones[0],
    headIbm: boneIbmParNom.get(teteNom) || new T.Matrix4(),
    haloAnchor: new T.Vector3(headCtrX, headTopY + (quadrupede ? 0.075 : 0.065) * H, headCtrZ),
    auraBone: osParNom.get(auraBoneName) || bones[0],
    auraIbm: boneIbmParNom.get(auraBoneName) || new T.Matrix4(),
    auraAnchor,
  };
  personnage.userData.__anatomieOrnement = info;
  return info;
}

// ------------------------------------------------------------------ Ancrage d'un groupe sur un os en repère personnage
function attacherDansRepereHeros(T, bone, ibm, pointRepos) {
  const support = new T.Group();
  support.name = "ornement_support_3d";
  // Convertit (pointRepos, identité) depuis l'espace repos du héros vers l'espace local de l'os !
  const posLocal = pointRepos.clone().applyMatrix4(ibm);
  const p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3();
  ibm.decompose(p, q, s);
  support.position.copy(posLocal);
  support.quaternion.copy(q);
  bone.add(support);
  return support;
}

// ------------------------------------------------------------------ Géométrie 3D sculptée et galbée des ailes
function creerGeometrieAileSculptee(T, largeur, hauteur, rootYFrac, side, quadrupede) {
  // side = +1 (+X, aile gauche du héros / droite à l'écran), -1 (-X, aile droite du héros / gauche à l'écran)
  const segU = 10;
  const segV = 6;
  const vertsPerFace = (segU + 1) * (segV + 1);
  // Deux feuillets recto/verso légèrement écartés en épaisseur pour un vrai volume 3D même de profil !
  const positions = new Float32Array(vertsPerFace * 2 * 3);
  const uvs = new Float32Array(vertsPerFace * 2 * 2);
  const indices = [];

  // Sur quadrupède, place le pivot près du quart inférieur de l'aile
  // afin que toute l'envergure se déploie largement au-dessus et à l'extérieur des oreilles
  // sans jamais plonger dans les flancs ni toucher le sol (même sur les longues plumes astrales !).
  const pivotV = quadrupede ? Math.min(rootYFrac * 0.55, 0.24) : rootYFrac;
  const epaisseurBase = hauteur * 0.011;
  const galbeRecul = largeur * (quadrupede ? 0.24 : 0.22);
  const cambrure = largeur * 0.055;

  for (let face = 0; face < 2; face++) {
    const signeFace = face === 0 ? 1 : -1;
    const baseVtx = face * vertsPerFace;
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV; // 0 = bas, 1 = haut
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU; // 0 = racine dorsale, 1 = pointe externe
        const x = side * u * largeur;
        // Légère arche montante sur le bout de l'aile
        const y = (v - pivotV) * hauteur + Math.pow(u, 1.8) * hauteur * (quadrupede ? 0.07 : 0.03);
        // Galbe naturel vers l'arrière (-Z) + cambrure aérodynamique douce
        const zCentre = -galbeRecul * Math.pow(u, 1.45) + cambrure * Math.sin(v * Math.PI) * Math.sin(u * Math.PI * 0.85);
        const ep = epaisseurBase * (1 - 0.72 * u) * (0.45 + 0.55 * Math.sin(v * Math.PI));
        const z = zCentre + signeFace * ep;

        const idx = baseVtx + iv * (segU + 1) + iu;
        positions[idx * 3] = x;
        positions[idx * 3 + 1] = y;
        positions[idx * 3 + 2] = z;

        // UV : côté +X a sa racine sur uTex=0 ; côté -X a sa racine sur uTex=1.
        uvs[idx * 2] = side > 0 ? u : (1 - u);
        uvs[idx * 2 + 1] = v;
      }
    }

    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = baseVtx + iv * (segU + 1) + iu;
        const b = a + 1;
        const c = a + (segU + 1);
        const d = c + 1;
        const flip = (side < 0) !== (face === 1);
        if (!flip) {
          indices.push(a, b, d, a, d, c);
        } else {
          indices.push(a, d, b, a, c, d);
        }
      }
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new T.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ------------------------------------------------------------------ Construction de l'ornement 3D complet
const PALETTES_LUEUR = {
  phoenix: { couleur: 0xff8a1f, opacite: 0.24 },
  aurora: { couleur: 0x34f5c5, opacite: 0.22 },
  astral: { couleur: 0xffe484, opacite: 0.20 },
  copper: { couleur: 0x22d3ee, opacite: 0.08 },
  ink: null,
};

export async function attacherOrnement3D(T, personnage, spec, options = {}) {
  const url = resoudreUrlOrnement(spec, options.prefixUrl || "");
  if (!url) return null;

  const anatomie = mesurerAnatomie(T, personnage);
  if (!anatomie) return null;

  const kind = detecterTypeOrnement(spec);
  const img = await chargerImage(url);
  if (options.estAnnule?.()) return null;

  const aDisposerGeo = [];
  const aDisposerMat = [];
  const aDisposerTex = [];
  const racines = [];

  let aileG = null, aileD = null;
  let haloGrp = null;
  let auraAnneaux = [];

  const { quadrupede, H, halfWidth } = anatomie;

  if (kind === "electric") {
    const tex = new T.Texture(img);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    aDisposerTex.push(tex);

    const support = attacherDansRepereHeros(T, anatomie.auraBone, anatomie.auraIbm, anatomie.auraAnchor);
    racines.push(support);

    const diam = quadrupede ? H * 1.18 : H * 1.12;
    const geo = new T.PlaneGeometry(diam, diam);
    aDisposerGeo.push(geo);

    const configs = [
      { rx: 0.06, ry: 0.0, opacite: 0.94, vitesse: 1.45, echelle: 1.0, additif: false },
      { rx: 0.26, ry: 1.05, opacite: 0.72, vitesse: -2.05, echelle: 0.94, additif: false },
      { rx: 1.32, ry: 0.35, opacite: 0.56, vitesse: 2.55, echelle: 0.88, additif: true },
    ];

    for (const cfg of configs) {
      const mat = new T.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: cfg.opacite,
        alphaTest: 0.05,
        depthWrite: false,
        side: T.DoubleSide,
        blending: cfg.additif ? T.AdditiveBlending : T.NormalBlending,
      });
      aDisposerMat.push(mat);
      const tilt = new T.Group();
      tilt.rotation.set(cfg.rx, cfg.ry, 0);
      const mesh = new T.Mesh(geo, mat);
      mesh.scale.setScalar(cfg.echelle);
      mesh.frustumCulled = false;
      mesh.renderOrder = 3;
      tilt.add(mesh);
      support.add(tilt);
      auraAnneaux.push({ mesh, tilt, baseScale: cfg.echelle, vitesse: cfg.vitesse, baseOpacity: cfg.opacite });
    }
  } else {
    // Ailes 3D sculptées (ink, copper, phoenix, aurora, astral)
    const decoupe = decouperAiles(img, kind);
    const texPos = new T.CanvasTexture(decoupe.canvasPosX);
    const texNeg = new T.CanvasTexture(decoupe.canvasNegX);
    for (const tx of [texPos, texNeg]) {
      tx.colorSpace = T.SRGBColorSpace;
      tx.anisotropy = 4;
      tx.needsUpdate = true;
      aDisposerTex.push(tx);
    }

    const supportAiles = attacherDansRepereHeros(T, anatomie.wingBone, anatomie.wingIbm, anatomie.wingAnchor);
    racines.push(supportAiles);

    // Taille harmonisée automatiquement à la carrure du héros (fin, standard, colosse Atlas, chiot Ollie, renard Toby).
    // Sur quadrupède, envergure Pégase généreuse pour encadrer fièrement la tête et les oreilles vues de face.
    const bonusCarrure = quadrupede ? 0 : Math.max(0, Math.min(0.08, halfWidth / H - 0.095)) * 1.4;
    const scaleBoost = kind === "copper" ? 0.96 : kind === "phoenix" || kind === "aurora" ? 1.06 : 1.02;
    const wingH = H * (quadrupede ? 0.86 : 0.74 + bonusCarrure) * scaleBoost;
    const wingW = wingH * decoupe.aspect * (quadrupede ? 1.08 : 1.0);
    const ecartX = quadrupede
      ? Math.min(halfWidth * 0.42, 0.056)
      : Math.min(halfWidth * 0.32, 0.052 * H);

    const creerCote = (side, tex) => {
      // Double groupe pour une articulation 3D propre : balayage arrière (Y) -> battement/dièdre (Z) -> légère inclinaison (X)
      const pivotSweep = new T.Group();
      pivotSweep.position.set(side * ecartX, 0, 0);
      const pivotLift = new T.Group();
      pivotSweep.add(pivotLift);

      const geo = creerGeometrieAileSculptee(T, wingW, wingH, decoupe.rootYFrac, side, quadrupede);
      aDisposerGeo.push(geo);

      const mat = new T.MeshBasicMaterial({
        map: tex,
        side: T.DoubleSide,
        alphaTest: 0.14,
        transparent: true,
        depthWrite: true,
      });
      aDisposerMat.push(mat);

      const mesh = new T.Mesh(geo, mat);
      mesh.frustumCulled = false;
      pivotLift.add(mesh);

      // Lueur douce optionnelle pour Phénix, Aurore boréale et Halo astral
      const lueur = PALETTES_LUEUR[kind];
      if (lueur) {
        const matLueur = new T.MeshBasicMaterial({
          map: tex,
          color: lueur.couleur,
          side: T.DoubleSide,
          transparent: true,
          opacity: lueur.opacite,
          depthWrite: false,
          blending: T.AdditiveBlending,
        });
        aDisposerMat.push(matLueur);
        const meshLueur = new T.Mesh(geo, matLueur);
        meshLueur.scale.set(1.03, 1.03, 1.03);
        meshLueur.frustumCulled = false;
        meshLueur.renderOrder = 2;
        pivotLift.add(meshLueur);
      }

      supportAiles.add(pivotSweep);
      return { sweep: pivotSweep, lift: pivotLift, side };
    };

    aileG = creerCote(+1, texPos);
    aileD = creerCote(-1, texNeg);

    // Halo astral 3D doré véritablement volumétrique au-dessus du crâne (`tete`)
    if (kind === "astral") {
      const supportHalo = attacherDansRepereHeros(T, anatomie.headBone, anatomie.headIbm, anatomie.haloAnchor);
      racines.push(supportHalo);

      haloGrp = new T.Group();
      const rayon = quadrupede ? H * 0.205 : H * 0.15;
      const tube = rayon * 0.125;

      const geoAnneau = new T.TorusGeometry(rayon, tube, 12, 48);
      geoAnneau.rotateX(Math.PI / 2);
      geoAnneau.scale(1, 0.56, 1);
      aDisposerGeo.push(geoAnneau);

      const matAnneau = new T.MeshBasicMaterial({ map: obtenirTextureHalo(T) });
      aDisposerMat.push(matAnneau);
      const meshAnneau = new T.Mesh(geoAnneau, matAnneau);
      meshAnneau.frustumCulled = false;
      haloGrp.add(meshAnneau);

      // Contour encré BD fin autour du halo
      const geoContour = new T.TorusGeometry(rayon, tube * 1.24, 10, 48);
      geoContour.rotateX(Math.PI / 2);
      geoContour.scale(1, 0.56, 1);
      aDisposerGeo.push(geoContour);
      const matContour = new T.MeshBasicMaterial({ color: 0x1b1410, side: T.BackSide });
      aDisposerMat.push(matContour);
      const meshContour = new T.Mesh(geoContour, matContour);
      meshContour.frustumCulled = false;
      haloGrp.add(meshContour);

      // Aura dorée radiale douce
      const geoLueur = new T.PlaneGeometry(rayon * 2.9, rayon * 2.9);
      geoLueur.rotateX(-Math.PI / 2);
      aDisposerGeo.push(geoLueur);
      const matLueur = new T.MeshBasicMaterial({
        map: obtenirTextureHaloLueur(T),
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
      });
      aDisposerMat.push(matLueur);
      const meshLueur = new T.Mesh(geoLueur, matLueur);
      meshLueur.frustumCulled = false;
      meshLueur.renderOrder = 2;
      haloGrp.add(meshLueur);

      supportHalo.add(haloGrp);
    }
  }

  // Paramètres de battement fluide lissés entre les animations
  let curSweep = quadrupede ? 0.26 : 0.36;
  let curLift = quadrupede ? 0.16 : 0.05;
  let curPitch = quadrupede ? 0.15 : 0.06;
  let temps = 0;

  const obtenirCibles = (anim, t) => {
    const a = (anim || "repos").toLowerCase();
    const kCuivre = kind === "copper" ? 0.72 : 1.0;

    if (quadrupede) {
      if (a === "glissade" || a === "esquive") {
        return {
          sweep: 0.62 + 0.05 * Math.sin(t * 9.0) * kCuivre,
          lift: 0.42 + 0.05 * Math.cos(t * 9.0) * kCuivre,
          pitch: 0.22,
        };
      }
      if (a === "saut") {
        return {
          sweep: 0.20 + 0.14 * Math.sin(t * 11.5) * kCuivre,
          lift: 0.26 + 0.34 * Math.sin(t * 11.5) * kCuivre,
          pitch: 0.10,
        };
      }
      if (a === "course") {
        return {
          sweep: 0.34 + 0.12 * Math.cos(t * 10.2) * kCuivre,
          lift: 0.22 + 0.28 * Math.sin(t * 10.2) * kCuivre,
          pitch: 0.16,
        };
      }
      if (a === "trot" || a === "marche") {
        return {
          sweep: 0.30 + 0.09 * Math.cos(t * 6.2) * kCuivre,
          lift: 0.19 + 0.16 * Math.sin(t * 6.2) * kCuivre,
          pitch: 0.15,
        };
      }
      if (a === "victoire" || a === "attaque") {
        return {
          sweep: 0.22 + 0.13 * Math.cos(t * 12.0) * kCuivre,
          lift: 0.26 + 0.30 * Math.sin(t * 12.0) * kCuivre,
          pitch: 0.10,
        };
      }
      // repos (Pégase ouvert et héroïque : encadre largement la tête et les oreilles !)
      return {
        sweep: 0.26 + 0.07 * Math.sin(t * 2.5) * kCuivre,
        lift: 0.16 + 0.08 * Math.sin(t * 2.5 - 0.5) * kCuivre,
        pitch: 0.15,
      };
    }

    // Bipèdes
    if (a === "glissade" || a === "esquive") {
      return {
        sweep: 0.80 + 0.06 * Math.sin(t * 8.5) * kCuivre,
        lift: -0.03 + 0.04 * Math.cos(t * 8.5) * kCuivre,
        pitch: 0.14,
      };
    }
    if (a === "saut") {
      return {
        sweep: 0.26 + 0.26 * Math.sin(t * 11.0) * kCuivre,
        lift: 0.16 + 0.14 * Math.sin(t * 11.0 - 0.4) * kCuivre,
        pitch: 0.04,
      };
    }
    if (a === "course") {
      return {
        sweep: 0.48 + 0.20 * Math.sin(t * 9.6) * kCuivre,
        lift: 0.06 + 0.09 * Math.cos(t * 9.6) * kCuivre,
        pitch: 0.10,
      };
    }
    if (a === "trot" || a === "marche") {
      return {
        sweep: 0.42 + 0.12 * Math.sin(t * 5.2) * kCuivre,
        lift: 0.05 + 0.05 * Math.cos(t * 5.2) * kCuivre,
        pitch: 0.08,
      };
    }
    if (a === "victoire" || a === "attaque") {
      return {
        sweep: 0.28 + 0.24 * Math.sin(t * 10.5) * kCuivre,
        lift: 0.14 + 0.11 * Math.cos(t * 10.5) * kCuivre,
        pitch: 0.05,
      };
    }
    // repos
    return {
      sweep: 0.36 + 0.08 * Math.sin(t * 2.3) * kCuivre,
      lift: 0.05 + 0.04 * Math.sin(t * 2.3 - 0.6) * kCuivre,
      pitch: 0.06,
    };
  };

  const appliquer = (dt, animName = "repos", reduced = false) => {
    if (!reduced) temps += Math.min(dt || 0, 0.1);
    const t = reduced ? 0 : temps;

    if (aileG && aileD) {
      const cibles = obtenirCibles(animName, t);
      const lissage = dt > 0 ? Math.min(1, dt * 11) : 1;
      curSweep += (cibles.sweep - curSweep) * lissage;
      curLift += (cibles.lift - curLift) * lissage;
      curPitch += (cibles.pitch - curPitch) * lissage;

      for (const aile of [aileG, aileD]) {
        aile.sweep.rotation.y = aile.side * curSweep;
        aile.lift.rotation.z = aile.side * curLift;
        aile.lift.rotation.x = curPitch;
      }
    }

    if (haloGrp) {
      haloGrp.position.y = reduced ? 0 : Math.sin(t * 2.6) * (H * 0.014);
      haloGrp.rotation.y = t * 0.9;
      haloGrp.rotation.z = reduced ? 0.05 : 0.06 * Math.sin(t * 1.7);
      haloGrp.rotation.x = reduced ? -0.05 : -0.05 + 0.04 * Math.cos(t * 1.9);
    }

    if (auraAnneaux.length) {
      for (let i = 0; i < auraAnneaux.length; i++) {
        const a = auraAnneaux[i];
        a.mesh.rotation.z = t * a.vitesse;
        const pulse = reduced ? 1 : 1 + 0.045 * Math.sin(t * 6.5 + i * 2.1);
        a.mesh.scale.setScalar(a.baseScale * pulse);
        if (!reduced) {
          a.mesh.material.opacity = a.baseOpacity * (0.88 + 0.12 * Math.sin(t * 13.0 + i * 1.7));
        }
      }
    }
  };

  // Pose initiale immédiate avant le premier rendu
  appliquer(0, "repos", false);

  return {
    kind,
    url,
    quadrupede,
    update: appliquer,
    dispose() {
      for (const r of racines) r.removeFromParent();
      for (const g of aDisposerGeo) g.dispose();
      for (const m of aDisposerMat) m.dispose();
      for (const tx of aDisposerTex) tx.dispose();
    },
  };
}
