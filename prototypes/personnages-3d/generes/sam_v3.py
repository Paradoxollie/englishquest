"""Sam v3 (référence or bipèdes — standard 100 % natif 3D HD + relief studio) :
- Statuette générée par TRELLIS 2 (`1536_cascade`, licence MIT).
- Solidification ultra-fine (`1,6 mm`, `offset=-0,78`) + `44 000` triangles protégés sur tête, 5 doigts séparés,
  ceinture/boucle 3D et bottes/revers/semelles + Shrinkwrap direct -> garde 100 % du relief sculpté !
- Cape BD séparée à col roulé drapé épais sur les épaules et plis volumétriques profonds (0 clipping).
- Peinture 100 % native 3D par ray-cast extérieur (`99,4 %` peau externe directe) + AO 3D 16 rayons +
  courbure 3D + micro-texture tissu/cuir + coutures de bottes/ceinture/semelles + yeux bleus charismatiques
  + sourcils nettement AU-DESSUS du masque bleu + livre ouvert & boucle de ceinture nets au rasoir.
- 8 animations bipèdes variées (`repos`, `marche`, `course`, `saut`, `glissade`, `esquive`, `attaque`, `victoire`).
"""
import pathlib

import numpy as np

from genere_v3 import GenereV3, rendre_vues_argile_v3


def _retoucher_peinture_sam(P, N, col):
    """Étalonnage BD studio tactile 100 % aligné 3D sur la peau externe native TRELLIS 2 de Sam v3 :
    1) Costume bleu royal texturé (conserve le modelé musculaire 3D + micro-grain tissu sportif subtil !).
    2) Bottes, ceinture 360° & gants cuir rouge vermillon avec VRAIS détails : semelle/talon foncé net,
       rebord de revers de botte ombré, liseré de couture, boucle carrée 3D en relief et modelé satiné !
    3) Masque bleu 100 % pur et net + sourcils roux tracés PROPREMENT AU-DESSUS du masque (jamais par-dessus !).
    4) Boucles rousses soyeuses & peau pêche lumineuse (taches de rousseur intactes, 0 rayure de profil).
    5) Yeux bleus ronds charismatiques + sourire franc calé au dixième de mm + livre ouvert vectoriel net."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    r, g, b = col[:, 0].copy(), col[:, 1].copy(), col[:, 2].copy()
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    sat = (cmax - cmin) / np.maximum(cmax, 1e-6)

    # Repères exacts mesurés sur `sam-v3-trellis2.glb` :
    est_zone_yeux_g = (((x - 0.0415) / 0.0225) ** 2 + ((z - 1.4980) / 0.0175) ** 2 < 1.0) & (y < -0.056) & (N[:, 1] < -0.22)
    est_zone_yeux_d = (((x + 0.0418) / 0.0225) ** 2 + ((z - 1.4958) / 0.0175) ** 2 < 1.0) & (y < -0.056) & (N[:, 1] < -0.22)
    est_zone_yeux = est_zone_yeux_g | est_zone_yeux_d
    est_zone_bouche = (np.abs(x) < 0.038) & (y < -0.072) & (z > 1.410) & (z < 1.436) & (N[:, 1] < -0.35)

    # Courbe exacte du bord supérieur du masque bleu (arc propre sur les arcades, léger creux au nez) :
    # tout pixel brun qui empiétait sous cette arche est remis en masque bleu pur ; les sourcils vivent STRICTEMENT AU-DESSUS !
    ax_m = np.abs(x)
    z_arche_masque = 1.5095 + 0.0135 * np.sin(np.pi * np.clip((ax_m - 0.008) / 0.068, 0.0, 1.0) ** 0.85)
    dans_silhouette_masque = (
        (z >= 1.474) & (z <= z_arche_masque) & (ax_m < 0.082) & (y < -0.042) & (N[:, 1] < -0.15)
        & (~est_zone_yeux)
    )

    # 1) BLEU ROYAL TEXTURÉ (combinaison + masque bleu pur, sans jamais écraser le modelé 3D !) :
    est_bleu_brut = (b > r * 1.24) & (b > g * 1.06) & (b > 0.12) & ((~est_zone_yeux) | (g < 0.38))
    # Sur le haut du masque (sous `z_arche_masque`), nettoie les bavures brunes des sourcils en bleu masque pur !
    bavure_sur_masque = dans_silhouette_masque & (z > 1.505) & (r > b * 1.10) & (cmax < 0.68)
    est_bleu_pur = est_bleu_brut | bavure_sur_masque
    if est_bleu_pur.any():
        idx = np.nonzero(est_bleu_pur)[0]
        v = np.clip(b[idx], 0.14, 1.0)
        # Préserve une vraie dynamique de contraste (`0.52..1.05`) + léger dégradé héroïque haut->bas + micro-grain textile !
        grad_h = 0.90 + 0.14 * np.clip((z[idx] - 0.35) / 1.05, 0.0, 1.0)
        grain = 1.0 + 0.024 * np.sin(x[idx] * 420.0 + z[idx] * 260.0) * np.sin(y[idx] * 420.0 - z[idx] * 310.0)
        # Sur les pixels récupérés du haut du masque, utilise une luminance bleue homogène
        v_eff = np.where(bavure_sur_masque[idx], 0.66, v)
        lum = np.clip((0.46 + 0.58 * (v_eff ** 0.78)) * grad_h * grain, 0.44, 1.06)
        r[idx] = np.clip(lum * 0.11, 0.0, 1.0)
        g[idx] = np.clip(lum * 0.47, 0.0, 1.0)
        b[idx] = np.clip(lum * 0.86, 0.0, 1.0)
        print("SAM BLEU ROYAL TEXTURÉ : %d texels (+%d bavures sourcils nettoyées sur le masque)" % (
            len(idx), int(bavure_sur_masque.sum())))

    # Fin liseré d'ombre net sur le pourtour sculpté du masque bleu (détache nettement le masque sur la peau !)
    dist_bord_m = np.abs(z - z_arche_masque)
    m_rim_m = (z >= 1.504) & (ax_m < 0.076) & (y < -0.048) & (N[:, 1] < -0.25) & (dist_bord_m < 0.0014)
    if m_rim_m.any():
        ir = np.nonzero(m_rim_m)[0]
        r[ir], g[ir], b[ir] = 0.06, 0.22, 0.48

    # 2) ROUGE VERMILLON CUIR SATINÉ (gants, ceinture 360°, bottes + VRAIS DÉTAILS SEMELLE / REVERS / COUTURES !) :
    est_rouge_costume = (z < 1.32) & (~est_bleu_pur) & (r > g * 1.38) & (r > b * 1.68) & (r > 0.15)
    if est_rouge_costume.any():
        idx = np.nonzero(est_rouge_costume)[0]
        v = np.clip(r[idx], 0.16, 1.0)
        # Conserve la richesse des plis de cuir (`0.48..1.06`) + fin grain cuir satiné
        grain_c = 1.0 + 0.016 * np.sin(x[idx] * 360.0) * np.cos(z[idx] * 360.0)
        lum = np.clip((0.48 + 0.58 * (v ** 0.78)) * grain_c, 0.46, 1.06)
        r[idx] = np.clip(lum * 0.95, 0.0, 1.0)
        g[idx] = np.clip(lum * 0.24, 0.0, 1.0)
        b[idx] = np.clip(lum * 0.13, 0.0, 1.0)

        # a) SEMELLE & TALON DE BOTTES SCULPTÉS (`z < 0.033 m`) : semelle cuir bordeaux-sombre + fin trait de trépointe !
        zz_r = z[idx]
        est_semelle = zz_r < 0.032
        est_trepointe = (zz_r >= 0.030) & (zz_r < 0.0355)
        if est_semelle.any():
            isem = idx[est_semelle]
            r[isem] *= 0.46
            g[isem] *= 0.36
            b[isem] *= 0.42
        if est_trepointe.any():
            itr = idx[est_trepointe]
            r[itr], g[itr], b[itr] = 0.22, 0.07, 0.08

        # b) REVERS DE BOTTES (`z ~ 0.230..0.305` mesurés sur la sculpture) : ombre nette SOUS le rebord (`0.214..0.232`)
        #    + fin reflet satiné sur la crête haute du revers (`0.295..0.307`) !
        est_ombre_revers = (zz_r > 0.214) & (zz_r < 0.232)
        if est_ombre_revers.any():
            ior = idx[est_ombre_revers]
            r[ior] *= 0.66
            g[ior] *= 0.54
            b[ior] *= 0.60
        est_bord_revers = (zz_r > 0.295) & (zz_r < 0.307)
        if est_bord_revers.any():
            ibr = idx[est_bord_revers]
            r[ibr] = np.clip(r[ibr] * 1.09, 0.0, 1.0)
            g[ibr] = np.clip(g[ibr] * 1.09, 0.0, 1.0)

        # c) BORDURES DE CEINTURE (`z ~ 0.931` & `0.991`) : fin passepoil sombre net en haut/bas sur 360° !
        est_bord_ceint = ((zz_r > 0.928) & (zz_r < 0.935)) | ((zz_r > 0.988) & (zz_r < 0.995))
        if est_bord_ceint.any():
            ibc = idx[est_bord_ceint]
            r[ibc] *= 0.52
            g[ibc] *= 0.38
            b[ibc] *= 0.44
        print("SAM CUIR VERMILLON (bottes+semelles+revers+ceinture+gants) : %d texels texturés" % len(idx))

    # 3) TÊTE : CHEVEUX ROUX SOYEUX (0 frange orange sur le masque/yeux/front !), PEAU PÊCHE PROPRE & SOURCILS NETS :
    sur_tete = z >= 1.315
    # Visage avant (masque + yeux + nez + joues + haut du front sous la frange) protégé contre la classification cheveux :
    # - masque/joues (`z < 1.532`, `ax_m < 0.084`) -> 0 frange orange autour du masque/yeux sans mordre les tempes !
    # - haut du front plat derrière la mèche (`z < 1.572`, `ax_m < 0.068`, `y > -0.112`) -> 0 trait orange sur le front !
    en_visage_devant = (
        ((z < 1.532) & (ax_m < 0.084) & (y < -0.048) & (N[:, 1] < -0.15))
        | ((z >= 1.532) & (z < 1.574) & (ax_m < 0.068) & (y > -0.114) & (y < -0.055) & (N[:, 1] < -0.25))
    )
    # Zone douce du front juste au-dessus du masque (nettoyée en peau pêche naturelle avant de tracer les sourcils nets !)
    bande_sourcil = (
        sur_tete & (~est_bleu_pur) & (~est_zone_yeux)
        & (ax_m <= 0.074) & (y < -0.052) & (N[:, 1] < -0.22)
        & (z > z_arche_masque + 0.0004) & (z < z_arche_masque + 0.0175)
    )
    # Halo brunâtre d'anti-aliasing autour du bas/côté du masque bleu sur les joues -> remis en peau pêche naturelle !
    halo_masque = (
        sur_tete & (~est_bleu_pur) & (~est_zone_yeux)
        & (ax_m < 0.086) & (y < -0.044) & (N[:, 1] < -0.18)
        & (z >= 1.462) & (z <= z_arche_masque + 0.003)
        & (r < 0.82) & (r > b * 1.15)
    )
    # Séparation chromatique douce des boucles rousses + couverture complète de la frange avant (0 tache sombre !) :
    sur_frange = (z > 1.545) & (y < -0.095) & (ax_m < 0.095) & (~en_visage_devant)
    en_meche_frontale = (z > 1.552) & ((y < -0.114) | (z > 1.585) | ((b < 0.28) & (r > b * 1.20))) & (~en_visage_devant)
    w_cheveux = np.where(
        sur_tete & (~est_bleu_pur) & (~est_zone_yeux) & (~en_visage_devant) & (~bande_sourcil) & (z > 1.38) & (r > 0.05),
        np.maximum(
            np.where(en_meche_frontale, 1.0, 0.0),
            np.clip((r / np.maximum(g, 1e-4) - 1.50) / 0.20, 0.0, 1.0)
            * np.clip((0.28 - b / np.maximum(r, 1e-4)) / 0.10, 0.0, 1.0)
            * np.clip((sat - 0.58) / 0.14, 0.0, 1.0),
        ),
        0.0,
    )
    if (w_cheveux > 0.02).any():
        idx = np.nonzero(w_cheveux > 0.02)[0]
        wc = w_cheveux[idx]
        v = np.clip(r[idx], 0.18, 1.0)
        # Base cuivrée-dorée SOYEUSE et homogène (gomme 100 % la tache marron mouchetée de la texture brute TRELLIS 2
        # sur la frange avant ; tout le vrai volume des boucles vient ensuite de notre AO 3D lissée + shader volumétrique !)
        lum_std = np.clip(0.83 + 0.17 * (v ** 0.65), 0.83, 1.02)
        lum_frange = np.clip(0.92 + 0.08 * (v ** 0.55), 0.92, 1.01)
        lum = np.where(sur_frange[idx], lum_frange, lum_std)
        r[idx] = r[idx] * (1.0 - wc) + np.clip(lum * 0.96, 0.0, 1.0) * wc
        g[idx] = g[idx] * (1.0 - wc) + np.clip(lum * 0.46, 0.0, 1.0) * wc
        b[idx] = b[idx] * (1.0 - wc) + np.clip(lum * 0.05, 0.0, 1.0) * wc

    # Peau pêche lumineuse naturelle (tonalité homogène avec les joues, zéro auréole claire autour des sourcils !) :
    est_peau = (
        sur_tete & (~est_bleu_pur) & (w_cheveux < 0.25) & (~est_zone_yeux)
        & ((r > 0.24) & (r >= g * 1.02) & (g >= b * 0.96) | halo_masque | bande_sourcil)
    )
    if est_peau.any():
        idx = np.nonzero(est_peau)[0]
        # Nettoie uniquement les pixels réellement sombres/orangés dans la zone sourcil/halo, en fondu vers la teinte joue exacte !
        est_tache_sr = bande_sourcil[idx] & ((r[idx] < 0.80) | (b[idx] < 0.36))
        est_tache_hl = halo_masque[idx] & ((r[idx] < 0.80) | (b[idx] < 0.36))
        w_p = np.where(est_tache_sr | est_tache_hl, 0.82, 0.34)
        r[idx] = np.clip(r[idx] * (1.0 - w_p) + 0.93 * w_p, 0.0, 1.0)
        g[idx] = np.clip(g[idx] * (1.0 - w_p) + 0.70 * w_p, 0.0, 1.0)
        b[idx] = np.clip(b[idx] * (1.0 - w_p) + 0.51 * w_p, 0.0, 1.0)

    # Sourcils roux arqués naturels & expressifs, posés STRICTEMENT AU-DESSUS du masque bleu (fidèle à `sam-visage.webp` !) :
    m_zone_sr = sur_tete & (~est_bleu_pur) & (~est_zone_yeux) & (ax_m >= 0.014) & (ax_m <= 0.068) & (y < -0.055) & (N[:, 1] < -0.25)
    if m_zone_sr.any():
        isr = np.nonzero(m_zone_sr)[0]
        u_sr = np.clip((ax_m[isr] - 0.015) / 0.051, 0.0, 1.0)
        # Arche naturelle charismatique (+6,0 mm au-dessus du masque -> 2 mm de peau pêche propre entre masque et sourcil !)
        z_centre_sr = z_arche_masque[isr] + 0.0060 + 0.0020 * np.sin(np.pi * (u_sr ** 0.85))
        ep_sr = 0.0044 * (0.48 + 0.52 * np.sin(np.pi * (u_sr ** 0.72)))
        d_sr = np.abs(z[isr] - z_centre_sr) / np.maximum(ep_sr, 1e-4)
        cap_sr = np.clip(u_sr / 0.10, 0.0, 1.0) * np.clip((1.0 - u_sr) / 0.14, 0.0, 1.0)
        w_sr = np.clip((1.05 - d_sr) / 0.34, 0.0, 1.0) * cap_sr
        ok_sr = w_sr > 0.03
        if ok_sr.any():
            i_ok = isr[ok_sr]
            ws = w_sr[ok_sr]
            grad_s = 0.86 + 0.24 * np.clip((z[i_ok] - z_centre_sr[ok_sr]) / np.maximum(ep_sr[ok_sr], 1e-4), -1.0, 1.0)
            r[i_ok] = r[i_ok] * (1.0 - ws) + np.clip(0.76 * grad_s, 0.0, 1.0) * ws
            g[i_ok] = g[i_ok] * (1.0 - ws) + np.clip(0.32 * grad_s, 0.0, 1.0) * ws
            b[i_ok] = b[i_ok] * (1.0 - ws) + np.clip(0.06 * grad_s, 0.0, 1.0) * ws

    # 4) SOURIRE FRANC, JOYEUX & CALÉ AU DIXIÈME DE MM SUR LES VRAIES DENTS SCULPTÉES :
    if est_zone_bouche.any():
        idx_b = np.nonzero(est_zone_bouche)[0]
        bx = x[idx_b]
        bz = z[idx_b]
        u_s = (bx / 0.0305) ** 2
        z_haut = 1.4248 + 0.0042 * u_s
        z_bas = 1.4180 + 0.0092 * u_s
        en_bouche = (np.abs(bx) < 0.0305) & (bz >= z_bas) & (bz <= z_haut)
        if en_bouche.any():
            ib = idx_b[en_bouche]
            r[ib], g[ib], b[ib] = 0.98, 0.96, 0.90
        d_haut = np.abs(bz - z_haut)
        d_bas = np.abs(bz - z_bas)
        en_trait = (np.abs(bx) < 0.0320) & (
            (d_haut < 0.00125) | ((d_bas < 0.00110) & (np.abs(bx) < 0.0285))
        )
        d_coin = np.minimum(
            np.sqrt((bx - 0.0305) ** 2 + (bz - 1.4285) ** 2),
            np.sqrt((bx + 0.0305) ** 2 + (bz - 1.4285) ** 2),
        )
        w_trait = np.maximum(
            np.where(en_trait, 0.84, 0.0),
            np.clip((0.0022 - d_coin) / 0.0015, 0.0, 1.0) * 0.72,
        )
        m_t = w_trait > 0.05
        if m_t.any():
            it = idx_b[m_t]
            wt = w_trait[m_t]
            r[it] = r[it] * (1.0 - wt) + 0.22 * wt
            g[it] = g[it] * (1.0 - wt) + 0.13 * wt
            b[it] = b[it] * (1.0 - wt) + 0.12 * wt

    # 5) YEUX BLEUS CHALEUREUX, EXPRESSIFS & NON VITREUX :
    for cx_e, cy_e, cz_e in ((0.0415, -0.0760, 1.4980), (-0.0418, -0.0750, 1.4958)):
        dx = x - cx_e
        dz = z - cz_e
        el = (dx / 0.0195) ** 2 + (dz / 0.0155) ** 2
        est_tissu_masque = est_bleu_pur & (el > 0.68)
        m_oeil = (el < 1.0) & (y < -0.058) & (N[:, 1] < -0.22) & (~est_tissu_masque)
        if not m_oeil.any():
            continue
        idx = np.nonzero(m_oeil)[0]
        dxe = dx[idx]
        dze = dz[idx]
        rad = np.sqrt(dxe ** 2 + dze ** 2)
        ang = np.arctan2(dze, dxe)
        eli = el[idx]

        ombre_paup = 1.0 - 0.26 * np.clip((dze - 0.0020) / 0.0095, 0.0, 1.0)
        re = 0.96 * ombre_paup
        ge = 0.95 * ombre_paup
        be = 0.92 * ombre_paup

        r_iris = 0.0114
        w_iris = np.clip((r_iris - rad) / 0.0012, 0.0, 1.0)
        fibres = 0.92 + 0.14 * np.sin(ang * 14.0 + 1.2) * np.sin(ang * 7.0)
        lueur_bas = 1.0 + 0.36 * np.clip((-dze - 0.0005) / 0.0080, 0.0, 1.0)
        limbe = 1.0 - 0.52 * np.clip((rad - 0.0084) / 0.0030, 0.0, 1.0)
        om_iris = 1.0 - 0.38 * np.clip((dze - 0.0015) / 0.0080, 0.0, 1.0)
        mod_i = fibres * lueur_bas * limbe * om_iris
        ri = np.clip(0.11 * mod_i, 0.02, 0.55)
        gi = np.clip(0.47 * mod_i, 0.08, 0.86)
        bi = np.clip(0.88 * mod_i, 0.16, 0.99)
        re = re * (1.0 - w_iris) + ri * w_iris
        ge = ge * (1.0 - w_iris) + gi * w_iris
        be = be * (1.0 - w_iris) + bi * w_iris

        w_pup = np.clip((0.0058 - rad) / 0.0011, 0.0, 1.0)
        re = re * (1.0 - w_pup) + 0.042 * w_pup
        ge = ge * (1.0 - w_pup) + 0.052 * w_pup
        be = be * (1.0 - w_pup) + 0.092 * w_pup

        d_h1 = np.sqrt((dxe + 0.0036) ** 2 + (dze - 0.0036) ** 2)
        h1 = np.exp(-((d_h1 / 0.0026) ** 2)) * 0.90
        d_h2 = np.sqrt((dxe - 0.0040) ** 2 + (dze + 0.0036) ** 2)
        h2 = np.exp(-((d_h2 / 0.0016) ** 2)) * 0.34
        h_tot = np.clip(h1 + h2, 0.0, 0.95)
        re = re * (1.0 - h_tot) + 0.99 * h_tot
        ge = ge * (1.0 - h_tot) + 0.99 * h_tot
        be = be * (1.0 - h_tot) + 1.00 * h_tot

        z_paup = 0.0086 - 0.0030 * ((dxe / 0.0185) ** 2)
        w_paup = np.clip((dze - z_paup) / 0.0016, 0.0, 1.0)
        w_cils = np.exp(-(((dze - z_paup) / 0.0014) ** 2)) * 0.88
        re = re * (1.0 - w_paup) + 0.86 * w_paup
        ge = ge * (1.0 - w_paup) + 0.65 * w_paup
        be = be * (1.0 - w_paup) + 0.49 * w_paup
        re = re * (1.0 - w_cils) + 0.08 * w_cils
        ge = ge * (1.0 - w_cils) + 0.07 * w_cils
        be = be * (1.0 - w_cils) + 0.12 * w_cils

        w_bord_m = np.clip((eli - 0.78) / 0.18, 0.0, 1.0)
        re = re * (1.0 - w_bord_m * 0.96) + 0.10 * (w_bord_m * 0.96)
        ge = ge * (1.0 - w_bord_m * 0.96) + 0.43 * (w_bord_m * 0.96)
        be = be * (1.0 - w_bord_m * 0.96) + 0.80 * (w_bord_m * 0.96)

        r[idx], g[idx], b[idx] = re, ge, be

    # 6) EMBLÈME LIVRE OUVERT VECTORIEL ULTRA-NET SUR LE TORSE + BOUCLE DE CEINTURE 3D CONTRASTÉE :
    m_torse = (np.abs(x) < 0.092) & (y < -0.052) & (N[:, 1] < -0.45) & (z > 1.150) & (z < 1.268)
    if m_torse.any():
        idx = np.nonzero(m_torse)[0]
        ax = np.abs(x[idx])
        zz = z[idx]
        w_liv = 0.074
        u = np.clip(ax / w_liv, 0.0, 1.2)
        arc_haut = 1.236 + 0.015 * np.sin(np.pi * np.clip(u, 0.0, 1.0) ** 0.82)
        arc_bas = 1.174 + 0.012 * np.sin(np.pi * np.clip(u, 0.0, 1.0) ** 0.82)
        d_x = ax - w_liv
        d_top = zz - arc_haut
        d_bot = arc_bas - zz
        sd = np.maximum(d_x, np.maximum(d_top, d_bot))
        dans_pages = sd < 0.0
        sur_bord = (sd >= -0.0012) & (sd <= 0.0038)
        sur_pli = dans_pages & (ax < 0.0024) & (zz > arc_bas + 0.002) & (zz < arc_haut - 0.001)
        sur_tranche = (ax <= w_liv + 0.002) & (zz >= arc_bas - 0.0055) & (zz <= arc_bas)
        w_page = np.clip(-sd / 0.0014, 0.0, 1.0)
        ombre_pli = 0.88 + 0.12 * np.clip(ax / 0.016, 0.0, 1.0)
        r[idx] = r[idx] * (1.0 - w_page) + (0.98 * ombre_pli) * w_page
        g[idx] = g[idx] * (1.0 - w_page) + (0.955 * ombre_pli) * w_page
        b[idx] = b[idx] * (1.0 - w_page) + (0.865 * ombre_pli) * w_page
        encre = sur_bord | sur_pli | sur_tranche
        if encre.any():
            ie = idx[encre]
            r[ie], g[ie], b[ie] = 0.09, 0.075, 0.12

    # Boucle carrée 3D de la ceinture (`z in [0.928..0.996]`) : cadre légèrement rehaussé + creux intérieur ombré + contour net !
    m_boucle = (np.abs(x) < 0.044) & (y < -0.055) & (N[:, 1] < -0.45) & (z > 0.926) & (z < 0.998)
    if m_boucle.any():
        idx = np.nonzero(m_boucle)[0]
        ax = np.abs(x[idx])
        zz = z[idx]
        sd_ext = np.maximum(ax - 0.036, np.maximum(zz - 0.988, 0.935 - zz))
        sd_int = np.maximum(ax - 0.022, np.maximum(zz - 0.976, 0.947 - zz))
        # Creux central de la boucle légèrement plus sombre pour accentuer l'épaisseur 3D !
        en_creux = sd_int < 0.0
        if en_creux.any():
            ic = idx[en_creux]
            r[ic] *= 0.72
            g[ic] *= 0.62
            b[ic] *= 0.66
        # Cadre de boucle lumineux satiné
        en_cadre = (sd_ext < 0.0) & (sd_int >= 0.0)
        if en_cadre.any():
            ik = idx[en_cadre]
            r[ik] = np.clip(r[ik] * 1.12, 0.0, 1.0)
            g[ik] = np.clip(g[ik] * 1.15, 0.0, 1.0)
            b[ik] = np.clip(b[ik] * 1.10, 0.0, 1.0)
        bord_ext = (sd_ext >= -0.0016) & (sd_ext <= 0.0022)
        bord_int = (sd_int >= -0.0014) & (sd_int <= 0.0018)
        en_encre = bord_ext | bord_int
        if en_encre.any():
            ie = idx[en_encre]
            r[ie], g[ie], b[ie] = 0.14, 0.08, 0.11

    col[:, 0] = np.clip(r, 0.0, 1.0)
    col[:, 1] = np.clip(g, 0.0, 1.0)
    col[:, 2] = np.clip(b, 0.0, 1.0)


SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "sam-v3" / "sources"
MODELE = SOURCES / "sam-v3-trellis2.glb"

# Repères mesurés au millimètre sur la grille orthographique de `sam-v3-trellis2.glb` (`g42`, 1536_cascade).
REPERES = {
    "crane": 1.66, "menton": 1.385,
    "epaule": (0.155, 0.025, 1.240), "coude": (0.240, 0.055, 1.050), "poignet": (0.332, -0.006, 0.860),
    "hanche": (0.088, 0.005, 0.780), "genou": (0.140, 0.040, 0.450), "cheville": (0.170, 0.045, 0.120),
    "orteil": (0.190, -0.095, 0.035),
}

PALETTE_SAM = (
    "#1976d2",  # bleu combinaison + masque
    "#ef3f24",  # rouge-vermillon gants, ceinture, bottes
    "#f27405",  # roux vif cheveux
    "#f8bf8d",  # peau pêche lumineuse
    "#faf4dc",  # crème livre & blanc des yeux
    "#17131f",  # encre sombre
)

REGLAGES_MAILLAGE = dict(
    hauteur=1.70,
    refaire=0.0017,
    joint=0.0008,
    quadriflow_faces=22000,
    echelle_tete=1.00,
    z_cou=1.35,
    mains=0.86,
    poignet_rep=REPERES["poignet"],
    coude_rep=REPERES["coude"],
)


def rendre_argiles():
    rendre_vues_argile_v3(
        MODELE, SOURCES,
        angles=(("face", 0), ("34d", 45), ("34g", -45), ("dos", 180), ("droite", 90), ("gauche", -90)),
        **REGLAGES_MAILLAGE,
    )


def construire(sortie, peint=True):
    h = GenereV3(
        "Sam v3", sortie, MODELE, REPERES,
        hauteur=REGLAGES_MAILLAGE["hauteur"],
        refaire=REGLAGES_MAILLAGE["refaire"],
        joint=REGLAGES_MAILLAGE["joint"],
        quadriflow_faces=REGLAGES_MAILLAGE["quadriflow_faces"],
        echelle_tete=REGLAGES_MAILLAGE["echelle_tete"],
        mains=REGLAGES_MAILLAGE["mains"],
        vues=None,
        mode_natif_bd=True,
        retouche_peinture_fn=_retoucher_peinture_sam,
        palette_bd=PALETTE_SAM,
        cape={
            "haut": 1.305,
            "bas": 0.580,
            "largeur_haut": 0.165,
            "largeur_bas": 0.275,
            "epaisseur": 0.010,
            "recul_bas": 0.190,
            "plis": 2.5,
            "amplitude_pli": 0.013,
            "couleur": "#ef3f24",
            "doublure": "#c72a19",
        },
        coupe=1.13,
        nuque=(1.36, 1.42),
        trait=0.0036,
        visage_zone=(0.125, 0.01, 1.370, 1.615),
        embleme_zone=(0.125, 0.01, 1.000, 1.290),
        frange=0.008,
        ecart_bras_course=16.0,
        taille_texture=2048,
        ratio_coque=0.65,
    )
    return h
