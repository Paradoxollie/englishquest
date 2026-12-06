"""Envoie un dessin à un générateur image→3D en accès libre et enregistre le modèle rendu.

    python prototypes/personnages-3d/outils/image_vers_3d.py hunyuan21 <face.png> <sortie.glb> [graine]
    python prototypes/personnages-3d/outils/image_vers_3d.py hunyuan <face.png> <sortie.glb> [graine] [dos.png] [gauche.png]
    python prototypes/personnages-3d/outils/image_vers_3d.py hunyuan2 <face.png> <sortie.glb> <graine> forme     (forme nue, sans peinture)
    python prototypes/personnages-3d/outils/image_vers_3d.py trellis <face.png> <sortie.glb> [graine] [texture]
    python prototypes/personnages-3d/outils/image_vers_3d.py trellis2 <face.png> <sortie.glb> [graine] [résolution]

Deux démonstrations publiques sur Hugging Face : Hunyuan3D 2 multi-vues de Tencent
(https://huggingface.co/spaces/tencent/Hunyuan3D-2mv), qui accepte une vue de face seule ou avec le dos et
le profil, et TRELLIS 2 de Microsoft (https://huggingface.co/spaces/microsoft/TRELLIS.2), qui le 5 décembre
2026 refusait les demandes sans abonnement. Le dessin part sur ces services : n'y envoyer que des images de
héros, jamais de donnée d'élève ni de fichier privé. Sans compte, le temps de calcul offert par jour est
court ; si le service répond que le quota est épuisé, attendre le lendemain ou donner un jeton de compte
(variable HF_TOKEN, ou fichier `output/outils-locaux/hf-token.txt`).
Licences : TRELLIS et TRELLIS 2 sont sous licence MIT. Les modèles Hunyuan 3D de Tencent excluent l'Union
européenne, le Royaume-Uni et la Corée du Sud : ce qu'ils rendent ne sert ici que d'essai local.
Rien d'autre que la bibliothèque standard de Python n'est utilisé.
"""
import json
import os
import pathlib
import sys
import urllib.request
import uuid

SERVICES = {"trellis2": "https://microsoft-trellis-2.hf.space/gradio_api", "hunyuan": "https://tencent-hunyuan3d-2mv.hf.space",
            "hunyuan21": "https://tencent-hunyuan3d-2-1.hf.space", "hunyuan2": "https://tencent-hunyuan3d-2.hf.space",
            "trellis": "https://trellis-community-trellis.hf.space/gradio_api"}
# Pour chaque démonstration Hunyuan : numéro de la fonction « tout générer », nombre de pas, vues multiples ou image seule.
HUNYUAN = {"hunyuan": (8, 5, True), "hunyuan21": (5, 30, False), "hunyuan2": (8, 30, False)}
SERVICE = SERVICES["trellis2"]
SESSION = uuid.uuid4().hex[:12]
ENTETES = {"User-Agent": "atelier-personnages"}
# Avec un compte Hugging Face, le temps de calcul offert chaque jour est plus long. Le jeton d'accès est lu
# dans la variable d'environnement HF_TOKEN ou dans `output/outils-locaux/hf-token.txt` (dossier hors du
# dépôt) ; il n'est jamais affiché ni écrit ailleurs.
JETON = pathlib.Path(__file__).resolve().parents[3] / "output" / "outils-locaux" / "hf-token.txt"


def jeton():
    valeur = os.environ.get("HF_TOKEN", "").strip()
    if not valeur and JETON.exists():
        valeur = JETON.read_text(encoding="utf-8").strip()
    return valeur


def envoyer_fichier(chemin):
    borne = uuid.uuid4().hex
    corps = (("--%s\r\nContent-Disposition: form-data; name=\"files\"; filename=\"%s\"\r\n"
              "Content-Type: image/png\r\n\r\n" % (borne, chemin.name)).encode()
             + chemin.read_bytes() + ("\r\n--%s--\r\n" % borne).encode())
    demande = urllib.request.Request(SERVICE + "/upload", data=corps, method="POST",
                                     headers={**ENTETES, "Content-Type": "multipart/form-data; boundary=" + borne})
    with urllib.request.urlopen(demande, timeout=120) as r:
        return json.load(r)[0]


def appeler(fonction, donnees, attente=900):
    """Lance une fonction de la démonstration (par son numéro) et attend son résultat."""
    corps = json.dumps({"data": donnees, "fn_index": fonction, "session_hash": SESSION,
                        "event_data": None, "trigger_id": None}).encode()
    demande = urllib.request.Request(SERVICE + "/queue/join", data=corps, method="POST",
                                     headers={**ENTETES, "Content-Type": "application/json"})
    with urllib.request.urlopen(demande, timeout=120) as r:
        evenement = json.load(r)["event_id"]
    flux = urllib.request.Request(SERVICE + "/queue/data?session_hash=" + SESSION, headers=ENTETES)
    with urllib.request.urlopen(flux, timeout=attente) as r:
        for ligne in r:
            ligne = ligne.decode("utf-8", "replace").strip()
            if not ligne.startswith("data:"):
                continue
            message = json.loads(ligne[5:])
            if message.get("event_id") not in (None, evenement):
                continue
            genre = message.get("msg")
            if genre == "estimation":
                print("   file d'attente : rang", message.get("rank"), "attente", message.get("rank_eta"), flush=True)
            elif genre == "process_starts":
                print("   calcul en cours…", flush=True)
            elif genre == "process_completed":
                if not message.get("success"):
                    raise SystemExit("Le service a refusé : " + json.dumps(message.get("output"), ensure_ascii=False)[:600])
                return message["output"]["data"]
            elif genre in ("close_stream", "unexpected_error"):
                raise SystemExit("Le service a coupé : " + json.dumps(message, ensure_ascii=False)[:600])
    raise SystemExit("Le service n'a rien renvoyé.")


def fichier(chemin_distant, nom):
    return {"path": chemin_distant, "orig_name": nom, "mime_type": "image/png", "is_stream": False,
            "meta": {"_type": "gradio.FileData"}}


def telecharger(donnee, sortie):
    adresse = donnee.get("url") or (SERVICE + "/file=" + donnee["path"])
    hote = SERVICE.split("/")[2]
    entetes = ENTETES if adresse.split("/")[2] == hote else {"User-Agent": ENTETES["User-Agent"]}
    with urllib.request.urlopen(urllib.request.Request(adresse, headers=entetes), timeout=600) as r:
        sortie.write_bytes(r.read())
    return sortie.stat().st_size


def trellis2(dessin, sortie, graine, resolution):
    print("1. envoi du dessin", dessin.name, flush=True)
    distant = envoyer_fichier(dessin)
    appeler(2, [])                                                   # ouvre la session
    print("2. détourage", flush=True)
    detoure = appeler(4, [fichier(distant, dessin.name)])[0]
    telecharger(detoure, sortie.with_name(sortie.stem + "-detoure.png"))
    print("3. modèle 3D (résolution %s, graine %d)" % (resolution, graine), flush=True)
    # image, graine, résolution, puis les réglages par défaut de la démonstration, 100 000 faces, texture 2048
    modele = appeler(6, [detoure, graine, resolution, 7.5, 0.7, 12, 5.0, 7.5, 0.5, 12, 3.0, 1.0, 0.0, 12, 3.0,
                         100000, 2048])[0]
    print("4. modèle reçu :", telecharger(modele, sortie), "octets ->", sortie, flush=True)


def trellis(dessin, sortie, graine, texture=1024, simplifier=0.92):
    """TRELLIS de Microsoft (première version, licence MIT), démonstration tenue par la communauté."""
    print("1. envoi du dessin", dessin.name, flush=True)
    distant = envoyer_fichier(dessin)
    appeler(4, [])                                                   # ouvre la session
    print("2. détourage", flush=True)
    detoure = appeler(8, [fichier(distant, dessin.name)])[0]
    telecharger(detoure, sortie.with_name(sortie.stem + "-detoure.png"))
    print("3. modèle 3D peint (graine %d, texture %d)" % (graine, texture), flush=True)
    # image, images multiples, mode multiple, graine, guidage et pas de la forme, guidage et pas du détail,
    # algorithme multi-images, part de faces retirées, taille de la texture
    resultat = appeler(11, [detoure, [], False, graine, 7.5, 12, 3.0, 12, "stochastic", simplifier, texture])
    modele = resultat[-1]
    modele = modele.get("value", modele) if isinstance(modele, dict) else modele
    print("4. modèle reçu :", telecharger(modele, sortie), "octets ->", sortie, flush=True)


def hunyuan(service, vues, sortie, graine, forme_seule=False):
    """vues : face, puis dos et profil gauche s'ils existent. Rend le modèle nu et le modèle peint."""
    fonction, pas, multiple = HUNYUAN[service]
    print("1. envoi de", ", ".join(v.name for v in vues), flush=True)
    distants = [fichier(envoyer_fichier(v), v.name) for v in vues]
    images = [None, *distants, *[None] * (4 - len(distants))] if multiple else [distants[0], None, None, None, None]
    print("2. forme puis peinture (graine %d)" % graine, flush=True)
    # texte ou état, image seule, face, dos, gauche, droite, pas, guidage, graine, finesse, détourer, blocs, graine au hasard
    reglages = [None, *images, pas, 5.0, graine, 256, True, 8000, False]
    if forme_seule:                       # la fonction « forme seule » précède de trois rangs celle qui peint
        nu, _, stats, _ = appeler(fonction - 3, reglages)
        peint = None
    else:
        nu, peint, _, stats, _ = appeler(fonction, reglages)
    print("   ", json.dumps(stats, ensure_ascii=False)[:300], flush=True)
    for donnee, cible in ((nu, sortie.with_name(sortie.stem + "-nu.glb")), (peint, sortie)):
        if donnee is None:
            continue
        donnee = donnee.get("value", donnee) if isinstance(donnee, dict) else donnee
        print("3. reçu :", telecharger(donnee, cible), "octets ->", cible, flush=True)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    if len(sys.argv) < 4 or sys.argv[1] not in SERVICES:
        raise SystemExit(__doc__)
    SERVICE = SERVICES[sys.argv[1]]
    if jeton():
        ENTETES["Authorization"] = "Bearer " + jeton()
        print("Compte Hugging Face : jeton trouvé.", flush=True)
    else:
        print("Sans compte Hugging Face (pas de jeton) : quota du jour réduit.", flush=True)
    dessin, sortie = pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3])
    graine = int(sys.argv[4]) if len(sys.argv) > 4 else 7
    if sys.argv[1] == "trellis":
        trellis(dessin, sortie, graine, int(sys.argv[5]) if len(sys.argv) > 5 else 1024)
    elif sys.argv[1] == "trellis2":
        trellis2(dessin, sortie, graine, sys.argv[5] if len(sys.argv) > 5 else "1024")
    else:
        vues = [pathlib.Path(p) for p in sys.argv[5:7] if p != "forme"]
        hunyuan(sys.argv[1], [dessin] + vues, sortie, graine, forme_seule="forme" in sys.argv[5:])
