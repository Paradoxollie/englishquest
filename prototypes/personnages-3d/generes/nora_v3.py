"""Laura v3 (ex-Nora, apothicaire du bureau des enquêtes — standard Disney/Pixar HD v6 sans lunettes fondues + vraies lunettes 3D fil d'or 1,4 mm) :
- Statuette v6 générée par TRELLIS 2 (`1536_cascade`, licence MIT) plein cadre 96,8 % STRICTEMENT SANS LUNETTES :
  visage jeune (~20 ans) d'influenceuse Disney/Pixar 100 % dégagé (zéro bourrelet de lunettes fondues !),
  grands yeux noisette-miel avec eyeliner fin ailé, sourcils fins arqués, petit nez mignon avec taches de rousseur,
  mâchoire en cœur fine, sourire frais et radieux, longs cheveux châtain ondulés avec deux barrettes cuivre.
- Sculpture chirurgicale douce : écarte & recule uniquement la boucle frontale gauche (`+24°` autour de Z) pour
  dégager l'œil gauche, le sourcil et les deux profils sans aplatir les boucles.
- Vraies lunettes rondes 3D en fil d'or satiné ultra-fin (`r = 1,45 mm`) ajoutées APRÈS le contour encré (`coque`),
  mappées sur une pastille or dédiée dans l'atlas `PeintBD` et riggées à 100 % sur l'os `tete` -> zéro gonflement
  voxel, zéro bavure, monture fine de joaillier visible sous tous les angles et dans les 8 animations (`apothicaire`).
"""
import math
import pathlib

import bmesh
import bpy
import numpy as np
from mathutils import Vector

import atelier as A
import genere as G
from genere_v3 import GenereV3, rendre_vues_argile_v3


def _sculpter_profil_laura(co):
    """Dégage proprement la boucle frontale gauche (`+X`) en la pivotant en arc (`+24°` autour de Z + léger relevé)
    pour ouvrir totalement l'œil gauche, les lunettes en fil d'or et le profil gauche tout en gardant le galbe rond
    des ondulations châtain. Le profil du nez, des lèvres et du menton v6 est déjà gracieux et juvénile."""
    co = co.copy()
    x, y, z = co[:, 0], co[:, 1], co[:, 2]

    # Rotation angulaire douce STRICTEMENT sur la mèche flottante en saillie (`y < -0.152`) -> 0 étirement de la tempe ni pointe en profil !
    w_boucle_g = (
        G.lisse(0.038, 0.062, x) * (1.0 - G.lisse(0.165, 0.195, x))
        * G.lisse(1.456, 1.484, z) * (1.0 - G.lisse(1.580, 1.615, z))
        * (1.0 - G.lisse(-0.168, -0.146, y))
    )
    ang = math.radians(17.0) * w_boucle_g
    ca, sa = np.cos(ang), np.sin(ang)
    rx = co[:, 0]
    ry = co[:, 1] - 0.015
    co[:, 0] = rx * ca - ry * sa
    co[:, 1] = rx * sa + ry * ca + 0.015
    # Léger relevé (+6 mm) sur la boucle avancée pour dégager totalement le haut du cercle gauche
    w_lift = w_boucle_g * (1.0 - G.lisse(1.520, 1.555, z))
    co[:, 2] += 0.006 * w_lift
    return co


def _retoucher_peinture_nora(P, N, col):
    """Étalonnage BD Pixar influenceuse (~20 ans) haute précision pour Laura v6 (visage 100 % dégagé) :
    - Toile front/paupières porcelaine lisse + sourcils fins châtain arqués & effilés (efface les gros sourcils gris natifs).
    - Grands yeux amande noisette-miel Pixar lumineux (`rx=22,5 mm`, `rz=14,8 mm`) avec eyeliner fin ailé,
      double reflet cornéen pur et ZÉRO cerne inférieur ni bavure sur le nez.
    - Lèvres rose-corail fraîches et lumineuses, blush haut sur les pommettes et fines taches de rousseur."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    sat = (cmax - cmin) / np.maximum(cmax, 1e-6)
    ax = np.abs(x)

    # Détection stricte des vrais cheveux châtain saturés (`sat > 0.48`, `r < 0.48`) — épargne 100 % les vieux sourcils gris-taupe (`sat ~ 0.35`) !
    est_cheveu = (
        (1.0 - G.lisse(0.42, 0.54, r))
        * G.lisse(0.46, 0.60, sat)
        * np.maximum(G.lisse(0.058, 0.074, ax), np.maximum(G.lisse(1.536, 1.552, z), 1.0 - G.lisse(-0.172, -0.162, y)))
    )
    dans_orbite = (
        G.lisse(0.019, 0.024, ax)
        * (1.0 - G.lisse(0.072, 0.080, ax))
        * G.lisse(-0.158, -0.148, y) * (1.0 - G.lisse(-0.100, -0.086, y))
        * (1.0 - est_cheveu)
    )

    # 1) TOILE PORCELAINE PAUPIÈRES + ARCADE SOURCILIÈRE À FONDU ELLIPTIQUE INVISIBLE (teinte peau exacte du front `0.815, 0.502, 0.325` !)
    # Efface 100 % les DEUX vieux sourcils gris-taupe (`y` jusqu'à `-0.168`) et les restes de cils externes sans AUCUN rectangle visible !
    el_toile = ((ax - 0.047) / 0.036) ** 2 + ((z - 1.503) / 0.045) ** 2
    w_toile = (
        (1.0 - G.lisse(0.62, 1.15, el_toile))
        * G.lisse(0.012, 0.022, ax)
        * G.lisse(-0.170, -0.158, y) * (1.0 - G.lisse(-0.098, -0.084, y))
        * G.lisse(0.22, 0.42, -N[:, 1])
        * (1.0 - est_cheveu)
    )
    m_tl = w_toile > 0.02
    if m_tl.any():
        idx = np.nonzero(m_tl)[0]
        axi = ax[idx]
        zi = z[idx]
        wt = w_toile[idx]
        # Teinte peau dorée-pêche exacte du front de Laura v6 (`0.815, 0.502, 0.325`) -> raccord 100 % invisible même en macro 2× !
        en_paup = G.lisse(0.022, 0.029, axi) * (1.0 - G.lisse(0.062, 0.070, axi))
        creux_p = np.exp(-(((zi - 1.5030) / 0.0026) ** 2)) * 0.065 * en_paup
        r_p = 0.815 * (1.0 - creux_p)
        g_p = 0.502 * (1.0 - creux_p * 1.10)
        b_p = 0.325 * (1.0 - creux_p * 1.12)
        r[idx] = r[idx] * (1.0 - wt) + r_p * wt
        g[idx] = g[idx] * (1.0 - wt) + g_p * wt
        b[idx] = b[idx] * (1.0 - wt) + b_p * wt

        # Sourcil fin à belle courbe arquée féminine (sommet doux au tiers externe `0.050`, départ `1.519` -> sommet `1.526` -> pointe `1.519`)
        d_pic = axi - 0.050
        z_arc = np.where(d_pic <= 0.0, 1.5258 - 8.2 * (d_pic ** 2), 1.5258 - 19.0 * (d_pic ** 2))
        taper = G.lisse(0.017, 0.026, axi) * (1.0 - G.lisse(0.059, 0.070, axi))
        epais = 0.0023 * (0.42 + 0.58 * taper)
        w_src = (
            (1.0 - G.lisse(epais, epais + 0.0014, np.abs(zi - z_arc)))
            * taper
            * wt
            * 0.94
        )
        r[idx] = r[idx] * (1.0 - w_src) + 0.32 * w_src
        g[idx] = g[idx] * (1.0 - w_src) + 0.165 * w_src
        b[idx] = b[idx] * (1.0 - w_src) + 0.088 * w_src

    # 2) GRANDS YEUX AMANDE DISNEY/PIXAR NOISETTES-MIEL + EYELINER FIN AILÉ (`±0.0488`, `z = 1.4840`) -> 0 BAVURE NEZ !
    for sgn, cx_e in ((-1.0, -0.0488), (1.0, 0.0488)):
        cz_e = 1.4838
        dx = x - cx_e
        dz = z - cz_e
        # Léger relèvement félin vers le coin externe pour un regard jeune, vif et pétillant
        dz_tilt = dz - 0.065 * (sgn * dx)
        el_o = (dx / 0.0222) ** 2 + (dz_tilt / 0.0146) ** 2
        w_amande = (
            (1.0 - G.lisse(0.76, 1.02, el_o))
            * dans_orbite
            * G.lisse(0.18, 0.36, -N[:, 1])
        )
        m_e = w_amande > 0.02
        if m_e.any():
            idx = np.nonzero(m_e)[0]
            dxi = dx[idx]
            dzi = dz[idx]
            dzti = dz_tilt[idx]
            wi = w_amande[idx]

            # Sclère ivoire lumineuse avec ombre douce de la paupière supérieure
            ombre_paup = 1.0 - 0.22 * np.clip((dzti + 0.001) / 0.0135, 0.0, 1.0)
            ombre_coin = 1.0 - 0.10 * np.clip((np.abs(dxi) - 0.012) / 0.010, 0.0, 1.0)
            re = np.full(len(idx), 0.97, dtype=np.float32) * ombre_paup * ombre_coin
            ge = np.full(len(idx), 0.955, dtype=np.float32) * ombre_paup * ombre_coin
            be = np.full(len(idx), 0.94, dtype=np.float32) * ombre_paup * ombre_coin

            # Grand iris noisette-miel doré éclatant (grandes proportions Disney juvéniles !)
            dz_ir = dzi - 0.0012
            rad = np.sqrt(dxi * dxi + dz_ir * dz_ir)
            w_iris = 1.0 - G.lisse(0.0126, 0.0142, rad)
            ang = np.arctan2(dz_ir, dxi)
            fibres = 0.92 + 0.10 * np.sin(ang * 18.0 + 0.5) * np.cos(ang * 5.0)
            lueur_bas = np.clip((-dz_ir - 0.0004) / 0.011, 0.0, 1.0) * (1.0 - G.lisse(0.0095, 0.0132, rad))
            bord_limb = G.lisse(0.0100, 0.0136, rad)
            om_iris = 1.0 - 0.32 * np.clip((dz_ir - 0.001) / 0.011, 0.0, 1.0)
            ir_r = np.clip((0.39 + 0.40 * lueur_bas) * fibres * om_iris * (1.0 - 0.54 * bord_limb), 0.06, 0.84)
            ir_g = np.clip((0.23 + 0.30 * lueur_bas) * fibres * om_iris * (1.0 - 0.54 * bord_limb), 0.05, 0.62)
            ir_b = np.clip((0.10 + 0.11 * lueur_bas) * fibres * om_iris * (1.0 - 0.54 * bord_limb), 0.03, 0.27)
            re = re * (1.0 - w_iris) + ir_r * w_iris
            ge = ge * (1.0 - w_iris) + ir_g * w_iris
            be = be * (1.0 - w_iris) + ir_b * w_iris

            # Pupille profonde brillante
            w_pup = 1.0 - G.lisse(0.0060, 0.0074, rad)
            re = re * (1.0 - w_pup) + 0.042 * w_pup
            ge = ge * (1.0 - w_pup) + 0.036 * w_pup
            be = be * (1.0 - w_pup) + 0.040 * w_pup

            # Double reflet cornéen Pixar vif et lumineux
            d_hl1 = np.sqrt((dxi + 0.0044) ** 2 + (dz_ir - 0.0042) ** 2)
            w_hl1 = (1.0 - G.lisse(0.0024, 0.0036, d_hl1)) * w_iris
            d_hl2 = np.sqrt((dxi - 0.0042) ** 2 + (dz_ir + 0.0044) ** 2)
            w_hl2 = (1.0 - G.lisse(0.0012, 0.0020, d_hl2)) * w_iris * 0.58
            w_hl = np.clip(np.maximum(w_hl1, w_hl2), 0.0, 1.0)
            re = re * (1.0 - w_hl) + 0.998 * w_hl
            ge = ge * (1.0 - w_hl) + 0.998 * w_hl
            be = be * (1.0 - w_hl) + 1.000 * w_hl

            r[idx] = r[idx] * (1.0 - wi) + re * wi
            g[idx] = g[idx] * (1.0 - wi) + ge * wi
            b[idx] = b[idx] * (1.0 - wi) + be * wi

        # Eyeliner velouté espresso + fine virgule ailée féminine au coin externe (strictement sur la paupière supérieure !)
        u_ext = sgn * dx  # positif vers l'extérieur de l'œil
        z_cil_base = 0.0132 * np.sqrt(np.clip(1.0 - (dx / 0.0230) ** 2, 0.0, 1.0))
        # Fine virgule montante au-delà de u_ext = 0.017 -> 0.0265
        virgule = np.clip((u_ext - 0.017) / 0.0095, 0.0, 1.0) * 0.0068
        z_liner = np.where(u_ext > 0.018, 0.0062 + virgule, z_cil_base)
        ep_lin = np.where(
            u_ext > 0.018,
            0.0020 * (1.0 - 0.72 * np.clip((u_ext - 0.018) / 0.009, 0.0, 1.0)),
            0.0024 * (0.55 + 0.45 * G.lisse(-0.014, 0.015, u_ext)),
        )
        w_liner = (
            (1.0 - G.lisse(ep_lin, ep_lin + 0.0015, np.abs(dz_tilt - z_liner)))
            * G.lisse(-0.0215, -0.0165, u_ext) * (1.0 - G.lisse(0.0225, 0.0265, u_ext))
            * G.lisse(-0.001, 0.0035, dz_tilt)
            * G.lisse(0.019, 0.024, ax) * (1.0 - G.lisse(0.071, 0.076, ax))
            * G.lisse(-0.150, -0.142, y) * (1.0 - G.lisse(-0.104, -0.090, y))
            * G.lisse(0.32, 0.50, -N[:, 1])
            * (1.0 - est_cheveu)
            * 0.94
        )
        ml = w_liner > 0.02
        if ml.any():
            idx = np.nonzero(ml)[0]
            wl = w_liner[idx]
            r[idx] = r[idx] * (1.0 - wl) + 0.095 * wl
            g[idx] = g[idx] * (1.0 - wl) + 0.055 * wl
            b[idx] = b[idx] * (1.0 - wl) + 0.042 * wl

    # 3) BLUSH FRAIS HAUT SUR LES POMMETTES (juvénile et lumineux, jamais bas !) + FINES TACHES DE ROUSSEUR
    for cx_b in (-0.050, 0.050):
        el_b = ((x - cx_b) / 0.026) ** 2 + ((z - 1.448) / 0.015) ** 2
        w_bl = (1.0 - G.lisse(0.30, 1.05, el_b)) * G.lisse(-0.155, -0.145, y) * (1.0 - G.lisse(-0.105, -0.085, y)) * 0.24
        mb = w_bl > 0.01
        if mb.any():
            idx = np.nonzero(mb)[0]
            wb = w_bl[idx]
            r[idx] = r[idx] * (1.0 - wb) + 0.94 * wb
            g[idx] = g[idx] * (1.0 - wb) + 0.48 * wb
            b[idx] = b[idx] * (1.0 - wb) + 0.42 * wb

    for fx, fz in (
        (-0.032, 1.448), (-0.023, 1.445), (-0.014, 1.450), (-0.005, 1.446),
        ( 0.004, 1.449), ( 0.013, 1.445), ( 0.022, 1.449), ( 0.031, 1.446),
    ):
        df = np.sqrt((x - fx) ** 2 + (z - fz) ** 2)
        wf = (1.0 - G.lisse(0.0008, 0.0019, df)) * (1.0 - G.lisse(-0.146, -0.130, y)) * 0.22
        mf = wf > 0.02
        if mf.any():
            idx = np.nonzero(mf)[0]
            wfi = wf[idx]
            r[idx] = r[idx] * (1.0 - wfi) + 0.72 * wfi
            g[idx] = g[idx] * (1.0 - wfi) + 0.39 * wfi
            b[idx] = b[idx] * (1.0 - wfi) + 0.27 * wfi

    # 4) LÈVRES ROSE-CORAIL DOUCES ET FRAÎCHES (sourire juvénile lumineux d'influenceuse !)
    # Courbe souriante remontant légèrement aux commissures : centre `z = 1.404`, bords `z = 1.410`
    z_bouche = 1.4035 + 4.8 * (x * x)
    # Arc de Cupidon doux sur la lèvre supérieure + lèvre inférieure pulpeuse
    h_lev = 0.0085 * np.sqrt(np.clip(1.0 - (x / 0.033) ** 2, 0.0, 1.0))
    w_lev = (
        (1.0 - G.lisse(h_lev * 0.72, h_lev + 0.0022, np.abs(z - z_bouche)))
        * (1.0 - G.lisse(0.026, 0.034, ax))
        * (1.0 - G.lisse(-0.138, -0.124, y))
        * G.lisse(0.28, 0.50, -N[:, 1])
    )
    mlv = w_lev > 0.02
    if mlv.any():
        idx = np.nonzero(mlv)[0]
        wl = w_lev[idx] * 0.62
        # Petit éclat brillant naturel au centre de la lèvre inférieure
        brill = np.exp(-((x[idx] / 0.012) ** 2 + ((z[idx] - 1.3995) / 0.0032) ** 2)) * 0.14
        r[idx] = r[idx] * (1.0 - wl) + np.clip(0.89 + brill, 0.0, 1.0) * wl
        g[idx] = g[idx] * (1.0 - wl) + np.clip(0.41 + brill * 1.1, 0.0, 1.0) * wl
        b[idx] = b[idx] * (1.0 - wl) + np.clip(0.39 + brill * 1.1, 0.0, 1.0) * wl

    # 5) BLOUSE VERT SAUGE (`z in [0.52..1.32]`, touche très douce)
    w_sauge = (
        G.lisse(0.51, 0.55, z) * (1.0 - G.lisse(1.30, 1.34, z))
        * G.lisse(1.01, 1.10, g / np.maximum(r, 1e-4))
        * G.lisse(1.08, 1.22, g / np.maximum(b, 1e-4))
        * G.lisse(0.32, 0.46, g)
        * (1.0 - G.lisse(0.36, 0.48, sat))
    )
    m_sg = w_sauge > 0.02
    if m_sg.any():
        idx = np.nonzero(m_sg)[0]
        ws = w_sauge[idx] * 0.18
        lum = np.clip(0.76 + 0.26 * (g[idx] ** 0.72), 0.74, 1.04)
        r[idx] = r[idx] * (1.0 - ws) + np.clip(lum * 0.62, 0.0, 1.0) * ws
        g[idx] = g[idx] * (1.0 - ws) + np.clip(lum * 0.70, 0.0, 1.0) * ws
        b[idx] = b[idx] * (1.0 - ws) + np.clip(lum * 0.54, 0.0, 1.0) * ws

    # 5b) CREUX GRISÂTRE DERRIÈRE LA MÈCHE DROITE EN PROFIL (`x < -0.075`, `z in [1.38..1.48]`, `sat < 0.25`) -> châtain profond propre
    w_creux_ch = (
        G.lisse(0.075, 0.088, -x)
        * G.lisse(1.375, 1.390, z) * (1.0 - G.lisse(1.472, 1.488, z))
        * G.lisse(-0.085, -0.068, y) * (1.0 - G.lisse(0.020, 0.040, y))
        * (1.0 - G.lisse(0.22, 0.35, sat))
        * G.lisse(0.32, 0.48, cmax)
    )
    mcc = w_creux_ch > 0.02
    if mcc.any():
        idx = np.nonzero(mcc)[0]
        wc = w_creux_ch[idx] * 0.95
        r[idx] = r[idx] * (1.0 - wc) + 0.26 * wc
        g[idx] = g[idx] * (1.0 - wc) + 0.12 * wc
        b[idx] = b[idx] * (1.0 - wc) + 0.06 * wc

    # 6) SEMELLES BOTTES (`z < 0.028`)
    w_sem = (1.0 - G.lisse(0.022, 0.028, z)) * (1.0 - G.lisse(0.55, 0.70, cmax))
    r *= (1.0 - 0.34 * w_sem)
    g *= (1.0 - 0.38 * w_sem)
    b *= (1.0 - 0.40 * w_sem)

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


def _ajouter_tube(bm, pts, rayon, n_seg=10, boucle=False):
    """Construit un tube 3D parfaitement lisse et manifold le long d'une polyligne 3D `pts`."""
    P = [Vector(p) for p in pts]
    m = len(P)
    anneaux = []
    for i in range(m):
        if boucle:
            t = (P[(i + 1) % m] - P[(i - 1) % m]).normalized()
        elif i == 0:
            t = (P[1] - P[0]).normalized()
        elif i == m - 1:
            t = (P[-1] - P[-2]).normalized()
        else:
            t = (P[i + 1] - P[i - 1]).normalized()
        ref = Vector((0.0, 1.0, 0.0)) if abs(t.y) < 0.85 else Vector((0.0, 0.0, 1.0))
        u = t.cross(ref).normalized()
        v = t.cross(u).normalized()
        ring = []
        for k in range(n_seg):
            a = 2.0 * math.pi * k / n_seg
            ring.append(bm.verts.new(P[i] + (u * math.cos(a) + v * math.sin(a)) * rayon))
        anneaux.append(ring)

    nb_seg = m if boucle else (m - 1)
    for i in range(nb_seg):
        r0 = anneaux[i]
        r1 = anneaux[(i + 1) % m]
        for k in range(n_seg):
            kn = (k + 1) % n_seg
            bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))

    if not boucle:
        # Capuchons propres aux extrémités (100 % fermé & manifold)
        bm.faces.new(list(reversed(anneaux[0])))
        bm.faces.new(list(anneaux[-1]))


def _construire_lunettes_or_laura(nom="Laura · lunettes", uv_or=(0.95, 0.95)):
    """Construit de vraies lunettes rondes 3D en fil d'or satiné ultra-fin (`r = 1,45 mm`) calibrées
    au dixième de mm sur le visage de Laura v6 : 2 cercles fins + pont nasal courbé + 2 branches
    effilées posées sur les oreilles. Zéro gonflement voxel, zéro bavure sur les yeux ou joues !"""
    bm = bmesh.new()

    cx_c = 0.0475
    cz_c = 1.4823
    R = 0.0265
    y0 = -0.1565

    def y_face(x_abs):
        # Galbe doux qui épouse la courbure du visage tout en restant 8–16 mm devant les yeux/joues
        return y0 + 3.6 * ((max(0.0, x_abs - 0.021)) ** 2)

    # 1) Deux cercles fins parfaitement ronds (`48` segments autour × `10` autour du fil)
    for sgn in (-1.0, 1.0):
        pts_cercle = []
        for k in range(48):
            th = 2.0 * math.pi * k / 48.0
            px = sgn * cx_c + R * math.cos(th)
            pz = cz_c + R * math.sin(th)
            py = y_face(abs(px))
            pts_cercle.append((px, py, pz))
        _ajouter_tube(bm, pts_cercle, rayon=0.00145, n_seg=10, boucle=True)

    # 2) Pont nasal délicatement arqué au-dessus de l'arête du nez (`y = -0.160`, 9 mm devant l'arête à `-0.151`)
    pts_pont = []
    for k in range(13):
        t = k / 12.0
        px = -0.0212 + 0.0424 * t
        arc = math.sin(math.pi * t)
        pz = 1.4865 + 0.0042 * arc
        py = y0 - 0.0018 * arc
        pts_pont.append((px, py, pz))
    _ajouter_tube(bm, pts_pont, rayon=0.00135, n_seg=10, boucle=False)

    # 3) Deux fines branches dorées partant des charnières extérieures jusqu'au-dessus & derrière les oreilles
    for sgn in (-1.0, 1.0):
        x_ext = cx_c + R
        y_ext = y_face(x_ext)
        pts_br = [
            (sgn * (x_ext - 0.0005), y_ext, 1.4865),
            (sgn * (x_ext + 0.0075), y_ext + 0.0025, 1.4865),
            (sgn * 0.0885, -0.1320, 1.4860),
            (sgn * 0.0955, -0.1020, 1.4855),
            (sgn * 0.0985, -0.0680, 1.4850),
            (sgn * 0.0990, -0.0420, 1.4840),
            (sgn * 0.0965, -0.0260, 1.4770),
            (sgn * 0.0935, -0.0170, 1.4660),
        ]
        _ajouter_tube(bm, pts_br, rayon=0.00125, n_seg=8, boucle=False)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        f.smooth = True
        for lp in f.loops:
            # Pointe au centre de la pastille or satiné 100 % libre dans l'atlas `PeintBD`
            lp[uv_layer].uv = uv_or

    me = bpy.data.meshes.new(nom)
    bm.to_mesh(me)
    bm.free()
    me.update()
    obj = bpy.data.objects.new(nom, me)
    bpy.context.scene.collection.objects.link(obj)
    return obj


class LauraV3(GenereV3):
    """Laura v3 avec pastille or dans l'atlas + vraies lunettes rondes 3D en fil d'or ultra-fin
    jointes APRÈS la coque encrée (zéro contour noir épais sur le fil d'or, riggées 100 % sur `tete`)."""

    def _peindre_texel_v3(self, uv_cape=(0.855, 0.990, 0.02, 0.98)):
        super()._peindre_texel_v3(uv_cape=uv_cape)
        # Trouve une cellule UV 100 % VIDE (aucun triangle du corps/cheveux + marge de sécurité !) pour la pastille or
        self._uv_or = (0.98, 0.98)
        img = self.images.get("peint")
        mesh = self.corps.data
        if img is not None and mesh.uv_layers:
            G_N = 128
            occ = np.zeros((G_N, G_N), dtype=bool)
            uv_data = mesh.uv_layers.active.data
            nl = len(mesh.loops)
            uvs = np.empty(nl * 2, dtype=np.float32)
            uv_data.foreach_get("uv", uvs)
            uvs = uvs.reshape(-1, 2)
            nf = len(mesh.polygons)
            ls = np.empty(nf, dtype=np.int32)
            mesh.polygons.foreach_get("loop_start", ls)
            tri_uv = uvs[ls[:, None] + np.arange(3)[None, :]]
            u0 = np.clip((tri_uv[:, :, 0].min(axis=1) * G_N).astype(np.int32), 0, G_N - 1)
            u1 = np.clip((tri_uv[:, :, 0].max(axis=1) * G_N).astype(np.int32), 0, G_N - 1)
            v0 = np.clip((tri_uv[:, :, 1].min(axis=1) * G_N).astype(np.int32), 0, G_N - 1)
            v1 = np.clip((tri_uv[:, :, 1].max(axis=1) * G_N).astype(np.int32), 0, G_N - 1)
            for i in range(nf):
                occ[v0[i] : v1[i] + 1, u0[i] : u1[i] + 1] = True
            # Cherche une zone 3×3 (48×48 px) 100 % vide et peint UNIQUEMENT le cœur 16×16 px -> 0 débordement garanti !
            choisi = None
            for gy in range(2, G_N - 2):
                for gx in range(2, G_N - 2):
                    if not occ[gy - 1 : gy + 2, gx - 1 : gx + 2].any():
                        choisi = (gx, gy)
                        break
                if choisi is not None:
                    break
            if choisi is None:
                libres = np.argwhere(~occ)
                if len(libres):
                    choisi = (int(libres[0, 1]), int(libres[0, 0]))
            if choisi is not None:
                gx, gy = choisi
                self._uv_or = ((gx + 0.5) / G_N, (gy + 0.5) / G_N)
                w, h = img.size
                px = np.empty(w * h * 4, dtype=np.float32)
                img.pixels.foreach_get(px)
                px = px.reshape(h, w, 4)
                x0 = max(0, int(gx * w / G_N))
                x1 = min(w, int((gx + 1) * w / G_N))
                y0 = max(0, int(gy * h / G_N))
                y1 = min(h, int((gy + 1) * h / G_N))
                # Or laiton-champagne chaleureux & net (tranche joliment sur la peau pêche, assorti aux boucles/barrettes)
                px[y0:y1, x0:x1, 0] = 0.85
                px[y0:y1, x0:x1, 1] = 0.58
                px[y0:y1, x0:x1, 2] = 0.16
                px[y0:y1, x0:x1, 3] = 1.0
                img.pixels.foreach_set(px.ravel())
                img.save()
                print("PASTILLE OR LUNETTES : cellule UV 100 %% vide (%d,%d) -> uv=(%.4f, %.4f)" % (gx, gy, self._uv_or[0], self._uv_or[1]))

    def _finaliser_maillage_et_contour(self):
        # 1) Construit d'abord la coque encrée uniquement sur le corps + visage nu (jamais sur le fil d'or !)
        super()._finaliser_maillage_et_contour()

        # 2) Construit les vraies lunettes rondes 3D en fil d'or fin et les joint dans `self.corps` (poids 100 % `tete`)
        lun = _construire_lunettes_or_laura(self.nom + " · lunettes", uv_or=getattr(self, "_uv_or", (0.98, 0.98)))
        vg_tete = lun.vertex_groups.new(name="tete")
        vg_tete.add(list(range(len(lun.data.vertices))), 1.0, "REPLACE")
        lun.data.materials.clear()
        for mat in self.corps.data.materials:
            lun.data.materials.append(mat)

        # Retire temporairement l'Armature de `self.corps` pour un `join()` 100 % propre
        for m in list(self.corps.modifiers):
            self.corps.modifiers.remove(m)
        self.corps.parent = None

        for o in bpy.context.scene.objects:
            o.select_set(o in (self.corps, lun))
        bpy.context.view_layer.objects.active = self.corps
        bpy.ops.object.join()
        self.masque_cape = np.zeros(len(self.corps.data.vertices), dtype=bool)
        A.attacher(self.corps, self.arm)
        print("LUNETTES 3D FIL D'OR : ajoutées proprement sur `tete` (zéro coque épaisse, 100 % manifold) !")


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "nora-v3" / "sources"
MODELE = SOURCES / "nora-v3-trellis2-v6.glb"

# Repères mesurés au millimètre sur `nora-v3-trellis2-v6.glb` (`1536_cascade`, sans lunettes fondues).
REPERES = {
    "crane": 1.655, "menton": 1.362,
    "epaule": (0.130, 0.005, 1.245), "coude": (0.214, -0.012, 1.078), "poignet": (0.306, -0.066, 0.900),
    "hanche": (0.095, 0.015, 0.770), "genou": (0.119, 0.042, 0.440), "cheville": (0.136, 0.043, 0.138),
    "orteil": (0.149, -0.155, 0.038),
}

PALETTE_NORA = ("#97a886", "#7a4020", "#696e48", "#562c18", "#d68a38", "#d8ab40", "#f3b082", "#5a3018")

REGLAGES_MAILLAGE = dict(
    hauteur=1.66,
    refaire=0.0014,
    joint=0.0006,
    quadriflow_faces=30000,
    echelle_tete=1.00,
    mains=0.92,
    sculpt_brut_fn=_sculpter_profil_laura,
)


def rendre_argiles():
    rendre_vues_argile_v3(
        MODELE,
        SOURCES.parent / "vues-argile",
        reperes=REPERES,
        **REGLAGES_MAILLAGE,
    )


def construire(sortie, peint=True):
    return LauraV3(
        "Nora v3", sortie, MODELE, REPERES,
        hauteur=1.66,
        vues={} if peint else {},
        palette_bd=PALETTE_NORA,
        cape=None,
        nuque=(1.30, 1.36),
        coupe=1.08,
        trait=0.0014,
        refaire=0.0014,
        joint=0.0006,
        quadriflow_faces=30000,
        echelle_tete=1.00,
        mains=0.92,
        visage_zone=(0.115, -0.02, 1.35, 1.62),
        embleme_zone=(0.17, 0.02, 0.74, 1.28),
        frange=0.006,
        ecart_bras_course=20.0,
        taille_texture=2048,
        ratio_coque=0.82,
        mode_natif_bd=True,
        retouche_peinture_fn=_retoucher_peinture_nora,
        style_anim="apothicaire",
        ecart_bras_repos_g=7.0,
        ecart_bras_repos_d=7.0,
        sculpt_brut_fn=_sculpter_profil_laura,
    )
