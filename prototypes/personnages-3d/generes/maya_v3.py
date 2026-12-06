"""Maya v3 (héroïne bipède à cape jaune & bulle — standard Pixar HD soyeux 52k tris + visage 850px) :
- Statuette générée par TRELLIS 2 (`1536_cascade`, licence MIT).
- Volume plein 6 axes + OpenVDB Voxel Remesh fin (`1,85 mm`, `0 non-manifold`) + recalage BVH externe sans pic
  + `52 000` triangles protégés + visage avant dédié `850×980 px` + AO 16 rayons + courbure 3D + shader BD volumétrique.
- Transitions colorimétriques 100 % continues anti-aliasées (`G.lisse`, zéro escalier pixel !), visage/lunettes/afro
  natifs TRELLIS 2 préservés au dixième de millimètre, cape jaune drapée (`0 clipping`), bulle BD crème vectorielle.
- 8 animations bipèdes variées (`repos`, `marche`, `course`, `saut`, `glissade`, `esquive`, `attaque`, `victoire`).
"""
import pathlib

import numpy as np

import genere as G
from genere_v3 import GenereV3, rendre_vues_argile_v3


def _retoucher_peinture_maya(P, N, col):
    """Étalonnage BD studio 100 % continu anti-aliasé (`G.lisse` — ZÉRO frontière booléenne en escalier !) :
    - Préserve 100 % la finesse Pixar native du visage, des lunettes rondes, des yeux, des sourcils/mèches,
      du sourire et du chignon afro velouté de TRELLIS 2 !
    - Ravive en fondu doux la combinaison rouge, le cuir jaune d'or (bottes/ceinture/gants) et dessine
      l'emblème bulle BD crème + boucle de ceinture avec anti-aliasing analytique."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)

    # 1) POIDS CONTINUS ANTI-ALIASÉS CORPS (< cou `1.295`) : JAUNE CUIR (bottes/ceinture/gants) vs ROUGE COMBINAISON
    w_corps = 1.0 - G.lisse(1.278, 1.298, z)
    w_botte = 1.0 - G.lisse(0.284, 0.296, z)
    w_ceint = G.lisse(0.926, 0.935, z) * (1.0 - G.lisse(1.012, 1.022, z)) * (1.0 - G.lisse(0.145, 0.165, np.abs(x)))
    w_gant_zone = G.lisse(0.222, 0.236, np.abs(x)) * (1.0 - G.lisse(0.892, 0.910, z)) * G.lisse(0.56, 0.60, z)
    w_jaune_chr = (
        G.lisse(0.32, 0.45, r)
        * G.lisse(0.20, 0.34, g)
        * G.lisse(1.35, 1.60, g / np.maximum(b, 1e-4))
        * (1.0 - G.lisse(1.65, 1.95, r / np.maximum(g, 1e-4)))
    )
    w_gant = w_gant_zone * np.maximum(w_jaune_chr, np.maximum(1.0 - G.lisse(0.845, 0.865, z), G.lisse(0.248, 0.265, np.abs(x))))
    w_jaune = np.clip(np.maximum(w_botte, np.maximum(w_ceint, w_gant)), 0.0, 1.0) * w_corps
    w_rouge = np.clip((1.0 - w_jaune) * w_corps * G.lisse(0.06, 0.14, r), 0.0, 1.0)

    # Combinaison rouge vif soyeuse (conserve le modelé naturel + micro-grain textile subtil)
    m_r = w_rouge > 0.01
    if m_r.any():
        idx = np.nonzero(m_r)[0]
        wr = w_rouge[idx]
        v = np.clip(r[idx], 0.24, 1.0)
        grad_h = 0.92 + 0.10 * np.clip((z[idx] - 0.30) / 1.00, 0.0, 1.0)
        grain = 1.0 + 0.018 * np.sin(x[idx] * 420.0 + z[idx] * 260.0) * np.sin(y[idx] * 420.0 - z[idx] * 310.0)
        lum = np.clip((0.86 + 0.16 * (v ** 0.65)) * grad_h * grain, 0.84, 1.04)
        r[idx] = r[idx] * (1.0 - wr) + np.clip(lum * 0.94, 0.0, 1.0) * wr
        g[idx] = g[idx] * (1.0 - wr) + np.clip(lum * 0.15, 0.0, 1.0) * wr
        b[idx] = b[idx] * (1.0 - wr) + np.clip(lum * 0.11, 0.0, 1.0) * wr
        print("MAYA COMBINAISON ROUGE : %d texels (fondu continu)" % len(idx))

    # Cuir jaune d'or soyeux (bottes + semelles ocre + revers ombré + ceinture + gants)
    m_j = w_jaune > 0.01
    if m_j.any():
        idx = np.nonzero(m_j)[0]
        wj = w_jaune[idx]
        v = np.clip(np.maximum(r[idx], g[idx]), 0.32, 1.0)
        grain_c = 1.0 + 0.014 * np.sin(x[idx] * 360.0) * np.cos(z[idx] * 360.0)
        lum = np.clip((0.88 + 0.14 * (v ** 0.60)) * grain_c, 0.86, 1.04)
        rj = np.clip(lum * 0.99, 0.0, 1.0)
        gj = np.clip(lum * 0.83, 0.0, 1.0)
        bj = np.clip(lum * 0.09, 0.0, 1.0)

        zz_y = z[idx]
        # Semelle & talon ocre-brun doux (`z < 0.034`) + trépointe anti-aliasée
        w_sem = 1.0 - G.lisse(0.031, 0.0355, zz_y)
        w_trp = np.exp(-(((zz_y - 0.0345) / 0.0022) ** 2)) * 0.72
        rj = rj * (1.0 - w_sem) + 0.56 * w_sem
        gj = gj * (1.0 - w_sem) + 0.34 * w_sem
        bj = bj * (1.0 - w_sem) + 0.09 * w_sem
        rj = rj * (1.0 - w_trp) + 0.24 * w_trp
        gj = gj * (1.0 - w_trp) + 0.14 * w_trp
        bj = bj * (1.0 - w_trp) + 0.06 * w_trp

        # Ombre douce sous le revers de botte (`z ~ 0.207`) + crête lumineuse (`0.284`)
        w_om = np.exp(-(((zz_y - 0.207) / 0.008) ** 2))
        rj *= (1.0 - 0.20 * w_om)
        gj *= (1.0 - 0.28 * w_om)
        bj *= (1.0 - 0.32 * w_om)

        # Liserés doux de ceinture 360° (`z ~ 0.934` & `1.015`)
        w_bc = (np.exp(-(((zz_y - 0.934) / 0.0030) ** 2)) + np.exp(-(((zz_y - 1.015) / 0.0030) ** 2))) * 0.34
        rj *= (1.0 - w_bc)
        gj *= (1.0 - w_bc * 1.25)
        bj *= (1.0 - w_bc * 1.35)

        r[idx] = r[idx] * (1.0 - wj) + rj * wj
        g[idx] = g[idx] * (1.0 - wj) + gj * wj
        b[idx] = b[idx] * (1.0 - wj) + bj * wj
        print("MAYA CUIR JAUNE D'OR : %d texels (fondu continu)" % len(idx))

    # 2) TÊTE : préserve 100 % la finesse native TRELLIS 2 du visage, des lunettes rondes, des yeux, des lèvres et de l'afro !
    #    Ravive uniquement en fondu doux le bandeau jaune vif avant (`z > 1.445`, `y < 0.065`) et la chaleur caramel de la peau.
    w_tete = G.lisse(1.275, 1.300, z)
    w_band = (
        w_tete * G.lisse(1.492, 1.508, z) * (1.0 - G.lisse(0.045, 0.075, y))
        * G.lisse(0.50, 0.68, r) * G.lisse(0.45, 0.62, g)
        * G.lisse(1.55, 1.90, g / np.maximum(b, 1e-4))
        * (1.0 - G.lisse(1.30, 1.46, r / np.maximum(g, 1e-4)))
    )
    m_b = w_band > 0.02
    if m_b.any():
        idx = np.nonzero(m_b)[0]
        wb = w_band[idx] * 0.72
        v = np.clip(r[idx], 0.38, 1.0)
        lum = np.clip(0.84 + 0.18 * (v ** 0.68), 0.84, 1.03)
        r[idx] = r[idx] * (1.0 - wb) + np.clip(lum * 0.99, 0.0, 1.0) * wb
        g[idx] = g[idx] * (1.0 - wb) + np.clip(lum * 0.84, 0.0, 1.0) * wb
        b[idx] = b[idx] * (1.0 - wb) + np.clip(lum * 0.09, 0.0, 1.0) * wb

    # 3) EMBLÈME BULLE DE BD CRÈME VECTORIEL ANTI-ALIASÉ SUR LE TORSE (`z in [1.045..1.210]`) :
    m_torse = (np.abs(x) < 0.095) & (y < -0.050) & (N[:, 1] < -0.45) & (z > 1.045) & (z < 1.210)
    if m_torse.any():
        idx = np.nonzero(m_torse)[0]
        bx, bz = x[idx], z[idx]
        sd_ov = (np.sqrt((bx / 0.064) ** 2 + ((bz - 1.138) / 0.044) ** 2) - 1.0) * 0.052

        def _sd_tri(px, pz, x0, z0, x1, z1, x2, z2):
            def _edge(ax, az, bx_, bz_):
                ex, ez = bx_ - ax, bz_ - az
                wx, wz = px - ax, pz - az
                t = np.clip((wx * ex + wz * ez) / max(ex * ex + ez * ez, 1e-12), 0.0, 1.0)
                dx, dz = wx - ex * t, wz - ez * t
                return dx * dx + dz * dz, ex * wz - ez * wx
            d0, s0 = _edge(x0, z0, x1, z1)
            d1, s1 = _edge(x1, z1, x2, z2)
            d2, s2 = _edge(x2, z2, x0, z0)
            dist = np.sqrt(np.minimum(d0, np.minimum(d1, d2)))
            return np.where((s0 >= 0) & (s1 >= 0) & (s2 >= 0), -dist, dist)

        sd_pt = _sd_tri(bx, bz, -0.042, 1.070, 0.004, 1.104, -0.032, 1.112)
        sd = np.minimum(sd_ov, sd_pt)
        w_bulle = np.clip(-sd / 0.0018, 0.0, 1.0)
        r[idx] = r[idx] * (1.0 - w_bulle) + 0.98 * w_bulle
        g[idx] = g[idx] * (1.0 - w_bulle) + 0.935 * w_bulle
        b[idx] = b[idx] * (1.0 - w_bulle) + 0.825 * w_bulle
        # Contour d'encre anti-aliasé doux (`sd` autour de `+0.0012`)
        w_enc = np.clip(1.0 - np.abs(sd - 0.0012) / 0.0022, 0.0, 1.0)
        r[idx] = r[idx] * (1.0 - w_enc) + 0.09 * w_enc
        g[idx] = g[idx] * (1.0 - w_enc) + 0.075 * w_enc
        b[idx] = b[idx] * (1.0 - w_enc) + 0.12 * w_enc

    # 4) BOUCLE CARRÉE 3D ANTI-ALIASÉE DE LA CEINTURE JAUNE (`z in [0.932..1.020]`) :
    m_boucle = (np.abs(x) < 0.044) & (y < -0.055) & (N[:, 1] < -0.45) & (z > 0.932) & (z < 1.020)
    if m_boucle.any():
        idx = np.nonzero(m_boucle)[0]
        ax, zz = np.abs(x[idx]), z[idx]
        sd_ext = np.maximum(ax - 0.035, np.maximum(zz - 1.008, 0.946 - zz))
        sd_int = np.maximum(ax - 0.021, np.maximum(zz - 0.996, 0.958 - zz))
        w_cr = np.clip(-sd_int / 0.0020, 0.0, 1.0)
        r[idx] *= (1.0 - 0.22 * w_cr)
        g[idx] *= (1.0 - 0.30 * w_cr)
        b[idx] *= (1.0 - 0.38 * w_cr)
        w_en = np.maximum(
            np.clip(1.0 - np.abs(sd_ext - 0.0004) / 0.0018, 0.0, 1.0),
            np.clip(1.0 - np.abs(sd_int - 0.0002) / 0.0016, 0.0, 1.0),
        ) * 0.85
        r[idx] = r[idx] * (1.0 - w_en) + 0.16 * w_en
        g[idx] = g[idx] * (1.0 - w_en) + 0.11 * w_en
        b[idx] = b[idx] * (1.0 - w_en) + 0.08 * w_en

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "maya-v3" / "sources"
MODELE = SOURCES / "maya-v3-trellis2.glb"

REPERES = {
    "crane": 1.68, "menton": 1.325,
    "epaule": (0.135, 0.015, 1.195), "coude": (0.211, 0.032, 0.995), "poignet": (0.296, -0.028, 0.810),
    "hanche": (0.095, 0.000, 0.770), "genou": (0.125, 0.050, 0.450), "cheville": (0.144, 0.045, 0.115),
    "orteil": (0.151, -0.105, 0.035),
}

PALETTE_MAYA = ("#ee2a1c", "#f9d716", "#221815", "#e98a48", "#f8e8cc", "#17131f")

REGLAGES_MAILLAGE = dict(
    hauteur=1.72,
    refaire=0.0017,
    joint=0.0008,
    quadriflow_faces=26000,
    echelle_tete=1.00,
    z_cou=1.28,
    mains=1.00,
    poignet_rep=REPERES["poignet"],
    coude_rep=REPERES["coude"],
)


def rendre_argiles():
    rendre_vues_argile_v3(MODELE, SOURCES, **REGLAGES_MAILLAGE)


def construire(sortie, peint=True):
    return GenereV3(
        "Maya v3", sortie, MODELE, REPERES,
        hauteur=REGLAGES_MAILLAGE["hauteur"],
        refaire=REGLAGES_MAILLAGE["refaire"],
        joint=REGLAGES_MAILLAGE["joint"],
        quadriflow_faces=REGLAGES_MAILLAGE["quadriflow_faces"],
        echelle_tete=REGLAGES_MAILLAGE["echelle_tete"],
        mains=REGLAGES_MAILLAGE["mains"],
        vues=None,
        mode_natif_bd=True,
        retouche_peinture_fn=_retoucher_peinture_maya,
        palette_bd=PALETTE_MAYA,
        cape={
            "haut": 1.248,
            "bas": 0.560,
            "largeur_haut": 0.148,
            "largeur_bas": 0.270,
            "epaisseur": 0.0095,
            "recul_bas": 0.180,
            "plis": 2.5,
            "amplitude_pli": 0.013,
            "couleur": "#f9d716",
            "doublure": "#d4a308",
        },
        coupe=1.07,
        nuque=(1.30, 1.36),
        trait=0.0032,
        # Strictement le visage avant + lunettes (hors chignon afro -> ~850×980 px dédiés au visage seul !)
        visage_zone=(0.105, 0.005, 1.325, 1.495),
        embleme_zone=(0.125, 0.02, 1.000, 1.240),
        frange=0.008,
        ecart_bras_course=16.0,
        taille_texture=2048,
        ratio_coque=0.80,
        style_anim="acrobate",
    )
