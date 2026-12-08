"""Basile v3 (limier Basset Hound détective, bipède sans cape — standard Disney/Pixar HD v3 56k tris + 2 oreilles) :
- Statuette v3 générée par TRELLIS 2 (`1536_cascade`, licence MIT) fidèle à `basile-silhouette.webp` :
  paupières lourdes mi-closes calmes de détective Basset Hound (zéro regard écarquillé), strictement 2 oreilles
  tombantes rousses (lobes arrière et pointe de capuche sculptés proprement dans le volume plein étanche),
  tartan Sherlock sarcelle/orange net, gilet moutarde flush, pantalon brun plissé droit, 8 animations (`limier`).
"""
import pathlib

import numpy as np

import genere as G
from genere_v3 import GenereV3, rendre_vues_argile_v3


def _retoucher_peinture_basile(P, N, col):
    """Étalonnage BD studio 100 % continu anti-aliasé (`G.lisse`) pour Basile v3 :
    - Affine les iris ambre-chocolat + pupille nette + reflet cornéen unique STRICTEMENT sous la paupière mi-close
      (`z < 1.482`), en préservant à 100 % le regard calme et sagace de limier Basset Hound.
    - Unifie la petite tache claire résiduelle au sommet des oreilles -> roux chaleureux.
    - Respecte 100 % le tartan sarcelle/orange et le pantalon brun plissé ; ravive doucement le gilet moutarde."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    sat = (cmax - cmin) / np.maximum(cmax, 1e-6)
    ax = np.abs(x)

    # 1) YEUX SHERLOCK MI-CLOS NETS & VIVANTS (préserve 100 % les lourdes paupières supérieures à z >= 1.482 !)
    for cx_e in (-0.0595, 0.0595):
        cz_e = 1.4710
        dx = x - cx_e
        dz = z - cz_e
        el_o = (dx / 0.0320) ** 2 + (dz / 0.0170) ** 2
        # Strictement SOUS la paupière supérieure tombante (`z < 1.4825`) et devant l'orbite (`y < -0.150`)
        w_oeil = (
            (1.0 - G.lisse(0.76, 1.02, el_o))
            * (1.0 - G.lisse(1.4800, 1.4832, z))
            * (1.0 - G.lisse(-0.155, -0.135, y))
            * G.lisse(0.18, 0.35, -N[:, 1])
            # Ne repeint pas les joues rousses en dessous si le bas de l'ellipse déborde légèrement
            * (1.0 - G.lisse(0.32, 0.48, r - b) * G.lisse(0.35, 0.50, r))
        )
        m_e = w_oeil > 0.02
        if not m_e.any():
            continue
        idx = np.nonzero(m_e)[0]
        dxi = dx[idx]
        dzi = dz[idx]
        wi = w_oeil[idx]

        # Sclère ivoire douce avec ombre portée réaliste sous la paupière mi-close
        ombre_paup = 1.0 - 0.24 * np.clip((z[idx] - 1.468) / 0.014, 0.0, 1.0)
        re = np.full(len(idx), 0.94, dtype=np.float32) * ombre_paup
        ge = np.full(len(idx), 0.92, dtype=np.float32) * ombre_paup
        be = np.full(len(idx), 0.89, dtype=np.float32) * ombre_paup

        # Iris ambre-chocolat chaleureux partiellement couvert par la paupière supérieure -> calme & intelligent !
        dz_ir = z[idx] - 1.4745
        rad = np.sqrt(dxi * dxi + dz_ir * dz_ir)
        w_iris = 1.0 - G.lisse(0.0170, 0.0198, rad)
        ang = np.arctan2(dz_ir, dxi)
        fibres = 0.93 + 0.09 * np.sin(ang * 12.0 + 0.5)
        lueur_bas = np.clip((-dz_ir - 0.002) / 0.014, 0.0, 1.0) * (1.0 - G.lisse(0.012, 0.017, rad))
        bord_limb = G.lisse(0.0135, 0.0185, rad)
        ir_r = np.clip((0.46 + 0.34 * lueur_bas) * fibres * (1.0 - 0.60 * bord_limb), 0.08, 0.82)
        ir_g = np.clip((0.23 + 0.22 * lueur_bas) * fibres * (1.0 - 0.60 * bord_limb), 0.05, 0.50)
        ir_b = np.clip((0.08 + 0.07 * lueur_bas) * fibres * (1.0 - 0.60 * bord_limb), 0.03, 0.20)
        re = re * (1.0 - w_iris) + ir_r * w_iris
        ge = ge * (1.0 - w_iris) + ir_g * w_iris
        be = be * (1.0 - w_iris) + ir_b * w_iris

        # Pupille sombre nette
        w_pup = 1.0 - G.lisse(0.0085, 0.0104, rad)
        re = re * (1.0 - w_pup) + 0.050 * w_pup
        ge = ge * (1.0 - w_pup) + 0.044 * w_pup
        be = be * (1.0 - w_pup) + 0.046 * w_pup

        # Un reflet cornéen vif et net juste sous le bord de la paupière
        d_hl = np.sqrt((dxi + 0.0060) ** 2 + (dz_ir - 0.0005) ** 2)
        w_hl = (1.0 - G.lisse(0.0026, 0.0040, d_hl)) * w_iris
        re = re * (1.0 - w_hl) + 0.99 * w_hl
        ge = ge * (1.0 - w_hl) + 0.98 * w_hl
        be = be * (1.0 - w_hl) + 0.96 * w_hl

        r[idx] = r[idx] * (1.0 - wi) + re * wi
        g[idx] = g[idx] * (1.0 - wi) + ge * wi
        b[idx] = b[idx] * (1.0 - wi) + be * wi

    # 2) SOMMET DES OREILLES ROUX UNIFORME (efface toute micro-tache beige sur la racine d'oreille)
    w_rac = (
        G.lisse(1.545, 1.565, z) * G.lisse(0.050, 0.072, ax) * G.lisse(-0.02, 0.02, y)
        * G.lisse(0.68, 0.80, r) * G.lisse(0.45, 0.58, g)
    )
    m_rc = w_rac > 0.02
    if m_rc.any():
        idx = np.nonzero(m_rc)[0]
        wr = w_rac[idx] * 0.92
        r[idx] = r[idx] * (1.0 - wr) + 0.64 * wr
        g[idx] = g[idx] * (1.0 - wr) + 0.23 * wr
        b[idx] = b[idx] * (1.0 - wr) + 0.13 * wr

    # 3) GILET MOUTARDE & BOUTONS DORÉS (`z in [0.56..1.08]`, centré devant `|x| < 0.18`)
    w_gil = (
        G.lisse(0.55, 0.59, z) * (1.0 - G.lisse(1.06, 1.10, z))
        * (1.0 - G.lisse(0.16, 0.20, ax))
        * (1.0 - G.lisse(-0.04, 0.02, y))
        * G.lisse(0.45, 0.62, r) * G.lisse(0.28, 0.44, g)
        * (1.0 - G.lisse(0.22, 0.34, b))
        * G.lisse(0.52, 0.68, sat)
        * (1.0 - G.lisse(1.60, 1.85, r / np.maximum(g, 1e-4)))
    )
    m_gl = w_gil > 0.02
    if m_gl.any():
        idx = np.nonzero(m_gl)[0]
        wg = w_gil[idx] * 0.26
        lum = np.clip(0.74 + 0.28 * (r[idx] ** 0.72), 0.72, 1.04)
        r[idx] = r[idx] * (1.0 - wg) + np.clip(lum * 0.94, 0.0, 1.0) * wg
        g[idx] = g[idx] * (1.0 - wg) + np.clip(lum * 0.68, 0.0, 1.0) * wg
        b[idx] = b[idx] * (1.0 - wg) + np.clip(lum * 0.12, 0.0, 1.0) * wg

    # 4) SEMELLES CHAUSSURES (`z < 0.028`)
    w_sem = (1.0 - G.lisse(0.022, 0.028, z)) * (1.0 - G.lisse(0.55, 0.70, cmax))
    r *= (1.0 - 0.34 * w_sem)
    g *= (1.0 - 0.38 * w_sem)
    b *= (1.0 - 0.40 * w_sem)

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


def _couper_oreilles_arriere_basile(solid, gx, gy, gz):
    """Sculpte proprement sur le volume plein étanche (0 trou, 0 paroi interne) :
    1) Supprime 100 % les 2 lobes d'oreilles arrière hallucinés par TRELLIS 2 (`y >= +0.026`, `|x| >= 0.095`)
       -> STRICTEMENT 2 oreilles tombantes propres à 360° !
    2) Rabote proprement la pointe de capuche qui dépassait dans le dos (`z in [0.88..1.16]`, `y > 0.175`)
       -> pèlerine Sherlock Inverness bien nette de profil !
    3) Comble la micro-fente d'air cachée derrière le gilet moutarde -> 0 triangle sombre qui perce."""
    ax = np.abs(gx)[:, None, None]
    yy = gy[None, :, None]
    zz = gz[None, None, :]

    # 1) Suppression chirurgicale de la paire d'oreilles arrière dès la vallée (`y >= +0.012`, `|x| >= 0.102`)
    #    -> ZÉRO morceau d'oreille arrière visible de profil, STRICTEMENT 1 seule oreille propre par côté !
    masque_ar = (zz >= 1.125) & (zz <= 1.625) & (ax >= 0.102) & (yy >= 0.012)
    masque_haut = (zz >= 1.545) & (zz <= 1.640) & (ax >= 0.055) & (yy >= 0.015)
    solid &= ~(masque_ar | masque_haut)

    # 2) Rabotage propre de la pointe de capuche arrière (`z in [0.88..1.16]`, garde le manteau normal jusqu'à y ~ 0.18..0.22)
    y_limite_dos = 0.175 + np.clip(1.06 - zz, 0.0, 0.20) * 0.24
    masque_pointe_dos = (zz >= 0.875) & (zz <= 1.165) & (yy > y_limite_dos)
    solid &= ~masque_pointe_dos

    # 3) Comble la micro-fente d'air en Y derrière le gilet moutarde ET entre la cape tartan arrière et le torse/pantalon
    #    -> ZÉRO double paroi fine où la coque de contour noire pourrait percer !
    for z0, z1, x_max, y0, y1 in (
        (0.555, 0.765, 0.145, -0.235, -0.020),
        (0.950, 1.180, 0.110, -0.235, -0.020),
        (0.425, 1.140, 0.300, -0.040,  0.245),
    ):
        ix = np.abs(gx) <= x_max
        iy = (gy >= y0) & (gy <= y1)
        iz = (gz >= z0) & (gz <= z1)
        sub = solid[np.ix_(ix, iy, iz)]
        apres_av = np.cumsum(sub, axis=1) > 0
        avant_ar = np.cumsum(sub[:, ::-1, :], axis=1)[:, ::-1, :] > 0
        solid[np.ix_(ix, iy, iz)] = sub | (apres_av & avant_ar)


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "basile-v3" / "sources"
MODELE = SOURCES / "basile-v3-trellis2-v3.glb"

# Repères mesurés au millimètre sur la grille orthographique de `basile-v3-trellis2-v3.glb` (`1536_cascade`).
REPERES = {
    "crane": 1.655, "menton": 1.240,
    "epaule": (0.210, 0.000, 1.075), "coude": (0.345, -0.020, 0.900), "poignet": (0.440, -0.045, 0.775),
    "hanche": (0.105, 0.005, 0.560), "genou": (0.115, 0.005, 0.345), "cheville": (0.120, 0.015, 0.125),
    "orteil": (0.130, -0.220, 0.035),
}

PALETTE_BASILE = ("#b84820", "#f7e2b8", "#1e4b4f", "#d86420", "#e2ad24", "#6e2646", "#6e3e22", "#3a1e14")

REGLAGES_MAILLAGE = dict(
    hauteur=1.66,
    refaire=0.0016,
    joint=0.0006,
    quadriflow_faces=28000,
    echelle_tete=1.00,
    z_cou=1.21,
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
        coupe=0.85,
        nuque=(1.19, 1.26),
        trait=0.0014,
        visage_zone=(0.240, 0.025, 1.220, 1.655),
        embleme_zone=(0.260, 0.06, 0.420, 1.190),
        frange=0.008,
        ecart_bras_course=24.0,
        taille_texture=2048,
        ratio_coque=1.0,
        style_anim="limier",
        coupe_voxel_fn=_couper_oreilles_arriere_basile,
    )
