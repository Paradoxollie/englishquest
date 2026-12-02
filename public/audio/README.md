# Enregistrements d’English Quest

## Quels fichiers chaque bouton utilise

Les 6 685 MP3 de la version du 2 décembre 2026 occupent 59,79 Mo. Le navigateur charge la piste demandée à la lecture.

| Usage | Chemin depuis `public/audio/` | Pistes |
| --- | --- | ---: |
| Écouter un mot, une expression ou les formes d’un verbe dans le bilan d’un jeu | `mots/<slug>.mp3` | 3 889 |
| Prononcer un mot pendant un exercice | `mots/lent/<slug>.mp3` | 2 456 |
| Spell Strike, mot dicté avec articulation lente | `spell-strike/<id>.mp3` | 150 |
| Spell Strike, même mot dans sa phrase à vitesse naturelle | `spell-strike/<id>-sentence.mp3` | 150 |
| Echo Signal, message ou dialogue complet | `echo-signal/<id>.mp3` | 40 |

La bibliothèque dessert Flash Translation, Flashback, Speed Verb Challenge, Enigma Scroll, Lexicon Blaster et Wordfall. Les boutons « Écouter » et « Audio » utilisent les prises à vitesse naturelle. Les boutons « Prononcer » utilisent la version lente du mot demandé. `mots/index.json` énumère les deux séries. Leur révision `63b7ecf2764e` dépend du contenu des MP3. La lecture libre d’un passage sélectionné dans un cours utilise une voix de l’appareil.

Dans Spell Strike, la dictée et l’exemple utilisent la voix américaine choisie pour la commerçante. Dans Echo Signal, les voix suivent les rôles. `recordings.json` associe chaque message aux instants, en secondes, où commence chaque réplique. Sa révision est `31276292e1cc`. En cas de problème audio, le joueur dispose de la phonétique et de la phrase à compléter dans Spell Strike, ou de la transcription dans Echo Signal. Une lecture complète consomme une écoute.

Les extraits propres aux escales de l’Atlas sont dans `passage/`. Certaines activités réutilisent aussi le mot dicté de Spell Strike. [Découvrir l’Atlas](https://englishquest-omega.vercel.app/quest/atlas)

## Vérifier un pack

Les archives source sont dans `media/voice-packs/`. Sur une copie neuve du dépôt, lancer `npm run audio:restore`, puis `node scripts/audit-audio-coverage.cjs --check`. Le serveur de développement et la compilation restaurent aussi les fichiers avant leur démarrage. La restauration utilise Node.js et la commande système `tar`.

Depuis la racine du dépôt, la première commande compare le site avec la version retenue. La seconde calcule les empreintes du lot d’origine, avant les 22 reprises.

```sh
node scripts/audit-audio-coverage.cjs --check
node scripts/audit-audio-coverage.cjs --checksums --audio-dir output/pack-breeze
```

Le contrôle couvre aussi les doublons, les fichiers en trop, les entrées lentes et les références partagées entre plusieurs jeux. Les empreintes SHA-256 de `scripts/audio-fingerprints.json` identifient les octets des enregistrements, le texte de la bibliothèque et les changements de voix. Pour un nouveau pack, `node scripts/audit-audio-coverage.cjs --checksums --audio-dir <dossier>` affiche ses empreintes. Celles du dépôt proviennent du pack de référence après sélection des prises.

Dans le navigateur, essayer un bouton « Prononcer », écouter sa version naturelle au bilan, puis écouter le mot et la phrase de Spell Strike. Un dialogue à deux voix dans Echo Signal permet de comparer les changements d’interlocuteur aux repères du lecteur. Sur l’Atlas, le lecteur donne aussi accès au fichier original.

## Préparer une nouvelle prise

Le générateur hors ligne exporte des MP3 mono à 24 kHz et 64 kbit/s. `node scripts/audit-audio-coverage.cjs --json` fournit les identifiants, les textes exacts et les usages à enregistrer. La distribution de Breeze se trouve dans `scripts/voix-breeze/distribution.json`. Les WAV de référence retenus à l’audition restent sur le poste de préparation. L’option `--breeze-cast` accepte la distribution JSON accompagnée de ces WAV dans le même dossier.

Avec Python, PyTorch, Breeze TTS 2, ses poids et FFmpeg installés, cette commande prépare une bibliothèque et les deux jeux dans un dossier de travail. `--files` accepte une liste de pistes précises, par exemple `mots/lent/ceo.mp3`. La reprise d’une génération interrompue se fait avec `--resume`.

```sh
python scripts/generate-game-audio.py --engine breeze --model-dir chemin/vers/modele --breeze-code chemin/vers/breeze-tts --breeze-cast chemin/vers/voix/distribution.json --part all --output output/voix
```

Après validation du nouveau pack dans `public/audio/` et mise à jour des empreintes, `npm run audio:pack` contrôle les pistes et reconstruit les archives avec la bibliothèque standard de Python.

Le générateur conserve le mode Kokoro pour reproduire des essais antérieurs. Cette option utilise `kokoro-onnx==0.5.0`, ONNX Runtime, NumPy et les fichiers `kokoro-v1.0.onnx` et `voices-v1.0.bin`. [Modèle et voix Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) · [Moteur et fichiers ONNX](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1)
