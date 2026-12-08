"""Alma v3 (messagère du bureau des enquêtes, bipède sans cape — standard Disney/Pixar HD v4 60k tris + paupières & yeux parfaits) :
- Statuette v4 générée par TRELLIS 2 (`1536_cascade`, licence MIT) plein cadre 97,0 % (identique à Maya/Sora/Sam) :
  charisme style Les Indestructibles, peau lisse zéro ombre au-dessus des lèvres, carré poivre et sel ondulé,
  veste vert émeraude à écusson jaune, sacoche corail plaquée + bandoulière soudée 0 triangle vert, bras ouverts 0 clipping.
- Peinture haute précision :
  1) Toile de paupières 100 % unie et soyeuse (`z in [1.494..z_bas_sourcil]`) -> supprime totalement la bavure sombre
     sur les paupières supérieures et laisse un fin pli de paupière élégant !
  2) Yeux amande acajou-ambre Pixar strictement confinés dans l'orbite (`|x| > 0,023`, `y > -0,064` -> zéro bavure nez !).
  3) Micro-trait vertical sur la lèvre supérieure effacé par point gaussien exact + 8 animations (`messagere`).
"""
import pathlib

import numpy as np

import genere as G
from genere_v3 import GenereV3, rendre_vues_argile_v3


def _retoucher_peinture_alma(P, N, col):
    """Étalonnage BD Pixar haute précision pour Alma v4 (paupières 100 % soyeuses, zéro bavure nez, zéro trace lèvre) :
    - Calé au dixième de millimètre sur `importer_v3` (`nez = +0.0026`, orbite `|x| > 0.023`, `y > -0.064`).
    - Peint une toile de paupière 100 % lisse + fin pli naturel sous les sourcils arqués, puis des yeux amande
      acajou-ambre Pixar nets et lumineux avec double reflet cornéen et fine ligne de cils supérieure."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    sat = (cmax - cmin) / np.maximum(cmax, 1e-6)
    xc = x - 0.0026  # centre nez mesuré exactement dans importer_v3 !
    ax = np.abs(xc)

    # Garde laser 3D : protège 100 % le nez (`ax < 0.023`, `y < -0.064`) !
    dans_orbite = G.lisse(0.022, 0.026, ax) * G.lisse(-0.066, -0.060, y) * (1.0 - G.lisse(-0.036, -0.024, y))

    # 1) TOILE DE PAUPIÈRES 100 % UNIE ET SOYEUSE (efface la bavure noire brute au-dessus des cils & le micro-point coin externe !)
    z_bas_src = 1.5295 - 2.2 * ((ax - 0.044) ** 2)
    w_paup_toile = (
        G.lisse(0.020, 0.025, ax) * (1.0 - G.lisse(0.074, 0.082, ax))
        * G.lisse(1.494, 1.499, z) * (1.0 - G.lisse(z_bas_src - 0.0025, z_bas_src + 0.0020, z))
        * G.lisse(-0.066, -0.060, y) * (1.0 - G.lisse(-0.032, -0.020, y))
        * G.lisse(0.10, 0.30, -N[:, 1])
    )
    m_pt = w_paup_toile > 0.02
    if m_pt.any():
        idx = np.nonzero(m_pt)[0]
        zi = z[idx]
        wt = w_paup_toile[idx]
        # Peau chaude exacte d'Alma (`0.785, 0.445, 0.315`) + très doux pli naturel de paupière supérieure (`z ~ 1.521`)
        pli = np.exp(-(((zi - 1.5210) / 0.0024) ** 2)) * 0.07
        rp = 0.785 * (1.0 - pli)
        gp = 0.445 * (1.0 - pli * 1.12)
        bp = 0.315 * (1.0 - pli * 1.15)
        r[idx] = r[idx] * (1.0 - wt) + rp * wt
        g[idx] = g[idx] * (1.0 - wt) + gp * wt
        b[idx] = b[idx] * (1.0 - wt) + bp * wt

    # 2) YEUX AMANDE PIXAR CHARISMATIQUES & 100 % SYMÉTRIQUES (`0.0026 ± 0.0430`, `z = 1.5090`, strictement dans l'orbite !)
    for sgn, cx_e in ((-1.0, 0.0026 - 0.0430), (1.0, 0.0026 + 0.0430)):
        cz_e = 1.5090
        dx = x - cx_e
        dz = z - cz_e
        dz_tilt = dz - 0.06 * (sgn * dx)
        # Amande élégante (`rx = 0.0195` -> coin interne à `0.0235`, 100 % loin du nez !)
        el_o = (dx / 0.0195) ** 2 + (dz_tilt / 0.0108) ** 2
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
        dzti = dz_tilt[idx]
        wi = w_amande[idx]

        ombre_paup = 1.0 - 0.24 * np.clip((dzti + 0.001) / 0.010, 0.0, 1.0)
        ombre_coin = 1.0 - 0.12 * np.clip((np.abs(dxi) - 0.010) / 0.009, 0.0, 1.0)
        re = np.full(len(idx), 0.945, dtype=np.float32) * ombre_paup * ombre_coin
        ge = np.full(len(idx), 0.920, dtype=np.float32) * ombre_paup * ombre_coin
        be = np.full(len(idx), 0.895, dtype=np.float32) * ombre_paup * ombre_coin

        dz_ir = dzi - 0.0014
        rad = np.sqrt(dxi * dxi + dz_ir * dz_ir)
        w_iris = 1.0 - G.lisse(0.0106, 0.0121, rad)
        ang = np.arctan2(dz_ir, dxi)
        fibres = 0.92 + 0.10 * np.sin(ang * 14.0 + 0.5)
        lueur_bas = np.clip((-dz_ir - 0.0005) / 0.009, 0.0, 1.0) * (1.0 - G.lisse(0.0080, 0.0110, rad))
        bord_limb = G.lisse(0.0086, 0.0115, rad)
        om_iris = 1.0 - 0.34 * np.clip((dz_ir - 0.001) / 0.009, 0.0, 1.0)
        ir_r = np.clip((0.32 + 0.30 * lueur_bas) * fibres * om_iris * (1.0 - 0.56 * bord_limb), 0.055, 0.68)
        ir_g = np.clip((0.18 + 0.21 * lueur_bas) * fibres * om_iris * (1.0 - 0.56 * bord_limb), 0.042, 0.46)
        ir_b = np.clip((0.10 + 0.08 * lueur_bas) * fibres * om_iris * (1.0 - 0.56 * bord_limb), 0.032, 0.22)
        re = re * (1.0 - w_iris) + ir_r * w_iris
        ge = ge * (1.0 - w_iris) + ir_g * w_iris
        be = be * (1.0 - w_iris) + ir_b * w_iris

        w_pup = 1.0 - G.lisse(0.0049, 0.0061, rad)
        re = re * (1.0 - w_pup) + 0.046 * w_pup
        ge = ge * (1.0 - w_pup) + 0.040 * w_pup
        be = be * (1.0 - w_pup) + 0.044 * w_pup

        d_hl1 = np.sqrt((dxi + 0.0036) ** 2 + (dz_ir - 0.0030) ** 2)
        w_hl1 = (1.0 - G.lisse(0.0018, 0.0028, d_hl1)) * w_iris
        d_hl2 = np.sqrt((dxi - 0.0036) ** 2 + (dz_ir + 0.0034) ** 2)
        w_hl2 = (1.0 - G.lisse(0.0008, 0.0016, d_hl2)) * w_iris * 0.52
        w_hl = np.clip(np.maximum(w_hl1, w_hl2), 0.0, 1.0)
        re = re * (1.0 - w_hl) + 0.995 * w_hl
        ge = ge * (1.0 - w_hl) + 0.995 * w_hl
        be = be * (1.0 - w_hl) + 1.000 * w_hl

        z_cil = 0.0094 * np.sqrt(np.clip(1.0 - (dxi / 0.0202) ** 2, 0.0, 1.0))
        ep_cil = 0.0018 * (0.65 + 0.35 * G.lisse(-0.012, 0.012, sgn * dxi))
        w_cil = (1.0 - G.lisse(ep_cil, ep_cil + 0.0016, np.abs(dzti - z_cil))) * G.lisse(-0.0015, 0.0025, dzti)
        re = re * (1.0 - w_cil) + 0.10 * w_cil
        ge = ge * (1.0 - w_cil) + 0.075 * w_cil
        be = be * (1.0 - w_cil) + 0.075 * w_cil

        r[idx] = r[idx] * (1.0 - wi) + re * wi
        g[idx] = g[idx] * (1.0 - wi) + ge * wi
        b[idx] = b[idx] * (1.0 - wi) + be * wi

    # 3) EFFACEMENT GAUSSIEN CHIRURGICAL DU MICRO-TRAIT D'1 MM AU-DESSUS DE LA LÈVRE (`xc = -0.013`, `z = 1.442`)
    d_scratch = ((xc + 0.013) / 0.0045) ** 2 + ((z - 1.4425) / 0.0065) ** 2
    w_trace_lev = np.exp(-d_scratch) * (1.0 - G.lisse(-0.056, -0.042, y))
    m_tl = w_trace_lev > 0.04
    if m_tl.any():
        idx = np.nonzero(m_tl)[0]
        wt = np.clip(w_trace_lev[idx] * 0.95, 0.0, 1.0)
        r[idx] = r[idx] * (1.0 - wt) + 0.745 * wt
        g[idx] = g[idx] * (1.0 - wt) + 0.415 * wt
        b[idx] = b[idx] * (1.0 - wt) + 0.295 * wt

    # 4) PEAU LISSE & LUMINEUSE SUR LE COU ET LES JOUES DE PROFIL
    w_cou_joue = (
        np.maximum(
            (1.0 - G.lisse(0.038, 0.052, ax)) * G.lisse(1.305, 1.320, z) * (1.0 - G.lisse(1.392, 1.406, z))
            * (1.0 - G.lisse(-0.020, -0.002, y)),
            G.lisse(0.036, 0.048, ax) * (1.0 - G.lisse(0.076, 0.088, ax))
            * G.lisse(1.405, 1.418, z) * (1.0 - G.lisse(1.472, 1.484, z))
            * (1.0 - G.lisse(-0.015, 0.005, y)),
        )
        * G.lisse(0.28, 0.44, r) * G.lisse(1.22, 1.45, r / np.maximum(b, 1e-4))
        * (1.0 - G.lisse(0.72, 0.82, r))
    )
    m_cj = w_cou_joue > 0.02
    if m_cj.any():
        idx = np.nonzero(m_cj)[0]
        wcj = w_cou_joue[idx] * 0.48
        r[idx] = r[idx] * (1.0 - wcj) + 0.785 * wcj
        g[idx] = g[idx] * (1.0 - wcj) + 0.445 * wcj
        b[idx] = b[idx] * (1.0 - wcj) + 0.315 * wcj

    # 5) ÉCUSSON JAUNE D'ÉPAULE SUR LA MANCHE GAUCHE (`x > 0.16`, `z in [1.14..1.25]`)
    w_patch = (
        G.lisse(0.155, 0.175, x)
        * G.lisse(1.135, 1.155, z) * (1.0 - G.lisse(1.235, 1.255, z))
        * G.lisse(0.32, 0.44, r) * G.lisse(0.42, 0.54, g) * (1.0 - G.lisse(0.32, 0.42, b))
    )
    m_pa = w_patch > 0.02
    if m_pa.any():
        idx = np.nonzero(m_pa)[0]
        wp = w_patch[idx] * 0.70
        r[idx] = r[idx] * (1.0 - wp) + 0.96 * wp
        g[idx] = g[idx] * (1.0 - wp) + 0.76 * wp
        b[idx] = b[idx] * (1.0 - wp) + 0.16 * wp

    # 6) SACOCHE & BANDOULIÈRE ROUGE CORAIL (`z in [0.72..1.35]`)
    w_corail = (
        G.lisse(0.71, 0.74, z) * (1.0 - G.lisse(1.33, 1.36, z))
        * G.lisse(0.42, 0.56, r)
        * G.lisse(1.55, 1.95, r / np.maximum(g, 1e-4))
        * G.lisse(1.75, 2.25, r / np.maximum(b, 1e-4))
        * G.lisse(0.48, 0.64, sat)
    )
    m_co = w_corail > 0.02
    if m_co.any():
        idx = np.nonzero(m_co)[0]
        wc = w_corail[idx] * 0.24
        lum = np.clip(0.72 + 0.30 * (r[idx] ** 0.72), 0.70, 1.04)
        r[idx] = r[idx] * (1.0 - wc) + np.clip(lum * 0.94, 0.0, 1.0) * wc
        g[idx] = g[idx] * (1.0 - wc) + np.clip(lum * 0.32, 0.0, 1.0) * wc
        b[idx] = b[idx] * (1.0 - wc) + np.clip(lum * 0.22, 0.0, 1.0) * wc

    # 7) VESTE VERT ÉMERAUDE (`z in [0.80..1.44]`)
    w_vert = (
        G.lisse(0.79, 0.82, z) * (1.0 - G.lisse(1.42, 1.45, z))
        * (1.0 - w_patch)
        * G.lisse(1.14, 1.30, g / np.maximum(r, 1e-4))
        * G.lisse(1.04, 1.18, g / np.maximum(b, 1e-4))
        * G.lisse(0.16, 0.28, g)
    )
    m_ve = w_vert > 0.02
    if m_ve.any():
        idx = np.nonzero(m_ve)[0]
        wv = w_vert[idx] * 0.20
        v = np.clip(g[idx] / 0.56, 0.25, 1.0)
        lum = 0.34 + 0.32 * (v ** 0.72)
        r[idx] = r[idx] * (1.0 - wv) + np.clip(lum * 0.30, 0.0, 1.0) * wv
        g[idx] = g[idx] * (1.0 - wv) + np.clip(lum * 0.84, 0.0, 1.0) * wv
        b[idx] = b[idx] * (1.0 - wv) + np.clip(lum * 0.68, 0.0, 1.0) * wv

    # 8) SEMELLES BOTTINES (`z < 0.028`)
    w_sem = (1.0 - G.lisse(0.022, 0.028, z)) * (1.0 - G.lisse(0.55, 0.70, cmax))
    r *= (1.0 - 0.34 * w_sem)
    g *= (1.0 - 0.38 * w_sem)
    b *= (1.0 - 0.40 * w_sem)

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


def _souder_bandouliere_alma(solid, gx, gy, gz):
    """Comble la micro-fente d'air de 6 mm derrière la bandoulière corail sur la poitrine et la hanche gauche
    (`x in [-0.02..+0.15]`, `y in [-0.155..-0.015]`, `z in [0.92..1.33]`) -> bandoulière sculptée en relief
    net plaquée sur la veste, ZÉRO triangle vert qui traverse le rouge lors de la décimation !"""
    ix = (gx >= -0.020) & (gx <= 0.155)
    iy = (gy >= -0.155) & (gy <= -0.015)
    iz = (gz >= 0.920) & (gz <= 1.335)
    sub = solid[np.ix_(ix, iy, iz)]
    apres_av = np.cumsum(sub, axis=1) > 0
    avant_ar = np.cumsum(sub[:, ::-1, :], axis=1)[:, ::-1, :] > 0
    solid[np.ix_(ix, iy, iz)] = sub | (apres_av & avant_ar)


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "alma-v3" / "sources"
MODELE = SOURCES / "alma-v3-trellis2-v4.glb"

# Repères mesurés au millimètre sur la grille orthographique de `alma-v3-trellis2-v4.glb` (`1536_cascade`).
REPERES = {
    "crane": 1.690, "menton": 1.390,
    "epaule": (0.155, 0.005, 1.265), "coude": (0.265, 0.010, 1.095), "poignet": (0.380, -0.005, 0.900),
    "hanche": (0.105, 0.010, 0.835), "genou": (0.130, 0.025, 0.480), "cheville": (0.155, 0.055, 0.140),
    "orteil": (0.165, -0.145, 0.035),
}

PALETTE_ALMA = ("#1f6c5a", "#e44c32", "#263c68", "#6e4126", "#f6c22e", "#e9914a", "#d9e0e8", "#1e212b")

REGLAGES_MAILLAGE = dict(
    hauteur=1.70,
    refaire=0.0014,
    joint=0.0006,
    quadriflow_faces=30000,
    echelle_tete=1.00,
    z_cou=1.355,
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
        coupe=1.05,
        nuque=(1.32, 1.38),
        trait=0.0014,
        visage_zone=(0.102, 0.000, 1.390, 1.555),
        embleme_zone=None,
        frange=0.008,
        ecart_bras_course=19.0,
        ecart_bras_repos_g=8.0,
        ecart_bras_repos_d=4.0,
        taille_texture=2048,
        ratio_coque=0.82,
        style_anim="messagere",
        coupe_voxel_fn=_souder_bandouliere_alma,
    )
