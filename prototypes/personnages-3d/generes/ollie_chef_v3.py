"""Ollie Maître-Chef v3 (quadrupède Papillon fin et élancé — jumelle exacte d'Ollie v3 avec toque & foulard rouge) :
- Statuette v2 générée par TRELLIS 2 (licence MIT) sur 4 pattes fines et séparées, taille élancée et panache de queue.
- Couleurs exactement calées sur `ollie-v3` : pelage noir d'encre velouté (`#15141b`), museau/poitrail/pattes
  ivoire-crème pâle (`#faf0dc`), conque d'oreille rose-taupe (`#a87c76`), toque blanche neige (`#fbf9f3`),
  foulard rouge cramoisi (`#e6281e`), 8 animations personnalisées (`chef`).
"""
import pathlib

import numpy as np

import genere as G
from quadrupede_v3 import QuadrupedeV3, rendre_argiles_quadrupede_v3


def _masque_toque_foulard_ollie_chef(P, N):
    """Isole la toque de chef (sommet du crâne 360°) et le foulard rouge (cou/poitrail avant) dans la zone UV dédiée 5."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    toque = (z >= 0.835) & (np.abs(x) <= 0.165) & (y >= -0.46) & (y <= -0.05)
    foulard = (z >= 0.34) & (z <= 0.56) & (np.abs(x) <= 0.18) & (y >= -0.45) & (y <= -0.10)
    return toque | foulard


def _retoucher_peinture_ollie_chef(P, N, col, raw_est_foulard, alpha):
    """Étalonnage BD studio 100 % continu (`G.lisse`) calé sur les couleurs exactes d'Ollie v3 :
    - Toque de chef (bandeau + bouffant) blanc neige lumineux (`#fbf9f3`) sans grisaille.
    - Foulard rouge cramoisi vif (`#e02428`).
    - Pelage noir velouté identique à `ollie-v3` (`#15141b`), museau & poitrail ivoire-crème (`#faf0dc`),
      oreilles rose-taupe (`#a87c76`) préservées intactes."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    sat = (cmax - cmin) / np.maximum(cmax, 1e-6)

    # 1) TOQUE DE CHEF BLANCHE NEIGE 360° (`z > 0.838`, bandeau inclus, centrée sur le crâne `|x| < 0.155`, `y < -0.08`)
    w_toque = (
        G.lisse(0.832, 0.855, z)
        * (1.0 - G.lisse(0.138, 0.162, np.abs(x)))
        * (1.0 - G.lisse(-0.10, -0.04, y))
        * G.lisse(0.36, 0.56, cmax)
        * (1.0 - G.lisse(0.24, 0.38, sat))
    )
    m_tq = w_toque > 0.02
    if m_tq.any():
        idx = np.nonzero(m_tq)[0]
        wt = w_toque[idx] * 0.72
        lum = np.clip(0.84 + 0.18 * (cmax[idx] ** 0.55), 0.82, 1.00)
        r[idx] = r[idx] * (1.0 - wt) + np.clip(lum * 0.99, 0.0, 1.0) * wt
        g[idx] = g[idx] * (1.0 - wt) + np.clip(lum * 0.98, 0.0, 1.0) * wt
        b[idx] = b[idx] * (1.0 - wt) + np.clip(lum * 0.95, 0.0, 1.0) * wt

    # 2) FOULARD ROUGE CRAMOISI DE CHEF (`z in [0.33..0.56]`, `y < -0.08`)
    w_rouge = (
        G.lisse(0.32, 0.35, z) * (1.0 - G.lisse(0.54, 0.57, z))
        * (1.0 - G.lisse(-0.12, -0.06, y))
        * G.lisse(0.28, 0.44, r)
        * G.lisse(1.55, 2.05, r / np.maximum(g, 1e-4))
        * G.lisse(1.40, 1.95, r / np.maximum(b, 1e-4))
        * G.lisse(0.45, 0.62, sat)
    )
    m_rg = w_rouge > 0.02
    if m_rg.any():
        idx = np.nonzero(m_rg)[0]
        wr = w_rouge[idx] * 0.52
        lum = np.clip(0.68 + 0.34 * (r[idx] ** 0.72), 0.66, 1.02)
        r[idx] = r[idx] * (1.0 - wr) + np.clip(lum * 0.92, 0.0, 1.0) * wr
        g[idx] = g[idx] * (1.0 - wr) + np.clip(lum * 0.16, 0.0, 1.0) * wr
        b[idx] = b[idx] * (1.0 - wr) + np.clip(lum * 0.18, 0.0, 1.0) * wr

    # 3) MUSEAU, POITRAIL & PATTES IVOIRE-CRÈME PÂLE (alignés sur `ollie-v3` `#faf0dc`)
    est_zone_creme = (
        (1.0 - w_toque) * (1.0 - w_rouge)
        * (
            ((z < 0.085))
            | ((z >= 0.25) & (z <= 0.68) & (y < -0.22) & (np.abs(x) < 0.16))
        )
        * G.lisse(0.50, 0.66, cmin)
        * (1.0 - G.lisse(0.28, 0.42, sat))
    )
    m_cr = est_zone_creme > 0.02
    if m_cr.any():
        idx = np.nonzero(m_cr)[0]
        wc = est_zone_creme[idx] * 0.32
        lum = np.clip(0.84 + 0.18 * (cmax[idx] ** 0.65), 0.82, 0.99)
        r[idx] = r[idx] * (1.0 - wc) + np.clip(lum * 0.99, 0.0, 0.99) * wc
        g[idx] = g[idx] * (1.0 - wc) + np.clip(lum * 0.94, 0.0, 0.95) * wc
        b[idx] = b[idx] * (1.0 - wc) + np.clip(lum * 0.84, 0.0, 0.88) * wc

    # 4) YEUX OLLIE 100 % JUMEAUX D'`ollie-v3` (énorme pupille noire brillante de chiot + fin bord chocolat foncé
    #    + grand reflet cornéen blanc pur éclatant en haut-gauche -> regard tendre et fondant, ZÉRO iris orange criard !)
    est_oeil_tot = np.zeros(len(x), dtype=bool)
    for sgn, cx_e, cy_e, cz_e in ((1.0, 0.085, -0.435, 0.728), (-1.0, -0.085, -0.431, 0.728)):
        dx = x - cx_e
        dy = y - cy_e
        dz = z - cz_e
        ang_yaw = sgn * 0.26
        u_t = dx * np.cos(ang_yaw) + dy * np.sin(ang_yaw)
        v_t = dz
        el = (u_t / 0.047) ** 2 + (v_t / 0.040) ** 2
        m_e = (el < 1.0) & (y < -0.370) & (N[:, 1] < -0.18)
        est_oeil_tot |= m_e
        if not m_e.any():
            continue
        idx = np.nonzero(m_e)[0]
        ut = u_t[idx]
        vt = v_t[idx]
        rad = np.sqrt((ut / 1.04) ** 2 + vt ** 2)
        eli = el[idx]

        # Bord d'orbite noir velouté (zéro blanc autour de l'œil, zéro halo gris/rouge !)
        re = np.full(len(idx), 0.085, dtype=np.float32)
        ge = np.full(len(idx), 0.080, dtype=np.float32)
        be = np.full(len(idx), 0.095, dtype=np.float32)

        # Iris noisette-miel doré chaud (calé au pixel sur la vraie `ollie-v3` : sombre en haut, miel doré lumineux en bas !)
        w_iris = np.clip((0.0405 - rad) / 0.0032, 0.0, 1.0)
        ombre_haut = 1.0 - 0.65 * np.clip((vt + 0.004) / 0.026, 0.0, 1.0)
        lueur_bas = 1.0 + 0.90 * np.clip((-vt - 0.005) / 0.024, 0.0, 1.0)
        limbe = 1.0 - 0.58 * np.clip((rad - 0.032) / 0.0085, 0.0, 1.0)
        mod_i = ombre_haut * lueur_bas * limbe
        ri = np.clip(0.35 * mod_i, 0.05, 0.64)
        gi = np.clip(0.20 * mod_i, 0.035, 0.40)
        bi = np.clip(0.068 * mod_i, 0.020, 0.14)
        re = re * (1.0 - w_iris) + ri * w_iris
        ge = ge * (1.0 - w_iris) + gi * w_iris
        be = be * (1.0 - w_iris) + bi * w_iris

        # Grande pupille douce de chiot (`r_pup = 0.0265` = exactement comme `ollie-v3` !)
        w_pup = np.clip((0.0265 - rad) / 0.0034, 0.0, 1.0)
        re = re * (1.0 - w_pup) + 0.045 * w_pup
        ge = ge * (1.0 - w_pup) + 0.036 * w_pup
        be = be * (1.0 - w_pup) + 0.042 * w_pup

        # Grand reflet cornéen blanc pur net (identique à `ollie-v3`) + petit éclat doux opposé
        d_h1 = np.sqrt((ut + 0.0095) ** 2 + (vt - 0.0110) ** 2)
        h1 = (1.0 - G.lisse(0.0068, 0.0104, d_h1)) * 0.99
        d_h2 = np.sqrt((ut - 0.0130) ** 2 + (vt + 0.0120) ** 2)
        h2 = (1.0 - G.lisse(0.0024, 0.0044, d_h2)) * 0.48
        h_tot = np.clip(np.maximum(h1, h2), 0.0, 0.99)
        re = re * (1.0 - h_tot) + 0.99 * h_tot
        ge = ge * (1.0 - h_tot) + 0.99 * h_tot
        be = be * (1.0 - h_tot) + 1.00 * h_tot

        # Paupière supérieure douce et joyeuse (ouverte juste comme `ollie-v3`, sans alourdir le regard)
        v_paup = 0.025 - 0.008 * ((ut / 0.043) ** 2)
        w_paup = np.clip((vt - v_paup) / 0.0055, 0.0, 1.0)
        w_bord = np.clip((eli - 0.80) / 0.20, 0.0, 1.0)
        w_vel = np.clip(np.maximum(w_paup, w_bord * 0.92), 0.0, 1.0)
        re = re * (1.0 - w_vel) + 0.095 * w_vel
        ge = ge * (1.0 - w_vel) + 0.092 * w_vel
        be = be * (1.0 - w_vel) + 0.112 * w_vel

        w_mix = np.clip((1.0 - eli) / 0.14, 0.0, 1.0)
        r[idx] = r[idx] * (1.0 - w_mix) + re * w_mix
        g[idx] = g[idx] * (1.0 - w_mix) + ge * w_mix
        b[idx] = b[idx] * (1.0 - w_mix) + be * w_mix

    # 4b) PETITS SOURCILS CARAMEL NETS & LUMINEUX (identiques aux 2 pastilles caramel doré de la vraie `ollie-v3` !)
    for sgn in (1.0, -1.0):
        d_sr = np.sqrt(((x - sgn * 0.070) / 0.020) ** 2 + ((z - 0.793) / 0.0115) ** 2)
        w_sr = (1.0 - G.lisse(0.62, 1.05, d_sr)) * (1.0 - G.lisse(-0.405, -0.370, y)) * (1.0 - G.lisse(-0.25, -0.10, N[:, 1]))
        m_sr = (w_sr > 0.04) & (~est_oeil_tot) & (w_toque < 0.05)
        if m_sr.any():
            idx = np.nonzero(m_sr)[0]
            ws = w_sr[idx] * 0.88
            r[idx] = r[idx] * (1.0 - ws) + 0.76 * ws
            g[idx] = g[idx] * (1.0 - ws) + 0.49 * ws
            b[idx] = b[idx] * (1.0 - ws) + 0.25 * ws

    # 5) PELAGE NOIR D'ENCRE VELOUTÉ IDENTIQUE À `ollie-v3` (0 brunissement sur dos/queue/corps, yeux & oreilles protégés)
    est_corps_sombre = (
        (1.0 - w_toque) * (1.0 - w_rouge) * (~est_oeil_tot)
        * G.lisse(0.065, 0.095, z)
        * (1.0 - G.lisse(0.22, 0.32, cmax))
        * (1.0 - G.lisse(0.24, 0.38, sat))
    )
    m_no = est_corps_sombre > 0.02
    if m_no.any():
        idx = np.nonzero(m_no)[0]
        wn = est_corps_sombre[idx] * 0.50
        l_n = np.clip(0.299 * r[idx] + 0.587 * g[idx] + 0.114 * b[idx], 0.090, 0.230)
        r[idx] = r[idx] * (1.0 - wn) + (l_n * 0.94) * wn
        g[idx] = g[idx] * (1.0 - wn) + (l_n * 0.92) * wn
        b[idx] = b[idx] * (1.0 - wn) + (l_n * 1.12) * wn

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "ollie-chef-v3" / "sources"
MODELE = SOURCES / "ollie-chef-v3-trellis2-v2.glb"

# Repères mesurés au millimètre sur la grille orthographique de `ollie-chef-v3-trellis2-v2.glb` (recalés en boîte QuadrupedeV3).
REPERES = {
    "dos": (0.0, 0.005, 0.43),
    "poitrail": (0.0, -0.255, 0.42),
    "bassin": (0.0, 0.205, 0.42),
    "cou": (0.0, -0.265, 0.55),
    "tete": (0.0, -0.315, 0.69),
    "crane": (0.0, -0.305, 0.87),
    "oreille_base": (0.135, -0.295, 0.80),
    "oreille_bout": (0.290, -0.305, 1.01),
    "epaule": (0.115, -0.255, 0.36),
    "coude": (0.115, -0.225, 0.20),
    "patte_av": (0.125, -0.245, 0.045),
    "hanche": (0.115, 0.215, 0.37),
    "jarret": (0.115, 0.275, 0.18),
    "patte_ar": (0.125, 0.255, 0.045),
    "queue": [
        (0.0, 0.285, 0.48),
        (0.0, 0.415, 0.56),
        (0.0, 0.485, 0.72),
        (0.0, 0.425, 0.88),
        (0.0, 0.305, 0.92),
    ],
}

PALETTE_OLLIE_CHEF = (
    "#15141b",  # pelage noir d'encre velouté (identique à Ollie v3)
    "#2a2835",  # reflets gris-bleu doux
    "#a87c76",  # intérieur oreille rose-taupe
    "#faf0dc",  # museau / poitrail / pattes ivoire-crème pâle
    "#f2e0c2",  # nuances crème douces
    "#fbf9f3",  # toque de chef blanc neige
    "#e02428",  # foulard rouge cramoisi vif
    "#6b3c1b",  # yeux noisette chauds
)

REGLAGES_MAILLAGE = dict(
    hauteur=1.07,
    longueur=1.18,
    tourner=-90.0,
    refaire=0.0024,
    quadriflow_faces=22000,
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
        trait=0.0024,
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
