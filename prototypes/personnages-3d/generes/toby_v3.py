"""Toby v3 (renard facteur quadrupède — standard Pixar HD soyeux 48k tris + visage 900px) :
- Statuette générée par TRELLIS 2 (`1024_cascade`, licence MIT).
- Solidification 6 axes volume plein fine (`2,1 mm`, `0 non-manifold`) + recalage BVH externe sans pontage oreille/casquette
  + `48 000` triangles protégés + visage avant dédié `900×900 px` (casquette & sacoche séparées en zone 5)
  + dépliage 6 directions lissé `ANGLE_BASED` (zéro micro-îlot confetti sur le pelage ni la queue !).
- Peinture 100 % native 3D par ray-cast rapproché (`+4,5 mm` -> oreilles orange 100 % propres, zéro tache casquette !).
- 8 animations quadrupèdes variées (`repos`, `trot`, `course`, `saut`, `glissade`, `esquive`, `attaque`, `victoire`).
"""
import pathlib

import numpy as np

from quadrupede_v3 import QuadrupedeV3, rendre_argiles_quadrupede_v3


def _masque_casquette_sacoche_toby(fcent, fnrm):
    """Sépare proprement la casquette tweed (`z > 0.775` hors pointes d'oreilles) et la sacoche cuir
    (`x < -0.11`, `z in [0.18..0.52]`) dans la zone UV dédiée 5, laissant 100 % de la zone 1 au VISAGE seul !"""
    est_casquette = (fcent[:, 2] > 0.775) & (fcent[:, 1] < -0.05) & (np.abs(fcent[:, 0]) < 0.16)
    est_sacoche = (fcent[:, 0] < -0.105) & (fcent[:, 1] > -0.22) & (fcent[:, 1] < 0.24) & (fcent[:, 2] > 0.18) & (fcent[:, 2] < 0.54)
    return est_casquette | est_sacoche


def _retoucher_peinture_toby(P, N, col, est_foulard=None, alpha=None):
    """Étalonnage BD studio ultra-doux & 100 % anti-aliasé sur la peau native TRELLIS 2 de Toby v3 :
    - Préserve 100 % les dégradés soyeux naturels de la fourrure (queue, joues, poitrail), le tweed chevrons
      de la casquette et le cuir/enveloppes de la sacoche (ZÉRO escalier de couleur !).
    - Ravive très subtilement le roux renard et le crème lumineux, et rend le sourire bien lisible."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    sat = (cmax - cmin) / np.maximum(cmax, 1e-6)

    # 1) RAVIVAGE ULTRA-DOUX DU PELAGE ROUX (mélange progressif 55 % -> garde 100 % le fondu soyeux roux->crème !) :
    w_roux = (
        np.clip((r / np.maximum(g, 1e-4) - 1.56) / 0.24, 0.0, 1.0)
        * np.clip((r / np.maximum(b, 1e-4) - 2.80) / 0.80, 0.0, 1.0)
        * np.clip((sat - 0.64) / 0.16, 0.0, 1.0)
        * np.clip((r - 0.34) / 0.18, 0.0, 1.0)
    )
    if (w_roux > 0.02).any():
        idx = np.nonzero(w_roux > 0.02)[0]
        wr = w_roux[idx] * 0.58
        v = np.clip(r[idx], 0.34, 1.0)
        lum = np.clip(0.62 + 0.42 * (v ** 0.75), 0.62, 1.05)
        r[idx] = r[idx] * (1.0 - wr) + np.clip(lum * 0.96, 0.0, 1.0) * wr
        g[idx] = g[idx] * (1.0 - wr) + np.clip(lum * 0.42, 0.0, 1.0) * wr
        b[idx] = b[idx] * (1.0 - wr) + np.clip(lum * 0.08, 0.0, 1.0) * wr
        print("TOBY PELAGE ROUX SOYEUX : %d texels" % len(idx))

    # 2) NETTOYAGE CHIRURGICAL DES POINTS NOIRS PARASITES SUR LE MUSEAU CRÈME (hors truffe noire centrale & hors sourire) :
    # La truffe noire réelle de Toby est centrée en (-0.091, -0.501, 0.672) ; les 2–3 petits points noirs isolés
    # sur le côté du museau (`x in [-0.045..+0.025]`) ou à gauche (`x < -0.132`) sont effacés en pelage crème doux !
    d2_truffe = (
        ((x + 0.091) / 0.042) ** 2
        + ((y + 0.501) / 0.034) ** 2
        + ((z - 0.672) / 0.034) ** 2
    )
    sur_museau_clair = (
        (d2_truffe > 1.05)
        & (x > -0.158) & (x < 0.032)
        & (y < -0.415) & (N[:, 1] < -0.25)
        & (z > 0.646) & (z < 0.706)
    )
    est_point_noir_museau = sur_museau_clair & (cmax < 0.78) & (sat < 0.56)
    if est_point_noir_museau.any():
        idx_p = np.nonzero(est_point_noir_museau)[0]
        # Crème doux harmonisé avec la hauteur du museau (légèrement plus chaud vers l'arête haute)
        wp = np.clip((0.80 - cmax[idx_p]) / 0.22, 0.0, 1.0)
        r[idx_p] = r[idx_p] * (1.0 - wp) + 0.96 * wp
        g[idx_p] = g[idx_p] * (1.0 - wp) + 0.87 * wp
        b[idx_p] = b[idx_p] * (1.0 - wp) + 0.70 * wp
        print("TOBY MUSEAU POINTS NOIRS EFFACÉS : %d texels" % len(idx_p))

    # 3) CRÈME LUMINEUX (fondu progressif doux, protège le sourire strictement sous le museau `z < 0.646`) :
    est_sourire_zone = (x > -0.145) & (x < 0.055) & (y < -0.40) & (N[:, 1] < -0.35) & (z > 0.595) & (z < 0.646)
    est_sourire_trait = est_sourire_zone & (cmax < 0.74)
    w_creme = np.where(
        (~est_sourire_trait) & (r > 0.58) & (g > 0.48) & (b > 0.32) & (sat < 0.42),
        np.clip((0.42 - sat) / 0.16, 0.0, 1.0) * np.clip((r - 0.58) / 0.16, 0.0, 1.0),
        0.0,
    )
    if (w_creme > 0.02).any():
        idx = np.nonzero(w_creme > 0.02)[0]
        wc = w_creme[idx] * 0.28
        r[idx] = np.clip(r[idx] * (1.0 - wc) + 0.99 * wc, 0.0, 1.0)
        g[idx] = np.clip(g[idx] * (1.0 - wc) + 0.92 * wc, 0.0, 1.0)
        b[idx] = np.clip(b[idx] * (1.0 - wc) + 0.77 * wc, 0.0, 1.0)

    # 4) SOURIRE DU RENARD BIEN LISIBLE SUR LE MUSEAU CRÈME :
    if est_sourire_trait.any():
        idx_b = np.nonzero(est_sourire_trait)[0]
        wb = np.clip((0.74 - cmax[idx_b]) / 0.28, 0.0, 1.0) ** 0.85
        att = 1.0 - 0.70 * wb
        r[idx_b] = np.clip(r[idx_b] * att, 0.05, 1.0)
        g[idx_b] = np.clip(g[idx_b] * att * 0.92, 0.03, 1.0)
        b[idx_b] = np.clip(b[idx_b] * att * 0.90, 0.03, 1.0)

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "toby-v3" / "sources"
MODELE = SOURCES / "toby-v3-trellis2.glb"

REPERES = {
    "dos": (0.0, 0.02, 0.38),
    "poitrail": (0.0, -0.18, 0.39),
    "bassin": (0.0, 0.19, 0.38),
    "cou": (0.0, -0.22, 0.54),
    "tete": (0.0, -0.27, 0.72),
    "crane": (0.0, -0.24, 0.92),
    "oreille_base": (0.11, -0.28, 0.85),
    "oreille_bout": (0.18, -0.28, 1.05),
    "epaule": (0.105, -0.20, 0.34),
    "coude": (0.100, -0.19, 0.17),
    "patte_av": (0.110, -0.23, 0.045),
    "hanche": (0.105, 0.19, 0.35),
    "jarret": (0.100, 0.21, 0.17),
    "patte_ar": (0.110, 0.18, 0.045),
    "queue": [
        (0.0, 0.24, 0.42),
        (0.0, 0.36, 0.52),
        (0.0, 0.40, 0.65),
        (0.0, 0.36, 0.78),
        (0.0, 0.27, 0.86),
    ],
}

PALETTE_TOBY = ("#f0661c", "#fbe6bd", "#4d2614", "#9c6c42", "#8a4a22", "#e2b23a", "#1c1210")

REGLAGES_MAILLAGE = dict(
    hauteur=1.05,
    longueur=1.18,
    tourner=-90.0,
    refaire=0.0021,
    quadriflow_faces=24000,
    z_tete_min=0.53,
)


def rendre_argiles():
    rendre_argiles_quadrupede_v3(
        MODELE, SOURCES, prefixe="toby-v3",
        angles=(("face", 0), ("34d", 45), ("34g", -45), ("dos", 180), ("droite", 90), ("gauche", -90)),
        **REGLAGES_MAILLAGE,
    )


def construire(sortie, peint=True):
    return QuadrupedeV3(
        "Toby v3", sortie, MODELE, REPERES,
        hauteur=REGLAGES_MAILLAGE["hauteur"],
        longueur=REGLAGES_MAILLAGE["longueur"],
        tourner=REGLAGES_MAILLAGE["tourner"],
        refaire=REGLAGES_MAILLAGE["refaire"],
        quadriflow_faces=REGLAGES_MAILLAGE["quadriflow_faces"],
        z_tete_min=REGLAGES_MAILLAGE["z_tete_min"],
        vues=None,
        palette_bd=PALETTE_TOBY,
        encre="#1a1110",
        trait=0.0026,
        visage_zone=(0.18, -0.22, 0.57, 0.80),
        foulard_zone=None,
        foulard_masque_fn=_masque_casquette_sacoche_toby,
        pattes_creme=None,
        noeud_foulard=None,
        oreilles_roses=None,
        retouche_forme_fn=None,
        retouche_peinture_fn=_retoucher_peinture_toby,
        mode_natif_bd=True,
        coupe_pattes=0.20,
        frange=0.008,
        taille_texture=2048,
        ratio_coque=1.0,
        allure={"foulee": 1.10},
        style_anim="renard",
    )
