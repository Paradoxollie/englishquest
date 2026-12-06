"""Ollie v3 (essai quadrupède haute précision) :
- Chihuahua / Papillon noir à poil long, grandes oreilles frangées, foulard jaune d'or noué,
  petites pattes crème et grand panache de queue.
- Statuette générée par TRELLIS 2 (`1536_cascade`, licence MIT) sur 4 pattes bien séparées et queue dégagée.
- Pipeline quadrupède v3 : volume plein 100 % manifold, squelette 26 os (oreilles + 4 pattes + queue 4 os),
  peinture 2048×2048 PNG sans perte par texel sur 6 vues BD, contour encré intelligent, shader `PeintBD`,
  6 animations fluides (`repos`, `course`, `saut`, `glissade`, `esquive`, `attaque`) prêtes pour Word Run et Hero Surge 360°.
"""
import math
import pathlib

import bmesh
import bpy
import numpy as np

from quadrupede_v3 import QuadrupedeV3, rendre_argiles_quadrupede_v3


def _retoucher_silhouette_ollie(obj):
    """Lisse chirurgicalement la silhouette TRELLIS 2 d'Ollie :
    - Rentre délicatement le nœud du foulard (côté droit -X) pour qu'il épouse le cou sans déborder.
    - Abaisse légèrement la boucle isolée au sommet de la queue (invisible au-dessus du front de face).
    - Arrondit doucement les mèches pointues entre les oreilles sur le sommet du crâne.
    - Donne un léger relief propre au foulard devant le poitrail et rentre le creux sous-menton pour éviter que
      les poils du cou ne traversent le foulard."""
    me = obj.data
    nv = len(me.vertices)
    co = np.empty(nv * 3, dtype=np.float32)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)

    # Recalcule les normales propres avant décalages fins.
    bm0 = bmesh.new()
    bm0.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm0, faces=bm0.faces)
    bm0.to_mesh(me)
    bm0.free()
    nrm = np.array([v.normal[:] for v in me.vertices], dtype=np.float32)

    # 1) Nœud de foulard à droite (-X) : rentré de 35 % au-delà de x = -0.175 pour ne plus dépasser comme une corne.
    est_noeud = (co[:, 0] < -0.175) & (co[:, 1] > -0.34) & (co[:, 1] < 0.08) & (co[:, 2] > 0.29) & (co[:, 2] < 0.56)
    if est_noeud.any():
        dep = co[est_noeud, 0] + 0.175
        co[est_noeud, 0] = -0.175 + 0.64 * dep

    # 2) Boucle tout en haut de la queue (`y > 0.16, z > 0.82`) : abaissée en douceur.
    est_boucle_q = (co[:, 1] > 0.16) & (co[:, 2] > 0.82)
    if est_boucle_q.any():
        t = np.clip((co[est_boucle_q, 2] - 0.82) / 0.16, 0.0, 1.0)
        co[est_boucle_q, 2] -= 0.058 * (t ** 1.35)

    # 3) Mèches pointues sur le sommet du crâne entre les deux oreilles.
    est_epi = (np.abs(co[:, 0]) < 0.095) & (co[:, 1] < -0.14) & (co[:, 2] > 0.855)
    if est_epi.any():
        poids_x = np.clip(1.0 - (np.abs(co[est_epi, 0]) / 0.095) ** 2, 0.0, 1.0)
        dep_z = co[est_epi, 2] - 0.855
        co[est_epi, 2] -= 0.52 * poids_x * dep_z

    # 4) Lisse les pointes de poils dans le creux du cou juste au-dessus du bandana (0 traversée poils/bandana !).
    creux_cou = (np.abs(co[:, 0]) < 0.18) & (co[:, 1] > -0.38) & (co[:, 1] < -0.12) & (co[:, 2] > 0.45) & (co[:, 2] < 0.55)
    # 5) Lisse très légèrement le triangle du bandana avant pour enlever les pics de fourrure sous-jacents.
    front_band = (np.abs(co[:, 0]) < 0.16) & (co[:, 1] < -0.22) & (co[:, 2] > 0.30) & (co[:, 2] < 0.50) & (nrm[:, 1] < -0.35)
    if front_band.any():
        # Léger bombé de 2 mm vers l'avant pour que le tissu enveloppe nettement les poils du cou.
        co[front_band] += nrm[front_band] * 0.0022

    me.vertices.foreach_set("co", co.ravel())
    me.update()

    # Lissage localisé très doux sur ces zones pour une silhouette BD propre et continue.
    zone_lisse = est_noeud | est_boucle_q | est_epi | creux_cou | front_band
    if zone_lisse.any():
        vg = obj.vertex_groups.new(name="_LisseOllie")
        for vi in np.nonzero(zone_lisse)[0]:
            w_l = 1.0 if (est_noeud[vi] or est_boucle_q[vi] or est_epi[vi]) else 0.72
            vg.add([int(vi)], w_l, "REPLACE")
        sm = obj.modifiers.new("LisseSilhouette", "SMOOTH")
        sm.factor = 0.45
        sm.iterations = 5
        sm.vertex_group = vg.name
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=sm.name)
        obj.vertex_groups.remove(obj.vertex_groups["_LisseOllie"])
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(obj.data)
        bm.free()
        print("SILHOUETTE OLLIE NETTOYÉE : nœud=%d, boucle_queue=%d, épi_front=%d, cou=%d, bandana=%d" % (
            int(est_noeud.sum()), int(est_boucle_q.sum()), int(est_epi.sum()), int(creux_cou.sum()), int(front_band.sum())))


def _masque_foulard_ollie(P, N):
    """Masque 3D chirurgical du foulard jaune d'Ollie (inclut bien la pointe avancée y < -0.332, exclut le poitrail en retrait !)."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    z_ok = (z >= 0.272) & (z <= 0.515)
    w_x = 0.055 + 0.145 * np.clip((z - 0.272) / 0.24, 0.0, 1.0)
    # Sous z = 0.365, seuls les triangles avancés de la pointe du foulard (`y < -0.334`) sont dans le groupe UV foulard
    # (évite d'inclure le poitrail crème en retrait `y ~ -0.31..-0.33` dans le même groupe UV !).
    y_min_poitrail = np.where(z < 0.365, -0.334, -0.220)
    plastron = z_ok & (x >= -w_x - 0.020) & (x <= w_x) & (y >= -0.43) & (y <= y_min_poitrail)
    # Nœud + deux pans sur le côté droit (-X uniquement, bien à l'extérieur du cou/épaule).
    noeud = (x >= -0.32) & (x <= -0.155) & (y >= -0.29) & (y <= -0.02) & (z >= 0.34) & (z <= 0.515)
    # Fin collier de raccord sur les côtés avant du cou (jamais sur la nuque arrière !).
    collier_d = (x >= -0.20) & (x <= -0.105) & (y >= -0.28) & (y <= -0.15) & (z >= 0.425) & (z <= 0.510)
    collier_g = (x >= 0.075) & (x <= 0.165) & (y >= -0.28) & (y <= -0.16) & (z >= 0.425) & (z <= 0.506)
    return plastron | noeud | collier_d | collier_g


def _retoucher_peinture_ollie(P, N, col, raw_est_foulard, alpha):
    """Étalonnage BD professionnel 100 % aligné 3D sur la peau externe native TRELLIS 2 :
    1) Bandana + nœud : séparation chromatique EXACTE mesurée (`r/g > 1.33` & `sat > 0.54` vs poitrail `r/g <= 1.30`)
       + exclusion stricte de la nuque arrière (`0` point jaune dans le cou !) -> jaune d'or pur jusqu'au bout de la pointe !
    2) Museau, sourcils, poitrail sous bandana & pattes : UNE SEULE teinte crème très clair harmonieuse et lumineuse (`#faf0dc`),
       avec transition douce sur les joues (0 marche carrée, 0 halo vert !).
    3) Yeux naturels profonds et vivants : 100 % texture organique préservée (iris noisette chaud borné g <= 0.84*r -> 0 % vert,
       ombre douce de paupière haute, lueur ambrée douce en bas d'iris, reflet cornéen naturel amplifié sans faux rond vitreux !).
    4) Oreilles : conque rose jusqu'à la pointe (`z <= 1.035`), uniquement faces frontales creuses (`N_y < -0.76`) -> 0 tache
       sur les touffes de poils avant gauche/droite ni au revers !
    5) Pelage noir velouté sur toute la queue, le dos, la nuque et le corps (0 rouge, 0 marron, 0 trou noir)."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    delta = cmax - cmin
    sat = delta / np.maximum(cmax, 1e-6)
    rg = r / np.maximum(g, 1e-4)

    # 1) BANDANA & NŒUD : séparation chromatique EXACTE + exclusion de la nuque arrière et du poitrail en retrait !
    est_nuque_arriere = (x > -0.152) & (y > -0.285) & (z > 0.42) & (z < 0.62) & (N[:, 1] > 0.08)
    est_bord_poitrail_bas = (z < 0.375) & (y > -0.332) & (np.abs(x) > 0.048)
    dans_zone_foulard = (
        (z >= 0.268) & (((z <= 0.525) & (y <= -0.12)) | ((z <= 0.565) & (x <= -0.145))) & (y <= 0.06)
        & (~est_nuque_arriere) & (~est_bord_poitrail_bas)
    )
    w_or = np.clip((sat - 0.53) / 0.10, 0.0, 1.0) * np.clip((rg - 1.32) / 0.14, 0.0, 1.0)
    # Sécurité pointe basse avancée du foulard (`y < -0.338`, `z in 0.272..0.355`) : même si le bord brut est un peu désaturé, reste 100 % or !
    est_pointe_foulard = (z >= 0.272) & (z <= 0.355) & (y < -0.338) & (np.abs(x) < 0.070) & (cmax > 0.20)
    w_or = np.where(est_pointe_foulard, np.maximum(w_or, 1.0), w_or)
    w_or = np.where(dans_zone_foulard & (r > 0.16) & (g >= b * 1.12), w_or, 0.0)
    if (w_or > 0.01).any():
        v_or = np.clip(cmax, 0.0, 1.0)
        v_bd = np.clip(0.32 + 0.70 * (v_or ** 0.72), 0.0, 1.0)
        r_j = np.clip(v_bd * 1.00, 0.0, 1.0)
        g_j = np.clip(v_bd * 0.75 + 0.03 * (v_bd ** 2), 0.0, 1.0)
        b_j = np.clip(v_bd * 0.09, 0.0, 1.0)
        r = r * (1.0 - w_or) + r_j * w_or
        g = g * (1.0 - w_or) + g_j * w_or
        b = b * (1.0 - w_or) + b_j * w_or
        print("BANDANA OR PUR (séparation chromatique exacte) : %d texels -> jaune d'or complet jusqu'à la pointe" % int((w_or > 0.2).sum()))

    # 2) INTÉRIEUR DES OREILLES : rose velouté doux STRICTEMENT dans la conque frontale plane (`N_y < -0.76`, jusqu'au sommet `z <= 1.035`) ;
    # toute petite tache colorée/rosée sur les touffes de poils saillantes avant gauche/droite ou au revers est lissée en noir velouté !
    dans_oreilles = (np.abs(x) > 0.125) & (z > 0.66) & (y < 0.05)
    dans_conque = (
        dans_oreilles & (y < -0.14) & (N[:, 1] < -0.76)
        & (np.abs(x) >= 0.155) & (np.abs(x) <= 0.325) & (z >= 0.71) & (z <= 1.035)
    )
    w_rose = np.where(
        dans_conque & (cmax > 0.28) & (r > g * 1.06) & (r > b * 1.10),
        np.clip((cmax - 0.28) / 0.14, 0.0, 1.0) * np.clip((-N[:, 1] - 0.76) / 0.14, 0.0, 1.0),
        0.0,
    )
    if (w_rose > 0.01).any():
        r_r = np.clip(r * 1.22 + 0.04, 0.0, 1.0)
        g_r = np.clip(g * 1.10 + 0.02, 0.0, 1.0)
        b_r = np.clip(b * 1.12 + 0.03, 0.0, 1.0)
        r = r * (1.0 - w_rose) + r_r * w_rose
        g = g * (1.0 - w_rose) + g_r * w_rose
        b = b * (1.0 - w_rose) + b_r * w_rose
        print("OREILLES CONQUE ROSE : %d texels ravivés (jusqu'au sommet z<=1.035)" % int((w_rose > 0.2).sum()))

    # Transition douce vers noir velouté pur sur 100 % des poils d'oreilles (avant gauche, avant droite, pointes, revers) :
    w_poils_or = np.where(dans_oreilles, 1.0 - w_rose, 0.0)
    m_po = w_poils_or > 0.02
    if m_po.any():
        idx_po = np.nonzero(m_po)[0]
        wp = w_poils_or[idx_po]
        l_po = 0.299 * r[idx_po] + 0.587 * g[idx_po] + 0.114 * b[idx_po]
        l_clean = np.clip(np.minimum(l_po, 0.235), 0.095, 0.235)
        r[idx_po] = r[idx_po] * (1.0 - wp) + (l_clean * 0.94) * wp
        g[idx_po] = g[idx_po] * (1.0 - wp) + (l_clean * 0.92) * wp
        b[idx_po] = b[idx_po] * (1.0 - wp) + (l_clean * 1.12) * wp
        print("POILS OREILLES (AVANT & ARRIÈRE) : %d texels harmonisés en noir velouté pur" % len(idx_po))

    # 3) GLOBES OCULAIRES STRICTEMENT DÉLIMITÉS (centres mesurés : G=(0.086,-0.469,0.698), D=(-0.090,-0.457,0.696))
    d_oeil_g = np.sqrt((x - 0.086) ** 2 + (y + 0.469) ** 2 + (z - 0.698) ** 2)
    d_oeil_d = np.sqrt((x + 0.090) ** 2 + (y + 0.457) ** 2 + (z - 0.696) ** 2)
    d_oeil = np.minimum(d_oeil_g, d_oeil_d)
    # Rayon serré (0.039) -> couvre 100 % des globes sans JAMAIS mordre sur la fourrure crème sous la paupière inférieure !
    est_globe_oeil = (d_oeil < 0.039) & (y < -0.422)

    # 4) SOURCILS MARRON-CARAMEL CHALEUREUX (`#c89058`, fidèles au dessin d'Ollie !) + CRÈME CLAIR UNIFIÉ (museau + torse) :
    non_bandana = w_or < 0.15
    non_oreille = ~dans_oreilles
    # Petits sourcils ovales juste au-dessus des yeux (`z in [0.728..0.798]`) -> vrai marron-feu chaleureux !
    est_zone_sourcils = (
        non_bandana & non_oreille & (~est_globe_oeil)
        & (y < -0.38) & (z >= 0.728) & (z <= 0.798) & (np.abs(x) >= 0.032) & (np.abs(x) <= 0.145)
    )
    w_sourcils = np.where(
        est_zone_sourcils & (cmax > 0.22) & (r >= b * 1.02),
        np.clip((cmax - 0.22) / 0.16, 0.0, 1.0),
        0.0,
    )
    if (w_sourcils > 0.01).any():
        # Teinte noisette-caramel chaleureuse (`#c78d54`) avec tout le modelé doux d'origine
        lum_s = np.clip(0.42 + 0.56 * (cmax ** 0.75), 0.0, 0.96)
        r_s = np.clip(lum_s * 0.86, 0.0, 0.95)
        g_s = np.clip(lum_s * 0.62, 0.0, 0.72)
        b_s = np.clip(lum_s * 0.37, 0.0, 0.48)
        r = r * (1.0 - w_sourcils) + r_s * w_sourcils
        g = g * (1.0 - w_sourcils) + g_s * w_sourcils
        b = b * (1.0 - w_sourcils) + b_s * w_sourcils
        print("SOURCILS MARRON-CARAMEL : %d texels teintés en brun-feu chaleureux" % int((w_sourcils > 0.2).sum()))

    # Museau, joues & touffe claire du torse sous le bandana (`z < 0.728`, hors sourcils) -> crème-ivoire clair unifié !
    est_zone_claire_avant = (
        non_bandana & non_oreille & (~est_globe_oeil) & (w_sourcils < 0.05)
        & (y < -0.18) & (z > 0.16) & (z < 0.728) & (np.abs(x) < 0.22)
    )
    # Rampe douce `(cmax - 0.23) / 0.19` -> transition soyeuse et naturelle entre joues noires et museau crème !
    # Exclut strictement la fine ligne sombre du sourire sur la face avant du museau (jamais le dessous du menton !).
    est_sourire_zone = (np.abs(x) < 0.082) & (y < -0.462) & (N[:, 1] < -0.42) & (z > 0.612) & (z < 0.654)
    est_sourire_trait = est_sourire_zone & (cmax < 0.58)
    w_creme = np.where(
        est_zone_claire_avant & (~est_sourire_trait) & (cmax > 0.23) & (r >= b * 1.02) & (sat < 0.56) & (rg < 1.36),
        np.clip((cmax - 0.23) / 0.19, 0.0, 1.0),
        0.0,
    )
    if (w_creme > 0.01).any():
        lum_c = np.clip(0.55 + 0.47 * (cmax ** 0.65), 0.0, 0.99)
        r_c = np.clip(lum_c * 0.99, 0.0, 0.99)
        g_c = np.clip(lum_c * 0.94, 0.0, 0.95)
        b_c = np.clip(lum_c * 0.84, 0.0, 0.88)
        r = r * (1.0 - w_creme) + r_c * w_creme
        g = g * (1.0 - w_creme) + g_c * w_creme
        b = b * (1.0 - w_creme) + b_c * w_creme
        print("CRÈME CLAIR UNIFIÉ (museau + torse) : %d texels éclaircis harmonieusement" % int((w_creme > 0.2).sum()))

    # 4b) SOURIRE BIEN FONCÉ, NET & EXPRESSIF : approfondit toute la courbe du sourire d'un coin à l'autre !
    if est_sourire_trait.any():
        w_bouche = np.clip((0.58 - cmax[est_sourire_trait]) / 0.28, 0.0, 1.0) ** 0.78
        idx_b = np.nonzero(est_sourire_trait)[0]
        att = 1.0 - 0.86 * w_bouche
        r[idx_b] = np.clip(r[idx_b] * att, 0.022, 1.0)
        g[idx_b] = np.clip(g[idx_b] * att * 0.94, 0.018, 1.0)
        b[idx_b] = np.clip(b[idx_b] * att * 0.94, 0.020, 1.0)
        print("BOUCHE / SOURIRE FONCÉ & LISIBLE : %d texels de sourire approfondis" % len(idx_b))

    # 5) YEUX NATURELS AVEC VRAIE TEXTURE ET PROFONDEUR (ZÉRO faux rond blanc vitreux, ZÉRO trace verte sous l'œil !) :
    est_iris_zone = (d_oeil < 0.042) & (y < -0.418)
    if est_iris_zone.any():
        # a) Décalage chromatique STRICTEMENT sur le vrai iris marron-rouille (jamais sur le crème : g < 0.42, r > g*1.15)
        #    et borne mathématique `g_new <= 0.78 * r_new` -> 0,00 % de vert possible, brun noisette riche & chaleureux !
        est_iris = est_iris_zone & (r > 0.10) & (r < 0.64) & (g < 0.42) & (r > g * 1.15) & (r > b * 1.42)
        if est_iris.any():
            r_i, g_i, b_i = r[est_iris], g[est_iris], b[est_iris]
            r_new = np.clip(r_i * 0.95, 0.0, 1.0)
            g_new = np.minimum(np.clip(g_i * 1.12 + 0.024 * r_i, 0.0, 1.0), r_new * 0.78)
            b_new = np.clip(b_i * 0.72, 0.0, 1.0)
            r[est_iris], g[est_iris], b[est_iris] = r_new, g_new, b_new

        # b) Profondeur optique naturelle sur chaque globe :
        #    - Pupille centrale veloutée très sombre -> contraste profond (élimine 100 % l'aspect vitreux/délavé !)
        #    - Ombre douce de paupière supérieure (`dz > +0.004`) + anneau limbique délicat en bordure
        #    - Lueur chaude ambrée en croissant inférieur (`dz < -0.004`, vraie lumière interne d'iris !)
        #    - Reflet cornéen naturel légèrement adouci et concentré (vivant, pas une pastille plate !)
        for cx_e, cy_e, cz_e in ((0.086, -0.469, 0.698), (-0.090, -0.457, 0.696)):
            m_e = (np.sqrt((x - cx_e) ** 2 + (y - cy_e) ** 2 + (z - cz_e) ** 2) < 0.039) & (y < -0.422)
            if not m_e.any():
                continue
            dx_e = x[m_e] - cx_e
            dz = z[m_e] - cz_e
            rad_face = np.sqrt(dx_e ** 2 + dz ** 2)
            ombre_paup = 1.0 - 0.34 * np.clip((dz - 0.003) / 0.019, 0.0, 1.0)
            lueur_bas = 1.0 + 0.28 * np.clip((-dz - 0.003) / 0.016, 0.0, 1.0)
            # Léger anneau limbique sombre à la périphérie de l'iris (donne un vrai relief organique !)
            limbe = 1.0 - 0.24 * np.clip((rad_face - 0.024) / 0.010, 0.0, 1.0)
            cmax_e = np.maximum(np.maximum(r[m_e], g[m_e]), b[m_e])
            # Approfondit la pupille sombre pour un regard intense et non vitreux
            est_pupille = (cmax_e < 0.16) & (rad_face < 0.022)
            # Reflet naturel déjà dans l'œil (doux et brillant, jamais sur-saturé en pastille)
            est_reflet_nat = (cmax_e > 0.42) & (sat[m_e] < 0.34)
            fact = np.where(est_reflet_nat, 1.18, np.where(est_pupille, 0.55, ombre_paup * lueur_bas * limbe))
            idx_e = np.nonzero(m_e)[0]
            r[idx_e] = np.clip(r[idx_e] * fact, 0.0, 1.0)
            g[idx_e] = np.clip(g[idx_e] * fact, 0.0, 1.0)
            b[idx_e] = np.clip(b[idx_e] * fact, 0.0, 1.0)
        print("YEUX OLLIE NATURELS : pupille profonde + iris noisette-ambré + anneau limbique (0 % vert, 0 regard vitreux)")

    # 6) PELAGE NOIR VELOUTÉ SUR TOUT LE CORPS, LA QUEUE, LA NUQUE ET LE VISAGE (SANS AUCUNE BOÎTE CARRÉE !) :
    # Protège uniquement l'ellipsoïde exact de la truffe, le sourire et les sourcils marron !
    est_truffe = ((x / 0.042) ** 2 + ((y + 0.515) / 0.045) ** 2 + ((z - 0.665) / 0.030) ** 2) < 1.0
    est_zone_pattes = z < 0.105
    # Inclut l'arrière du corps, la queue, la nuque arrière (0 point jaune derrière le cou !) et les bords orange du poitrail.
    est_arriere_pelage = ((y > -0.04) | est_nuque_arriere | (est_bord_poitrail_bas & (rg > 1.22))) & (~est_zone_pattes) & (w_or < 0.10)
    # Poids progressif doux sur la transition fourrure noire <-> museau crème & sourcils (élimine 100 % l'effet moucheté !)
    w_clair_tot = np.clip(w_creme + w_sourcils, 0.0, 1.0)
    w_sombre_visage = np.clip((0.32 - cmax) / 0.12, 0.0, 1.0) * (1.0 - w_clair_tot)
    w_pelage = np.where(
        non_bandana & non_oreille & (~est_globe_oeil) & (~est_truffe) & (~est_sourire_trait) & (~est_zone_pattes),
        np.where(est_arriere_pelage, 1.0 - w_clair_tot, w_sombre_visage),
        0.0,
    )
    m_p = w_pelage > 0.02
    if m_p.any():
        idx_p = np.nonzero(m_p)[0]
        wp = w_pelage[idx_p]
        lum_p = 0.299 * r[idx_p] + 0.587 * g[idx_p] + 0.114 * b[idx_p]
        # Face avant concave de la queue (vue depuis le visage) : lisse doucement les rares taches grisâtres d'occlusion
        # pour un panache noir velouté 100 % homogène vu de face comme de dos !
        est_queue_av = (y[idx_p] > 0.14) & (z[idx_p] > 0.44) & (N[idx_p, 1] < -0.10)
        lum_base = np.clip(lum_p * 1.04 + 0.012, 0.095, 0.255)
        lum_qav = np.clip(0.112 + 0.34 * np.clip(lum_p - 0.08, 0.0, 0.20), 0.105, 0.175)
        lum_p = np.where(est_queue_av, lum_qav, lum_base)
        r[idx_p] = r[idx_p] * (1.0 - wp) + (lum_p * 0.94) * wp
        g[idx_p] = g[idx_p] * (1.0 - wp) + (lum_p * 0.92) * wp
        b[idx_p] = b[idx_p] * (1.0 - wp) + (lum_p * 1.12) * wp
        print("PELAGE NOIR VELOUTÉ (queue/dos/nuque/joues) : %d texels harmonisés en douceur" % len(idx_p))

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "ollie-v3" / "sources"
MODELE = SOURCES / "ollie-v3-trellis2.glb"

# Repères mesurés au millimètre sur la grille orthographique d'`ollie-v3-trellis2.glb` (`g42`, `tourner=-90°`).
REPERES = {
    "dos": (0.0, 0.04, 0.40),
    "poitrail": (0.0, -0.20, 0.42),
    "bassin": (0.0, 0.24, 0.40),
    "cou": (0.0, -0.24, 0.56),
    "tete": (0.0, -0.32, 0.68),
    "crane": (0.0, -0.30, 0.86),
    "oreille_base": (0.13, -0.25, 0.80),
    "oreille_bout": (0.29, -0.24, 1.03),
    "epaule": (0.125, -0.20, 0.36),
    "coude": (0.125, -0.19, 0.19),
    "patte_av": (0.135, -0.22, 0.045),
    "hanche": (0.120, 0.24, 0.37),
    "jarret": (0.120, 0.30, 0.18),
    "patte_ar": (0.125, 0.26, 0.045),
    "queue": [
        (0.0, 0.31, 0.46),
        (0.0, 0.43, 0.54),
        (0.0, 0.49, 0.70),
        (0.0, 0.45, 0.86),
        (0.0, 0.33, 0.92),
    ],
}

PALETTE_OLLIE = (
    "#15141b",  # pelage noir d'encre profond (fidèle au dessin du site !)
    "#2a2835",  # reflets argentés / gris-bleu doux du pelage
    "#9e7973",  # intérieur d'oreille rose-taupe doux
    "#d8b58b",  # feu / museau / sourcils / favoris
    "#f2e0c2",  # crème pattes & plastron
    "#f5b818",  # foulard jaune d'or vif
    "#6b3c1b",  # brun chaud des yeux
    "#0f0c14",  # encre noire & truffe
)

REGLAGES_MAILLAGE = dict(
    hauteur=1.05,
    longueur=1.18,
    tourner=-90.0,
    refaire=0.0029,
    quadriflow_faces=20500,
    z_tete_min=0.51,
)


def rendre_argiles():
    rendre_argiles_quadrupede_v3(
        MODELE, SOURCES, prefixe="ollie-v3",
        angles=(("face", 0), ("34d", 45), ("34g", -45), ("dos", 180), ("droite", 90), ("gauche", -90)),
        **REGLAGES_MAILLAGE,
    )


def construire(sortie, peint=True):
    vues = None
    if peint:
        candidats = {
            0: SOURCES / "ollie-v3-face.png",
            45: SOURCES / "ollie-v3-34d.png",
            -45: SOURCES / "ollie-v3-34g.png",
            180: SOURCES / "ollie-v3-dos.png",
            90: SOURCES / "ollie-v3-droite.png",
            -90: SOURCES / "ollie-v3-gauche.png",
        }
        vues = {a: p for a, p in candidats.items() if p.exists()} or None

    return QuadrupedeV3(
        "Ollie v3", sortie, MODELE, REPERES,
        hauteur=REGLAGES_MAILLAGE["hauteur"],
        longueur=REGLAGES_MAILLAGE["longueur"],
        tourner=REGLAGES_MAILLAGE["tourner"],
        refaire=REGLAGES_MAILLAGE["refaire"],
        quadriflow_faces=REGLAGES_MAILLAGE["quadriflow_faces"],
        z_tete_min=REGLAGES_MAILLAGE["z_tete_min"],
        vues=None,
        palette_bd=PALETTE_OLLIE,
        encre="#120e18",
        trait=0.0028,
        visage_zone=(0.28, -0.14, 0.52, 0.94),
        foulard_zone=(-0.34, 0.19, -0.43, 0.01, 0.27, 0.522),
        foulard_masque_fn=_masque_foulard_ollie,
        pattes_creme=(0.055, 0.080, "#f2e0c2", "#d8b58b"),
        noeud_foulard=(-0.34, -0.155, -0.29, -0.015, 0.34, 0.520, "#f7bc1c"),
        oreilles_roses=None,
        retouche_forme_fn=_retoucher_silhouette_ollie,
        retouche_peinture_fn=_retoucher_peinture_ollie,
        mode_natif_bd=True,
        coupe_pattes=0.20,
        frange=0.008,
        taille_texture=2048,
        ratio_coque=1.0,
        allure={"foulee": 1.0},
    )
