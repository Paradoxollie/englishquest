"""Léo v3 (skateur des quais, bipède sans cape — standard Pixar HD 52k tris + visage 850px) :
- Statuette générée par TRELLIS 2 (`1536_cascade`, licence MIT).
- Bonnet moutarde côtelé, mèches noires, sweat à capuche bleu marine/crème, pantalon cargo anthracite,
  baskets skateur marine/crème/moutarde, 8 animations bipèdes personnalisées (`skateur`).
"""
import pathlib

import numpy as np

import genere as G
from genere_v3 import GenereV3, rendre_vues_argile_v3


def _retoucher_peinture_leo(P, N, col):
    """Étalonnage BD studio 100 % continu anti-aliasé (`G.lisse`) :
    ravive délicatement le bonnet moutarde, le sweat bleu marine, la bordure crème et les semelles."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    sat = (cmax - cmin) / np.maximum(cmax, 1e-6)

    # 1) BONNET MOUTARDE & ACCENTS BASKETS (`z > 1.46` ou `z < 0.14`) : or chaud lumineux
    w_mout = (
        (G.lisse(1.44, 1.48, z) + (1.0 - G.lisse(0.11, 0.14, z)))
        * G.lisse(0.45, 0.62, r) * G.lisse(0.28, 0.44, g)
        * (1.0 - G.lisse(0.28, 0.40, b))
        * G.lisse(0.48, 0.64, sat)
    )
    w_mout = np.clip(w_mout, 0.0, 1.0)
    m_mt = w_mout > 0.02
    if m_mt.any():
        idx = np.nonzero(m_mt)[0]
        wm = w_mout[idx] * 0.48
        lum = np.clip(0.74 + 0.28 * (cmax[idx] ** 0.72), 0.72, 1.04)
        r[idx] = r[idx] * (1.0 - wm) + np.clip(lum * 0.96, 0.0, 1.0) * wm
        g[idx] = g[idx] * (1.0 - wm) + np.clip(lum * 0.72, 0.0, 1.0) * wm
        b[idx] = b[idx] * (1.0 - wm) + np.clip(lum * 0.14, 0.0, 1.0) * wm

    # 2) SWEAT BLEU MARINE (`z in [0.80..1.36]`, fondu continu)
    w_mar = (
        G.lisse(0.79, 0.82, z) * (1.0 - G.lisse(1.34, 1.37, z))
        * G.lisse(1.16, 1.36, b / np.maximum(r, 1e-4))
        * (1.0 - G.lisse(0.42, 0.54, b))
        * G.lisse(0.14, 0.24, b)
    )
    m_mr = w_mar > 0.02
    if m_mr.any():
        idx = np.nonzero(m_mr)[0]
        wm = w_mar[idx] * 0.45
        v = np.clip(b[idx] / 0.48, 0.25, 1.0)
        lum = 0.20 + 0.24 * (v ** 0.72)
        r[idx] = r[idx] * (1.0 - wm) + np.clip(lum * 0.46, 0.0, 1.0) * wm
        g[idx] = g[idx] * (1.0 - wm) + np.clip(lum * 0.64, 0.0, 1.0) * wm
        b[idx] = b[idx] * (1.0 - wm) + np.clip(lum * 1.06, 0.0, 1.0) * wm

    # 3) CHEVEUX NOIRS (harmonise légèrement sans toucher le bonnet ni le visage)
    w_ch = (
        G.lisse(1.40, 1.44, z) * (1.0 - G.lisse(1.59, 1.63, z))
        * (1.0 - G.lisse(0.20, 0.30, cmax))
    )
    m_ch = w_ch > 0.02
    if m_ch.any():
        idx = np.nonzero(m_ch)[0]
        wc = w_ch[idx] * 0.40
        l_ch = np.clip(cmax[idx], 0.08, 0.22)
        r[idx] = r[idx] * (1.0 - wc) + (l_ch * 0.94) * wc
        g[idx] = g[idx] * (1.0 - wc) + (l_ch * 0.94) * wc
        b[idx] = b[idx] * (1.0 - wc) + (l_ch * 1.12) * wc

    # 4) BORD INFÉRIEUR DES SEMELLES (`z < 0.014`)
    w_sem = 1.0 - G.lisse(0.008, 0.014, z)
    r *= (1.0 - 0.16 * w_sem)
    g *= (1.0 - 0.16 * w_sem)
    b *= (1.0 - 0.18 * w_sem)

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "leo-v3" / "sources"
MODELE = SOURCES / "leo-v3-trellis2.glb"

REPERES = {
    "crane": 1.67, "menton": 1.365,
    "epaule": (0.165, 0.015, 1.215), "coude": (0.270, 0.020, 1.005), "poignet": (0.335, -0.020, 0.820),
    "hanche": (0.095, 0.000, 0.780), "genou": (0.115, 0.032, 0.440), "cheville": (0.130, 0.045, 0.135),
    "orteil": (0.155, -0.145, 0.035),
}

PALETTE_LEO = ("#f4b522", "#233359", "#f7e8c4", "#4e5460", "#df8b49", "#1c1b22")

REGLAGES_MAILLAGE = dict(
    hauteur=1.68,
    refaire=0.0018,
    joint=0.0008,
    quadriflow_faces=26000,
    echelle_tete=1.00,
    z_cou=1.35,
    mains=1.00,
    poignet_rep=REPERES["poignet"],
    coude_rep=REPERES["coude"],
)


def rendre_argiles():
    rendre_vues_argile_v3(MODELE, SOURCES, **REGLAGES_MAILLAGE)


def construire(sortie, peint=True):
    return GenereV3(
        "Leo v3", sortie, MODELE, REPERES,
        hauteur=REGLAGES_MAILLAGE["hauteur"],
        refaire=REGLAGES_MAILLAGE["refaire"],
        joint=REGLAGES_MAILLAGE["joint"],
        quadriflow_faces=REGLAGES_MAILLAGE["quadriflow_faces"],
        echelle_tete=REGLAGES_MAILLAGE["echelle_tete"],
        mains=REGLAGES_MAILLAGE["mains"],
        vues=None,
        mode_natif_bd=True,
        retouche_peinture_fn=_retoucher_peinture_leo,
        palette_bd=PALETTE_LEO,
        cape=None,
        coupe=1.00,
        nuque=(1.35, 1.40),
        trait=0.0032,
        visage_zone=(0.115, 0.005, 1.355, 1.560),
        embleme_zone=(0.160, 0.03, 0.840, 1.280),
        frange=0.008,
        ecart_bras_course=16.0,
        taille_texture=2048,
        ratio_coque=0.80,
        style_anim="skateur",
    )
