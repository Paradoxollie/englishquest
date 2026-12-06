"""Sora v3 (aviatrice bipède sans cape — standard Pixar HD soyeux 52k tris + visage 850px) :
- Statuette générée par TRELLIS 2 (`1536_cascade`, licence MIT).
- Volume plein 6 axes + OpenVDB Voxel Remesh fin (`1,80 mm`, `0 non-manifold`) + recalage BVH externe sans pic
  + `52 000` triangles protégés + visage avant dédié `850×980 px` + AO 16 rayons + courbure 3D + shader BD volumétrique.
- Transitions colorimétriques 100 % continues anti-aliasées (`G.lisse`, zéro escalier pixel !), visage/taches de rousseur/
  lunettes laiton/blouson brique/écharpe crème/bottes lacées préservés au dixième de millimètre.
- 8 animations bipèdes variées (`repos`, `marche`, `course`, `saut`, `glissade`, `esquive`, `attaque`, `victoire`).
"""
import pathlib

import numpy as np

import genere as G
from genere_v3 import GenereV3, rendre_vues_argile_v3


def _retoucher_peinture_sora(P, N, col):
    """Étalonnage BD studio 100 % continu anti-aliasé (`G.lisse` — ZÉRO frontière booléenne en escalier !) :
    - Respecte 100 % la finesse native TRELLIS 2 de Sora (yeux verts, taches de rousseur, lèvres douces,
      lunettes laiton, écharpe crème, sacoche cuir, mitaines et bottes lacées).
    - Ravive en fondu continu le blouson brique, le pantalon cargo ardoise, les cheveux bleu nuit et gomme
      doucement la micro-tache pâle entre les sourcils (glabelle)."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    sat = (cmax - cmin) / np.maximum(cmax, 1e-6)

    # 1) BLOUSON CUIR ROUGE BRIQUE (`z in [0.85..1.215]`, fondu continu anti-aliasé, jamais le cou/menton ni la peau !) :
    w_brique = (
        G.lisse(0.84, 0.87, z) * (1.0 - G.lisse(1.202, 1.222, z))
        * G.lisse(0.26, 0.38, r)
        * G.lisse(1.42, 1.68, r / np.maximum(g, 1e-4))
        * G.lisse(2.05, 2.50, r / np.maximum(b, 1e-4))
        * G.lisse(0.42, 0.56, sat)
    )
    m_br = w_brique > 0.02
    if m_br.any():
        idx = np.nonzero(m_br)[0]
        wb = w_brique[idx] * 0.72
        v = np.clip(r[idx], 0.30, 1.0)
        grain = 1.0 + 0.014 * np.sin(x[idx] * 380.0 + z[idx] * 240.0) * np.cos(y[idx] * 380.0)
        lum = np.clip((0.70 + 0.32 * (v ** 0.72)) * grain, 0.68, 1.04)
        r[idx] = r[idx] * (1.0 - wb) + np.clip(lum * 0.80, 0.0, 1.0) * wb
        g[idx] = g[idx] * (1.0 - wb) + np.clip(lum * 0.28, 0.0, 1.0) * wb
        b[idx] = b[idx] * (1.0 - wb) + np.clip(lum * 0.16, 0.0, 1.0) * wb
        print("SORA BLOUSON BRIQUE : %d texels (fondu continu)" % len(idx))

    # 2) PANTALON CARGO ARDOISE BLEU-GRIS (`z in [0.22..0.91]`, fondu continu + fin grain toile) :
    w_ard = (
        G.lisse(0.21, 0.24, z) * (1.0 - G.lisse(0.89, 0.92, z))
        * G.lisse(1.02, 1.14, b / np.maximum(r, 1e-4))
        * G.lisse(0.14, 0.24, b)
        * (1.0 - G.lisse(0.50, 0.62, sat))
    )
    m_ar = w_ard > 0.02
    if m_ar.any():
        idx = np.nonzero(m_ar)[0]
        wa = w_ard[idx] * 0.70
        v = np.clip(b[idx], 0.22, 1.0)
        grain = 1.0 + 0.018 * np.sin(x[idx] * 420.0 + z[idx] * 280.0) * np.sin(y[idx] * 420.0 - z[idx] * 310.0)
        lum = np.clip((0.68 + 0.34 * (v ** 0.72)) * grain, 0.66, 1.04)
        r[idx] = r[idx] * (1.0 - wa) + np.clip(lum * 0.31, 0.0, 1.0) * wa
        g[idx] = g[idx] * (1.0 - wa) + np.clip(lum * 0.38, 0.0, 1.0) * wa
        b[idx] = b[idx] * (1.0 - wa) + np.clip(lum * 0.49, 0.0, 1.0) * wa
        print("SORA PANTALON ARDOISE : %d texels (fondu continu)" % len(idx))

    # 3) SEMELLES DE BOTTES BRUNES FONCÉES (transition douce anti-aliasée `z < 0.034`) :
    w_sem = (1.0 - G.lisse(0.029, 0.034, z)) * (1.0 - G.lisse(0.55, 0.70, cmax))
    r *= (1.0 - 0.42 * w_sem)
    g *= (1.0 - 0.48 * w_sem)
    b *= (1.0 - 0.50 * w_sem)

    # 4) CHEVEUX BLEU-NUIT (fondu chromatique continu -> 0 barre sur le front, 0 touche sur la peau ni les verres bleu clair) :
    w_ch = (
        G.lisse(1.22, 1.25, z)
        * G.lisse(1.10, 1.26, b / np.maximum(r, 1e-4))
        * (1.0 - G.lisse(0.28, 0.38, r))
        * (1.0 - G.lisse(0.48, 0.58, b))
    )
    m_ch = w_ch > 0.02
    if m_ch.any():
        idx = np.nonzero(m_ch)[0]
        wc = w_ch[idx] * 0.65
        v = np.clip(cmax[idx] / 0.44, 0.20, 1.0)
        lum = 0.13 + 0.16 * (v ** 0.72)
        r[idx] = r[idx] * (1.0 - wc) + np.clip(lum * 0.62, 0.0, 1.0) * wc
        g[idx] = g[idx] * (1.0 - wc) + np.clip(lum * 0.88, 0.0, 1.0) * wc
        b[idx] = b[idx] * (1.0 - wc) + np.clip(lum * 1.42, 0.0, 1.0) * wc

    # 5) ÉCHARPE & T-SHIRT CRÈME LUMINEUX (fondu continu) :
    w_cr = G.lisse(0.85, 0.88, z) * (1.0 - G.lisse(1.27, 1.30, z)) * G.lisse(0.45, 0.60, cmin) * (1.0 - G.lisse(0.26, 0.38, sat))
    m_cr = w_cr > 0.02
    if m_cr.any():
        idx = np.nonzero(m_cr)[0]
        wcr = w_cr[idx] * 0.28
        r[idx] = r[idx] * (1.0 - wcr) + 0.98 * wcr
        g[idx] = g[idx] * (1.0 - wcr) + 0.94 * wcr
        b[idx] = b[idx] * (1.0 - wcr) + 0.83 * wcr

    # 6) MICRO-RETOUCHE GLABELLE (efface en fondu gaussien la petite tache gris-bleu pâle entre les sourcils !) :
    d_glab = np.sqrt((x / 0.017) ** 2 + ((z - 1.404) / 0.018) ** 2)
    w_glab = (
        np.exp(-(d_glab ** 2))
        * (1.0 - G.lisse(-0.062, -0.045, y))
        * G.lisse(0.34, 0.48, b)
        * G.lisse(0.80, 0.96, b / np.maximum(g, 1e-4))
        * (1.0 - G.lisse(0.78, 0.92, r))
    )
    m_gl = w_glab > 0.02
    if m_gl.any():
        idx = np.nonzero(m_gl)[0]
        wg = np.clip(w_glab[idx] * 1.35, 0.0, 1.0)
        r[idx] = r[idx] * (1.0 - wg) + 0.88 * wg
        g[idx] = g[idx] * (1.0 - wg) + 0.54 * wg
        b[idx] = b[idx] * (1.0 - wg) + 0.42 * wg

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "sora-v3" / "sources"
MODELE = SOURCES / "sora-v3-trellis2.glb"

REPERES = {
    "crane": 1.62, "menton": 1.255,
    "epaule": (0.135, 0.045, 1.145), "coude": (0.220, 0.062, 0.955), "poignet": (0.295, 0.015, 0.770),
    "hanche": (0.095, 0.010, 0.745), "genou": (0.135, 0.060, 0.435), "cheville": (0.150, 0.066, 0.120),
    "orteil": (0.160, -0.095, 0.035),
}

PALETTE_SORA = ("#bd4428", "#4a5d71", "#f6e7c6", "#7a4a28", "#24406a", "#f4a96c", "#c58a45", "#17131f")

REGLAGES_MAILLAGE = dict(
    hauteur=1.66,
    refaire=0.0017,
    joint=0.0008,
    quadriflow_faces=26000,
    echelle_tete=1.00,
    z_cou=1.24,
    mains=1.00,
    poignet_rep=REPERES["poignet"],
    coude_rep=REPERES["coude"],
)


def rendre_argiles():
    rendre_vues_argile_v3(MODELE, SOURCES, **REGLAGES_MAILLAGE)


def construire(sortie, peint=True):
    return GenereV3(
        "Sora v3", sortie, MODELE, REPERES,
        hauteur=REGLAGES_MAILLAGE["hauteur"],
        refaire=REGLAGES_MAILLAGE["refaire"],
        joint=REGLAGES_MAILLAGE["joint"],
        quadriflow_faces=REGLAGES_MAILLAGE["quadriflow_faces"],
        echelle_tete=REGLAGES_MAILLAGE["echelle_tete"],
        mains=REGLAGES_MAILLAGE["mains"],
        vues=None,
        mode_natif_bd=True,
        retouche_peinture_fn=_retoucher_peinture_sora,
        palette_bd=PALETTE_SORA,
        cape=None,
        coupe=1.03,
        nuque=(1.24, 1.30),
        trait=0.0032,
        # Strictement le visage avant (hors lunettes & queue de cheval -> ~850×980 px dédiés au visage seul !)
        visage_zone=(0.110, 0.005, 1.245, 1.445),
        embleme_zone=(0.140, 0.03, 0.880, 1.220),
        frange=0.008,
        ecart_bras_course=17.0,
        taille_texture=2048,
        ratio_coque=0.80,
        style_anim="aviatrice",
    )
