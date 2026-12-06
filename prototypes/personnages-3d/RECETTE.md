# Faire un héros en 3D HD — Recette v3 unifiée (bipèdes & quadrupèdes)

**Standard validé le 6 décembre 2026 sur Sam v3 (référence bipèdes) et Ollie v3 (référence quadrupèdes).** Cette recette est écrite pour être suivie par n’importe quel assistant ou à la main pour les 22 héros d’English Quest (`18` bipèdes + `4` quadrupèdes : `ollie`, `ollie-chef`, `toby`, `griff`). L’historique des décisions de Pierre est dans [REPRISE.md](../../REPRISE.md).

Un héros (ou un petit lot de tirages TRELLIS 2) à la fois, du dessin figurine jusqu’aux contrôles macro + animations, puis validation visuelle de Pierre avant de passer au suivant.

## Pipeline v3 — la percée 100 % native 3D (bipèdes & quadrupèdes)

- **Moteurs unifiés :** [genere_v3.py](genere_v3.py) + [animations_v3.py](animations_v3.py) (bipèdes) et [quadrupede_v3.py](quadrupede_v3.py) + [animations_quadrupede_v3.py](animations_quadrupede_v3.py) (quadrupèdes), pilotés par [fabriquer_v3.py](fabriquer_v3.py).
- **1 seul dessin figurine de départ (`<nom>-volume.png`) -> 0 coloriage 2D multi-vues nécessaire (`mode_natif_bd=True`, `vues=None`) :**
  - Le dessin figurine de départ doit être **irréprochable** (proportions fidèles au site, pose dégagée — bras à 45° pour un bipède, 4 pattes bien séparées et queue dégagée pour un quadrupède —, couleurs exactes du personnage, yeux expressifs, sourire lisible, fond gris neutre).
  - TRELLIS 2 (`1024_cascade` ou `1536_cascade`, licence MIT, sur Colab L4) sort déjà une texture `2048×2048` alignée au dixième de millimètre sur la géométrie 3D.
- **Échantillonnage par ray-cast rentrant chirurgical à normale stricte (`89–98 %` peau externe directe) :**
  - Remplace `find_nearest` (qui tombait sur la double paroi interne noire/marron de TRELLIS 2) par `ray_cast(P + 3,2 mm * N, -N, distance=9,5 mm, hit < 7,5 mm, n_hit · N > 0.15)` + comblement préalable des marges noires UV brutes (`rtex.max >= 0.055`), dilatation finale `24` px (anti-mipmap WebGL), filtre `Linear` et affûtage doux (`_nettete_atlas(..., force=0.06)`). Le recul court `3,2 mm` + vérification `n_hit · N > 0.15` empêche tout saut parasite (lunettes <-> yeux, visière <-> oreille, griffe <-> corde orange).
- **Dépliage UV hybride haute précision sans chevauchement ni confetti (validé Lot #1 : Maya, Sora, Atlas, Toby) :**
  - **Bipèdes ([genere_v3.py](genere_v3.py)) :**
    - **Visage avant dédié (`zone_A`, `groupe == 1`, `normal.y < -0.18`, `~850×980 px`) :** `SmartUV 66° + average_islands_scale() + pack_islands(rotate=False, margin=0.004)` -> `p50 ≈ 174 px²/tri`, `0` triangle `< 2 px²`, gère sans pliure ni déchirure de bouche les lunettes 3D en boucle fermée (`genus > 0`).
    - **Corps, membres, cheveux et fourrure (`groupe in (0, 2, 3)`) :** découpe 6 directions lissée (`3` passes) + `uv.unwrap(ANGLE_BASED)` + `average_islands_scale()` + `pack_islands(rotate=True, margin=0.004)` + pleine largeur `[0.008..0.992]` sans cape + secours centroïde -> **`42–55 %` de couverture réelle** (`1,77 à 2,30M` texels) et **zéro confetti**.
  - **Quadrupèdes ([quadrupede_v3.py](quadrupede_v3.py)) :** visage avant continu (`groupe == 1`, `ANGLE_BASED`), 6 directions lissées `ANGLE_BASED` sur corps/pattes/queue/oreilles et zone 5 dédiée aux accessoires (bandana ou casquette/sacoche), lissage par vote majoritaire (`0` face orpheline).
- **Préservation du relief sculpté, recalage BVH sans repli & coque d’encre 1:1 élaguée (0 pixel noir en rotation) :**
  - **Volume plein sans cavité (`_solidifier_volume_bipede` + OpenVDB `REMESH VOXEL` `hauteur / 920` = `1,80–2,40 mm`) :** comble 100 % des micro-trous/doubles parois creuses TRELLIS 2 (plafonné à `24M` voxels), lissage pré-décimation (`0.35`, 2 passes), `48 000–55 300` tris (`0 non-manifold`) protégés sur **tête (`w_al = 0.04`) + 5 doigts + ceinture + bottes**.
  - **Recalage BVH externe sans repli (`_recaler_bvh_sans_pli`) :** vérifie `nh · nr > 0.35`, borne le pas à `min(2.2 mm, 0.55 * arête_min)`, lisse 2 passes (`0.22`) et détend tout triangle localement replié -> élimine les pics `+2 mm` ET les triangles inversés sur le corps.
  - **Coque d’encre `contour_v3` 1:1 non décimée à élagage anti-pixels noirs (+ `polygonOffset 2.5 / 4.5` dans `lire-glb.mjs`) :** topologie & poids d’os 1:1 exacts (JAMAIS décimée), normales d’extrusion lissées 3 passes, élagage strict des faces repliées (`dot < 0.30`), coplanaires/visage (`ouvert < 0.14`) ou internes (`sdist < 0,35 mm`) -> **0 pixel noir en rotation 360°** !
  - **Rigging robuste :** centrage X sur les tibias (`10..28 %` de hauteur), garde-fou rayon de tête (`dans_tete` -> une épaulière haute reste sur l’épaule), `ARMATURE_AUTO` à échelle `×10`, **pouce verrouillé à 100 % sur `main`** avec doigts droits au repos/marche (`0°`) et flexion douce (`14°–20°`) en action.
  - **Étalonnage BD à fondus continus (`G.lisse`) :** proscrire tout masque booléen `0/1` sec dans `retouche_peinture_fn` pour éviter les marches d’escalier de 1 texel sur la peau, les vêtements ou la fourrure.
  - **Relief 3D automatique (`genere_v3.py` étape 4b) :** **Ambient Occlusion hémisphérique 16 rayons** (`14 cm` + boost creux fins `< 2,6 cm`) + **courbure laplacienne 3D** lissée 2 passes, cuite dans l'atlas `2048×2048` (adoucie en fondu continu sur le visage et les cheveux hauts, pleine force sur muscles, tissu, bottes, semelles, ceinture et doigts), complétée par le **shader BD volumétrique** de [voir/lire-glb.mjs](voir/lire-glb.mjs) (`aplatBD` : 64 % modelé 3D + 36 % palier BD + léger reflet satiné + *rim-light*).
  - **Cape sculptée en volume (`construire_cape_v3`) :** grille `32×24`, col roulé lissé sur les épaules (normale continue haut+arrière, 0 dent de scie), plis verticaux profonds et ombrage textile cuit dans l'atlas, solveur anti-clipping `0` paire sur les **8** animations bipèdes (`repos`, `marche`, `course`, `saut`, `glissade`, `esquive`, `attaque`, `victoire`).
- **Étalonnage BD chirurgical (`retouche_peinture_fn`) :**
  - **Yeux vivants non vitreux :** ne **jamais** coller de pastilles blanches plates ; conserver la texture organique d’iris, approfondir la pupille, ajouter une ombre douce de paupière haute + anneau limbique délicat + reflet cornéen naturel (en bornant `g <= 0.78 * r` sur l’iris brun pour 0 dérive verte sur le tour d’œil).
  - **Bouche / sourire lisible :** approfondir délicatement le tracé naturel du sourire sur la face avant du museau/visage.
  - **Couleurs franches & pelages/vêtements propres :** séparation chromatique exacte (sans coupe géométrique artificielle) + neutralisation propre des noirs et blancs.
- **Animations variées et fluides (`douceur` exact !) :**
  - **Piège critique corrigé :** dans `atelier.cuire(...)`, **ne jamais passer `douceur=0`** (qui aplatit toute la hauteur en constante FFT et tue les sauts !). Utiliser `douceur=1` pour un galop à 1 envol, `douceur=2` pour une course bipède ou un trot à 2 appuis, et **`douceur=None`** pour `saut`, `glissade`, `esquive`, `attaque`, `victoire` et `repos`.
  - **Variété des mouvements (quadrupèdes = 8 clips) :** `repos` (3 s multi-temps curieux), `trot` (2 temps diagonaux), `course` (vrai galop rotatif aérien à 4 temps), `saut` (parabole complète en 4 phases), `glissade` (super-chiot rasante dynamique), `esquive` (dash penché *zoomie*), `attaque` (*play-bow* ancré au sol + coup de patte bondissant), `victoire` (bonds de joie alternés).

### Commandes v3 et check-list de contrôle studio

```powershell
# Construire un héros v3 (bipède ou quadrupède) :
output\outils-locaux\blender-5.3.0-windows-x64\blender.exe -b --python prototypes/personnages-3d/fabriquer_v3.py -- <nom>-v3 tout
```

Avant de montrer un héros v3 à Pierre, vérifier **systématiquement** :
1. **Audit maillage & UV :** `0 non-manifold`, `> 92 %` de touche directe en ray-cast extérieur, `0` pixel parasite entre zones UV (notamment dos/queue).
2. **Planche 6 gros plans macro (`540×540`) :** yeux/sourcils/bouche de face, oreilles/cheveux de face, 3/4 tête, accessoire/torse/bandana jusqu’au bord, dos/queue de profil + face avant de la queue vue depuis le visage.
3. **Audit animations :** `0` clipping BVH (`<= 3` tris de couture max), vraie parabole verticale sur `saut`, appui au sol propre sur `repos` / `glissade` / `attaque`, planches visuelles vérifiées.
4. **Contrôle direct navigateur :** visualiseur 3D (`http://127.0.0.1:4173/prototypes/personnages-3d/voir/index.html?genere=<nom>-v3`, tous les boutons d’animation + rotation + ralenti) et jeux locaux (`http://127.0.0.1:4174/`).

---

## Détails opérationnels (outils, Colab L4 & mode multi-vues historique)

## Ce qu’il faut sur le poste

- Blender, déjà là : `output\outils-locaux\blender-5.3.0-windows-x64\blender.exe`. Le Python du poste a Pillow mais pas numpy : tout calcul passe par le Python de Blender.
- La commande `codex`, pour faire dessiner ChatGPT. Pierre préfère ses images à celles des autres outils.
- Le petit Linux `eq-colab` (WSL, sur D:) et sa commande `colab`, qui pilotent une machine Google Colab. Si `colab` demande une connexion, Pierre la fait lui-même : lancer `wsl -d eq-colab -u eq -- /home/eq/.local/bin/colab usage` dans un terminal, il ouvre le lien et colle le code.
- Le jeton Hugging Face de Pierre dans `output/outils-locaux/hf-token.txt` (hors du dépôt). Il donne accès à DINOv3 de Meta, que TRELLIS 2 charge. Ne jamais l’afficher ni le recopier : `machine.sh jeton` le dépose sur la machine sans le montrer.
- Le disque C: est presque plein : tout se range sur D:.

Dans la suite, `<nom>` est l’identifiant du héros (`sam`, `maya`…) et `<src>` son dossier de sources, `output/personnages-3d/generes/<nom>/sources` (pour Sam : `…/sam/v2`). Les commandes PowerShell supposent :

```powershell
$b = "output\outils-locaux\blender-5.3.0-windows-x64\blender.exe"; $o = "prototypes/personnages-3d/outils"; $env:WSL_UTF8 = "1"; $c = "/mnt/d/Englishquest/englishquest/prototypes/personnages-3d/outils/colab"; $m = "$c/machine.sh"
```

## 1. Les dessins de référence

Copier en PNG dans `<src>` les deux dessins du site : `public/art/personnages/<nom>-silhouette.webp` devient `ref-silhouette.png`, `<nom>-visage.webp` devient `ref-visage.png`.

Les consignes données à ChatGPT pour Sam sont dans [consignes/](consignes) ; les copier dans `<src>` et y remplacer la description de Sam (visage, cheveux, costume, accessoires) et les noms de fichiers. Chaque dessin se demande ainsi, depuis `<src>`, dans Git Bash :

```bash
codex exec --skip-git-repo-check -s workspace-write -c model_reasoning_effort='"low"' -C "$(pwd -W)" -i ref-silhouette.png - < consigne-pose-a.txt
```

| Dessin | Consigne modèle | Images jointes (`-i`, dans cet ordre) | Fichier rendu |
|---|---|---|---|
| Le héros à plat, bras écartés, style du site | `sam-pose-a.txt` | `ref-silhouette.png` | `<nom>-pose-a.png` |
| Le héros en figurine, de face, fond gris | `sam-volume-face.txt` | `ref-silhouette.png`, `ref-visage.png` | `<nom>-volume-face.png` |

Le dessin en figurine décide de tout le reste : grosse tête (environ cinq têtes de haut), corps fin, nez et menton qui dépassent, cheveux en gros volumes, emblème imprimé à plat, cape simple et séparée des bras, bras à 45°, jambes séparées. Le regarder avant de continuer : un défaut ici se retrouve dans la statuette.

## 2. La statuette (TRELLIS 2 sur Colab)

Détourer le dessin en figurine, puis ouvrir une machine, l’installer, tirer la statuette, la rapporter et **fermer la machine**. Une machine ouverte consomme des unités tant qu’elle n’est pas fermée ; tout ce qu’elle contient est perdu à la fermeture.

```powershell
python $o/detourer.py <src>/<nom>-volume-face.png
wsl -d eq-colab -u eq -- bash $m ouvrir L4
wsl -d eq-colab -u eq -- bash $m faire "$c/installer_trellis2.sh"
wsl -d eq-colab -u eq -- bash $m journal installer_trellis2
wsl -d eq-colab -u eq -- bash $m faire "$c/telecharger_poids.sh"
wsl -d eq-colab -u eq -- bash $m journal telecharger_poids
wsl -d eq-colab -u eq -- bash $m jeton
wsl -d eq-colab -u eq -- bash $m envoyer "$c/generer_trellis2.py"
wsl -d eq-colab -u eq -- bash $m envoyer /mnt/d/Englishquest/englishquest/<src>/<nom>-volume-face-detoure.png /content/<nom>-face.png
wsl -d eq-colab -u eq -- bash $m faire "$c/tirer_trellis2.sh" <nom>-face.png <nom>-face 1024_cascade 42
wsl -d eq-colab -u eq -- bash $m journal tirer_trellis2
wsl -d eq-colab -u eq -- bash $m prendre /content/sorties/<nom>-face-1024_cascade-g42.glb /mnt/d/Englishquest/englishquest/<src>/<nom>-trellis2.glb
wsl -d eq-colab -u eq -- bash $m fermer
```

`faire` lance un script en arrière-plan et `journal` en montre la fin : relancer `journal` jusqu’à lire `INSTALLATION FINIE` (six minutes environ), `POIDS PRETS` (une minute), `DINOV3 ACCESSIBLE`, puis `TIRAGE FINI` (quelques minutes). Une réponse 503 à l’ouverture veut dire qu’aucune carte n’est libre : réessayer, ou une autre carte (`ouvrir L4 A100`). Une carte L4 suffit et coûte 2,73 unités l’heure ; `etat` donne le crédit restant. Une autre graine que 42 donne une autre statuette du même dessin.

## 3. Les repères du squelette

```powershell
& $b -b --python $o/reperes.py -- <src>/<nom>-trellis2.glb <src>/reperes.png
python $o/reperes.py grille <src>/reperes.png
& $b -b --python $o/coupes.py -- <src>/<nom>-trellis2.glb 1.70
```

La planche montre la statuette de face et de profil sur une grille de 10 cm ; `coupes.py` donne, tranche par tranche, le milieu de chaque morceau (jambe, bras, tronc, cape) du côté gauche du personnage : x positif à sa gauche, y négatif vers l’avant, z depuis le sol. On y lit les repères de la fiche : sommet du crâne et menton, puis épaule, coude, poignet, hanche, genou, cheville, orteil. Si une cape pend jusqu’aux cuisses, les hanches ne tombent pas à y = 0 : l’opposé de leur y est le réglage `avance`, à ajouter à tous les y relevés.

## 4. Les quatre coloriages

Rendre la statuette en gris sous quatre angles, puis faire colorier chaque vue par ChatGPT dans le style du site, en aplats, sur fond vert `#00FF00`.

```powershell
foreach ($v in @(@("face", 0), @("dos", 180), @("droite", 90), @("gauche", -90))) { & $b -b --python $o/vue_argile.py -- <src>/<nom>-trellis2.glb "<src>/<nom>-$($v[0])-argile.png" $v[1] }
```

| Vue | Consigne modèle | Images jointes (`-i`, dans cet ordre) | Fichier rendu |
|---|---|---|---|
| Face | `sam-face.txt` | `ref-silhouette.png`, `<nom>-pose-a.png`, `<nom>-face-argile.png` | `<nom>-face.png` |
| Dos | `sam-dos.txt` | `<nom>-pose-a.png`, `<nom>-dos-argile.png` | `<nom>-dos.png` |
| Profil droit | `sam-droite.txt` | `<nom>-pose-a.png`, `<nom>-droite-argile.png` | `<nom>-droite.png` |
| Profil gauche | `sam-gauche.txt` | `<nom>-pose-a.png`, `<nom>-gauche-argile.png` | `<nom>-gauche.png` |

Les quatre images doivent faire 1024 × 1536, comme les vues grises, et montrer le même personnage aux mêmes couleurs. Les regarder une fois avant de fabriquer : un coloriage décalé par rapport à la vue grise ne se rattrape pas ensuite.

## 5. La fiche et la fabrication

Copier [generes/sam.py](generes/sam.py) en `generes/<nom>.py` et y mettre le dossier de sources, les repères et les réglages. La notice de chaque réglage est en tête de la classe `Genere` dans [genere.py](genere.py). Ceux qui changent d’un héros à l’autre :

- `refaire=0.003, joint=0.002` : toujours, pour une statuette TRELLIS 2 (c’est une coquille creuse).
- `avance`, `coupe` (hauteur juste sous les aisselles), `nuque`, `cape` s’il en porte une.
- `visage` (la zone qui garde le noir des yeux et de la bouche), `encre_dessin` (0,5 pour Sam : part du noir des dessins gardée ailleurs).
- `ceintures`, `plaques`, `nez`, `mains` : seulement si le contrôle les réclame.

```powershell
& $b -b --python prototypes/personnages-3d/fabriquer_genere.py -- <nom> tout
& $b -b --python prototypes/personnages-3d/fabriquer_genere.py -- <nom> gros-plans
```

Les lignes à lire dans la sortie : `SURFACE refaite` (la surface est à peu près divisée par deux), `POIDS automatiques : 0.0 %`, un `morceau` pour chaque bras, le corps et la cape, `VUE … 99 %` pour chaque dessin, puis `CEINTURE`, `NEZ`, `PLAQUE`, `GLISSADE` selon les réglages. Les sorties sont dans `output/personnages-3d/generes/<nom>/` : `<nom>-tour.png`, `<nom>-gros-plans.png`, `<nom>-course.png`, `<nom>-glissade-jeu.png`, `<nom>.glb`.

## 6. Le contrôle avant de montrer

Regarder le tour, les gros plans, la course et la glissade, puis le héros dans le visualiseur (`node prototypes/personnages-3d/voir/servir.mjs`, `http://localhost:4173/prototypes/personnages-3d/voir/index.html?genere=<nom>`) et dans les jeux d’essai (`node prototypes/personnages-3d/jeux/servir.mjs`, `http://localhost:4174/`, mode « 3D peint »). Ce que Pierre a relevé sur Sam et qu’il regardera sur les autres :

- C’est bien son personnage, mignon, dans le style BD du site.
- Le visage de profil : un nez et un menton, sans nez trop gros.
- Les mains pas trop grandes, la cape qui suit le mouvement, le dos et l’arrière propres.
- Pas de taches de couleur près des mains ou de la cape, pas trop de noir sur les couleurs.
- La ceinture qui fait tout le tour, l’emblème à plat sur le torse.
- La course sans saccade, la glissade posée au sol.

## Quand ça coince

| Ce qu’on voit | Cause | Remède |
|---|---|---|
| `POIDS automatiques : 100 %` | statuette creuse, non refaite | `refaire=0.003` dans la fiche |
| Le héros sort tout noir | peinture d’origine de la statuette | corrigé dans `importer` ; vérifier qu’on passe par lui |
| Bras ou cape absents des `morceau` | `coupe` trop haute : tout tient encore ensemble | baisser `coupe` de quelques centimètres |
| Taches d’une autre couleur près d’une main ou de la cape | le dessin déborde sur ce qui est derrière | augmenter `frange` (12 mm par défaut) |
| Traînées noires sur les côtés | contour du dessin plus épais que prévu | déjà traité ; sinon baisser `encre_dessin` |
| Le corps flotte en glissade | la main d’appui touche le sol avant les jambes | déjà traité (`GLISSADE : bras d’appui relevé`) |
| `colab exec` ne répond plus | une commande longue occupe la machine | passer par `faire` et `journal`, jamais une commande longue par `dire` |
| Erreur de compilation à l’installation | l’image Colab a changé de version | lire `/content/etape-<nom>.txt` par `dire`, adapter `installer_trellis2.sh` |

## Ce qu’il ne faut pas faire

- Rien publier, rien écrire dans `public/`, ne rien enregistrer dans git sans que Pierre le demande.
- Ne pas publier l’ancienne statuette de Sam (`sam-hunyuan2-nu.glb`) : sa licence exclut l’Union européenne.
- Ne pas modifier ni supprimer `persos/ollie_retouche.py` et `output/personnages-3d/ollie-retouche/`, que Pierre garde pour comparer, ni supprimer `output/atelier-3d-archive-2026-12-03` sans son accord.
- N’envoyer aux générateurs que des dessins de héros. Les comptes, connexions et codes sont faits par Pierre.
- Ne pas laisser une machine Colab ouverte, ni lancer plusieurs héros à la fois.
