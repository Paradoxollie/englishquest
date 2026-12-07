"""Ollie Maître-Chef v3 (quadrupède Papillon avec toque de chef blanche & foulard rouge — standard HD v3) :
- Statuette générée par TRELLIS 2 (`1024_cascade`, licence MIT) sur 4 pattes bien séparées et queue dégagée.
- Pipeline quadrupède v3 : volume plein manifold, squelette 26 os, peinture 2048×2048 native par ray-cast,
  toque de chef blanc crème pur, foulard rouge vif, pelage noir velouté, 8 animations personnalisées (`chef`).
"""
import pathlib

import numpy as np

import genere as G
from quadrupede_v3 import QuadrupedeV3, rendre_argiles_quadrupede_v3


def _masque_toque_foulard_ollie_chef(P, N):
    """Isole la toque de chef (sommet du crâne 360°) et le foulard rouge (cou/poitrail avant) dans la zone UV dédiée 5."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    toque = (z >= 0.840) & (np.abs(x) <= 0.180) & (y >= -0.46) & (y <= 0.04)
    foulard = (z >= 0.30) & (z <= 0.56) & (np.abs(x) <= 0.22) & (y >= -0.45) & (y <= -0.06)
    return toque | foulard


def _retoucher_peinture_ollie_chef(P, N, col, raw_est_foulard, alpha):
    """Étalonnage BD studio 100 % continu (`G.lisse`) pour Ollie Maître-Chef :
    - Toque blanche pure et lumineuse (`#fbf8ef`) sans tache grise.
    - Foulard rouge vif de chef (`#e6281e`).
    - Pelage noir velouté propre sur le corps/queue/oreilles, museau & pattes crème chaud."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    sat = (cmax - cmin) / np.maximum(cmax, 1e-6)

    # 1) TOQUE DE CHEF BLANCHE 360° (`z > 0.84`, centrée sur le crâne `|x| < 0.18`, `y < 0.04`, face avant ET plis arrière !)
    w_toque = (
        G.lisse(0.835, 0.860, z)
        * (1.0 - G.lisse(0.155, 0.185, np.abs(x)))
        * (1.0 - G.lisse(-0.01, 0.05, y))
        * G.lisse(0.32, 0.52, cmax)
        * (1.0 - G.lisse(0.34, 0.48, sat))
    )
    m_tq = w_toque > 0.02
    if m_tq.any():
        idx = np.nonzero(m_tq)[0]
        wt = w_toque[idx] * 0.72
        lum = np.clip(0.80 + 0.22 * (cmax[idx] ** 0.65), 0.78, 1.00)
        r[idx] = r[idx] * (1.0 - wt) + np.clip(lum * 0.99, 0.0, 1.0) * wt
        g[idx] = g[idx] * (1.0 - wt) + np.clip(lum * 0.97, 0.0, 1.0) * wt
        b[idx] = b[idx] * (1.0 - wt) + np.clip(lum * 0.93, 0.0, 1.0) * wt

    # 2) FOULARD ROUGE DE CHEF (`z in [0.28..0.58]`, `y < -0.04`)
    w_rouge = (
        G.lisse(0.28, 0.31, z) * (1.0 - G.lisse(0.55, 0.59, z))
        * (1.0 - G.lisse(-0.06, -0.02, y))
        * G.lisse(0.32, 0.48, r)
        * G.lisse(1.55, 2.05, r / np.maximum(g, 1e-4))
        * G.lisse(1.70, 2.25, r / np.maximum(b, 1e-4))
        * G.lisse(0.45, 0.62, sat)
    )
    m_rg = w_rouge > 0.02
    if m_rg.any():
        idx = np.nonzero(m_rg)[0]
        wr = w_rouge[idx] * 0.62
        lum = np.clip(0.68 + 0.34 * (r[idx] ** 0.72), 0.66, 1.02)
        r[idx] = r[idx] * (1.0 - wr) + np.clip(lum * 0.93, 0.0, 1.0) * wr
        g[idx] = g[idx] * (1.0 - wr) + np.clip(lum * 0.16, 0.0, 1.0) * wr
        b[idx] = b[idx] * (1.0 - wr) + np.clip(lum * 0.13, 0.0, 1.0) * wr

    # 3) PELAGE NOIR VELOUTÉ SUR DOS / QUEUE / CORPS (nettoie toute dérive brune sans toucher la toque, le foulard, le visage ni les pattes crème)
    est_corps_sombre = (
        (1.0 - w_toque) * (1.0 - w_rouge)
        * G.lisse(0.065, 0.095, z)
        * (1.0 - G.lisse(0.24, 0.34, cmax))
        * (1.0 - G.lisse(0.22, 0.36, sat))
    )
    m_no = est_corps_sombre > 0.02
    if m_no.any():
        idx = np.nonzero(m_no)[0]
        wn = est_corps_sombre[idx] * 0.55
        l_n = np.clip(0.299 * r[idx] + 0.587 * g[idx] + 0.114 * b[idx], 0.095, 0.24)
        r[idx] = r[idx] * (1.0 - wn) + (l_n * 0.94) * wn
        g[idx] = g[idx] * (1.0 - wn) + (l_n * 0.92) * wn
        b[idx] = b[idx] * (1.0 - wn) + (l_n * 1.12) * wn

    # 4) PATTES CRÈME LUMINEUSES (`z < 0.085`)
    w_pat = (1.0 - G.lisse(0.068, 0.092, z)) * G.lisse(0.36, 0.50, cmin) * (1.0 - G.lisse(0.32, 0.45, sat))
    m_pt = w_pat > 0.02
    if m_pt.any():
        idx = np.nonzero(m_pt)[0]
        wp = w_pat[idx] * 0.35
        r[idx] = r[idx] * (1.0 - wp) + 0.97 * wp
        g[idx] = g[idx] * (1.0 - wp) + 0.91 * wp
        b[idx] = b[idx] * (1.0 - wp) + 0.79 * wp

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "ollie-chef-v3" / "sources"
MODELE = SOURCES / "ollie-chef-v3-trellis2.glb"

REPERES = {
    "dos": (0.0, 0.04, 0.42),
    "poitrail": (0.0, -0.20, 0.43),
    "bassin": (0.0, 0.24, 0.42),
    "cou": (0.0, -0.24, 0.56),
    "tete": (0.0, -0.30, 0.68),
    "crane": (0.0, -0.30, 0.88),
    "oreille_base": (0.14, -0.26, 0.78),
    "oreille_bout": (0.29, -0.26, 1.02),
    "epaule": (0.135, -0.25, 0.38),
    "coude": (0.140, -0.26, 0.20),
    "patte_av": (0.142, -0.275, 0.045),
    "hanche": (0.135, 0.25, 0.39),
    "jarret": (0.140, 0.28, 0.19),
    "patte_ar": (0.148, 0.275, 0.045),
    "queue": [
        (0.0, 0.30, 0.48),
        (0.0, 0.43, 0.58),
        (0.0, 0.49, 0.74),
        (0.0, 0.44, 0.90),
        (0.0, 0.32, 0.97),
    ],
}

PALETTE_OLLIE_CHEF = (
    "#191722",  # pelage noir velouté
    "#2f2c3a",  # reflets gris-bleu doux
    "#a87c76",  # intérieur oreille rose-taupe
    "#dfc096",  # museau / sourcils / poitrail crème-feu
    "#f2e0c2",  # petites pattes crème
    "#faf7ee",  # toque de chef blanche
    "#e6281e",  # foulard rouge vif
    "#6b3c1b",  # yeux noisette chauds
)

REGLAGES_MAILLAGE = dict(
    hauteur=1.12,
    longueur=1.22,
    tourner=-90.0,
    refaire=0.0029,
    quadriflow_faces=21000,
    z_tete_min=0.52,
)


def rendre_argiles():
    rendre_argiles_quadrupede_v3(
        MODELE, SOURCES, prefixe="ollie-chef-v3",
        angles=(("face", 0), ("34d", 45), ("34g", -45), ("dos", 180), ("droite", 90), ("gauche", -90)),
        **REGLAGES_MAILLAGE,
    )


def construire(sortie, peint=True):
    return QuadrupedeV3(
        "Ollie Chef v3", sortie, MODELE, REPERES,
        hauteur=REGLAGES_MAILLAGE["hauteur"],
        longueur=REGLAGES_MAILLAGE["longueur"],
        tourner=REGLAGES_MAILLAGE["tourner"],
        refaire=REGLAGES_MAILLAGE["refaire"],
        quadriflow_faces=REGLAGES_MAILLAGE["quadriflow_faces"],
        z_tete_min=REGLAGES_MAILLAGE["z_tete_min"],
        vues=None,
        palette_bd=PALETTE_OLLIE_CHEF,
        encre="#120e18",
        trait=0.0028,
        visage_zone=(0.24, -0.18, 0.54, 0.85),
        foulard_zone=None,
        foulard_masque_fn=_masque_toque_foulard_ollie_chef,
        pattes_creme=None,
        noeud_foulard=None,
        oreilles_roses=None,
        retouche_forme_fn=None,
        retouche_peinture_fn=_retoucher_peinture_ollie_chef,
        mode_natif_bd=True,
        coupe_pattes=0.20,
        frange=0.008,
        taille_texture=2048,
        ratio_coque=1.0,
        allure={"foulee": 0.96},
        style_anim="chef",
    )
