import { layoutSignText, drawSignText } from "./sign-text.mjs";
import { GROUND_Y, HIGH_Y, BIOMES } from "./engine.mjs";
import { PAPER_HERO_SIDE, STRIDE_TILE, paperPose, getPaperHero, paperFrame, hitVisibility, runnerShadowHeight } from "./paper-hero.mjs";

import { getGroundTile, visibleTrackFloor, jumpCameraOffset } from "./scenery.mjs";

let THREE;

function buildHeroMesh3D(charId, cosmeticsSet) {
  if (typeof window !== "undefined" && window.Heros3D && window.Heros3D.wordRun) {
    return window.Heros3D.wordRun(THREE, charId, cosmeticsSet, buildPaperHeroMesh3D, getPaperHero);
  }
  return buildPaperHeroMesh3D(charId, cosmeticsSet);
}

function buildPaperHeroMesh3D(charId, cosmeticsSet) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const standeeH = PAPER_HERO_SIDE / 48;
  const frames = getPaperHero(charId);
  const textures = new Map();
  const material = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .12, side: THREE.DoubleSide, forceSinglePass: true });
  const standee = new THREE.Mesh(new THREE.PlaneGeometry(standeeH, standeeH), material);
  body.add(standee);


  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(18 / 48, 22),
    new THREE.MeshBasicMaterial({ color: "#0e1526", transparent: true, opacity: 0.36, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;
  root.add(shadowDisc);

  // Optional accessories stay anchored to the selected pose.
  let crownMesh = null;
  if (cosmeticsSet.has("crown")) {
    const goldMat = new THREE.MeshStandardMaterial({ color: "#f2b53a", roughness: 0.35, metalness: 0.45 });
    crownMesh = new THREE.Group();
    crownMesh.position.set(0, standeeH + 0.24, 0.05);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.14, 14), goldMat);
    crownMesh.add(band);
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.16, 6), goldMat);
      spike.position.set(Math.cos(a) * 0.165, 0.11, Math.sin(a) * 0.165);
      crownMesh.add(spike);
    }
    const ruby = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      new THREE.MeshStandardMaterial({ color: "#ff6b6b", emissive: "#e11d48", emissiveIntensity: 0.4, roughness: 0.15 })
    );
    ruby.position.set(0, 0, 0.21);
    crownMesh.add(ruby);
    body.add(crownMesh);
  }

  let wingsL = null;
  let wingsR = null;
  if (cosmeticsSet.has("wings")) {
    const wingMat = new THREE.MeshStandardMaterial({
      color: "#fde68a", emissive: "#f2b53a", emissiveIntensity: 0.35, roughness: 0.22, metalness: 0.45,
    });
    const makeWing = (side) => {
      const g = new THREE.Group();
      g.position.set(side * 0.22, standeeH * 0.62 + 0.15, -0.10);
      const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.04), wingMat);
      blade1.position.set(side * 0.28, 0.14, -0.05);
      blade1.rotation.z = side * 0.34;
      const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.13, 0.04), wingMat);
      blade2.position.set(side * 0.22, -0.02, -0.04);
      blade2.rotation.z = side * 0.12;
      g.add(blade1, blade2);
      body.add(g);
      return g;
    };
    wingsL = makeWing(-1);
    wingsR = makeWing(1);
  }

  // English Quest Cyan 3D Energy Shield Bubble (depthWrite: false so hero inside stays 100% crisp!)
  const shieldOrb = new THREE.Mesh(
    new THREE.SphereGeometry(1.06, 22, 16),
    new THREE.MeshStandardMaterial({
      color: "#3ec6e8", emissive: "#1696b5", emissiveIntensity: 0.45,
      transparent: true, opacity: 0.22, depthWrite: false, roughness: 0.14, metalness: 0.15,
    })
  );
  shieldOrb.renderOrder = 3;
  shieldOrb.position.y = standeeH * 0.54 + 0.10;
  shieldOrb.visible = false;
  root.add(shieldOrb);

  // Star Invincible Radiant Aura
  const starAura = new THREE.Mesh(
    new THREE.TorusGeometry(0.98, 0.05, 10, 28),
    new THREE.MeshBasicMaterial({ color: "#f2b53a", transparent: true, opacity: 0.8, depthWrite: false })
  );
  starAura.renderOrder = 2;
  starAura.position.y = standeeH * 0.56 + 0.10;
  starAura.visible = false;
  root.add(starAura);

  function setPose(pose, cycle, visibility) {
    const frame = paperFrame(frames, pose, cycle);
    standee.visible = frame.ready;
    if (!frame.ready) return;
    const image = frame.image;
    let texture = textures.get(image);
    if (!texture) {
      texture = new THREE.Texture(image);
      texture.colorSpace = THREE.SRGBColorSpace;
      if (frame.index != null) texture.repeat.set(STRIDE_TILE / image.naturalWidth, STRIDE_TILE / image.naturalHeight);
      texture.needsUpdate = true;
      textures.set(image, texture);
    }
    if (frame.index != null) {
      texture.offset.set(frame.sx / image.naturalWidth, 1 - (frame.sy + STRIDE_TILE) / image.naturalHeight);
    }
    if (!material.map) material.needsUpdate = true;
    material.map = texture;
    material.opacity = visibility;
    const height = standeeH;
    standee.position.y = (frame.foot - 0.5) * height;
    if (crownMesh) crownMesh.position.set(frame.headX * height, frame.height * height, 0.05);
    if (wingsL && wingsR) wingsL.position.y = wingsR.position.y = frame.height * height * 0.58;
    shieldOrb.position.y = starAura.position.y = frame.height * height * 0.5;
  }

  function disposeTextures() {
    for (const texture of textures.values()) texture.dispose();
    textures.clear();
  }
  return { root, body, setPose, disposeTextures, shadowDisc, wingsL, wingsR, shieldOrb, starAura };
}

// ---------- Comic-Inked Procedural Textures matching English Quest's Halftone Aesthetic ----------
function makeCanvasTexture(w, h, drawFn, repeat = false) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  drawFn(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  return tex;
}

// Comic stone coping / brass-trimmed top deck texture
function makeCopingTex(topHex) {
  return makeCanvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = topHex;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(255,255,255,0.25)";
    g.fillRect(0, 0, w, 18);
    g.strokeStyle = "rgba(14, 21, 38, 0.45)";
    g.lineWidth = 4;
    for (let x = 0; x < w; x += 64) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
    }
    g.fillStyle = "rgba(14, 21, 38, 0.24)";
    g.fillRect(0, h - 14, w, 14);
  }, true);
}

export async function createRenderer3D(glCanvas, fxCanvas, context) {
  THREE ??= await import("./vendor/three.module.js");
  if (context.isContextLost()) throw new Error("Contexte graphique perdu");
  const U = 1 / 48;
  const wx = (x) => x * U;
  const wy = (y) => (GROUND_Y - y) * U;
  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, context, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
  const scene = new THREE.Scene();
  renderer.setClearColor(0x000000, 0);
  scene.fog = new THREE.Fog("#151e34", 34, 86);

  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.5, 130);

  const hemiLight = new THREE.HemisphereLight("#fff8e8", "#203454", 1.05);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight("#fff3d1", 1.5);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 48;
  sunLight.shadow.camera.left = -18;
  sunLight.shadow.camera.right = 18;
  sunLight.shadow.camera.top = 14;
  sunLight.shadow.camera.bottom = -10;
  sunLight.shadow.bias = -0.0008;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // ---------- Comic-Inked Procedural Textures ----------
  const woodTex = makeCanvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = "#9e5a2b";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#0e1526";
    g.lineWidth = 6;
    g.strokeRect(3, 3, w - 6, h - 6);
    for (let y = 32; y < h; y += 32) {
      g.fillStyle = "rgba(14,21,38,0.28)";
      g.fillRect(0, y, w, 3);
    }
  }, true);

  const crumbleTex = makeCanvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = "#7a4927";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#0e1526";
    g.lineWidth = 7;
    g.strokeRect(3, 3, w - 6, h - 6);
    g.beginPath();
    g.moveTo(45, 0); g.lineTo(65, 58); g.lineTo(42, 128);
    g.moveTo(165, 0); g.lineTo(148, 70); g.lineTo(182, 128);
    g.stroke();
  }, true);

  const goldTrimTex = makeCanvasTexture(256, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, "#ffe48f");
    gr.addColorStop(0.5, "#f2b53a");
    gr.addColorStop(1, "#c98a12");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#0e1526";
    g.lineWidth = 8;
    g.strokeRect(4, 4, w - 8, h - 8);
  }, true);

  const boostTex = makeCanvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = "#0e1526";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#3ec6e8";
    for (let x = 10; x < w; x += 62) {
      g.beginPath();
      g.moveTo(x, 16); g.lineTo(x + 28, 16); g.lineTo(x + 50, h / 2);
      g.lineTo(x + 28, h - 16); g.lineTo(x, h - 16); g.lineTo(x + 22, h / 2);
      g.closePath(); g.fill();
    }
  }, true);

  const qBlockActiveTex = makeCanvasTexture(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, "#ffe27a");
    gr.addColorStop(1, "#e59e1c");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#0e1526";
    g.lineWidth = 16;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = "#0e1526";
    for (const [rx, ry] of [[32, 32], [w - 32, 32], [32, h - 32], [w - 32, h - 32]]) {
      g.beginPath(); g.arc(rx, ry, 9, 0, Math.PI * 2); g.fill();
    }
    g.font = "900 154px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#0e1526";
    g.fillText("?", w / 2 + 6, h / 2 + 12);
    g.fillStyle = "#ffffff";
    g.fillText("?", w / 2, h / 2 + 4);
  });

  const qBlockUsedTex = makeCanvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = "#334155";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#0e1526";
    g.lineWidth = 16;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.font = "900 112px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "rgba(255,255,255,0.34)";
    g.fillText("✓", w / 2, h / 2 + 6);
  });

  const archStripeTex = makeCanvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = "#ff6b6b";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff5d6";
    for (let x = -128; x < w + 128; x += 64) {
      g.beginPath();
      g.moveTo(x, 0); g.lineTo(x + 30, 0); g.lineTo(x - 10, h); g.lineTo(x - 40, h);
      g.closePath(); g.fill();
    }
    g.strokeStyle = "#0e1526";
    g.lineWidth = 10;
    g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = "#0e1526";
    g.beginPath(); g.arc(w / 2, h / 2, 34, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#f2b53a";
    g.font = "900 44px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("↓", w / 2, h / 2 + 2);
  });

  const letterTexCache = new Map();
  function getLetterTex(ch, glow) {
    const key = ch + ":" + (glow ? 1 : 0);
    if (letterTexCache.has(key)) return letterTexCache.get(key);
    const tex = makeCanvasTexture(256, 256, (g, w, h) => {
      g.fillStyle = glow ? "#5bd39a" : "#f2b53a";
      g.fillRect(0, 0, w, h);
      g.fillStyle = glow ? "#eefdf5" : "#fff9e6";
      g.beginPath(); g.arc(w / 2, h / 2, 102, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#0e1526";
      g.lineWidth = 16;
      g.beginPath(); g.arc(w / 2, h / 2, 114, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#0e1526";
      g.font = "950 144px system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(ch, w / 2, h / 2 + 8);
    });
    letterTexCache.set(key, tex);
    return tex;
  }

  function getCrestTex(label, isRiddle, choiceIndex, eliminated, hovered) {
    const tex = makeCanvasTexture(512, 128, (g, w, h) => {
      // Use the same ink, cream paper and lane badges as the flat renderer.
      g.fillStyle = eliminated ? "#aaa18d" : hovered ? "#58d8bd" : isRiddle ? "#f5bc38" : "#ffdb6e";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#fff9e8";
      g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 22); g.fill();

      g.fillStyle = isRiddle ? "#f2a922" : "#2fa89d";
      g.beginPath(); g.arc(58, h / 2, 30, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#172a36";
      g.lineWidth = hovered ? 7 : 4;
      g.stroke();
      g.fillStyle = "#0e1526";
      g.font = "900 30px system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(eliminated ? "×" : choiceIndex === 0 ? "▲" : choiceIndex === 1 ? "◆" : "▼", 58, h / 2 + 2);

      const layout = layoutSignText(g, label, w - 120, 46);
      g.fillStyle = eliminated ? "#5c5649" : "#172a36";
      drawSignText(g, layout, 95 + (w - 120) / 2, h / 2 + 1);
      if (eliminated) {
        g.strokeStyle = "#ff6b6b";
        g.lineWidth = 8;
        g.beginPath(); g.moveTo(106, h / 2); g.lineTo(w - 28, h / 2); g.stroke();
      }
    });
    return tex;
  }

  const biomeMats = BIOMES.map(b => ({
    dirt: new THREE.MeshStandardMaterial({ map: makeCanvasTexture(192, 96, g => g.drawImage(getGroundTile(b), 0, 0), true), roughness: 0.8 }),
    grass: new THREE.MeshStandardMaterial({ map: makeCopingTex(b.grass), roughness: 0.48, metalness: 0.08 }),
  }));

  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.62 });
  const crumbleMat = new THREE.MeshStandardMaterial({ map: crumbleTex, roughness: 0.78 });
  const elevatorMat = new THREE.MeshStandardMaterial({ color: "#1d2944", roughness: 0.28, metalness: 0.6 });
  const elevatorGlowMat = new THREE.MeshStandardMaterial({ color: "#3ec6e8", emissive: "#1696b5", emissiveIntensity: 0.9 });
  const bouncyCapMat = new THREE.MeshStandardMaterial({ color: "#ff6b6b", roughness: 0.3, metalness: 0.08 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ map: goldTrimTex, roughness: 0.26, metalness: 0.45 });
  const boostMat = new THREE.MeshStandardMaterial({ map: boostTex, emissive: "#1696b5", emissiveIntensity: 0.4, roughness: 0.24 });
  const qActiveMat = new THREE.MeshStandardMaterial({ map: qBlockActiveTex, roughness: 0.26, metalness: 0.3 });
  const qUsedMat = new THREE.MeshStandardMaterial({ map: qBlockUsedTex, roughness: 0.65, metalness: 0.12 });
  const coinMat = new THREE.MeshStandardMaterial({ color: "#f2b53a", emissive: "#9a6700", emissiveIntensity: 0.28, roughness: 0.18, metalness: 0.72 });
  const goldSideMat = new THREE.MeshStandardMaterial({ color: "#f2b53a", roughness: 0.25, metalness: 0.55 });
  const archMat = new THREE.MeshStandardMaterial({ map: archStripeTex, roughness: 0.42 });

  // The full-height panorama paints the horizon right down to the platform rim.
  let activeBiomeIdx = -1;
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const groundGroup = new THREE.Group();
  worldGroup.add(groundGroup);
  const ledgeMap = new Map();
  const propMap = new Map();
  const enemyMap = new Map();
  const itemMap = new Map();

  const particlePool = [];
  const particleGeo = new THREE.OctahedronGeometry(0.14, 0);
  for (let i = 0; i < 140; i++) {
    const pm = new THREE.Mesh(particleGeo, new THREE.MeshBasicMaterial({ color: "#f2b53a" }));
    pm.visible = false;
    worldGroup.add(pm);
    particlePool.push(pm);
  }

  let heroObj = null;
  let heroSignature = "";

  function syncHeroMesh(state) {
    const sig = state.character + "|" + Array.from(state.cosmetics || []).sort().join(",");
    if (sig === heroSignature && heroObj) return;
    if (heroObj) {
      heroObj.disposeTextures();
      removeActor(heroObj.root);
    }
    heroObj = buildHeroMesh3D(state.character, state.cosmetics);
    worldGroup.add(heroObj.root);
    heroSignature = sig;
  }

  function buildLedgeMesh(pl, biomeIdx) {
    const g = new THREE.Group();
    const w = pl.w * U;
    const h = 0.26;
    const d = 1.25;
    const isChoice = pl.kind === "choice-high" || pl.kind === "choice-mid";

    if (pl.kind === "bouncy") {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.52, w * 0.48, 0.46, 16), bouncyCapMat);
      cap.scale.set(1, 1, 0.65);
      cap.position.set(w / 2, -0.22, 0);
      cap.castShadow = true;
      g.add(cap);
      const spotMat = new THREE.MeshStandardMaterial({ color: "#fff8e8", roughness: 0.35 });
      for (let i = 0; i < 3; i++) {
        const sp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), spotMat);
        sp.scale.set(1.2, 0.45, 1.0);
        sp.position.set(w * (0.25 + i * 0.25), -0.02, 0.25);
        g.add(sp);
      }
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.48, 12), spotMat);
      stem.position.set(w / 2, -0.64, 0);
      g.add(stem);
    } else if (pl.kind === "moving-v" || pl.kind === "moving-h") {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 0.36, d), elevatorMat);
      deck.position.set(w / 2, -0.18, 0);
      deck.castShadow = true;
      g.add(deck);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.1, d + 0.08), elevatorGlowMat);
      trim.position.set(w / 2, -0.04, 0);
      g.add(trim);
    } else if (pl.kind === "crumble") {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 0.38, d), crumbleMat);
      deck.position.set(w / 2, -0.19, 0);
      deck.castShadow = true;
      g.add(deck);
    } else {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), isChoice ? goldTrimMat : woodMat);
      plank.position.set(w / 2, -h / 2, 0);
      plank.castShadow = true;
      plank.receiveShadow = true;
      g.add(plank);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.1, 0.14, d + 0.12),
        isChoice ? new THREE.MeshStandardMaterial({ color: "#ffe48f", roughness: 0.25, metalness: 0.4 }) : biomeMats[biomeIdx % BIOMES.length].grass
      );
      cap.position.set(w / 2, -0.05, 0);
      cap.receiveShadow = true;
      g.add(cap);
    }

    g.position.set(wx(pl.x), wy(pl.y), 0);
    return g;
  }

  function buildPropMesh(pr) {
    const g = new THREE.Group();
    if (pr.type === "spring") {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.16, 14), new THREE.MeshStandardMaterial({ color: "#1d2944", metalness: 0.55, roughness: 0.28 }));
      base.position.y = 0.08;
      g.add(base);

      const pts = [];
      for (let i = 0; i <= 28; i++) {
        const f = i / 28;
        const a = f * Math.PI * 6;
        pts.push(new THREE.Vector3(Math.cos(a) * 0.22, 0.14 + f * 0.36, Math.sin(a) * 0.22));
      }
      const coil = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.045, 7, false),
        new THREE.MeshStandardMaterial({ color: "#e2e8f0", metalness: 0.8, roughness: 0.18 })
      );
      g.add(coil);
      g.userData.coil = coil;

      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.45, 0.18, 16), new THREE.MeshStandardMaterial({ color: "#ff6b6b", roughness: 0.25, metalness: 0.15 }));
      pad.position.y = 0.55;
      g.add(pad);
      g.userData.pad = pad;
      g.position.set(wx(pr.x), wy(pr.y), 0);
    } else if (pr.type === "boostpad") {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.12, 1.4), boostMat);
      strip.position.y = 0.05;
      g.add(strip);
      g.position.set(wx(pr.x), wy(pr.y), 0);
    } else if (pr.type === "qblock") {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.92), qActiveMat);
      cube.castShadow = true;
      g.add(cube);
      g.userData.cube = cube;
      g.position.set(wx(pr.x), wy(pr.y), 0);
    } else if (pr.type === "arch") {
      const postMat = new THREE.MeshStandardMaterial({ color: "#1d2944", roughness: 0.6 });
      const postH = (GROUND_Y - (pr.y + 8)) * U;
      for (const zOff of [-0.68, 0.68]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, postH, 10), postMat);
        post.position.set(0, -postH / 2 - 0.15, zOff);
        g.add(post);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.74, 1.56), archMat);
      beam.position.y = -0.36;
      g.add(beam);
      g.position.set(wx(pr.x), wy(pr.y), 0);
    } else if (pr.type === "gate") {
      const h = pr.h * U;
      const pilMat = new THREE.MeshStandardMaterial({ color: "#f2b53a", roughness: 0.22, metalness: 0.62 });
      for (const zOff of [-0.95, 0.95]) {
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, h, 12), pilMat);
        pil.position.set(0, h / 2, zOff);
        g.add(pil);
      }
      const archTop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 2.38), pilMat);
      archTop.position.set(0, h + 0.18, 0);
      g.add(archTop);
      const starOrb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.44, 0),
        new THREE.MeshStandardMaterial({ color: "#ffe27a", emissive: "#f2b53a", emissiveIntensity: 0.85, roughness: 0.15 })
      );
      starOrb.position.set(0, h + 0.86, 0);
      g.add(starOrb);
      g.userData.starOrb = starOrb;

      const curtain = new THREE.Mesh(
        new THREE.PlaneGeometry(0.45, h),
        new THREE.MeshBasicMaterial({ color: "#3ec6e8", transparent: true, opacity: 0.42, side: THREE.DoubleSide })
      );
      curtain.rotation.y = Math.PI / 2;
      curtain.position.set(0, h / 2, 0);
      g.add(curtain);
      g.userData.curtain = curtain;
      g.position.set(wx(pr.x), wy(GROUND_Y), 0);
    }
    return g;
  }

  function buildEnemyMesh(kind) {
    const g = new THREE.Group();
    const whiteM = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.22 });
    const darkM = new THREE.MeshStandardMaterial({ color: "#0e1526", roughness: 0.28 });

    if (kind === "crab") {
      const shellM = new THREE.MeshStandardMaterial({ color: "#3ec6e8", roughness: 0.28, metalness: 0.18 });
      const bodyM = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), shellM);
      bodyM.scale.set(1.15, 0.72, 0.92);
      bodyM.position.y = 0.34;
      g.add(bodyM);
      for (const s of [-1, 1]) {
        const claw = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), shellM);
        claw.position.set(s * 0.42, 0.58, 0.12);
        g.add(claw);
      }
    } else if (kind === "hopper") {
      const slimeM = new THREE.MeshStandardMaterial({ color: "#8b5cf6", roughness: 0.18, metalness: 0.1 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65), slimeM);
      dome.position.y = 0.12;
      dome.scale.set(1.1, 1.18, 1.0);
      g.add(dome);
      const spotM = new THREE.MeshStandardMaterial({ color: "#f2b53a", roughness: 0.3 });
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), spotM);
      s1.position.set(-0.18, 0.48, 0.22);
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), spotM);
      s2.position.set(0.2, 0.44, 0.24);
      g.add(s1, s2);
    } else if (kind === "flyer") {
      const yellowM = new THREE.MeshStandardMaterial({ color: "#f2b53a", roughness: 0.25, metalness: 0.35 });
      const bodyM = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), yellowM);
      bodyM.scale.set(1.25, 0.82, 0.88);
      bodyM.position.y = 0.38;
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 14), darkM);
      stripe.rotation.z = Math.PI / 2;
      stripe.position.set(-0.08, 0.38, 0);
      g.add(bodyM, stripe);

      const wingM = new THREE.MeshStandardMaterial({ color: "#eef2f8", transparent: true, opacity: 0.72, roughness: 0.1 });
      const wL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.24), wingM);
      wL.position.set(0, 0.72, 0.28);
      const wR = wL.clone();
      wR.position.z = -0.28;
      g.add(wL, wR);
      g.userData.wings = [wL, wR];
    } else if (kind === "roller") {
      const brassM = new THREE.MeshStandardMaterial({ color: "#d97706", roughness: 0.22, metalness: 0.65 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), brassM);
      dome.position.y = 0.16;
      g.add(dome);
      const keyG = new THREE.Group();
      keyG.position.y = 0.68;
      keyG.add(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.036, 8, 14), coinMat));
      g.add(keyG);
      g.userData.windKey = keyG;
    } else if (kind === "spiker") {
      const redM = new THREE.MeshStandardMaterial({ color: "#ff6b6b", roughness: 0.3, metalness: 0.2 });
      const metalM = new THREE.MeshStandardMaterial({ color: "#eef2f8", roughness: 0.15, metalness: 0.85 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), redM);
      dome.position.y = 0.14;
      g.add(dome);
      for (const [sx, sy, sz, rz] of [[0, 0.72, 0, 0], [-0.26, 0.58, 0, 0.45], [0.26, 0.58, 0, -0.45], [0, 0.58, 0.24, 0]]) {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.32, 8), metalM);
        sp.position.set(sx, sy, sz);
        sp.rotation.z = rz;
        g.add(sp);
      }
    } else {
      const impM = new THREE.MeshStandardMaterial({ color: "#3ec6e8", roughness: 0.3, emissive: "#1696b5", emissiveIntensity: 0.25 });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), impM);
      orb.position.y = 0.42;
      g.add(orb);
      for (const s of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.26, 8), coinMat);
        horn.position.set(s * 0.22, 0.78, 0);
        horn.rotation.z = -s * 0.3;
        g.add(horn);
      }
    }

    for (const s of [-1, 1]) {
      const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), whiteM);
      eyeW.position.set(s * 0.14, 0.4, 0.36);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), darkM);
      pup.position.set(s * 0.14, 0.4, 0.45);
      g.add(eyeW, pup);
    }
    return g;
  }

  function buildItemMesh(item) {
    if (item.type === "coin") {
      return new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.085, 10, 20), coinMat);
    }
    if (item.type === "letter") {
      const g = new THREE.Group();
      const faceMat = new THREE.MeshStandardMaterial({ map: getLetterTex(item.char, item.glow), roughness: 0.26, metalness: 0.2 });
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.15, 24), goldSideMat);
      rim.rotation.x = Math.PI / 2;
      const front = new THREE.Mesh(new THREE.CircleGeometry(0.50, 24), faceMat);
      front.position.z = 0.082;
      const back = new THREE.Mesh(new THREE.CircleGeometry(0.50, 24), faceMat);
      back.rotation.y = Math.PI;
      back.position.z = -0.082;
      g.add(rim, front, back);
      if (item.glow) {
        const halo = new THREE.Mesh(
          new THREE.RingGeometry(0.58, 0.72, 24),
          new THREE.MeshBasicMaterial({ color: "#5bd39a", side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
        );
        g.add(halo);
        g.userData.halo = halo;
      }
      return g;
    }
    const g = new THREE.Group();
    const w = Math.max(3.5, item.w * U);
    const h = 1.08;
    const plaqueTex = getCrestTex(item.label, item.isRiddle, item.choiceIndex, item.eliminated, false);
    const faceMat = new THREE.MeshBasicMaterial({ map: plaqueTex, toneMapped: false });
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 0.24),
      [goldSideMat, goldSideMat, goldSideMat, goldSideMat, faceMat, faceMat]
    );
    box.position.x = w / 2 + 0.05;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.20, 0.12), goldSideMat);
    post.position.set(0, 0.05, -0.02);
    g.add(post, box);
    g.userData.faceMat = faceMat;
    g.userData.crestFaces = { false: plaqueTex };
    g.userData.eliminated = Boolean(item.eliminated);
    g.userData.hovered = false;
    return g;
  }

  const sharedMaterials = new Set([woodMat, crumbleMat, elevatorMat, elevatorGlowMat, bouncyCapMat, goldTrimMat, boostMat, qActiveMat, qUsedMat, coinMat, goldSideMat, archMat, ...biomeMats.map(b => b.grass)]);

  function removeActor(mesh) {
    mesh.removeFromParent();
    const materials = new Set();
    const geometries = new Set();
    mesh.traverse(node => {
      if (node.geometry) geometries.add(node.geometry);
      if (node.material) {
        for (const material of [].concat(node.material)) {
          if (!sharedMaterials.has(material)) materials.add(material);
        }
      }
    });
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) material.dispose();
    for (const texture of Object.values(mesh.userData.crestFaces || {})) texture.dispose();
  }

  let lastRun = null;
  let lastGroundSig = "";
  function syncGroundMeshes(state, biomeIdx, halfWidth) {
    // Round the frustum outwards to full texture tiles; geometry only needs
    // rebuilding after a tile boundary, a newly authored pit or a resize.
    const center = camera.position.x / U;
    const tile = 768;
    const left = Math.floor((center - halfWidth) / tile) * tile;
    const right = Math.ceil((center + halfWidth) / tile) * tile;
    const sig = [biomeIdx, left, right, state.trackGaps.length].join("|");
    if (sig === lastGroundSig) return;
    lastGroundSig = sig;
    const merged = visibleTrackFloor(state.trackGaps, left, right);

    const bm = biomeMats[biomeIdx % BIOMES.length];
    while (groundGroup.children.length) {
      const ch = groundGroup.children[0];
      groundGroup.remove(ch);
      if (ch.geometry) ch.geometry.dispose();
      if (ch.material && ch.material !== coinMat) {
        if (ch.material.map && ch.material.map !== bm.dirt.map && ch.material.map !== bm.grass.map) {
          ch.material.map.dispose();
        }
        ch.material.dispose();
      }
    }

    const depthH = 12.0;
    const depthZ = 2.6;
    for (const m of merged) {
      const w = m.w * U;
      const brickMat = bm.dirt.clone();
      brickMat.map = bm.dirt.map.clone();
      brickMat.map.repeat.set(w / (192 * U), depthH / (96 * U));
      brickMat.map.offset.x = (m.x / 192) % 1;
      brickMat.map.needsUpdate = true;

      const dirt = new THREE.Mesh(new THREE.BoxGeometry(w, depthH, depthZ), brickMat);
      dirt.position.set(wx(m.x) + w / 2, -depthH / 2 - 0.16, 0);
      dirt.receiveShadow = true;
      groundGroup.add(dirt);

      const copingMat = bm.grass.clone();
      copingMat.map = bm.grass.map.clone();
      copingMat.map.repeat.set(w / 2.2, 1);
      copingMat.map.offset.x = (m.x * U / 2.2) % 1;
      copingMat.map.needsUpdate = true;

      const coping = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.34, depthZ + 0.22), copingMat);
      coping.position.set(wx(m.x) + w / 2, -0.17, 0);
      coping.receiveShadow = true;
      groundGroup.add(coping);
    }
  }

  function drawFxOverlay(state, cssW, cssH) {
    if (!fxCtx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const tw = Math.round(cssW * dpr), th = Math.round(cssH * dpr);
    if (fxCanvas.width !== tw || fxCanvas.height !== th) {
      fxCanvas.width = tw;
      fxCanvas.height = th;
    }
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.clearRect(0, 0, cssW, cssH);

    if (state.inFocus) {
      const grad = fxCtx.createRadialGradient(cssW / 2, cssH / 2, Math.min(cssW, cssH) * 0.34, cssW / 2, cssH / 2, Math.max(cssW, cssH) * 0.68);
      grad.addColorStop(0, "rgba(62, 198, 232, 0)");
      grad.addColorStop(1, "rgba(14, 21, 38, 0.28)");
      fxCtx.fillStyle = grad;
      fxCtx.fillRect(0, 0, cssW, cssH);
    }

    const tmpV = new THREE.Vector3();
    for (const po of state.popups) {
      const a = Math.max(0, 1 - Math.max(0, po.age - po.life * 0.5) / (po.life * 0.5));
      tmpV.set(wx(po.x), wy(po.y), 0.6);
      tmpV.project(camera);
      const sx = (tmpV.x * 0.5 + 0.5) * cssW;
      const sy = (-tmpV.y * 0.5 + 0.5) * cssH;
      fxCtx.save();
      fxCtx.globalAlpha = a;
      fxCtx.font = po.big ? '900 22px "Bricolage Grotesque", system-ui, sans-serif' : '800 16px "Bricolage Grotesque", system-ui, sans-serif';
      fxCtx.textAlign = "center";
      fxCtx.textBaseline = "middle";
      fxCtx.lineWidth = 5;
      fxCtx.strokeStyle = "#0e1526";
      fxCtx.strokeText(po.text, sx, sy);
      fxCtx.fillStyle = po.color;
      fxCtx.fillText(po.text, sx, sy);
      fxCtx.restore();
    }

    if (state.worldBanner) {
      const rem = state.worldBanner.until - state.t;
      const alpha = Math.min(1, Math.max(0, rem * 2.2));
      fxCtx.save();
      fxCtx.globalAlpha = alpha;
      fxCtx.translate(cssW / 2, 46);
      fxCtx.font = '800 17px "Bricolage Grotesque", system-ui, sans-serif';
      const w = Math.min(cssW - 32, fxCtx.measureText(state.worldBanner.text).width + 44);
      fxCtx.fillStyle = "rgba(14, 21, 38, 0.9)";
      fxCtx.strokeStyle = "#f2b53a";
      fxCtx.lineWidth = 2;
      fxCtx.beginPath(); fxCtx.roundRect(-w / 2, -20, w, 40, 12); fxCtx.fill(); fxCtx.stroke();
      fxCtx.fillStyle = "#f2b53a";
      fxCtx.textAlign = "center";
      fxCtx.textBaseline = "middle";
      fxCtx.fillText(state.worldBanner.text, 0, 0);
      fxCtx.restore();
    }
  }

  let smoothCamZ = 16;
  let smoothCamY = 3.2;
  let cameraTime = 0;
  const projVec = new THREE.Vector3();

  return {
    dispose() { heroObj?.disposeTextures(); renderer.dispose(); },
    draw(state, minimumHeroTop = 0) {
      const rect = glCanvas.getBoundingClientRect();
      const cssW = Math.max(1, Math.round(rect.width));
      const cssH = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (glCanvas.width !== Math.round(cssW * dpr) || glCanvas.height !== Math.round(cssH * dpr)) {
        renderer.setSize(cssW, cssH, false);
        camera.aspect = cssW / cssH;
        camera.updateProjectionMatrix();
      }

      const firstFrame = state !== lastRun;
      if (firstFrame) {
        for (const map of [ledgeMap, propMap, enemyMap, itemMap]) {
          for (const actor of map.values()) removeActor(actor);
          map.clear();
        }
        lastRun = state;
        lastGroundSig = "";
      }
      const biomeIdx = state.biomeIndex % BIOMES.length;
      if (biomeIdx !== activeBiomeIdx) {
        activeBiomeIdx = biomeIdx;
        for (const actor of ledgeMap.values()) removeActor(actor);
        ledgeMap.clear();
        const biome = BIOMES[biomeIdx];
        scene.fog.color.set(biome.fog);
      }

      syncHeroMesh(state);

      // Sync ledges
      const activeLedges = new Set();
      for (const pl of state.platforms) {
        if (pl.kind === "ground" || pl.fallen) continue;
        activeLedges.add(pl.id);
        let m = ledgeMap.get(pl.id);
        if (!m) {
          m = buildLedgeMesh(pl, biomeIdx);
          worldGroup.add(m);
          ledgeMap.set(pl.id, m);
        }
        const shakeOff = pl.kind === "crumble" && pl.crumbling ? Math.sin(state.t * 65) * 0.08 : 0;
        m.position.set(wx(pl.x) + shakeOff, wy(pl.y), 0);
      }
      for (const [id, mesh] of ledgeMap) {
        if (!activeLedges.has(id)) { removeActor(mesh); ledgeMap.delete(id); }
      }

      // Sync props
      const activeProps = new Set();
      for (const pr of state.props) {
        if (pr.type === "gate" && pr.shattered) continue;
        activeProps.add(pr.id);
        let m = propMap.get(pr.id);
        if (!m) {
          m = buildPropMesh(pr);
          worldGroup.add(m);
          propMap.set(pr.id, m);
        }
        if (pr.type === "spring") {
          const stretch = pr.bounceAge < 1 ? Math.sin(pr.bounceAge * Math.PI) * 0.55 : 0;
          if (m.userData.coil) m.userData.coil.scale.y = 1 + stretch;
          if (m.userData.pad) m.userData.pad.position.y = 0.55 + stretch * 0.36;
        } else if (pr.type === "qblock") {
          const bump = pr.bumpAge < 1 ? Math.sin(pr.bumpAge * Math.PI) * 0.35 : 0;
          m.position.y = wy(pr.y) + bump;
          m.rotation.y = pr.used ? 0 : Math.sin(state.t * 2.4 + pr.id) * 0.16;
          if (m.userData.cube) m.userData.cube.material = pr.used ? qUsedMat : qActiveMat;
        } else if (pr.type === "gate") {
          if (m.userData.starOrb) m.userData.starOrb.rotation.y = state.t * 2.8;
          if (m.userData.curtain) m.userData.curtain.material.opacity = 0.32 + 0.18 * Math.sin(state.t * 6);
        }
      }
      for (const [id, mesh] of propMap) {
        if (!activeProps.has(id)) { removeActor(mesh); propMap.delete(id); }
      }

      boostTex.offset.x = -(state.t * 2.2) % 1;

      // Sync enemies
      const activeEnemies = new Set();
      for (const en of state.enemies) {
        activeEnemies.add(en.id);
        let m = enemyMap.get(en.id);
        if (!m) {
          m = buildEnemyMesh(en.kind || "crab");
          worldGroup.add(m);
          enemyMap.set(en.id, m);
        }
        const hop = en.alive && en.kind === "crab" ? Math.abs(Math.sin(state.t * 8 + en.id)) * 0.07 : 0;
        m.position.set(wx(en.x), wy(en.y) + hop, 0);
        if (!en.alive) {
          m.scale.set(1.35, 0.25, 1.3);
        } else {
          m.scale.set(1, 1, 1);
          if (m.userData.windKey) m.userData.windKey.rotation.y = state.t * 12;
          if (m.userData.wings) {
            const fl = Math.sin(state.t * 36) * 0.55;
            m.userData.wings[0].rotation.x = fl;
            m.userData.wings[1].rotation.x = -fl;
          }
        }
      }
      for (const [id, mesh] of enemyMap) {
        if (!activeEnemies.has(id)) { removeActor(mesh); enemyMap.delete(id); }
      }

      // Sync items
      const activeItems = new Set();
      for (const item of state.items) {
        if (item.taken) continue;
        activeItems.add(item.id);
        let m = itemMap.get(item.id);
        const needsRebuild = !m || m.userData.itemType !== item.type || (item.type === "crest" && Boolean(item.eliminated) !== Boolean(m.userData.eliminated));
        if (needsRebuild) {
          if (m) removeActor(m);
          m = buildItemMesh(item);
          m.userData.itemType = item.type;
          worldGroup.add(m);
          itemMap.set(item.id, m);
        }
        const bob = item.type === "crest" || item.bouncy ? 0 : Math.sin(state.t * 4.5 + item.id * 0.8) * 0.09;
        m.position.set(wx(item.x), wy(item.y) + bob, 0);
        if (item.type === "coin") {
          m.rotation.y = state.t * 4.4 + item.id;
        } else if (item.type === "letter") {
          m.scale.setScalar(1.12);
          m.rotation.y = Math.sin(state.t * 2.8 + item.id) * 0.12;
          if (m.userData.halo) {
            const s = 1 + Math.sin(state.t * 7) * 0.1;
            m.userData.halo.scale.set(s, s, 1);
          }
        } else {
          const isHovered = Boolean(state.inFocus && item.choiceIndex === state.hoverChoiceIndex && !item.eliminated);
          if (m.userData.faceMat && m.userData.hovered !== isHovered) {
            m.userData.hovered = isHovered;
            m.userData.crestFaces[isHovered] ??= getCrestTex(item.label, item.isRiddle, item.choiceIndex, item.eliminated, isHovered);
            m.userData.faceMat.map = m.userData.crestFaces[isHovered];
            m.userData.faceMat.needsUpdate = true;
          }
          const sc = isHovered ? 1.08 : 1.0;
          m.scale.set(sc, sc, 1);
          m.rotation.y = 0;
        }
      }
      for (const [id, mesh] of itemMap) {
        if (!activeItems.has(id)) { removeActor(mesh); itemMap.delete(id); }
      }

      // Place the paper runner on the same contact point as its hitbox.
      const p = state.player;
      const hx = wx(p.x);
      const hy = wy(p.y);
      heroObj.root.position.set(hx, hy, 0.14);
      heroObj.shieldOrb.visible = state.shield;
      if (state.shield) {
        const pulse = 1 + Math.sin(state.t * 6) * 0.05;
        heroObj.shieldOrb.scale.set(pulse, pulse, pulse);
        heroObj.shieldOrb.rotation.y = state.t * 1.4;
      }
      heroObj.starAura.visible = state.starTimer > 0;
      if (state.starTimer > 0) {
        heroObj.starAura.rotation.y = state.t * 5.2;
        heroObj.starAura.rotation.x = state.t * 2.5;
        heroObj.starAura.material.color.setHSL((state.t * 1.4) % 1, 0.92, 0.62);
      }

      const pose = paperPose(p);
      heroObj.setPose(pose, p.strideCycle, hitVisibility(p, state.t), p);
      heroObj.body.rotation.z = pose === "jump" ? Math.max(-0.1, Math.min(0.1, p.vy * 0.00016)) : 0;

      if (heroObj.wingsL && heroObj.wingsR) {
        const flap = Math.sin(state.t * (p.onGround ? 10 : 22)) * (p.onGround ? 0.28 : 0.55);
        heroObj.wingsL.rotation.y = flap;
        heroObj.wingsR.rotation.y = -flap;
      }
      const shadowHeight = runnerShadowHeight(state);
      heroObj.shadowDisc.visible = shadowHeight < 180;
      if (heroObj.shadowDisc.visible) {
        const k = 1 - shadowHeight / 180;
        heroObj.shadowDisc.position.y = 0.02 - shadowHeight * U;
        heroObj.shadowDisc.scale.set(k, k * 0.65, 1);
        heroObj.shadowDisc.material.opacity = 0.34 * k;
      }

      // 3D Particle bursts
      for (let i = 0; i < particlePool.length; i++) {
        const pm = particlePool[i];
        const pt = state.particles[i];
        if (!pt) { pm.visible = false; continue; }
        pm.visible = true;
        const lifeK = Math.max(0.05, 1 - pt.age / pt.life);
        pm.position.set(wx(pt.x), wy(pt.y), (pt.z || 0) * U);
        pm.scale.setScalar((pt.size / 6) * lifeK);
        pm.rotation.x += 0.14;
        pm.rotation.y += 0.18;
        pm.material.color.set(pt.color);
      }

      // Camera: on Desktop, place Hero cleanly at ~37% from left edge (leaving ~400px on left for eye-level bubble
      // AND 13+ world units ahead so ALL 3 choice crests are 100% visible on Focus entry!).
      // On Mobile Portrait, frame 14.4 units wide with hero at ~24% left so crests are 100% readable on phone too!
      const aspect = cssW / cssH;
      const isPortrait = aspect < 0.85;
      const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const minVisW = isPortrait ? 14.6 : 20.4;
      const distForW = (minVisW / 2) / (tanHalf * aspect);
      const baseCamZ = Math.max(17.4, Math.min(36.0, distForW));
      const targetCamZ = baseCamZ * (state.inFocus ? 0.96 : 1.0);
      const lookAhead = isPortrait ? 3.85 : 2.65;
      const targetCamY = (isPortrait ? 3.6 : 3.1) + hy * 0.22;
      const now = performance.now(), seconds = Math.max(0, (now - cameraTime) / 1000);
      cameraTime = now;
      smoothCamZ = firstFrame ? targetCamZ : smoothCamZ + (targetCamZ - smoothCamZ) * -Math.expm1(-5 * seconds);
      smoothCamY = firstFrame ? targetCamY : smoothCamY + (targetCamY - smoothCamY) * -Math.expm1(-6.3 * seconds);

      const shakeX = state.shake > 0 ? Math.sin(state.t * 95) * 0.14 * (state.shake / 0.28) : 0;
      const shakeY = state.shake > 0 ? Math.cos(state.t * 82) * 0.1 * (state.shake / 0.28) : 0;

      camera.position.set(hx + lookAhead * 0.88 + shakeX, smoothCamY + shakeY, smoothCamZ);
      camera.lookAt(hx + lookAhead, (isPortrait ? 2.75 : 2.3) + hy * 0.16, 0);
      if (camera.view?.enabled) camera.clearViewOffset();
      camera.updateMatrixWorld();
      projVec.set(hx - PAPER_HERO_SIDE * U / 2, hy + PAPER_HERO_SIDE * U, .14).project(camera);
      const pan = jumpCameraOffset((.5 - projVec.y * .5) * cssH, minimumHeroTop);
      if (pan > 0) camera.setViewOffset(cssW, cssH, 0, -pan, cssW, cssH);

      sunLight.position.set(hx + 7, 15, 11);
      sunLight.target.position.set(hx + 3, 1.5, 0);

      const floorHalfWidth = (smoothCamZ + 16) * tanHalf * aspect / U + 128;
      syncGroundMeshes(state, biomeIdx, floorHalfWidth);

      renderer.render(scene, camera);
      drawFxOverlay(state, cssW, cssH);

      // Project the top of the highest sign in the same camera as the hero.
      projVec.set(hx, wy(HIGH_Y - 65), 0.14).project(camera);
      const upperLaneY = (-projVec.y * 0.5 + 0.5) * cssH;
      projVec.set(hx - PAPER_HERO_SIDE * U / 2, hy + PAPER_HERO_SIDE * U, .14).project(camera);
      const heroLeft = (projVec.x * .5 + .5) * cssW;
      const heroTop = (-projVec.y * .5 + .5) * cssH;
      projVec.set(hx, hy + 1.02, 0.14);
      projVec.project(camera);
      return {
        heroX: (projVec.x * 0.5 + 0.5) * cssW,
        heroY: (-projVec.y * 0.5 + 0.5) * cssH,
        heroLeft, heroTop, upperLaneY,
        width: cssW,
        height: cssH,
      };
    },
  };
}
