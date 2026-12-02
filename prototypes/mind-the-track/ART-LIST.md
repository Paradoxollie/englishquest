# Mind the Track! · Aiguillage Express

L’élève actionne les aiguillages avant le passage des roues pour envoyer chaque train vers sa réponse. Il choisit une compétence, un niveau et un personnage. Chaque service commence avec trois vies et se poursuit jusqu’à la troisième erreur. La pause permet aussi de terminer et de consulter le bilan. L’accueil montre un exemple résolu, avec un cours ciblé en grammaire, un indice facultatif en vocabulaire débutant ou une transcription en écoute.

## Visuels et commandes

| Élément | Rôle dans le jeu |
| --- | --- |
| Accueil | La couverture, les cartes de compétence et le panneau « Ta partie » utilisent la même feuille de style que Brewmaster et Word Run. Les trois vignettes montrent un aiguillage, une cargaison et une radio. [Charte des jeux](../../public/game-ui/launch.css) · [Dessins de l’Atlas](../../public/art/passage/) |
| Plateau | Les rails passent sur une illustration des quais de Londres, du Studio Minuit ou de l’Observatoire Boréal. La voie ouverte porte des flèches. Chaque quai porte une lettre et une forme distincte. En portrait, les réponses restent fixes sous la carte. [Décors](art-manifest.mjs) · [Rendu](renderer.mjs) |
| Chefs de gare | Les 22 personnages sont jouables dès le premier départ, en invité, sur un compte et en classe. Le personnage équipé du compte est proposé à l’ouverture. La silhouette, les couleurs de la locomotive et le pouvoir suivent le choix de l’élève. [Distribution des pouvoirs](characters.mjs) |
| Équipement | Les six ornements reprennent les dessins et les ancrages du site. Seul l’ornement acquis et équipé par le compte peut apparaître. [Ancrages](../../lib/shop/ornament-anchors.ts) |
| Version hors connexion | Le fichier autonome réunit les 57 WebP, les 292 MP3 et les polices Lexend et Inter. La version web charge les enregistrements à la demande. [Licence des polices](../../public/essais/word-run/art/OFL.txt) |

Les touches **1, 2 et 3** changent les aiguillages. Les flèches sélectionnent un levier, **Espace** le bascule et **B** accélère un train déjà engagé vers la bonne réponse. **P** ouvre la pause. Le premier train arrive seul à tous les niveaux. En A1, la capacité passe à deux trains après quatre arrivées, trois après quinze, puis quatre après trente-deux. Les niveaux supérieurs introduisent le trafic simultané plus tôt. La vitesse augmente et les départs se rapprochent après chaque arrivée. En vocabulaire A1, la seconde vague propose une distinction guidée comme *hungry/thirsty*, *Tuesday/Thursday* ou *clock/watch*. [Rythme et règles](engine.mjs)

Le portrait ou la touche **H** active le pouvoir. Le frein de lecture ralentit les trains pendant quatre secondes, l’éclaireur affiche leur destination actuelle pendant cinq secondes, et l’espace-trains retient le prochain départ pendant cinq secondes. Chaque pouvoir revient après trois arrivées correctes. L’éclaireur suit la position réelle des aiguillages, y compris si l’élève s’est trompé de voie.

## Progression en anglais

| Niveau du jeu | Vocabulaire | Grammaire |
| --- | --- | --- |
| A1 | Sens concrets en contexte court, puis traduction et tri. Le premier choix oppose deux réponses familières, par exemple deux membres de la famille. | Premières formes de *be*, puis présent, accord ou déterminants. Cours 1 à 10. |
| A2 et A2+ | Déplacements, consignes courantes, goûts, descriptions et précision du lexique. | Temps du récit, quantité, comparaison, expérience et durée. Cours 11 à 30. |
| B1 et B1+ | Sens d’un mot dans les situations de travail, de voyage ou des médias. Les alternatives peuvent relever du même domaine. | Hypothèses, discours rapporté, enchaînement des temps et constructions verbales. Cours 31 à 50. |
| B2 et B2+ | Deux banques distinctes de 48 mots ou expressions, avec une phrase anglaise et des paraphrases anglaises courtes. L’élève interprète notamment le degré de certitude, une condition ou la portée d’une affirmation. | Cours 51 à 70 de la version de travail du site. Chaque cours dispose de huit phrases pour comparer quatre constructions, avec une explication propre à chaque réponse. |

Les 1 161 entrées des 118 groupes d’English Quest restent accessibles. Le tirage du jeu ajuste le palier de certains mots. Par exemple, *hungry* entre dans le lexique quotidien d’A1, *bootlace* arrive plus tard et *paint thinner* est réservé au niveau B1. La gradation du jeu suit les descripteurs de répertoire et de tâche. L’affectation des mots à un niveau relève de la sélection pédagogique du jeu. [Banques et règles de tirage](curriculum-bank.mjs) · [Situations et contrastes écrits pour le jeu](teaching-lines.mjs) · [Volume complémentaire du CECR, étendue du vocabulaire](https://rm.coe.int/cefr-companion-volume-with-new-descriptors-2020/16809ea0d4#page=131)

L’écoute réunit 292 enregistrements et 36 thèmes. Les 29 situations ajoutées comprennent chacune quatre réponses possibles et deux formulations enregistrées par réponse. Pendant une vague, la question et les quais restent en place. Chaque annonce n’y est jouée automatiquement qu’une fois. Le thème change à la vague suivante et tous les thèmes du niveau passent avant le début d’un nouveau cycle. Les thèmes de départ tournent aussi entre les parties du même joueur, par niveau. En classe, une graine commune permet de reproduire le même service pour tous. [Annonces, réponses et explications](audio-manifest.json)

| Niveau | Thèmes disponibles | Enregistrements disponibles | Exemple de tâche |
| --- | ---: | ---: | --- |
| A1 | 10 | 90 | Repérer une boisson, un objet à prendre, la météo ou une consigne de classe. |
| A2 | 17 | 142 | Suivre une direction ou repérer le jour finalement convenu. |
| A2+ | 15 | 128 | Identifier la raison d’un changement ou le signe distinctif d’un objet perdu. |
| B1 | 13 | 102 | Comprendre ce qu’on attend après un message vocal ou remettre deux événements dans l’ordre. |
| B1+ | 11 | 86 | Distinguer une source, une intention ou un critère de choix. |
| B2 | 11 | 84 | Interpréter une réserve, un compromis ou la portée d’une rectification. |
| B2+ | 11 | 84 | Repérer les conditions d’un engagement ou les conclusions permises par des données. |

Le délai avant le premier aiguillage tient compte de la durée mesurée du MP3. Il laisse au moins deux secondes après l’annonce en A1 et A2, et 1,65 seconde aux autres paliers. Les annonces initiales ont priorité sur les réécoutes. La transcription et les explications restent accessibles. « Pourquoi ? » suspend aussi bien les trains que l’écoute.

Un lien `?cours=11` prépare directement la leçon et son niveau. Changer de niveau libère le ciblage précédent.

## Construire et vérifier

Depuis la racine du dépôt, ces commandes reproduisent les deux versions et les contrôles du jeu.

```powershell
node prototypes/mind-the-track/build.mjs
node prototypes/mind-the-track/verify.mjs
node prototypes/mind-the-track/verify-browser.cjs
```

Le jeu embarque 283 annonces enregistrées sur le PC avec les quatre voix anglaises de Kokoro. Huit mots, dont *ship* et *sheep*, reprennent les prises de référence de Soundcaster. *Thirty* provient de la banque de vocabulaire du site. Le script de préparation retrouve ces neuf fichiers dans les archives du projet et vérifie leur empreinte. Pour chaque MP3, il contrôle aussi le texte associé, la provenance, la durée décodée et l’empreinte SHA-256. Les deux versions du jeu utilisent les mêmes octets. [Sources des prises](audio-manifest.json) · [Contrôle des enregistrements](generate-voices.py)

Si une annonce tarde à démarrer, sa transcription apparaît pendant le chargement. Elle apparaît aussi si le fichier est indisponible. « Réécouter » redemande le même enregistrement. La compilation utilise les MP3 fournis avec le prototype.

```powershell
D:\Voix-locales\python\Scripts\python.exe -B -X utf8 prototypes/mind-the-track/generate-voices.py --check
D:\Voix-locales\python\Scripts\python.exe -B -X utf8 prototypes/mind-the-track/generate-voices.py
```

[Ouvrir le fichier autonome](../../output/mind-the-track/Mind-The-Track.html) · [Aperçu web](../../public/essais/mind-the-track/index.html) · [Captures des essais](../../output/mind-the-track/captures/)

## Raccordement à English Quest

Le canal est `englishquest-mind-the-track-v1`. Une iframe du site ouvre `/essais/mind-the-track/index.html?embed=1`, avec `&cours=N` pour une mission ciblée. Le jeu vérifie l’origine et la fenêtre parente. Les records du prototype sont conservés par compétence, niveau, cours et périmètre de stockage, sous la clé historique `survival`. La classe utilise un espace éphémère.

| Sens | Messages et données |
| --- | --- |
| Jeu vers site | `ready`, puis `configured` après application de la configuration. `layout` fournit `screen` (lobby, play ou summary) et `height` pour GameFrame. |
| Site vers jeu | `configure` fournit `mode` (guest, account ou classroom), `storageScope`, `heroIds`, `ownedOrnaments` et `equippedOrnamentId`. Les identifiants des ornements sont les clés de la boutique. En classe, l’élève choisit son personnage avant de lancer la partie. |
| Départ | Le jeu émet `begin` avec `runId`, mode pédagogique, CECRL, cours, format `survival`, héros et liste `openings` des thèmes de départ précédents en écoute. Le site répond par `started` avec le même `runId` et une graine entière, ou par `start-failed`. |
| Arrivée en gare | Un événement `answer` par train arrivé contient `runId`, `trainId` et `correct`. Le parent de classe peut appeler `recordClassAnswer(correct)`. |
| Bilan | `finish` transmet la durée active, le score, les ticks et les commandes horodatées. Pour reproduire la partie, reprendre la graine et les paramètres de `begin`, notamment `openings`. Les actions `point`, `boost` et `signal` correspondent au levier, à l’accélération et au pouvoir du héros. L’affichage XP et or lit le reçu `receipt` du parent. Une erreur réessayable permet `retry`. |
| Sortie | `return-to-setup` ouvre l’accueil depuis GameFrame. Une partie quittée en cours émet `abandon`. |

L’essai Playwright utilise le véritable observateur de réponses de classe avec un parent de test. Le serveur rejoue les commandes de chaque partie de compte avant d’enregistrer le score et de délivrer le reçu d’XP et d’or. Les 21 classements distinguent les trois compétences et les sept niveaux. Les usages à observer en classe sont la lisibilité de deux indices simultanés sur petit écran et la distinction des sons proches dans le bruit d’une salle.
