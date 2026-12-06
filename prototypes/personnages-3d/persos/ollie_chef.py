"""Ollie en chef : le même chihuahua, avec sa toque blanche et sa cape rouge nouée sur le poitrail."""
import math

from animal import Quadrupede
from humain import V
from persos import ollie

PALETTE = dict(ollie.PALETTE, cape="#e8371f", toque="#f6f1e4")


def toque(q, mat="toque"):
    """Toque de cuisinier entre les oreilles : un bandeau droit et un dessus bouffant."""
    k, s = q.k, q.s
    pied, _ = q.sur_la_tete(0, 82, -0.03 * k)
    axe = V(0, 0.10, 1).normalized()
    s.tube([pied, pied + axe * (0.115 * k)], [0.074 * k, 0.078 * k], mat, "tete", seg=16, trait=0.009)
    haut = pied + axe * (0.150 * k)
    s.boule(haut, V(0.112, 0.112, 0.062) * k, mat, "tete", u=16, v=10, trait=0.009)
    for i in range(5):
        a = math.radians(72 * i + 20)
        s.boule(haut + V(math.cos(a) * 0.072 * k, math.sin(a) * 0.072 * k, 0.012 * k), V(0.056, 0.056, 0.050) * k, mat,
                "tete", u=10, v=7, trait=0.008)
    q.haut = max(q.haut, haut.z + 0.14 * k)


def cape(q, mat="cape"):
    """Cape couchée sur le dos, nouée devant : elle épouse le tronc du garrot à la croupe, s'élargit sur les
    flancs et se termine en pointe juste avant la queue. Elle a les poids du tronc : le dos ne la traverse pas."""
    k, s = q.k, q.s

    def surface(sg, t):
        ouverture = 62 + 34 * math.sin(math.pi * min(t / 0.6, 1.0) / 2)
        ouverture *= 1 - 0.86 * max(0.0, (t - 0.60) / 0.40) ** 1.5           # la pointe
        return q.sur_le_tronc(0.80 - 1.60 * t, abs(sg) * ouverture, 1 if sg >= 0 else -1, 0.016 * k)[0]
    s.etoffe(surface, 12, 12, 0.012 * k, mat, q.poids_corps, trait=0.008)

    # Le tour de cou et le nœud sur le poitrail, avec ses deux bouts.
    bord = ollie.tour_de_cou(q, mat)
    noeud = bord(0) + V(0, -0.022 * k, -0.006 * k)
    s.boule(noeud, V(0.038, 0.032, 0.034) * k, mat, "poitrail", u=10, v=7, trait=0.007)
    for c in (1, -1):
        q.touffe(noeud, V(c * 0.55, -0.25, -0.80), 0.13, 0.048, mat, "poitrail", courbe=(c * 0.15, 0, 0))


def construire(sortie):
    q = ollie.creer("Ollie chef", PALETTE, sortie)
    ollie.habiller(q, plastron=False)
    cape(q)
    toque(q)
    return q
