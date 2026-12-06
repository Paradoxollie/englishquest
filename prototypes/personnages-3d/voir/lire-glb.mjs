// Lit un personnage exporté par l'atelier (GLB : squelette, mouvements, coque de
// contour) et le remonte en objets Three.js avec le même aplat à deux tons que le
// rendu Blender. Three.js est fourni par l'appelant : le fichier n'importe rien.
// Il lit aussi les marionnettes dessinées (`marionnette.py`) : des pièces plates découpées
// dans le dessin du site, montrées telles quelles, sans lumière, de la plus lointaine à la plus proche.

const TAILLES = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const TABLEAUX = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const ATTRIBUTS = { POSITION: "position", NORMAL: "normal", TEXCOORD_0: "uv", JOINTS_0: "skinIndex", WEIGHTS_0: "skinWeight" };

// Direction de la lumière dans le repère de la caméra, comme dans atelier.py.
export const LUMIERE = [-0.46, 0.5, 0.73];

// Même aplat que `matiere_aplat` dans atelier.py : la couleur, son ombre froide, entre les deux une
// trame de points, et un liseré crème sur le bord droit des volumes. À petite taille les points
// seraient plus fins qu'un pixel : la trame laisse alors place à un bord net.
// L'ombre ne dépend pas des lumières de la scène : elle suit la caméra (LUMIERE), comme sur un dessin.
// Le héros garde donc le même aspect dans l'atelier, dans un jeu en 3D ou rendu seul dans une vignette.
function aplat(T, reglages) {
  const matiere = new T.MeshToonMaterial(reglages);
  matiere.customProgramCacheKey = () => "aplat-trame-lisere-sans-lumiere";
  matiere.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `{
        float d = dot( normal, normalize( vec3( ${LUMIERE.map((v) => v.toFixed(3)).join(", ")} ) ) ) * 0.5 + 0.5;
        float rayon = ( 1.0 - clamp( ( d - 0.47 ) / 0.16, 0.0, 1.0 ) ) * 0.75;
        vec2 p = -vViewPosition.xy / 0.014;
        vec2 g = fract( vec2( p.x + p.y, p.x - p.y ) ) - 0.5;
        float e = length( g );
        float w = max( fwidth( e ), 0.0005 );
        float points = ( 1.0 - smoothstep( rayon - w, rayon + w, e ) ) * step( 0.001, rayon );
        float wd = max( fwidth( d ), 0.002 );
        float net = 1.0 - smoothstep( 0.55 - wd, 0.55 + wd, d );
        float ombre = mix( points, net, smoothstep( 0.30, 0.80, fwidth( p.x ) ) );
        outgoingLight = diffuseColor.rgb * mix( vec3( 1.0 ), vec3( 0.58, 0.60, 0.76 ), ombre );
        float lisere = step( 0.82, dot( normal, normalize( vec3( 0.93, 0.16, -0.33 ) ) ) );
        outgoingLight = mix( outgoingLight, vec3( 1.0, 0.873, 0.579 ), lisere * 0.82 );
      }
      #include <opaque_fragment>`,
    );
  };
  return matiere;
}

// Shader BD volumétrique studio pour les modèles peints v3 (`PeintBD`) :
// combine le modelé 3D continu (révèle tous les reliefs de muscles, bottes, ceinture, doigts, plis de cape et fourrure),
// un léger palier graphique BD, un rebond ciel doux et un fin contre-jour de silhouette (rim light) !
function aplatBD(T, reglages) {
  const matiere = new T.MeshToonMaterial(reglages);
  matiere.customProgramCacheKey = () => "aplat-bd-studio-volume-v4";
  matiere.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `{
        vec3 N = normalize( normal );
        vec3 L = normalize( vec3( ${LUMIERE.map((v) => v.toFixed(3)).join(", ")} ) );
        vec3 V = normalize( vViewPosition );
        float ndl = dot( N, L );
        float d = ndl * 0.5 + 0.5;
        // 1) Modelé 3D continu doux (fait ressortir chaque muscle, boucle de ceinture, semelle de botte et pli de cape !)
        float vol = smoothstep( 0.14, 0.92, d );
        // 2) Palier BD léger et graphique qui conserve l'identité bande dessinée sans aplatir les volumes
        float w = max( fwidth( d ), 0.035 );
        float cel = smoothstep( 0.48 - w, 0.54 + w, d );
        float lum = mix( vol, cel, 0.36 );
        // Teinte d'ombre fraîche harmonieuse + léger éclat chaud face à la lumière
        vec3 eclair = mix( vec3( 0.62, 0.63, 0.78 ), vec3( 1.05, 1.03, 1.00 ), lum );
        // 3) Fin reflet satiné doux (cuir des bottes/gants/ceinture, boucles de cheveux, relief du corps)
        vec3 H = normalize( L + V );
        float spec = pow( max( dot( N, H ), 0.0 ), 22.0 ) * 0.11 * cel;
        // 4) Léger rim-light de silhouette (détache les doigts, épaules, plis de cape et touffes en 360°)
        float rim = pow( 1.0 - clamp( abs( dot( N, V ) ), 0.0, 1.0 ), 3.2 ) * smoothstep( 0.25, 0.75, d ) * 0.13;
        outgoingLight = diffuseColor.rgb * eclair + vec3( spec + rim * 0.9 ) * ( 0.35 + 0.65 * diffuseColor.rgb );
      }
      #include <opaque_fragment>`,
    );
  };
  return matiere;
}

export async function lirePersonnage(T, octets) {
  const vue = new DataView(octets.buffer, octets.byteOffset, octets.byteLength);
  if (vue.getUint32(0, true) !== 0x46546c67) throw new Error("Ce fichier n'est pas un GLB.");
  const tailleJson = vue.getUint32(12, true);
  const gltf = JSON.parse(new TextDecoder().decode(octets.subarray(20, 20 + tailleJson)));
  const debutBinaire = 20 + tailleJson + 8;

  function tableau(index) {
    const acces = gltf.accessors[index];
    const bloc = gltf.bufferViews[acces.bufferView];
    const Type = TABLEAUX[acces.componentType];
    if (!Type || bloc.byteStride) throw new Error("Disposition de données inattendue dans le GLB.");
    const depart = debutBinaire + (bloc.byteOffset || 0) + (acces.byteOffset || 0);
    // Copie : les données ne sont pas toujours alignées dans le fichier.
    return new Type(octets.slice(depart, depart + acces.count * TAILLES[acces.type] * Type.BYTES_PER_ELEMENT).buffer);
  }

  const images = await Promise.all((gltf.images || []).map(async (image) => {
    const bloc = gltf.bufferViews[image.bufferView];
    const depart = debutBinaire + (bloc.byteOffset || 0);
    const fichier = new Blob([octets.slice(depart, depart + bloc.byteLength)], { type: image.mimeType });
    const texture = new T.Texture(await createImageBitmap(fichier, { imageOrientation: "none", premultiplyAlpha: "none" }));
    texture.flipY = false;
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return texture;
  }));

  const matieres = gltf.materials.map((m) => {
    const pbr = m.pbrMetallicRoughness || {};
    const couleur = new T.Color().fromArray(pbr.baseColorFactor || [1, 1, 1]);
    const carte = pbr.baseColorTexture ? images[gltf.textures[pbr.baseColorTexture.index].source] : null;
    // Une marionnette dessinée : le dessin lui-même, transparent autour des pièces.
    if (m.name === "Dessin") {
      const dessin = new T.MeshBasicMaterial({ map: carte, transparent: true, alphaTest: 0.04, side: T.DoubleSide, forceSinglePass: true });
      dessin.userData.dessin = true;
      return dessin;
    }
    // La coque de contour est la seule matière à une face : elle reste un noir plein.
    // `polygonOffset` recule légèrement sa profondeur pour empêcher toute tache noire sur les plis fins de cape.
    if (!m.doubleSided) {
      return new T.MeshBasicMaterial({
        color: couleur, side: T.FrontSide,
        polygonOffset: true, polygonOffsetFactor: 2.5, polygonOffsetUnits: 4.5,
      });
    }
    if (m.name && m.name.startsWith("PeintBD")) return aplatBD(T, { color: couleur, map: carte, side: T.DoubleSide });
    return aplat(T, { color: couleur, map: carte, side: T.DoubleSide });
  });

  const articulations = new Set((gltf.skins || []).flatMap((s) => s.joints));
  const contours = [];
  const noeuds = gltf.nodes.map((n, i) => {
    const objet = articulations.has(i) ? new T.Bone() : new T.Group();
    objet.name = "n" + i;
    objet.userData.nom = n.name;
    if (n.translation) objet.position.fromArray(n.translation);
    if (n.rotation) objet.quaternion.fromArray(n.rotation);
    if (n.scale) objet.scale.fromArray(n.scale);
    if (n.mesh !== undefined) {
      for (const partie of gltf.meshes[n.mesh].primitives) {
        const geometrie = new T.BufferGeometry();
        for (const [nom, index] of Object.entries(partie.attributes)) {
          if (!ATTRIBUTS[nom]) continue;
          const acces = gltf.accessors[index];
          geometrie.setAttribute(ATTRIBUTS[nom], new T.BufferAttribute(tableau(index), TAILLES[acces.type], !!acces.normalized));
        }
        geometrie.setIndex(new T.BufferAttribute(tableau(partie.indices), 1));
        const matiere = matieres[partie.material];
        const maillage = n.skin !== undefined ? new T.SkinnedMesh(geometrie, matiere) : new T.Mesh(geometrie, matiere);
        maillage.frustumCulled = false;
        // Les pièces d'une marionnette sont numérotées du fond vers le devant : elles se peignent dans cet ordre.
        if (matiere.userData.dessin) maillage.renderOrder = (parseInt(n.name, 10) || 0) / 100;
        else if (matiere.isMeshBasicMaterial) contours.push(maillage);
        objet.add(maillage);
      }
    }
    return objet;
  });
  gltf.nodes.forEach((n, i) => (n.children || []).forEach((enfant) => noeuds[i].add(noeuds[enfant])));

  const personnage = new T.Group();
  gltf.scenes[gltf.scene || 0].nodes.forEach((i) => personnage.add(noeuds[i]));
  personnage.updateMatrixWorld(true);

  const squelettes = (gltf.skins || []).map((s) => {
    const inverses = tableau(s.inverseBindMatrices);
    return new T.Skeleton(s.joints.map((i) => noeuds[i]), s.joints.map((_, k) => new T.Matrix4().fromArray(inverses, 16 * k)));
  });
  gltf.nodes.forEach((n, i) => {
    if (n.skin === undefined) return;
    for (const enfant of noeuds[i].children) if (enfant.isSkinnedMesh) enfant.bind(squelettes[n.skin], enfant.matrixWorld.clone());
  });

  const proprietes = { translation: ".position", rotation: ".quaternion", scale: ".scale" };
  const melangeur = new T.AnimationMixer(personnage);
  const mouvements = {};
  for (const anim of gltf.animations || []) {
    const pistes = anim.channels.map((canal) => {
      const echantillon = anim.samplers[canal.sampler];
      const Piste = canal.target.path === "rotation" ? T.QuaternionKeyframeTrack : T.VectorKeyframeTrack;
      const mode = echantillon.interpolation === "STEP" ? T.InterpolateDiscrete : T.InterpolateLinear;
      return new Piste(noeuds[canal.target.node].name + proprietes[canal.target.path], tableau(echantillon.input), tableau(echantillon.output), mode);
    });
    mouvements[anim.name] = melangeur.clipAction(new T.AnimationClip(anim.name, -1, pistes));
  }

  const triangles = gltf.meshes.reduce((total, m) => total + m.primitives.reduce((s, p) => s + gltf.accessors[p.indices].count / 3, 0), 0);
  const dessin = matieres.some((m) => m.userData.dessin);
  return { personnage, melangeur, mouvements, contours, triangles, os: articulations.size, dessin };
}
