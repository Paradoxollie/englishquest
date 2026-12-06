"""Atlas v3 (ours polaire alpiniste bipède à fourrure & épaulière cristalline — standard 100 % natif 3D HD) :
- Statuette générée par TRELLIS 2 (`1536_cascade`, licence MIT).
- Volume plein 6 axes + OpenVDB Voxel Remesh (`0 non-manifold`, `0` cavité interne) + `44 000` triangles protégés
  + `Smart UV 54°/48°` zéro chevauchement + AO 16 rayons + courbure 3D + shader BD volumétrique.
- Garde-fou rayon de tête (`dans_tete`) : l'épaulière de cristaux de glace cyan reste solidaire de l'épaule gauche !
- Peinture 100 % native 3D par ray-cast extérieur : fourrure blanc-crème texturée, cristaux de glace cyan facettés,
  harnais violet tressé, corde d'escalade orange vif enroulée à la hanche, pantalon cargo bleu nuit, boucles &
  mousqueton laiton doré, griffes et museau ardoise sombre.
- 8 animations bipèdes variées (`repos`, `marche`, `course`, `saut`, `glissade`, `esquive`, `attaque`, `victoire`).
"""
import pathlib

import numpy as np

import genere as G
from genere_v3 import GenereV3, rendre_vues_argile_v3


def _retoucher_peinture_atlas(P, N, col):
    """Étalonnage BD studio 100 % lissé `G.lisse` (ZÉRO masque booléen 0/1 sec -> zéro pixel bleu/noir/orange
    parasite sur la corde orange, le mousqueton laiton ni les boutons de poche !) :
    - Fourrure blanc-crème polaire chaleureuse et lumineuse.
    - Cristaux de glace cyan facettés & neige glaciale sur l'épaule gauche.
    - Corde d'escalade orange propre, harnais violet tressé, pantalon cargo bleu nuit et laiton doré soyeux."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    sat = (cmax - cmin) / np.maximum(cmax, 1e-6)

    # 0) NETTOYAGE PROPRE DU MOUSQUETON HANCHE DROITE (`x < -0.20`, vue gauche du spectateur) :
    # L'intérieur du triangle du mousqueton (bouché par la solidification) capte des taches sombres/marron/noires ;
    # on harmonise en bleu cargo propre les creux sombres à l'intérieur du mousqueton (en préservant le bord laiton !).
    dans_mousq_int = (
        (x < -0.215) & (x > -0.345) & (y > -0.13) & (y < 0.09) & (z > 0.73) & (z < 0.93)
        & (cmax < 0.42) & (r < 0.44) & ~((r > 0.34) & (g > 0.24) & (b < 0.14))
    )
    if dans_mousq_int.any():
        idx_m = np.nonzero(dans_mousq_int)[0]
        wm = np.clip((0.42 - cmax[idx_m]) / 0.22, 0.0, 1.0)
        r[idx_m] = r[idx_m] * (1.0 - wm) + 0.18 * wm
        g[idx_m] = g[idx_m] * (1.0 - wm) + 0.21 * wm
        b[idx_m] = b[idx_m] * (1.0 - wm) + 0.42 * wm
        print("ATLAS INTÉRIEUR MOUSQUETON NETTOYÉ : %d texels" % len(idx_m))

    # 0b) NETTOYAGE PROPRE DES TACHES BLEUES/NOIRES SUR LA CORDE ORANGE HANCHE GAUCHE (`x > 0.17`) :
    # Sur le cœur de la corde enroulée (`x > 0.175`, `y in [-0.14..0.05]`, `z in [0.71..0.95]`), retire tout micro-point
    # sombre/bleu parasite issu de la proximité de la griffe du pouce gauche (sans toucher au pantalon sous la corde !).
    sur_corde_coeur = (
        (x > 0.185) & (x < 0.325) & (y > -0.145) & (y < 0.045) & (z > 0.725) & (z < 0.945)
        & (N[:, 0] > 0.20)
    )
    # Seules les taches très sombres (`cmax < 0.26`) incrustées en plein cœur de la corde orange (hors pantalon bleu franc)
    tache_corde = sur_corde_coeur & (cmax < 0.26)
    if tache_corde.any():
        idx_tc = np.nonzero(tache_corde)[0]
        wt = np.clip((0.26 - cmax[idx_tc]) / 0.14, 0.0, 1.0)
        r[idx_tc] = r[idx_tc] * (1.0 - wt) + 0.76 * wt
        g[idx_tc] = g[idx_tc] * (1.0 - wt) + 0.33 * wt
        b[idx_tc] = b[idx_tc] * (1.0 - wt) + 0.08 * wt
        print("ATLAS TACHES SOMBRES CORDE NETTOYÉES : %d texels" % len(idx_tc))

    # Recalcule cmax/cmin/sat après nettoyage local
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    sat = (cmax - cmin) / np.maximum(cmax, 1e-6)

    # 1) CRISTAUX DE GLACE CYAN FACETTÉS (fondu continu `G.lisse`) :
    w_glace = (
        G.lisse(0.12, 0.18, x) * G.lisse(1.03, 1.10, z)
        * G.lisse(1.20, 1.38, b / np.maximum(r, 1e-4))
        * G.lisse(1.06, 1.22, g / np.maximum(r, 1e-4))
        * G.lisse(0.30, 0.42, b)
    )
    if (w_glace > 0.02).any():
        idx = np.nonzero(w_glace > 0.02)[0]
        wg = w_glace[idx] * 0.70
        v = np.clip(b[idx], 0.36, 1.0)
        rt_ = np.clip(r[idx] * 0.45 + 0.14 * (v ** 1.25), 0.0, 1.0)
        gt_ = np.clip(g[idx] * 0.62 + 0.36 * (v ** 0.78), 0.0, 1.0)
        bt_ = np.clip(b[idx] * 0.65 + 0.38 * (v ** 0.70), 0.0, 1.0)
        r[idx] = r[idx] * (1.0 - wg) + rt_ * wg
        g[idx] = g[idx] * (1.0 - wg) + gt_ * wg
        b[idx] = b[idx] * (1.0 - wg) + bt_ * wg

    # 2) CORDE D'ESCALADE ORANGE VIF (fondu continu doux — ne casse JAMAIS les boutons laiton ni les ombres de corde !) :
    w_corde = (
        G.lisse(0.54, 0.64, z) * (1.0 - G.lisse(1.06, 1.16, z))
        * G.lisse(0.36, 0.52, r)
        * G.lisse(1.48, 1.78, r / np.maximum(g, 1e-4))
        * G.lisse(2.40, 3.20, r / np.maximum(b, 1e-4))
        * G.lisse(0.52, 0.68, sat)
    )
    if (w_corde > 0.02).any():
        idx = np.nonzero(w_corde > 0.02)[0]
        wc = w_corde[idx] * 0.62
        v = np.clip(r[idx], 0.32, 1.0)
        lum = np.clip(0.68 + 0.34 * (v ** 0.72), 0.65, 1.04)
        r[idx] = r[idx] * (1.0 - wc) + np.clip(lum * 0.96, 0.0, 1.0) * wc
        g[idx] = g[idx] * (1.0 - wc) + np.clip(lum * 0.42, 0.0, 1.0) * wc
        b[idx] = b[idx] * (1.0 - wc) + np.clip(lum * 0.09, 0.0, 1.0) * wc
        print("ATLAS CORDE ORANGE SOYEUSE : %d texels" % len(idx))

    # 3) PANTALON CARGO BLEU-NUIT & HARNAIS VIOLET (fondu continu — zéro saut bleu sur corde ou laiton !) :
    w_cargo = (
        (1.0 - w_glace) * (1.0 - w_corde)
        * G.lisse(0.10, 0.16, z) * (1.0 - G.lisse(1.26, 1.36, z))
        * G.lisse(1.14, 1.32, b / np.maximum(r, 1e-4))
        * G.lisse(1.08, 1.24, b / np.maximum(g, 1e-4))
        * (1.0 - G.lisse(0.36, 0.48, r))
        * (1.0 - G.lisse(0.40, 0.52, g))
    )
    if (w_cargo > 0.02).any():
        idx = np.nonzero(w_cargo > 0.02)[0]
        wcg = w_cargo[idx] * 0.58
        v = np.clip(b[idx] / 0.58, 0.25, 1.0)
        grain = 1.0 + 0.018 * np.sin(x[idx] * 380.0 + z[idx] * 260.0) * np.sin(y[idx] * 380.0 - z[idx] * 290.0)
        lum = np.clip((0.68 + 0.34 * (v ** 0.72)) * grain, 0.66, 1.04)
        w_har = G.lisse(0.70, 0.78, z[idx]) * G.lisse(0.98, 1.08, r[idx] / np.maximum(g[idx], 1e-4))
        rt_ = lum * (0.24 * (1.0 - w_har) + 0.39 * w_har)
        gt_ = lum * (0.27 * (1.0 - w_har) + 0.36 * w_har)
        bt_ = lum * (0.51 * (1.0 - w_har) + 0.61 * w_har)
        r[idx] = r[idx] * (1.0 - wcg) + np.clip(rt_, 0.0, 1.0) * wcg
        g[idx] = g[idx] * (1.0 - wcg) + np.clip(gt_, 0.0, 1.0) * wcg
        b[idx] = b[idx] * (1.0 - wcg) + np.clip(bt_, 0.0, 1.0) * wcg

    # 4) LAITON DORÉ (mousqueton, boucles, boutons cargo — fondu continu doux, préserve 100 % les bords arrondis !) :
    w_or = (
        (1.0 - w_corde) * (1.0 - w_cargo)
        * G.lisse(0.42, 0.48, z) * (1.0 - G.lisse(1.34, 1.42, z))
        * (1.0 - G.lisse(0.32, 0.40, np.abs(x)))
        * G.lisse(0.46, 0.60, r) * G.lisse(0.30, 0.44, g)
        * (1.0 - G.lisse(0.26, 0.40, b))
        * G.lisse(0.50, 0.66, sat)
        * G.lisse(1.90, 2.50, r / np.maximum(b, 1e-4))
        * (1.0 - G.lisse(1.52, 1.76, r / np.maximum(g, 1e-4)))
    )
    if (w_or > 0.02).any():
        idx = np.nonzero(w_or > 0.02)[0]
        wo = w_or[idx] * 0.55
        v = np.clip(r[idx], 0.42, 1.0)
        lum = np.clip(0.76 + 0.26 * (v ** 0.70), 0.74, 1.04)
        r[idx] = r[idx] * (1.0 - wo) + np.clip(lum * 0.94, 0.0, 1.0) * wo
        g[idx] = g[idx] * (1.0 - wo) + np.clip(lum * 0.72, 0.0, 1.0) * wo
        b[idx] = b[idx] * (1.0 - wo) + np.clip(lum * 0.24, 0.0, 1.0) * wo

    # 5) FOURRURE POLAIRE BLANC-CRÈME CHAUDE & NEIGE (fondu continu doux) :
    w_neige = G.lisse(0.16, 0.22, x) * G.lisse(1.22, 1.28, z) * G.lisse(0.58, 0.68, cmin) * (1.0 - G.lisse(0.10, 0.18, sat))
    w_fourrure = (
        (1.0 - w_glace) * (1.0 - w_corde) * (1.0 - w_cargo) * (1.0 - w_or) * (1.0 - w_neige)
        * G.lisse(0.36, 0.48, cmin)
        * G.lisse(1.00, 1.08, r / np.maximum(b, 1e-4))
        * (1.0 - G.lisse(0.30, 0.42, sat))
    )
    if (w_fourrure > 0.02).any():
        idx = np.nonzero(w_fourrure > 0.02)[0]
        wf = w_fourrure[idx] * 0.28
        r[idx] = np.clip(r[idx] * (1.0 - wf) + 0.98 * wf, 0.0, 1.0)
        g[idx] = np.clip(g[idx] * (1.0 - wf) + 0.94 * wf, 0.0, 1.0)
        b[idx] = np.clip(b[idx] * (1.0 - wf) + 0.83 * wf, 0.0, 1.0)

    if (w_neige > 0.02).any():
        idx = np.nonzero(w_neige > 0.02)[0]
        wn = w_neige[idx] * 0.35
        r[idx] = np.clip(r[idx] * (1.0 - wn) + 0.95 * wn, 0.0, 1.0)
        g[idx] = np.clip(g[idx] * (1.0 - wn) + 0.98 * wn, 0.0, 1.0)
        b[idx] = np.clip(b[idx] * (1.0 - wn) + 1.00 * wn, 0.0, 1.0)

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "atlas-v3" / "sources"
MODELE = SOURCES / "atlas-v3-trellis2.glb"

REPERES = {
    "crane": 1.79, "menton": 1.40,
    "epaule": (0.285, 0.055, 1.275), "coude": (0.455, 0.070, 1.030), "poignet": (0.525, -0.015, 0.810),
    "hanche": (0.195, 0.010, 0.795), "genou": (0.215, 0.015, 0.435), "cheville": (0.220, 0.060, 0.135),
    "orteil": (0.225, -0.155, 0.040),
}

PALETTE_ATLAS = ("#fbf1d7", "#5cc8e2", "#3b427d", "#5d5c96", "#f06c18", "#e5ac40", "#262138")

REGLAGES_MAILLAGE = dict(
    hauteur=1.82,
    refaire=0.0024,
    joint=0.0010,
    quadriflow_faces=25000,
    echelle_tete=1.00,
    z_cou=1.40,
    mains=1.00,
    poignet_rep=REPERES["poignet"],
    coude_rep=REPERES["coude"],
)


def rendre_argiles():
    rendre_vues_argile_v3(MODELE, SOURCES, **REGLAGES_MAILLAGE)


def construire(sortie, peint=True):
    return GenereV3(
        "Atlas v3", sortie, MODELE, REPERES,
        hauteur=REGLAGES_MAILLAGE["hauteur"],
        refaire=REGLAGES_MAILLAGE["refaire"],
        joint=REGLAGES_MAILLAGE["joint"],
        quadriflow_faces=REGLAGES_MAILLAGE["quadriflow_faces"],
        echelle_tete=REGLAGES_MAILLAGE["echelle_tete"],
        mains=REGLAGES_MAILLAGE["mains"],
        vues=None,
        mode_natif_bd=True,
        retouche_peinture_fn=_retoucher_peinture_atlas,
        palette_bd=PALETTE_ATLAS,
        cape=None,
        coupe=1.04,
        nuque=(1.40, 1.47),
        trait=0.0034,
        visage_zone=(0.180, 0.020, 1.390, 1.715),
        embleme_zone=(0.260, 0.05, 0.850, 1.360),
        frange=0.008,
        ecart_bras_course=24.0,
        taille_texture=2048,
        ratio_coque=0.80,
        style_anim="colosse",
    )
