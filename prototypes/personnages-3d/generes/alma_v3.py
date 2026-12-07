"""Alma v3 (messagère du bureau des enquêtes, bipède sans cape — standard Pixar HD 52k tris + visage 850px) :
- Statuette générée par TRELLIS 2 (`1536_cascade`, licence MIT).
- Cheveux poivre et sel ondulés, veste vert émeraude à patch jaune, sacoche courrier rouge corail,
  pantalon bleu indigo, bottines lacées marron, 8 animations bipèdes personnalisées (`messagere`).
"""
import pathlib

import numpy as np

import genere as G
from genere_v3 import GenereV3, rendre_vues_argile_v3


def _retoucher_peinture_alma(P, N, col):
    """Étalonnage BD studio 100 % continu (`G.lisse`) pour Alma :
    ravive la veste émeraude, la sacoche rouge corail, le pantalon indigo et les semelles."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    sat = (cmax - cmin) / np.maximum(cmax, 1e-6)

    # 1) SACOCHE & BANDOULIÈRE ROUGE CORAIL (`z in [0.68..1.33]`, jamais la peau ni les lèvres)
    w_corail = (
        G.lisse(0.67, 0.70, z) * (1.0 - G.lisse(1.31, 1.34, z))
        * G.lisse(0.42, 0.56, r)
        * G.lisse(1.48, 1.85, r / np.maximum(g, 1e-4))
        * G.lisse(1.65, 2.15, r / np.maximum(b, 1e-4))
        * G.lisse(0.45, 0.60, sat)
    )
    m_co = w_corail > 0.02
    if m_co.any():
        idx = np.nonzero(m_co)[0]
        wc = w_corail[idx] * 0.52
        lum = np.clip(0.72 + 0.30 * (r[idx] ** 0.72), 0.70, 1.04)
        r[idx] = r[idx] * (1.0 - wc) + np.clip(lum * 0.94, 0.0, 1.0) * wc
        g[idx] = g[idx] * (1.0 - wc) + np.clip(lum * 0.34, 0.0, 1.0) * wc
        b[idx] = b[idx] * (1.0 - wc) + np.clip(lum * 0.26, 0.0, 1.0) * wc

    # 2) VESTE VERT ÉMERAUDE (`z in [0.80..1.37]`)
    w_vert = (
        G.lisse(0.79, 0.82, z) * (1.0 - G.lisse(1.36, 1.39, z))
        * G.lisse(1.12, 1.28, g / np.maximum(r, 1e-4))
        * G.lisse(1.04, 1.18, g / np.maximum(b, 1e-4))
        * G.lisse(0.18, 0.30, g)
    )
    m_ve = w_vert > 0.02
    if m_ve.any():
        idx = np.nonzero(m_ve)[0]
        wv = w_vert[idx] * 0.48
        v = np.clip(g[idx] / 0.60, 0.25, 1.0)
        lum = 0.38 + 0.34 * (v ** 0.72)
        r[idx] = r[idx] * (1.0 - wv) + np.clip(lum * 0.38, 0.0, 1.0) * wv
        g[idx] = g[idx] * (1.0 - wv) + np.clip(lum * 0.84, 0.0, 1.0) * wv
        b[idx] = b[idx] * (1.0 - wv) + np.clip(lum * 0.66, 0.0, 1.0) * wv

    # 3) PANTALON BLEU INDIGO (`z in [0.22..0.88]`)
    w_ind = (
        G.lisse(0.21, 0.24, z) * (1.0 - G.lisse(0.86, 0.89, z))
        * (1.0 - w_corail) * (1.0 - w_vert)
        * G.lisse(1.12, 1.28, b / np.maximum(r, 1e-4))
        * G.lisse(0.16, 0.28, b)
    )
    m_in = w_ind > 0.02
    if m_in.any():
        idx = np.nonzero(m_in)[0]
        wi = w_ind[idx] * 0.45
        v = np.clip(b[idx] / 0.56, 0.25, 1.0)
        lum = 0.28 + 0.30 * (v ** 0.72)
        r[idx] = r[idx] * (1.0 - wi) + np.clip(lum * 0.50, 0.0, 1.0) * wi
        g[idx] = g[idx] * (1.0 - wi) + np.clip(lum * 0.62, 0.0, 1.0) * wi
        b[idx] = b[idx] * (1.0 - wi) + np.clip(lum * 0.96, 0.0, 1.0) * wi

    # 4) SEMELLES BOTTINES (`z < 0.032`)
    w_sem = (1.0 - G.lisse(0.026, 0.032, z)) * (1.0 - G.lisse(0.55, 0.70, cmax))
    r *= (1.0 - 0.38 * w_sem)
    g *= (1.0 - 0.42 * w_sem)
    b *= (1.0 - 0.44 * w_sem)

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "alma-v3" / "sources"
MODELE = SOURCES / "alma-v3-trellis2.glb"

REPERES = {
    "crane": 1.69, "menton": 1.385,
    "epaule": (0.145, 0.055, 1.245), "coude": (0.220, 0.068, 1.045), "poignet": (0.310, 0.000, 0.805),
    "hanche": (0.095, 0.045, 0.800), "genou": (0.112, 0.085, 0.445), "cheville": (0.135, 0.075, 0.135),
    "orteil": (0.145, -0.095, 0.035),
}

PALETTE_ALMA = ("#3a7f64", "#eb5742", "#3d4c74", "#6e4126", "#f6c22e", "#e9914a", "#d9e0e8", "#1e212b")

REGLAGES_MAILLAGE = dict(
    hauteur=1.70,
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
        "Alma v3", sortie, MODELE, REPERES,
        hauteur=REGLAGES_MAILLAGE["hauteur"],
        refaire=REGLAGES_MAILLAGE["refaire"],
        joint=REGLAGES_MAILLAGE["joint"],
        quadriflow_faces=REGLAGES_MAILLAGE["quadriflow_faces"],
        echelle_tete=REGLAGES_MAILLAGE["echelle_tete"],
        mains=REGLAGES_MAILLAGE["mains"],
        vues=None,
        mode_natif_bd=True,
        retouche_peinture_fn=_retoucher_peinture_alma,
        palette_bd=PALETTE_ALMA,
        cape=None,
        coupe=0.98,
        nuque=(1.35, 1.41),
        trait=0.0032,
        visage_zone=(0.115, 0.030, 1.380, 1.595),
        embleme_zone=(0.180, 0.06, 0.720, 1.320),
        frange=0.008,
        ecart_bras_course=19.0,
        taille_texture=2048,
        ratio_coque=0.80,
        style_anim="messagere",
    )
