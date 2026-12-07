"""Basile v3 (limier Basset Hound détective, bipède sans cape — standard Pixar HD 50k tris + visage 850px) :
- Statuette générée par TRELLIS 2 (`1024_cascade`, licence MIT).
- Longues oreilles tombantes rousses, museau crème expressif, veste tartan sarcelle/orange à fermoir doré,
  gilet moutarde boutonné, cravate bordeaux, pantalon brun, 8 animations bipèdes personnalisées (`limier`).
"""
import pathlib

import numpy as np

import genere as G
from genere_v3 import GenereV3, rendre_vues_argile_v3


def _retoucher_peinture_basile(P, N, col):
    """Étalonnage BD studio 100 % continu (`G.lisse`) pour Basile :
    respecte 100 % les carreaux tartan sarcelle/orange, ravive doucement le gilet moutarde et la fourrure rousse."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    sat = (cmax - cmin) / np.maximum(cmax, 1e-6)

    # 1) GILET MOUTARDE & BOUTONS DORÉS (`z in [0.54..1.05]`, centré devant `|x| < 0.22`)
    w_gil = (
        G.lisse(0.54, 0.58, z) * (1.0 - G.lisse(1.03, 1.07, z))
        * (1.0 - G.lisse(0.20, 0.24, np.abs(x)))
        * (1.0 - G.lisse(-0.04, 0.02, y))
        * G.lisse(0.45, 0.62, r) * G.lisse(0.26, 0.42, g)
        * (1.0 - G.lisse(0.24, 0.36, b))
        * G.lisse(0.50, 0.66, sat)
        * (1.0 - G.lisse(1.62, 1.88, r / np.maximum(g, 1e-4)))
    )
    m_gl = w_gil > 0.02
    if m_gl.any():
        idx = np.nonzero(m_gl)[0]
        wg = w_gil[idx] * 0.42
        lum = np.clip(0.74 + 0.28 * (r[idx] ** 0.72), 0.72, 1.04)
        r[idx] = r[idx] * (1.0 - wg) + np.clip(lum * 0.94, 0.0, 1.0) * wg
        g[idx] = g[idx] * (1.0 - wg) + np.clip(lum * 0.64, 0.0, 1.0) * wg
        b[idx] = b[idx] * (1.0 - wg) + np.clip(lum * 0.14, 0.0, 1.0) * wg

    # 2) TRUFFE NOIRE PROPRE (unifie les 2 micro-traits crème sous le surplomb de la truffe : `y < -0.56`, `z in [1.312..1.372]`)
    w_truffe = (
        G.lisse(1.312, 1.324, z) * (1.0 - G.lisse(1.362, 1.375, z))
        * (1.0 - G.lisse(0.056, 0.070, np.abs(x)))
        * (1.0 - G.lisse(-0.566, -0.553, y))
        * (1.0 - G.lisse(-0.10, 0.08, N[:, 2]))
    )
    m_tr = w_truffe > 0.02
    if m_tr.any():
        idx = np.nonzero(m_tr)[0]
        wt = w_truffe[idx] * 0.95
        r[idx] = r[idx] * (1.0 - wt) + 0.075 * wt
        g[idx] = g[idx] * (1.0 - wt) + 0.070 * wt
        b[idx] = b[idx] * (1.0 - wt) + 0.090 * wt

    # 3) SEMELLES CHAUSSURES (`z < 0.032`)
    w_sem = (1.0 - G.lisse(0.026, 0.032, z)) * (1.0 - G.lisse(0.55, 0.70, cmax))
    r *= (1.0 - 0.36 * w_sem)
    g *= (1.0 - 0.40 * w_sem)
    b *= (1.0 - 0.42 * w_sem)

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "basile-v3" / "sources"
MODELE = SOURCES / "basile-v3-trellis2.glb"

REPERES = {
    "crane": 1.65, "menton": 1.19,
    "epaule": (0.265, 0.020, 1.035), "coude": (0.375, 0.030, 0.855), "poignet": (0.455, 0.015, 0.675),
    "hanche": (0.145, 0.020, 0.560), "genou": (0.145, 0.024, 0.330), "cheville": (0.165, 0.005, 0.125),
    "orteil": (0.180, -0.145, 0.035),
}

PALETTE_BASILE = ("#c85224", "#f7e2b8", "#244d54", "#e06824", "#e29a24", "#7b2a4a", "#7c3d24", "#3e2216")

REGLAGES_MAILLAGE = dict(
    hauteur=1.66,
    refaire=0.0023,
    joint=0.0010,
    quadriflow_faces=25000,
    echelle_tete=1.00,
    z_cou=1.16,
    mains=1.00,
    poignet_rep=REPERES["poignet"],
    coude_rep=REPERES["coude"],
)


def rendre_argiles():
    rendre_vues_argile_v3(MODELE, SOURCES, **REGLAGES_MAILLAGE)


def construire(sortie, peint=True):
    return GenereV3(
        "Basile v3", sortie, MODELE, REPERES,
        hauteur=REGLAGES_MAILLAGE["hauteur"],
        refaire=REGLAGES_MAILLAGE["refaire"],
        joint=REGLAGES_MAILLAGE["joint"],
        quadriflow_faces=REGLAGES_MAILLAGE["quadriflow_faces"],
        echelle_tete=REGLAGES_MAILLAGE["echelle_tete"],
        mains=REGLAGES_MAILLAGE["mains"],
        vues=None,
        mode_natif_bd=True,
        retouche_peinture_fn=_retoucher_peinture_basile,
        palette_bd=PALETTE_BASILE,
        cape=None,
        coupe=0.81,
        nuque=(1.15, 1.24),
        trait=0.0034,
        visage_zone=(0.185, 0.015, 1.190, 1.620),
        embleme_zone=(0.240, 0.04, 0.560, 1.140),
        frange=0.008,
        ecart_bras_course=24.0,
        taille_texture=2048,
        ratio_coque=0.80,
        style_anim="limier",
    )
