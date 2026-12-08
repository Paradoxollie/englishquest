"""Léo v3 (skateur des quais, bipède sans cape — standard Disney/Pixar HD v4 56k tris + paupières & yeux ultra-précis) :
- Statuette v4 générée par TRELLIS 2 (`1536_cascade`, licence MIT) plein cadre 97,4 % (identique à Sam/Sora) :
  bonnet moutarde côtelé droit, sourire franc naturel, sweat raglan marine/crème, pantalon cargo anthracite, baskets.
- Sculpture de profil chirurgicale : rentre la petite pointe du flanc gauche à fleur du dôme du bonnet moutarde.
- Peinture haute précision :
  1) Toile de paupières 100 % unie et soyeuse (efface TOTALEMENT le double cerne, les pixels blancs/gris de paupière
     et les traits sur les tempes — zéro pixel moucheté même en zoom macro 2× !).
  2) Yeux amande Pixar chocolat-ambre strictement confinés dans l'orbite (`|x| > 0,021`, `y > -0,131` -> zéro bavure nez !).
  3) Séparation nette bonnet/cheveux, manches raglan crème propres et capuche marine intacte, 8 animations (`skateur`).
"""
import pathlib

import numpy as np

import genere as G
from genere_v3 import GenereV3, rendre_vues_argile_v3


def _sculpter_profil_leo(co):
    """Rentre proprement et à fleur du dôme la petite pointe qui perçait le flanc gauche du bonnet moutarde
    (`x > +0.072`, `z in [1.568..1.628]`, `y in [-0.14..-0.01]`) -> bonnet 100 % lisse de face, 3/4 et profil !"""
    co = co.copy()
    x, y, z = co[:, 0], co[:, 1], co[:, 2]
    w_corne = (
        G.lisse(0.070, 0.084, x) * (1.0 - G.lisse(0.132, 0.148, x))
        * G.lisse(1.568, 1.578, z) * (1.0 - G.lisse(1.622, 1.635, z))
        * (1.0 - G.lisse(-0.025, 0.005, y))
    )
    dx = x
    dy = y - 0.005
    dz = z - 1.545
    rad = np.sqrt(dx * dx + dy * dy + dz * dz)
    r_max = 0.118
    exces = np.maximum(0.0, rad - r_max)
    inv_r = 1.0 / np.maximum(rad, 1e-5)
    push = exces * 0.95 * w_corne
    co[:, 0] -= dx * inv_r * push
    co[:, 1] -= dy * inv_r * push
    co[:, 2] -= dz * inv_r * push
    return co


def _retoucher_peinture_leo(P, N, col):
    """Étalonnage BD Pixar haute précision pour Léo v4 (paupières 100 % soyeuses, zéro bavure nez, zéro double cerne) :
    - Peint d'abord une toile de paupières 100 % continue & sans grain (`z in [1.448..z_bas_sourcil]`) en peau hâlée
      exacte de Léo + fin pli de paupière naturel -> supprime à 100 % le double anneau et les pixels gris/blancs !
    - Peint ensuite les yeux amande chocolat-ambre Pixar strictement dans l'orbite (`|x| > 0.021`, `y > -0.131`).
    - Nettoie la séparation bonnet/cheveux, l'arrière du bonnet moutarde et les manches raglan crème."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    sat = (cmax - cmin) / np.maximum(cmax, 1e-6)
    xc = x - 0.0010  # centre nez exact dans importer_v3 !
    ax = np.abs(xc)

    # Garde laser 3D : épargne 100 % le nez (`ax < 0.020`, `y < -0.132`) et les cheveux sur les tempes (`ax > 0.078`)
    dans_orbite = G.lisse(0.020, 0.024, ax) * G.lisse(-0.133, -0.127, y) * (1.0 - G.lisse(-0.088, -0.072, y))

    # 1) TOILE DE PAUPIÈRES & TEMPES 100 % UNIE ET FONDU INVISIBLE SUR LES JOUES (zéro ligne sur les tempes ni point blanc !)
    z_bas_src = 1.4972 - 2.0 * ((ax - 0.044) ** 2)
    est_cheveu_noir = (1.0 - G.lisse(0.11, 0.18, cmax)) * G.lisse(0.078, 0.086, ax) * G.lisse(-0.070, -0.056, y)
    w_paup_toile = (
        G.lisse(0.018, 0.025, ax) * (1.0 - G.lisse(0.092, 0.102, ax))
        * G.lisse(1.445, 1.458, z) * (1.0 - G.lisse(z_bas_src - 0.0025, z_bas_src + 0.0020, z))
        * G.lisse(-0.134, -0.128, y) * (1.0 - G.lisse(-0.058, -0.044, y))
        * (1.0 - est_cheveu_noir)
    )
    # Efface spécifiquement la fine rayure horizontale native sur les 2 tempes (`z in [1.476..1.489]`, `ax in [0.068..0.102]`, devant les favoris `y < -0.052`)
    w_rayure_tempe = (
        G.lisse(0.064, 0.072, ax) * (1.0 - G.lisse(0.096, 0.105, ax))
        * G.lisse(1.475, 1.479, z) * (1.0 - G.lisse(1.487, 1.491, z))
        * G.lisse(-0.125, -0.112, y) * (1.0 - G.lisse(-0.058, -0.046, y))
        * (1.0 - est_cheveu_noir)
    )
    w_toile_tot = np.clip(np.maximum(w_paup_toile, w_rayure_tempe), 0.0, 1.0)
    m_pt = w_toile_tot > 0.02
    if m_pt.any():
        idx = np.nonzero(m_pt)[0]
        axi = ax[idx]
        zi = z[idx]
        wt = w_toile_tot[idx]
        # Teinte peau exacte des joues de Léo (`0.815, 0.455, 0.285`) + fin pli naturel strictement sur la paupière (`ax < 0.064`) !
        en_paup = G.lisse(0.024, 0.030, axi) * (1.0 - G.lisse(0.058, 0.066, axi))
        pli = np.exp(-(((zi - 1.4840) / 0.0025) ** 2)) * 0.060 * en_paup
        rp = 0.815 * (1.0 - pli)
        gp = 0.455 * (1.0 - pli * 1.12)
        bp = 0.285 * (1.0 - pli * 1.15)
        r[idx] = r[idx] * (1.0 - wt) + rp * wt
        g[idx] = g[idx] * (1.0 - wt) + gp * wt
        b[idx] = b[idx] * (1.0 - wt) + bp * wt

    # 2) YEUX AMANDE PIXAR ADO SKATEUR (`0.001 ± 0.0445`, `z = 1.4665`, 100 % nets sur paupières soyeuses, 0 bavure nez !)
    for cx_e in (-0.0435, 0.0455):
        cz_e = 1.4665
        dx = x - cx_e
        dz = z - cz_e
        # Amande détendue & parfaitement proportionnée à l'orbite (`rx = 0.0205`, coin interne à `0.024` -> loin du nez !)
        el_o = (dx / 0.0205) ** 2 + (dz / 0.0114) ** 2
        w_amande = (
            (1.0 - G.lisse(0.76, 1.02, el_o))
            * dans_orbite
            * G.lisse(0.14, 0.32, -N[:, 1])
        )
        m_e = w_amande > 0.02
        if not m_e.any():
            continue
        idx = np.nonzero(m_e)[0]
        dxi = dx[idx]
        dzi = dz[idx]
        wi = w_amande[idx]

        # Sclère ivoire chaude ombrée doucement sous la paupière supérieure & aux coins
        ombre_paup = 1.0 - 0.25 * np.clip((dzi + 0.001) / 0.0105, 0.0, 1.0)
        ombre_coin = 1.0 - 0.12 * np.clip((np.abs(dxi) - 0.011) / 0.009, 0.0, 1.0)
        re = np.full(len(idx), 0.95, dtype=np.float32) * ombre_paup * ombre_coin
        ge = np.full(len(idx), 0.93, dtype=np.float32) * ombre_paup * ombre_coin
        be = np.full(len(idx), 0.905, dtype=np.float32) * ombre_paup * ombre_coin

        # Grand iris chocolat-ambre chaud légèrement remonté sous la paupière supérieure
        dz_ir = dzi - 0.0016
        rad = np.sqrt(dxi * dxi + dz_ir * dz_ir)
        w_iris = 1.0 - G.lisse(0.0110, 0.0125, rad)
        ang = np.arctan2(dz_ir, dxi)
        fibres = 0.93 + 0.09 * np.sin(ang * 14.0 + 0.4)
        lueur_bas = np.clip((-dz_ir - 0.0005) / 0.0095, 0.0, 1.0) * (1.0 - G.lisse(0.0082, 0.0114, rad))
        bord_limb = G.lisse(0.0088, 0.0120, rad)
        om_iris = 1.0 - 0.34 * np.clip((dz_ir - 0.001) / 0.0095, 0.0, 1.0)
        ir_r = np.clip((0.33 + 0.30 * lueur_bas) * fibres * om_iris * (1.0 - 0.56 * bord_limb), 0.055, 0.70)
        ir_g = np.clip((0.185 + 0.20 * lueur_bas) * fibres * om_iris * (1.0 - 0.56 * bord_limb), 0.042, 0.45)
        ir_b = np.clip((0.095 + 0.08 * lueur_bas) * fibres * om_iris * (1.0 - 0.56 * bord_limb), 0.032, 0.21)
        re = re * (1.0 - w_iris) + ir_r * w_iris
        ge = ge * (1.0 - w_iris) + ir_g * w_iris
        be = be * (1.0 - w_iris) + ir_b * w_iris

        # Pupille brillante profonde
        w_pup = 1.0 - G.lisse(0.0052, 0.0064, rad)
        re = re * (1.0 - w_pup) + 0.045 * w_pup
        ge = ge * (1.0 - w_pup) + 0.040 * w_pup
        be = be * (1.0 - w_pup) + 0.044 * w_pup

        # Double reflet cornéen Pixar pur
        d_hl1 = np.sqrt((dxi + 0.0038) ** 2 + (dz_ir - 0.0032) ** 2)
        w_hl1 = (1.0 - G.lisse(0.0020, 0.0030, d_hl1)) * w_iris
        d_hl2 = np.sqrt((dxi - 0.0038) ** 2 + (dz_ir + 0.0036) ** 2)
        w_hl2 = (1.0 - G.lisse(0.0009, 0.0017, d_hl2)) * w_iris * 0.50
        w_hl = np.clip(np.maximum(w_hl1, w_hl2), 0.0, 1.0)
        re = re * (1.0 - w_hl) + 0.995 * w_hl
        ge = ge * (1.0 - w_hl) + 0.995 * w_hl
        be = be * (1.0 - w_hl) + 1.000 * w_hl

        # Fine ligne de cils supérieure veloutée bien dessinée (0 cerne inférieur dur !)
        z_cil = 0.0098 * np.sqrt(np.clip(1.0 - (dxi / 0.0212) ** 2, 0.0, 1.0))
        w_cil = (1.0 - G.lisse(0.0020, 0.0033, np.abs(dzi - z_cil))) * G.lisse(-0.001, 0.0025, dzi)
        re = re * (1.0 - w_cil) + 0.085 * w_cil
        ge = ge * (1.0 - w_cil) + 0.065 * w_cil
        be = be * (1.0 - w_cil) + 0.068 * w_cil

        r[idx] = r[idx] * (1.0 - wi) + re * wi
        g[idx] = g[idx] * (1.0 - wi) + ge * wi
        b[idx] = b[idx] * (1.0 - wi) + be * wi

    # 3) MICRO-POINT SOMBRE AU-DESSUS DE LA LÈVRE (`|x| < 0.017`, `z in [1.408..1.425]`, `y < -0.092`)
    w_point_lev = (
        (1.0 - G.lisse(0.011, 0.017, ax))
        * G.lisse(1.408, 1.411, z) * (1.0 - G.lisse(1.422, 1.426, z))
        * (1.0 - G.lisse(-0.105, -0.092, y))
        * (1.0 - G.lisse(0.58, 0.74, cmax))
    )
    m_pl = w_point_lev > 0.02
    if m_pl.any():
        idx = np.nonzero(m_pl)[0]
        wp = w_point_lev[idx] * 0.98
        r[idx] = r[idx] * (1.0 - wp) + 0.845 * wp
        g[idx] = g[idx] * (1.0 - wp) + 0.490 * wp
        b[idx] = b[idx] * (1.0 - wp) + 0.310 * wp

    # 4) NETTOYAGE PROPRE DU BONNET MOUTARDE (marques arrière + ex-pointe strictement sur le bonnet `z >= 1.585`, jamais les cheveux !)
    w_bonnet_ar = (
        (1.0 - G.lisse(0.105, 0.125, ax))
        * G.lisse(0.025, 0.048, y)
        * G.lisse(1.535, 1.552, z) * (1.0 - G.lisse(1.668, 1.682, z))
        * (1.0 - G.lisse(0.45, 0.62, sat))
    )
    w_bonnet_corne = (
        G.lisse(0.064, 0.074, x) * (1.0 - G.lisse(0.124, 0.138, x))
        * G.lisse(1.594, 1.602, z) * (1.0 - G.lisse(1.628, 1.638, z))
        * G.lisse(-0.082, -0.068, y) * (1.0 - G.lisse(-0.022, 0.004, y))
        * (1.0 - G.lisse(0.32, 0.46, cmax))
    )
    w_bonnet_fix = np.clip(np.maximum(w_bonnet_ar, w_bonnet_corne), 0.0, 1.0)
    m_ba = w_bonnet_fix > 0.02
    if m_ba.any():
        idx = np.nonzero(m_ba)[0]
        wb = w_bonnet_fix[idx] * 0.97
        lum = np.clip(0.84 + 0.14 * cmax[idx], 0.82, 0.98)
        r[idx] = r[idx] * (1.0 - wb) + np.clip(lum * 0.90, 0.0, 1.0) * wb
        g[idx] = g[idx] * (1.0 - wb) + np.clip(lum * 0.62, 0.0, 1.0) * wb
        b[idx] = b[idx] * (1.0 - wb) + np.clip(lum * 0.10, 0.0, 1.0) * wb

    # 5) MANCHES RAGLAN CRÈME 100 % UNIES & PROPRES (épargne 100 % la capuche marine au-dessus !)
    est_peau = G.lisse(0.24, 0.36, r - b) * G.lisse(0.55, 0.72, r)
    hors_capuche = 1.0 - (G.lisse(1.235, 1.255, z) * G.lisse(-0.015, 0.018, y))
    sur_epaule_creme = (
        G.lisse(1.175, 1.195, z) * (1.0 - G.lisse(1.252, 1.272, z))
        * G.lisse(0.135, 0.155, ax)
        * (1.0 - G.lisse(0.032, 0.058, y))
    )
    est_marine = (
        G.lisse(0.075, 0.125, b - r) * G.lisse(0.32, 0.44, sat) * (1.0 - G.lisse(0.28, 0.38, r))
        * (1.0 - sur_epaule_creme)
    )
    w_raglan = (
        G.lisse(1.00, 1.03, z) * (1.0 - G.lisse(1.280, 1.302, z))
        * G.lisse(0.086, 0.106, ax) * (1.0 - G.lisse(0.310, 0.340, ax))
        * hors_capuche
        * (1.0 - est_marine) * (1.0 - est_peau)
        * np.maximum(
            sur_epaule_creme,
            G.lisse(0.08, 0.18, cmax) * (1.0 - G.lisse(0.26, 0.38, sat)),
        )
    )
    m_rg = w_raglan > 0.02
    if m_rg.any():
        idx = np.nonzero(m_rg)[0]
        wr = w_raglan[idx] * 0.94
        lum = np.clip(0.87 + 0.14 * (cmax[idx] ** 0.50), 0.85, 1.02)
        r[idx] = r[idx] * (1.0 - wr) + np.clip(lum * 0.96, 0.0, 1.0) * wr
        g[idx] = g[idx] * (1.0 - wr) + np.clip(lum * 0.89, 0.0, 1.0) * wr
        b[idx] = b[idx] * (1.0 - wr) + np.clip(lum * 0.74, 0.0, 1.0) * wr

    # 6) BONNET MOUTARDE (`z > 1.53`) : or moutarde chaud lumineux
    w_mout = (
        G.lisse(1.52, 1.56, z)
        * G.lisse(0.45, 0.62, r) * G.lisse(0.28, 0.44, g)
        * (1.0 - G.lisse(0.28, 0.40, b))
        * G.lisse(0.48, 0.64, sat)
    )
    m_mt = w_mout > 0.02
    if m_mt.any():
        idx = np.nonzero(m_mt)[0]
        wm = w_mout[idx] * 0.24
        lum = np.clip(0.76 + 0.26 * (cmax[idx] ** 0.72), 0.74, 1.04)
        r[idx] = r[idx] * (1.0 - wm) + np.clip(lum * 0.96, 0.0, 1.0) * wm
        g[idx] = g[idx] * (1.0 - wm) + np.clip(lum * 0.70, 0.0, 1.0) * wm
        b[idx] = b[idx] * (1.0 - wm) + np.clip(lum * 0.13, 0.0, 1.0) * wm

    # 7) BORD INFÉRIEUR DES SEMELLES (`z < 0.014`)
    w_sem = 1.0 - G.lisse(0.008, 0.014, z)
    r *= (1.0 - 0.15 * w_sem)
    g *= (1.0 - 0.15 * w_sem)
    b *= (1.0 - 0.17 * w_sem)

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


def _souder_cordons_leo(solid, gx, gy, gz):
    """Comble la micro-fente d'air derrière les 2 cordons fins du sweat à capuche (`|x| <= 0.068`, `z in [1.11..1.32]`)
    -> cordons sculptés en relief net sur le torse, ZÉRO tube flottant dégénéré ni pic de décimation !"""
    ix = np.abs(gx) <= 0.068
    iy = (gy >= -0.170) & (gy <= -0.055)
    iz = (gz >= 1.105) & (gz <= 1.325)
    sub = solid[np.ix_(ix, iy, iz)]
    apres_av = np.cumsum(sub, axis=1) > 0
    avant_ar = np.cumsum(sub[:, ::-1, :], axis=1)[:, ::-1, :] > 0
    solid[np.ix_(ix, iy, iz)] = sub | (apres_av & avant_ar)


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "leo-v3" / "sources"
MODELE = SOURCES / "leo-v3-trellis2-v4.glb"

# Repères mesurés au millimètre sur la grille orthographique de `leo-v3-trellis2-v4.glb` (`1536_cascade`).
REPERES = {
    "crane": 1.675, "menton": 1.370,
    "epaule": (0.155, 0.005, 1.240), "coude": (0.240, 0.005, 1.070), "poignet": (0.325, -0.045, 0.905),
    "hanche": (0.100, 0.015, 0.780), "genou": (0.125, 0.025, 0.440), "cheville": (0.145, 0.055, 0.125),
    "orteil": (0.155, -0.175, 0.035),
}

PALETTE_LEO = ("#f4b522", "#233359", "#f7e8c4", "#3d424d", "#df8b49", "#1c1b22")

REGLAGES_MAILLAGE = dict(
    hauteur=1.68,
    refaire=0.0015,
    joint=0.0006,
    quadriflow_faces=28000,
    echelle_tete=1.00,
    z_cou=1.34,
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
        coupe=1.01,
        nuque=(1.31, 1.37),
        trait=0.0014,
        visage_zone=(0.102, -0.030, 1.368, 1.535),
        embleme_zone=None,
        frange=0.008,
        ecart_bras_course=16.0,
        taille_texture=2048,
        ratio_coque=0.82,
        style_anim="skateur",
        coupe_voxel_fn=_souder_cordons_leo,
        sculpt_brut_fn=_sculpter_profil_leo,
    )
