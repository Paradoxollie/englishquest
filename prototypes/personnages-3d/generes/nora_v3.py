"""Nora v3 (apothicaire du bureau des enquêtes, bipède sans cape — standard Pixar HD 52k tris + visage 850px) :
- Statuette générée par TRELLIS 2 (`1536_cascade`, licence MIT).
- Carré brun ondulé + 2 barrettes cuivre, lunettes rondes laiton, blouse vert sauge, tablier cuir marron
  avec loupe & 2 fioles ambrées, gants cuir, pantalon kaki, bottes lacées, 8 animations (`apothicaire`).
"""
import pathlib

import numpy as np

import genere as G
from genere_v3 import GenereV3, rendre_vues_argile_v3


def _retoucher_peinture_nora(P, N, col):
    """Étalonnage BD studio 100 % continu (`G.lisse`) pour Nora :
    préserve les yeux/lunettes/taches de rousseur/outils du tablier, ravive blouse sauge, cuir marron et semelles."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    sat = (cmax - cmin) / np.maximum(cmax, 1e-6)

    # 1) BLOUSE VERT SAUGE (`z in [0.68..1.35]`)
    w_sauge = (
        G.lisse(0.67, 0.70, z) * (1.0 - G.lisse(1.33, 1.36, z))
        * G.lisse(1.01, 1.10, g / np.maximum(r, 1e-4))
        * G.lisse(1.08, 1.22, g / np.maximum(b, 1e-4))
        * G.lisse(0.32, 0.46, g)
        * (1.0 - G.lisse(0.36, 0.48, sat))
    )
    m_sg = w_sauge > 0.02
    if m_sg.any():
        idx = np.nonzero(m_sg)[0]
        ws = w_sauge[idx] * 0.38
        lum = np.clip(0.76 + 0.26 * (g[idx] ** 0.72), 0.74, 1.04)
        r[idx] = r[idx] * (1.0 - ws) + np.clip(lum * 0.66, 0.0, 1.0) * ws
        g[idx] = g[idx] * (1.0 - ws) + np.clip(lum * 0.73, 0.0, 1.0) * ws
        b[idx] = b[idx] * (1.0 - ws) + np.clip(lum * 0.56, 0.0, 1.0) * ws

    # 2) TABLIER CUIR MARRON (`z in [0.68..1.29]`, fondu continu doux)
    w_cuir = (
        G.lisse(0.67, 0.70, z) * (1.0 - G.lisse(1.27, 1.30, z))
        * (1.0 - G.lisse(0.18, 0.22, np.abs(x)))
        * G.lisse(0.24, 0.36, r)
        * G.lisse(1.45, 1.75, r / np.maximum(g, 1e-4))
        * G.lisse(2.15, 2.70, r / np.maximum(b, 1e-4))
        * G.lisse(0.45, 0.62, sat)
        * (1.0 - G.lisse(0.68, 0.80, r))
    )
    m_cr = w_cuir > 0.02
    if m_cr.any():
        idx = np.nonzero(m_cr)[0]
        wc = w_cuir[idx] * 0.42
        lum = np.clip(0.64 + 0.36 * (r[idx] ** 0.72), 0.62, 1.02)
        r[idx] = r[idx] * (1.0 - wc) + np.clip(lum * 0.64, 0.0, 1.0) * wc
        g[idx] = g[idx] * (1.0 - wc) + np.clip(lum * 0.33, 0.0, 1.0) * wc
        b[idx] = b[idx] * (1.0 - wc) + np.clip(lum * 0.17, 0.0, 1.0) * wc

    # 3) SEMELLES BOTTES (`z < 0.032`)
    w_sem = (1.0 - G.lisse(0.026, 0.032, z)) * (1.0 - G.lisse(0.55, 0.70, cmax))
    r *= (1.0 - 0.38 * w_sem)
    g *= (1.0 - 0.42 * w_sem)
    b *= (1.0 - 0.44 * w_sem)

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "nora-v3" / "sources"
MODELE = SOURCES / "nora-v3-trellis2.glb"

REPERES = {
    "crane": 1.655, "menton": 1.375,
    "epaule": (0.145, 0.035, 1.215), "coude": (0.245, 0.030, 1.035), "poignet": (0.340, -0.045, 0.845),
    "hanche": (0.095, 0.005, 0.745), "genou": (0.118, 0.065, 0.430), "cheville": (0.135, 0.055, 0.130),
    "orteil": (0.145, -0.105, 0.035),
}

PALETTE_NORA = ("#a4b290", "#8c4b26", "#747850", "#5d311e", "#de7b33", "#dfac42", "#f3b37c", "#5c331a")

REGLAGES_MAILLAGE = dict(
    hauteur=1.66,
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
        "Nora v3", sortie, MODELE, REPERES,
        hauteur=REGLAGES_MAILLAGE["hauteur"],
        refaire=REGLAGES_MAILLAGE["refaire"],
        joint=REGLAGES_MAILLAGE["joint"],
        quadriflow_faces=REGLAGES_MAILLAGE["quadriflow_faces"],
        echelle_tete=REGLAGES_MAILLAGE["echelle_tete"],
        mains=REGLAGES_MAILLAGE["mains"],
        vues=None,
        mode_natif_bd=True,
        retouche_peinture_fn=_retoucher_peinture_nora,
        palette_bd=PALETTE_NORA,
        cape=None,
        coupe=1.04,
        nuque=(1.35, 1.40),
        trait=0.0032,
        visage_zone=(0.115, 0.010, 1.375, 1.565),
        embleme_zone=(0.175, 0.04, 0.700, 1.300),
        frange=0.008,
        ecart_bras_course=17.0,
        taille_texture=2048,
        ratio_coque=0.80,
        style_anim="apothicaire",
    )
