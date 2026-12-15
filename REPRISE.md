# Reprendre English Quest Omega

## Présent continu en vidéo · 15 décembre 2026

Le [cours 3 du parcours](https://englishquest-omega.vercel.app/cours/2#videos) garde l’adresse `/cours/2`. La chaîne [English Quest](https://www.youtube.com/@EnglishQuestFR) propose le [cours complet](https://www.youtube.com/watch?v=uQSNoHe1u0Y) de 11 min, la [révision express](https://www.youtube.com/watch?v=NWLoOHQYxNI) de 3 min et le [défi vertical](https://www.youtube.com/shorts/yoFxznUE4sE) de 55 s dans [Les Fondations](https://www.youtube.com/playlist?list=PLVaPlQ9QTgE4). Le [présent simple](https://englishquest-omega.vercel.app/cours/3) reste au deuxième rang, à l’écrit en attendant sa propre capsule. Pour les prochains épisodes, utiliser l’identifiant permanent de la page comme clé du lecteur.

L’ordre du parcours est visible en production depuis la révision `8b82597`. La base renvoie 70 positions distinctes avec les droits de la fonction inchangés. Le fichier SQL reprend la version effectivement enregistrée par Supabase. Studio indique les trois vidéos publiques, avec intégration autorisée et sous-titres importés. Les contrôles de publication n’ont signalé aucun problème de droits. La fonction « Vidéo similaire » du Short attend la validation avancée de la chaîne. Le QR code et le lien de profil « Présent continu et quiz » restent utilisables.

La compilation et les six vérifications vidéo avec les métadonnées publiques de YouTube passent en local. Essais invités dans Chrome sur ordinateur et à 390 px de large, chapitres à 6 min 43 et 1 min 45, puis passage du mini-défi au quiz. À tester sur un téléphone physique et en classe pour apprécier le rythme, les temps de réponse et l’écoute. Les vues retenues par YouTube se contrôlent dans Studio.

## Ordre du niveau 1 · 15 décembre 2026

Le parcours commence par **Être et avoir → présent simple → présent continu → choix entre les deux présents**. Le [cours 2 écrit](https://englishquest-omega.vercel.app/cours/3) garde l’identifiant 3 et le [cours 3](https://englishquest-omega.vercel.app/cours/2) l’identifiant 2. Les recherches, libellés, liens de navigation et retours du quiz suivent cet ordre. Les anciens liens, devoirs, résultats et exercices gardent leur identifiant. Aucune vidéo du présent continu ne doit figurer sur le présent simple. Sa capsule sera produite séparément.

[Ordre guidé](lib/courses/data.ts) et [position SQL](supabase/migrations/20261215193037_present_simple_before_continuous.sql) évoluent ensemble. Le chapitre 5 garde le 44 avant le 41. Une mission entamée reste ouverte. Le présent simple propose la règle, le vocabulaire en contexte, les affirmations, les négations, les questions et un essai à l’oral avant d’afficher la correction.

Compilation locale, contrôle des liens invités 1 à 4, quiz, simulation de classe et PostgreSQL isolé validés. Les tests couvrent les scores antérieurs, la première inscription, l’import invité et les récompenses uniques. La suite générale s’arrête encore sur la taille de certains enregistrements Atlas, déjà signalée avant cette modification. À vérifier en classe avec un débutant et un élève ayant déjà commencé le présent continu.

## Vidéos du cours 1 · 15 décembre 2026

Le [cours 1](https://englishquest-omega.vercel.app/cours/1#videos) propose le choix entre vidéo et texte, puis le même entraînement et le même quiz. La [chaîne English Quest](https://www.youtube.com/@EnglishQuestFR) présente d’abord [Les Fondations](https://www.youtube.com/playlist?list=PLVaPlQ9QTgE4). Le cours de 10 min 13, la révision de 3 min et le mini-défi vertical de 59 s sont publics, chacun avec ses sous-titres français et ses répliques en anglais. Le lien du profil revient au cours.

Les [trois références](lib/courses/lesson-videos.ts) ne sont ajoutées qu’après publication. Le lecteur YouTube est facultatif. Il se charge sur demande et la lecture démarre avec le bouton de YouTube. Aucun visionnage ne valide la mission. Voir les [contrôles avant et après publication](scripts/README.md#vidéos-des-cours).

**Vérifié en local et sur YouTube.** Compilation de production, TypeScript, analyse des fichiers modifiés et contrôles du catalogue réussis. En invité, vérification des trois lecteurs, du choix de chapitre, du refus, de la fermeture et des liens vers la leçon et le quiz sur ordinateur et en largeur mobile. Le cours 2 reste sans vidéo. La régression hors ligne de connexion passe pour les rôles élève et professeur. La série générale reste arrêtée par la taille minimale attendue dans Atlas pour un enregistrement court déjà présent. Les dix MP3 d’Atlas se décodent. Les autres scripts de régression passent séparément. L’analyse générale signale aussi des erreurs dans des fichiers inchangés.

**À vérifier après déploiement.** Contrôler la révision de l’alias et les trois lecteurs publics. Reste à observer un essai en classe et le trafic externe réel dans YouTube Studio. Les miniatures importées et le lien vidéo associée du Short dépendent des validations de la chaîne. Les couvertures locales sont indépendantes de ces options.

**Mise à jour du lundi 7 décembre 2026, heure de Paris.** Le lien de classe permet de faire un devoir et de participer au direct avec un pseudo. Aventure compte 25 escales, Cours rassemble les 70 missions guidées de A1 à B2+, et le catalogue compte 15 jeux dont Soundcaster, Mind the Track! et Hero Surge. Le déploiement d’Omega suit la branche `main`. [English Quest Omega](https://englishquest-omega.vercel.app)

## Réduction du Fluid Active CPU Vercel (plan gratuit Hobby) · 7 décembre 2026

Pour repasser durablement sous la limite gratuite de 4 h / 30 jours glissants de *Fluid Active CPU* sans aucun changement visible pour les joueurs, les enseignants ni l’administration :
- **Suppression complète des préchargements serveur inutiles (`prefetch={false}`)** sur l’ensemble des 179 liens `<Link>` restants dans `app/` et `components/` (dont `GameCard`, `HomeView`, `CourseLibraryExplorer`, `CourseRoadmap`, `AtlasCover`, `PassageReader`, `GameScreens` et la page d’accueil), éliminant les rafales d’invocations en arrière-plan sur `/quest/atlas/[id]`, `/leaderboard`, `/cours/[id]`, `/play/*`, `/recompenses` et `/play`.
- **Allègement de `/api/header-state` et `AppHeader`** : remplacement de `getUserCourseRoadmap` par un simple comptage SQL des cours validés dans [header-state.ts](lib/navigation/header-state.ts), fusion des requêtes avatar + ornement en une seule requête dans [equipped-portrait.ts](lib/shop/equipped-portrait.ts), et cache client `sessionStorage` de 5 minutes dans [app-header.tsx](components/layout/app-header.tsx) (invalidation immédiate sur `eq:reward`, `itemEquipped`, `eq:contact-notices` et déconnexion).
- **Autosauvegarde cloud moins bavarde dans l’Atlas** : [passage-reader.tsx](components/quest/passage-reader.tsx) conserve la sauvegarde instantanée dans `localStorage`, porte le délai cloud de `1,3 s` à `15 s` et déclenche immédiatement `flush()` à la sortie (`leave`, `visibilitychange` masqué, `pagehide`).
- **Accueil public `/` 100 % statique (`force-static`)** : [app/page.tsx](app/page.tsx) est prérendu au build avec [account-deleted-notice.tsx](components/home/account-deleted-notice.tsx), et [proxy.ts](proxy.ts) + [refresh-session.ts](lib/supabase/refresh-session.ts) redirigent directement les comptes connectés vers `/home`.
- **Durcissement du `matcher` de [proxy.ts](proxy.ts) et de [robots.ts](app/robots.ts)** : exclusion des préchargements (`missing` sur `next-router-prefetch`, `next-router-segment-prefetch`, `purpose: prefetch`), des dossiers statiques de jeux (`essais/mind-the-track/`, `essais/beat-and-speak/`, `essais/word-survivor/`, `game-ui/`, `data/`) et des extensions médias (`.mp3`, `.glb`, `.mjs`, etc.), court-circuit des robots avant `event.waitUntil`, et blocage dans `robots.txt` des routes privées et scrapers agressifs.
- **Caches serveur et bundles allégés** : client singleton dans [admin.ts](lib/supabase/admin.ts), cache `unstable_cache` (`shop-catalogue`, 1 h) dans [collection-data.ts](app/(protected)/profile/shop/collection-data.ts) et [reward-preview-server.ts](lib/shop/reward-preview-server.ts), et suppression du `fs.existsSync` dynamique dans [art-server.ts](lib/art-server.ts) (zéro avertissement de traçage de `public/` au build Turbopack).

**Vérifications (7 décembre 2026) :** `npx tsc --noEmit` (0 erreur), ESLint ciblé (0 erreur, 0 avertissement sur les fichiers de logique modifiés), `npm run build` Turbopack (`○ /` statique, 0 avertissement), `public-search.cjs` en production locale (99/99 pages du sitemap + `robots.txt`), et suites de régression (`auth-session`, `rewards`, `classes`, `collection-shop`, `character-roster`, `live-class`, `learning-report`, `guest-retention`, `live-ceremony`, etc. — note : `atlas-regression.cjs` garde un échec préexistant de `cfca025` sur la taille < 10 Ko d’un fichier audio Passage). Contrôle en ligne sur Vercel *Observability → Functions* à confirmer après 12–24 h de trafic réel.

## Héros 3D HD v3 partout sur le site & animations personnalisées · 6 décembre 2026

Six premiers héros (**Sam, Ollie, Maya, Sora, Atlas, Toby**) sont publiés en **3D HD v3** (maillages TRELLIS 2 licence MIT, coque d’encre 1:1 sans pixel noir en rotation, textures `2048×2048` WebP optimisées dans `public/art/heros-3d/`, chargées à la demande). Chacun dispose de **8 animations dont des styles propres de course, saut, glissade et victoire** :
- **Sam (`heros`)** : sprint super-héros, saut poing au ciel, glissade baseball.
- **Maya (`acrobate`)** : course bondissante genoux hauts, saut étoile en V, glissade surf de côté (`0 clipping` cape).
- **Sora (`aviatrice`)** : sprint fusée bras en ailes arrière, saut plané ailes grand ouvertes, glissade basse deux genoux bras en V.
- **Atlas (`colosse`)** : charge lourde d’ours polaire, grand bond rugissant, glissade luge brise-glace deux bottes devant.
- **Ollie (`chiot`)** : grand galop aérien canin, saut en arche joyeuse, glissade « super-chiot » à plat ventre.
- **Toby (`renard`)** : course rasante de renard éclaireur, saut « mulotage » en plongeon, glissade dérapée de côté en chasse-neige.

**Où ils apparaissent dès maintenant :**
- **Word Run** (`/play/word-run`) et **Hero Surge 360°** (`/play/hero-surge`) : intégration 3D native via [heros-3d-bridge.mjs](public/art/heros-3d/heros-3d-bridge.mjs) et [lire-glb.mjs](public/art/heros-3d/lire-glb.mjs), avec repli automatique propre sur les dessins du site pour les 16 autres héros en attendant leur tour.
- **Partout sur le site :** composant partagé [Hero3D](components/heros/hero-3d.tsx) branché sur [Mascot](components/comic/mascot.tsx) (écrans de fin des jeux + quiz des 70 cours) et sur [CharacterFigure](components/rewards/character-art.tsx) / [ItemDetails](app/(protected)/profile/shop/item-details.tsx) (Profil et Récompenses/Collection, avec rotation 360° et boutons d’animation `Repos · Course · Saut · Glissade · Joie`).

## Affiches de Soundcaster, Mind the Track! et Brewmaster du 2 décembre 2026

Les trois affiches reprennent l’encrage, les trames de couleur et les costumes de Lexicon Blaster, Grammar Rush et Flashback. Maya et Sam partagent le premier plan. Ollie apparaît en retrait avec son foulard jaune. Maya chante au micro pendant que Sam marque le rythme dans [Soundcaster](https://englishquest-omega.vercel.app/play/soundcaster). Dans [Brewmaster](https://englishquest-omega.vercel.app/play/brewmaster), elle fait sauter une crêpe pendant qu’il verse une potion. Dans [Mind the Track!](https://englishquest-omega.vercel.app/play/mind-the-track), Sam actionne un levier en laiton et Maya indique la voie au train.

Sur l’affiche ferroviaire, les deux mains de Sam ont été revues en gros plan. La fenêtre cadre une seule voie en courbe et les deux rails rejoignent les roues du train. Le catalogue, les pages de lancement et les salles d’accueil autonomes utilisent les mêmes trois WebP de 1 280 × 801 pixels. Le choix du personnage et de son ornement reste accessible dans les réglages de partie.

Dans le navigateur, les trois cartes et les trois bandeaux ont été contrôlés à 1 280 × 800 et à 390 × 844. Les bandeaux réservent la largeur nécessaire au dessin complet. Les essais de Soundcaster ont couvert l’invité, le compte et la classe. Les contrôles de Brewmaster et de Mind the Track! ont vérifié leurs deux versions ainsi que les 292 prises de voix du jeu ferroviaire. Le confort de lecture sur un téléphone physique reste à apprécier en classe.

## Hero Surge · 2 décembre 2026

La rubrique Vocabulaire ouvre Hero Surge. Ses cinq niveaux (A1, A2, A2+, B1 et B2) alternent traduction, familles de mots et intrus. Les 22 personnages sont jouables dans les trois arènes. Le premier lancement sur un compte reprend le héros équipé, puis le jeu mémorise le choix du joueur. Les 658 enregistrements propres au jeu complètent les 893 prononciations de la banque commune. [Jouer à Hero Surge](https://englishquest-omega.vercel.app/play/hero-surge)

Une bonne cible ou une bonne réponse à un boss rend le score éligible au classement du niveau. Le serveur rejoue les commandes de la partie. Le versement de l’XP et de l’or suit les règles communes et renvoie le même reçu en cas de double envoi. En invité, le record reste sur l’appareil. Les réponses d’un groupe alimentent le suivi de la séance. [Classement Hero Surge](https://englishquest-omega.vercel.app/leaderboard?game=hero-surge)

Les essais du 2 décembre couvrent 110 parties avec les 22 héros aux cinq niveaux, la sélection tactile à 320 et 390 pixels, les boss, les améliorations et les cinq classements avec versement unique. Le confort des commandes sur un téléphone physique en classe reste à observer.

## Soundcaster, intégration du 2 décembre 2026

Les quatre pouvoirs font travailler les terminaisons -ed, l’accent tonique, les lettres muettes et les paires minimales. Le catalogue ouvre directement les lettres muettes depuis le filtre Orthographe et les sons proches depuis Compréhension orale. Le menu utilise les illustrations et les héros de la collection. Les quatre morceaux validés par Pierre tournent à leur vitesse d’origine avec un tirage aléatoire. Le jeu conserve les 700 prononciations, les réglages de latence et le rendu haute définition. [Jouer à Soundcaster](https://englishquest-omega.vercel.app/play/soundcaster)

Le premier sceau arrive après au moins 3,5 secondes. Dans les simulations sur les quatre morceaux, le troisième palier arrive après 84 à 87 secondes, contre 47 à 49 dans l’essai précédent. Le cinquième arrive après 2 min 50 à 2 min 57. Le jeu laisse au moins 2,45 secondes pour lire dans les deux premiers paliers et 1,75 seconde aux paliers avancés. Les frappes restent alignées sur la musique.

Les parties des comptes utilisent le versement commun d’English Quest et un classement distinct pour chaque pouvoir. Le serveur rejoue les frappes et les changements de morceau ou de calibration avant d’enregistrer le score. Trente réponses justes donnent 25 XP et 3 pièces, puis 6 XP et aucune pièce à partir de la sixième partie quotidienne du jeu. Un renvoi de la même partie restitue son reçu. En invité, le record reste local. En classe, les réponses alimentent la séance. [Classement par pouvoir](https://englishquest-omega.vercel.app/leaderboard?game=soundcaster&mode=ed-beatbox)

Les contrôles locaux couvrent le tempo sur les quatre morceaux, les quatre activités jusqu’à 108 mots, les reçus de partie et la séparation des records par pouvoir. Le confort des élèves sur un téléphone en situation de classe et la latence d’un casque Bluetooth restent à observer.

## Cours et parcours guidé du 2 décembre 2026

La bibliothèque regroupe 70 cours dans sept chapitres, dont dix cours B2 et dix B2+. Les cinquante premières leçons proposent chacune une situation contrastée et une production avec deux modèles et des critères de relecture. Les vingt dernières ajoutent des dossiers à sources multiples, un article original de journal de lycée et une tâche de décision ou de médiation. Chacun des 70 cours comporte une écoute et sa transcription. Les dialogues sont réutilisés avec une consigne propre à la leçon et une réponse commentée ou un modèle. [Tous les cours](https://englishquest-omega.vercel.app/tous-les-cours)

Le parcours place le cours 44 avant les cours 41 et 42. Le test oriente jusqu’au cours 61 et illustre la recommandation avec des réponses de l’élève. Les quiz signalent le passage à relire et la carte conserve les rappels sur l’appareil. Les cours 5, 20 et 44 comportent aussi un rappel de prérequis dans chaque tirage. Les 1 610 exercices des leçons et les 70 situations inédites des examens ont des corrigés vérifiables. [Parcours guidé](https://englishquest-omega.vercel.app/tous-les-cours/parcours)

Les contrôles couvrent les variantes admises, les scores en solo et en classe, les passages entre chapitres, les anciens résultats et l’absence de double récompense. Les durées, la compréhension spontanée des consignes et le réemploi lors d’une séance ultérieure restent à observer avec des élèves.

## Catalogue des douze jeux — 2 décembre 2026

Chaque jour à minuit, heure de Paris, la première place passe au jeu suivant. En douze jours, chaque jeu ouvre une fois la sélection. Les trois premières cartes proposent trois compétences différentes. Le même ordre sert toute la classe pendant la journée. [Page Jeux](https://englishquest-omega.vercel.app/play)

Une carte entre dans un filtre quand la compétence sert à réussir le jeu ou un mode entier que l’élève peut choisir dès l’accueil. Les douze jeux donnent dix-huit associations. Chaque carte filtrée nomme la tâche et précise le mode à choisir quand il y en a plusieurs.

| Filtre | Jeux et activités |
| --- | --- |
| Vocabulaire (6) | Brewmaster, Word Run (Aventure), Lexicon Blaster, Wordfall (Vocabulaire), Flash Translation, Flashback |
| Grammaire et conjugaison (3) | Speed Verb Challenge (verbes irréguliers), Grammar Rush, Word Run (Mots et grammaire) |
| Compréhension orale (2) | Echo Signal (comprendre une annonce ou un dialogue), Spell Strike (reconnaître un mot dicté) |
| Compréhension écrite (2) | Brewmaster (lire les commandes de la Cuisine des héros), Word Run (résoudre les Énigmes) |
| Orthographe et jeux de lettres (5) | Spell Strike (écrire le mot dicté), Enigma Scroll, Inkbound Arena, Word Run (Lettres), Wordfall (Mot libre) |

Dans Echo Signal, le mode sans écouteurs affiche la transcription anglaise et pose les mêmes questions sur le message. Dans Spell Strike, l’élève peut aussi choisir le mode écrit avant de jouer. Flashback et Speed Verb Challenge gardent leur bouton de prononciation pour le mot déjà affiché. [Filtre de compréhension orale](https://englishquest-omega.vercel.app/play?competence=comprehension-orale)

Les contrôles du 2 décembre ont porté sur les 18 cartes filtrées, les liens de retour, les anciens liens partagés, les choix de mode et la rotation sur cinquante jours. Les parcours couverts comprennent les filtres sur petit écran, la lecture sans écouteurs avec réponse aux deux questions, les parties invitées, le compte élève de test avec mission et record, et le démarrage en classe directe simulée. La diversité des jeux effectivement choisis par les élèves reste à observer en classe.

## Accents de la banque et de Speed Verb Challenge — 2 décembre 2026, soir

Pierre a écouté les prises douteuses en trois séries sur la page d’écoute privée. 24 fichiers de la banque sont remplacés.
- *undertake* à vitesse naturelle et lente. La prise publiée à 16 h 15 était refusée.
- Dix prises lentes posées faute de mieux et accentuées sur la mauvaise syllabe : *blueprint*, *encore*, *eyelash*, *homage*, *internship*, *invoice*, *microphone*, *roundabout*, *subtitle* et *toolbar*.
- Douze clips « base, prétérit, participe » de Speed Verb Challenge, dont l’accent n’avait jamais été contrôlé : *begin*, *forbid*, *foresee*, *forget*, *forgo*, *overcome*, *overtake*, *undergo*, *understand*, *undertake*, *upset* et *withdraw*.

Chaque fichier est la piste exacte que Pierre a validée à l’oreille. Pour les prises lentes de deux ou trois syllabes, le détecteur d’accent n’est pas fiable, et l’oreille a tranché. *envoy* lent garde la prise d’avant, à la demande de Pierre. La révision des mots passe à `c3a068912fe8`. Celle des jeux reste `d22409aa7bf0`. Les voix de Hero Surge publiées dans `024c7b5` contiennent déjà les prises validées par Pierre. Sur cette copie, la restauration produit 8 335 enregistrements et `audit-audio-coverage.cjs --check` passe. Une écoute dans Safari sur iPhone reste à faire.

## Prononciation des voix de Soundcaster et de la banque — 2 décembre 2026, après-midi

Les 700 voix de Soundcaster ont été contrôlées sur l’accent tonique, les terminaisons -ed, les lettres muettes et les paires minimales. 55 prises ont été remplacées, dont la prise B de *doze* et la prise A de *sandwich* choisies à l’oreille par Pierre. La transcription comprend les 700 mots. Chaque paire minimale se distingue avec deux modèles indépendants. L’accent tonique est vérifié par un détecteur appris sur les voix du site, juste à 95 % en validation croisée. La plus longue piste dure 1,54 s.

Dans la banque, 237 fichiers ont été remplacés : 96 mots à vitesse naturelle, 135 prises lentes et 6 mots de Spell Strike. Il s’agit surtout d’accents mal placés, notamment *undertake* et *overlook*. Les révisions passent à `b9b73970813a` pour les mots et à `d22409aa7bf0` pour les jeux. Les voix de Mind the Track! et les messages d’Echo Signal sont inchangés.

Sur une copie neuve de `main`, la restauration a produit 7 677 enregistrements. Chaque MP3 de la banque et de Soundcaster est identique à l’octet près à la version contrôlée sur le poste de préparation. `audit-audio-coverage.cjs --check` et `game-audio-regression.cjs` passent. Dans Chromium, Flash Translation, Spell Strike, Echo Signal et l’essai ont joué les nouvelles révisions, et les 700 voix de Soundcaster se décodent dans le jeu. Une écoute dans Safari sur iPhone reste à faire.

## Voix des jeux — 2 décembre 2026

La bibliothèque de vocabulaire utilise la révision `63b7ecf2764e`. Spell Strike, Echo Signal et les dictées reprises dans l’Atlas utilisent la révision `31276292e1cc`. Les 23 archives du dépôt restituent les 6 685 MP3 avant la compilation. Les joueurs chargent chaque piste à la demande. Les 22 reprises apportées au lot de Claude comprennent huit prises retrouvées dans le travail du 1er décembre, les trois formes de plusieurs verbes irréguliers, une phrase de dictée et trois dialogues avec leurs nouveaux repères.

Les 6 685 pistes se décodent en MP3 mono à 24 kHz. Sur une installation neuve, la restauration a reproduit chaque fichier à l’octet près, puis réparé une piste absente et une piste altérée de même taille. Les 55 départs de réplique tombent dans le bon message. La compilation de production, TypeScript et les suites de régression sont passés. La prise de *assessable* utilise l’enregistrement de *assess* et la terminaison *-able*. Sa distinction avec *accessible* reste à apprécier à l’oreille. [Contrôles des enregistrements](public/audio/README.md)

Le 2 décembre à 9 h 03 (heure de Paris), la version `4b3f09c` a été mise en ligne sur Omega. Vercel a restauré les 6 685 pistes avant la compilation. Sur le site public, 36 MP3 couvrant les 23 archives, dont les 22 reprises, avaient la même taille et la même empreinte que sur le poste de préparation.

En invité, Flash Translation a joué *sun hat* en version lente après la réponse et à vitesse naturelle au bilan. Spell Strike a joué *bottle*, puis sa phrase. Le bulletin météo d’Echo Signal et l’annonce pour Brighton du défi public sont allés jusqu’au bout. À 390 px de large, la pause et la reprise du bulletin ont conservé la position et les réponses se sont déverrouillées à la fin. Les 24 suites de régression sont passées. WebKit sous Windows a refusé le nouveau MP3, l’ancien et un fichier témoin. Une écoute dans Safari sur iPhone reste à vérifier. [Essayer l’annonce en gare](https://englishquest-omega.vercel.app/essayer)

## Enregistrements anglais préparés le 1er décembre 2026

Le lot remis par Claude dans `output/pack-breeze` contient 6 685 MP3 en anglais américain. Il comprend 3 889 mots ou expressions à vitesse naturelle, 2 456 prises lentes, 150 dictées, 150 phrases d’exemple et 40 messages d’Echo Signal. Les 29 reprises retenues le soir sont présentes. Les révisions d’origine sont `a974ddba76a0` pour la bibliothèque et `87741e5f1ea8` pour les jeux. Les références de casting, les transcriptions de contrôle et les essais restent sur le poste de préparation.

« Prononcer » utilise la prise lente du mot. « Audio » et « Écouter » au bilan utilisent la prise naturelle. Spell Strike distingue le mot dicté de sa phrase d’exemple. Echo Signal suit les changements de voix du nouveau fichier. Les trois mots de l’Atlas qui réutilisent une dictée ont la même révision que celle du jeu. La lecture libre d’un passage sélectionné dans les cours utilise la voix de l’appareil.

## Préparer une partie dans les douze jeux — 1er décembre 2026

Chaque accueil présente le but du jeu ou les modes, les règles, puis un encadré « Ta partie » avec le bouton de départ. Sur ordinateur les deux panneaux sont côte à côte. Sur téléphone ils se suivent. Les jeux à niveaux d’anglais affichent les niveaux disponibles sous forme de boutons avec une coche. Lexicon Blaster propose sept niveaux en patrouille et cinq en arcade. Brewmaster garde les ateliers et les portraits illustrés. Word Run présente le personnage et le lieu de départ dans une galerie. Inkbound Arena affiche le nombre de boss et la longueur du premier coup final selon la difficulté choisie.

Chromium et WebKit ont servi aux essais sur la compilation de production, sur ordinateur à 1 280 × 800 et sur téléphone simulé à 390 × 844. Les douze jeux ont démarré en invité, puis au signal d’une classe fictive. Les contrôles ont porté sur les règles au clavier, le choix du niveau, les contrastes, la largeur à 320 px et le retour au menu. Un compte élève de test a retrouvé sa Comète équipée et son inventaire dans Récompenses. La compilation et les suites de régression ont réussi. L’observation d’élèves qui choisissent seuls leur niveau sur leur propre téléphone reste à faire.

Le contrôle sur l’alias public a retrouvé les douze accueils de la révision `c142250`. La révision `1edcf81`, vérifiée sur l’alias public le 1er décembre, ajoute le palier de départ calculé par le moteur de Brewmaster. Dans l’Alambic avec Sam, le bouton B1 a affiché « Palier 5 » et la partie a démarré en P5 (B1). Au retour, le choix A2 a affiché « Palier 3 ». Les huit combinaisons d’atelier et de niveau ont été vérifiées dans Chromium et WebKit.

## Préparation de Lexicon Blaster — 1er décembre 2026

L’accueil présente deux choix illustrés avec une consigne de jeu pour chacun. En Patrouille orbitale, le joueur pilote pour intercepter les mots d’un groupe. En Arcade classique, il vise directement les mots de la consigne de chaque vague. Le panneau « Ta partie » réunit le niveau d’anglais, le vaisseau équipé et le bouton de départ qui nomme le mode. Il apparaît à droite sur ordinateur et sous les modes sur téléphone. « Changer » ouvre les vaisseaux disponibles. En patrouille, « Groupes de mots » permet de choisir le type de vocabulaire et le premier groupe.

Sur la compilation de production, Chromium et WebKit ont lancé les deux modes avec la Comète. Le bouton de départ était visible à l’ouverture à 1 280 × 800 et à 390 × 844. Les flèches changent le mode au clavier et le choix d’un vaisseau referme la fenêtre en rendant le focus à « Changer ». Le retour au menu conserve le niveau de chaque mode. Un compte élève de test a retrouvé son vaisseau équipé et ses objets dans Récompenses. Les douze jeux ont démarré en invité, puis au signal d’une classe fictive. L’observation d’un premier départ sans aide sur le téléphone d’un élève reste à faire.

La navigation mobile laisse un peu plus de place aux libellés. Six passages successifs sur Récompenses à 320, 360 et 420 px ont confirmé que le lien actif reste entièrement visible.

Le 1er décembre, l’alias public Omega sert la révision `49fb47d`. Depuis cet accueil, une partie en invité avec la Comète a démarré en Arcade A2, puis en Patrouille A1. Le retour au menu affichait le mode, le niveau et le vaisseau choisis. [Ouvrir Lexicon Blaster](https://englishquest-omega.vercel.app/play/space-lex)

## Lexicon Blaster et Récompenses — 1er décembre 2026

Lexicon Blaster affiche les deux modes en cartes illustrées. Sur ordinateur, les vaisseaux et le niveau du vocabulaire sont côte à côte sous les modes. Sur téléphone, les trois réglages se suivent dans l’ordre. Le bouton « Options d’entraînement » ouvre le choix du type de vocabulaire et du premier groupe de la Patrouille orbitale.

« Récompenses » figure dans la navigation, le profil et les jeux. La page `/recompenses` présente les objets à débloquer avec les pièces d’or gagnées dans English Quest. Les liens `/boutique` conservent leurs paramètres vers la nouvelle page. Les liens de collection et les retours après connexion conduisent à l’objet demandé.

TypeScript, le lint sur les fichiers modifiés, la compilation et les 24 suites de tests ont réussi. Le navigateur a vérifié le lancement des douze jeux en invité sur ordinateur et téléphone simulé, les deux modes de Lexicon Blaster avec la Comète, l’ouverture des règles au clavier, le retour au menu et le démarrage au signal du professeur avec une classe fictive. Lexicon Blaster a aussi été vérifié sous WebKit sur ordinateur et téléphone simulé. Le parcours des Récompenses a conservé l’album et l’objet d’un ancien lien, et le menu tenait aux largeurs de 320, 360 et 420 px. Avec un compte de test, la Comète équipée était présélectionnée et figurait dans les objets du joueur.

Le 1er décembre, Omega sert la révision `8beecd7`. Le site public affiche les deux modes illustrés de Lexicon Blaster et la page Récompenses. L’ancien lien `/boutique?categorie=vaisseaux` ouvre Récompenses avec le filtre Vaisseaux actif. Un essai avec un élève sur un téléphone physique et le déblocage d’un objet sur son compte restent à observer en usage réel.

## Accueils illustrés des jeux — 1er décembre 2026

Les douze accueils reprennent l’ordre de Brewmaster. Les choix sont visibles avant de jouer, et les règles s’ouvrent depuis un bouton. Inkbound Arena présente trois créatures sur ses cartes de difficulté. Enigma Scroll montre la longueur du mot en tuiles. Word Run présente le personnage et le lieu de départ, et ouvre l’atelier à la demande. Lexicon Blaster affiche les vaisseaux et laisse les options d’entraînement dans une fenêtre dédiée. Les bandeaux sont plus courts et les boutons de sélection utilisent les mêmes bordures et couleurs d’état.

TypeScript, le lint, les 24 suites de tests et les vérifications de Word Run et Brewmaster ont réussi. Sur Omega, les douze accueils étaient lisibles à 390 px, avec des choix accessibles directement. Les règles s’ouvrent au clavier. Une partie intermédiaire d’Inkbound Arena et un départ dans l’Alambic avec Sam au niveau A2 ont conservé leurs choix au retour. Un départ en direct avec une classe et l’ouverture du suivi de mission avec un compte élève restent à observer en usage réel.

Sur la révision `f9c4c1d`, qui inclut la reprise des accueils (`1841ac0`), le bouton « Fermer » des règles restait accessible après défilement à 390 px dans Word Run, Brewmaster et Inkbound Arena. Les niveaux de Word Run se répartissent sur deux rangées de quatre et trois. Le choix du vaisseau Comète et l’ouverture de la fenêtre d’entraînement ont été vérifiés dans Lexicon Blaster.

## Accueils des jeux et Boutique — 1er décembre 2026

Les douze jeux utilisent le même accueil avec les règles, les réglages et le bouton Jouer. En partie, le jeu occupe la fenêtre sur ordinateur comme sur téléphone. « Retour au menu » revient aux réglages de ce jeu. Le lien « Tous les jeux » mène ensuite au catalogue et les tableaux de scores restent accessibles dans Classements. Les retours au menu d’une partie abandonnent la session en cours.

La Boutique (`/boutique`) réunit l’aperçu des objets, la bourse, les filtres « Tout », « Mes objets » et « À obtenir », les albums et l’équipement de la carte. Les invités peuvent consulter le catalogue et revenir à un objet après connexion. Les anciens liens de collection et les liens d’objet du profil sont redirigés vers la Boutique. La carte et l’accès à « Mes objets » figurent sur le profil.

TypeScript, les 24 suites de régression et les vérifications de Word Run et Brewmaster ont réussi. Sur Omega, les douze jeux ont été lancés en invité à 1 280 et 390 px de large. La zone de jeu occupait la fenêtre et « Retour au menu » ouvrait les réglages du même jeu. Le catalogue est accessible depuis ces réglages. L’aperçu d’Ollie, le retour après connexion proposé au visiteur et la redirection d’un ancien lien d’album ont été vérifiés. La boutique était lisible à 320 px. Un achat sur un compte élève et un départ en direct en classe restent à essayer en conditions réelles.

Sur la révision `ce2592d`, qui incluait la Boutique et les accueils communs (`59b9768`) ainsi que le bouton tactile de 44 px (`16ab391`), la difficulté de Word Run restait active au retour au menu. Le lien Classements d’un invité conserve sa destination après la connexion.

## Collection Saison 2, ailes animées et 9 nouveaux héros jouables — 1er décembre 2026

Toutes les illustrations générées pour la Saison 2 ont été optimisées en WebP (`9,45 Mo` au total pour `164` fichiers, PNG bruts exclus de Git) et intégrées de bout en bout :
- **9 nouveaux héros jouables** (`Léo`, `Toby`, `Ollie Maître-Chef`, `Nora`, `Milo`, `Yuki`, `Sora`, `Vega`, `Griff`) portant le casting officiel de `13` à `22` personnages : silhouettes, portraits et cycles de course articulés 32 images (`8 × 4`, saut et glissade inclus) branchés dans **Word Run** (client + replay anti-triche) et **Brewmaster** (`232` visuels vérifiés).
- **Système Ailes & Auras animées (`ornament`)** : 6 pièces (*Ailes Plume et Encre*, *Ailes de Cuivre*, *Aura Électrique*, *Ailes Phénix Solaire*, *Ailes Aurore Boréale*, *Ailes et Halo Astral*) animées en CSS GPU à 60 FPS (battement séparé gauche/droite, halo astral en lévitation, aura électrique rotative, respect de `prefers-reduced-motion`) sur la carte de profil, le portrait d’en-tête, la galerie `/collection`, la boutique admin et tous les classements (ligue hebdomadaire + jeux).
- **4 décors** (*Le café du port*, *La serre des potions*, *Les toits néon*, *La citadelle des nuages*), **1 vaisseau** (*Éclair de Cuivre*, jouable dans *Lexicon Blaster*) et **6 titres gratuits de paliers** (*Terreur des Verbes*, *Chef Étoilé de Londres*, *As du Lexique*, *Maître du Temps*, *Chasseur d’Aurores*, *Légende de la Tamise*).
- **Essais du lot**. TypeScript, ESLint, les 24 suites `npm test` (dont PostgreSQL sur la Saison 2), Word Run, Brewmaster et la compilation de production ont réussi.

Le 1er décembre 2026, Omega servait la révision `ef13fdc` et les deux migrations ont été appliquées dans l’ordre sur la base de production. Supabase les a enregistrées comme `20261201153152` (`ollie_character`) et `20261201153209` (`season2_collection_and_wings`). Le contrôle en base a retrouvé les 27 pièces publiques actives, le nouvel emplacement des ornements et les six titres d’album déjà acquis avant l’application. La collection publique affiche Ollie et les Ailes Plume et Encre dans l’album de départ, et les Ailes et Halo Astral dans l’album Aurore. L’achat et l’équipement ont été testés sur PostgreSQL en mémoire. Un essai avec un compte élève reste à faire.

## Cadrage des cartes et sourire d’Ollie — 1er décembre 2026

Les cartes de recrutement et l’essayage utilisent un cadrage à mi-cuisse pour les nouveaux héros humains et une coupe adaptée aux mascottes près des pattes. Les cartes ont été comparées à celles de Maya et Sam aux tailles ordinateur et mobile. Ollie l’éclaireuse des quais reprend les hachures de la collection, avec le sourire bouche fermée, le léger reflet brun du sourcil et son foulard jaune. Un WebP dédié cadre Ollie sur la carte et la silhouette en pied sert à la scène d’Inkbound Arena. La lecture du sourire a été vérifiée sur le portrait carré. L’essai du vestiaire avec un compte élève reste à faire.

## Ollie sur les couvertures de Word Run et d’Inkbound Arena — 1er décembre 2026

Sur les deux nouvelles couvertures, Ollie sourit en courant et sa petite cape jaune flotte derrière elle. Quelques poils brun foncé forment une marque discrète au-dessus de son œil.

Les deux illustrations WebP de 1 080 × 720 ont été relues en entier et leur présence a été vérifiée dans la galerie de l’aperçu hors ligne. La migration de la boutique prévoit Ollie à 35 or dès le niveau 2. Word Run lui permet d’attirer les pièces de plus loin. Les essais Word Run et PostgreSQL ont vérifié sa foulée, ses conditions d’achat, son équipement et la conservation des titres d’album déjà acquis. L’essai d’achat et de jeu depuis un compte élève reste à faire.

## Rééquilibrage XP et or sur les 12 jeux — 1er décembre 2026

Après analyse anonymisée des 108 profils et des 86 parties enregistrées, l’économie commune (`lib/profile/economy.ts`) et les normalisations de performance ont été harmonisées sans toucher aux plafonds anti-farm (`40 XP` max de base, `3 or` max par partie, 5 parties plein tarif par jour et par jeu) ni à la priorité donnée aux cours (`80–160 XP`, `6–14 or`) :
- **Seuil d’or abaissé de `12` à `8 XP`** (`GOLD_PER_XP = 8`, repris dynamiquement dans `components/play/game-screens.tsx`) pour qu’une partie honnête rapporte au moins `1 or` au lieu de `0`.
- **Inkbound Arena** : suppression de la double pénalité en Facile (`0,75 × 0,8`), une victoire complète donne désormais `23 XP / 2 or` en Facile, `29 XP / 3 or` en Moyen et `39 XP / 3 or` en Difficile.
- **Calibrage aligné sur les scores réels** : *Word Run* (`/ 4.5 + 0.12` par monde), *Brewmaster* (`served / 4`, bonus palier `+0.18`, plafond `1.5`), *Grammar Rush* (`/ 10`), *Speed Verb* (`/ 18` et `/ 15` en difficile), *Wordfall* (`/ 10` et `/ 12`), *Enigma Scroll* (`/ 5`).
- **Base Supabase** : 1 profil ancien resté au niveau `5` malgré `4 169 XP` a été resynchronisé au niveau `21` (0 écart sur les 108 profils).

## Ménage Git et quotas gratuits Vercel / Supabase — 1er décembre 2026

Le dépôt local a été recalé proprement sur `origin/main` (les chantiers locaux Voix Breeze, Echo Radio et notes de conception sont conservés sans perte dans la branche locale `wip/voix-breeze-et-echo-radio`, et les prototypes non publiés restent intacts sur le disque via `.git/info/exclude`). Les 4 branches distantes déjà fusionnées ou obsolètes (`codex/brewmaster`, `codex/atlas-cinq-mondes`, `optimise-frequentation`, `vercel/react-server-components-cve-vu-d0bode`) ainsi que les 6 anciennes branches locales fusionnées ont été supprimées.

Trois gains directs sur les offres gratuites Vercel et Supabase ont été appliqués et vérifiés :
- **Préchargements Next.js 16 filtrés** : `lib/traffic/site-visit.ts` et `proxy.ts` ignorent désormais `next-router-segment-prefetch` (qui enregistrait à tort les liens de navigation et du pied de page dans `site_visits`), et `prefetch={false}` est posé sur les liens de `AppHeader` et `SiteShell` pour éviter une dizaine d’invocations serveur inutiles par page ouverte.
- **Cache navigateur & CDN** : `next.config.ts` active `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` sur `/art/*`, `/audio/*`, `/game-ui/*`, `/inkbound-arena/*` et `/essais/*/art/*`, porte `images.minimumCacheTTL` à 31 jours (`2678400` s) et exclut `prototypes/*/art/**` et `public/**` du traçage des fonctions serveur Brewmaster et Word Run.
- **Suite de tests backend** : `scripts/test-game-backend.cjs` a été aligné sur `brewmaster-roster` et `replayBrewmaster` (`npx tsc --noEmit`, les 24 suites `npm test`, `prototypes/brewmaster/verify.mjs`, ESLint et `npm run build` passent tous à 100 %).

## Brewmaster · pelage d’Ollie — 1er décembre 2026

Deux photos d’Ollie dans Google Photos ont servi de référence pour la répartition des couleurs. Les poils gris et crème suivent les côtés du museau, les lèvres et le menton. Le dessin reprend aussi les pointes claires des pattes et les quelques mèches du poitrail sur le pelage noir. Le portrait est cadré dans le même dessin que le personnage en jeu. La couverture du café a été retouchée localement.

La couverture, le portrait et le personnage utilisent de nouvelles adresses publiques pour éviter que les navigateurs reprennent les versions précédentes. Les essais ont vérifié les 205 illustrations de la version web et hors connexion, ainsi que les parcours de cuisine et de l’Alambic.

## Brewmaster · personnages de la collection — 1er décembre 2026

Le sélecteur affiche les personnages jouables de la collection du compte, selon les mêmes droits que Word Run. Les invités et le cadre de classe utilisent les personnages de départ Maya et Sam. Un ancien favori absent de la collection laisse la place à un personnage autorisé. Le serveur vérifie la collection à l’ouverture de la partie et à l’enregistrement du score.

Les essais de navigateur ont contrôlé les sélecteurs invité et connecté avec une collection de test, dont un personnage obtenu. PostgreSQL a vérifié le refus d’un personnage non possédé au démarrage et à l’enregistrement. Ollie apparaît sur la couverture. Son accès comme personnage jouable dépend de sa présence dans la collection du joueur. Un essai pendant une séance réelle reste à faire.

## Brewmaster · refonte visuelle — 1er décembre 2026

La page `/play/brewmaster` reprend la fiche des jeux d’English Quest, avec la couverture d’origine et un peu plus de blanc sous la truffe d’Ollie. Brewmaster figure dans les catalogues public et connecté, sur la page d’essai, dans les classements et dans les activités de classe. L’accueil du jeu affiche ses règles, les deux ateliers, le niveau de départ et les personnages avant le bouton Jouer.

Les joueurs connectés ont huit classements, par atelier et par niveau de départ (A1, A2, B1, B2). Une commande réussie ouvre l’accès au classement. Le serveur recalcule le score, et le même reçu protège l’XP et l’or si le navigateur doit le renvoyer. Les essais PostgreSQL ont contrôlé les huit catégories et les récompenses. Dans le navigateur local, un invité a choisi Alambic A2 et Ollie au clavier, puis ouvert le bilan et vérifié la destination de son classement.

Le panneau intégré a été contrôlé au clavier, en thème clair et sombre, sur Chromium à 320 pixels et WebKit à 390 pixels. Le jeu s’ouvre automatiquement quand le cadre de classe reçoit son signal. Le suivi pendant une séance réelle et le confort sur un téléphone physique restent à essayer.

L’essai local de Brewmaster s’ouvre dans `output/brewmaster/Brewmaster.html`. La version web correspondante se trouve dans `public/essais/brewmaster/index.html`. Pierre a choisi de remettre l’illustration d’origine dans l’accueil. Les choix d’atelier, de niveau et de personnage se trouvent sous la couverture. Le bandeau du titre affiche le bouton Jouer.

Les douze héros partagent leurs dessins en pied et leurs 32 poses de course avec Word Run, et leurs portraits avec le catalogue du site. La cadence de la foulée suit la vitesse du personnage. Les quelques poils blancs d’Ollie sur le museau sont visibles sur la couverture, sur son dessin jouable et sur son portrait.

Les 206 visuels couvrent les personnages, les 91 aliments, boissons et contenants, les gestes et appareils, les décors et le lexique. Les images du palier sont chargées à l’ouverture de la partie. Le premier essai à froid en B2 a vérifié l’affichage des ingrédients, de la poêle et de la casserole illustrés. La vignette indiquant le palier est réservée à l’écran large pour dégager les libellés des postes sur mobile.

Le 1er décembre, les essais ont parcouru les 16 paliers de cuisine et les huit tables de l’Alambic. Le contrôle a comparé les 206 visuels aux images de l’essai hors connexion et vérifié la foulée des douze héros en partie. Chromium a vérifié le lancement des ateliers sur ordinateur et en mobile simulé jusqu’à 320 pixels. WebKit a ouvert le fichier autonome servi localement en 390 pixels. Le confort des gestes reste à vérifier sur un téléphone physique. [Fichiers et commandes de l’essai](prototypes/brewmaster/ART-LIST.md)

## Connexion et espace professeur · 30 novembre 2026

Après une connexion, l’accueil pouvait afficher l’or et l’XP alors que la barre du haut utilisait encore la session invitée de l’onglet. La barre relit la session après la navigation et reprend le profil vérifié par le serveur. Elle conserve le dernier rôle confirmé lors d’une erreur de lecture passagère. Quand une page nécessite le renouvellement de la session, le serveur transmet les cookies renouvelés à la page et au navigateur.

Avec des comptes fictifs, le test reproduit l’absence d’« Espace prof » sur l’ancienne version. Le correctif affiche le lien professeur dès l’arrivée sur l’accueil, réserve ce lien au rôle correspondant et remet le menu invité après déconnexion. Les cookies d’une session expirée sont renouvelés, puis réutilisés à la requête suivante. Il reste à confirmer le résultat sur le navigateur d’un des professeurs concernés. [Essai de connexion](scripts/tests/auth-session-regression.cjs)

## Fréquentation et banque des cours plus légères · 30 novembre 2026

Les pages comptées transmettent leur visite à Supabase en arrière-plan depuis le traitement de la page. La migration `20261130152249_record_site_visit.sql` regroupe le contrôle des doublons et l’enregistrement en une seule commande. Une même page ouverte depuis le même réseau dans les 30 secondes compte une fois, y compris lors d’arrivées simultanées. Les fichiers statiques sont servis directement. Les vues, les réseaux distincts, la provenance et les ouvertures par jeu conservent leur historique. Les parties commencées et terminées et les scores ont leurs propres compteurs.

Le serveur mémorise la banque d’exercices commune à chaque cours. Le tirage et la correction utilisent toujours les mêmes questions et réponses possibles. Le tableau de bord garde ses chiffres et les pages du direct et des bilans privés restent hors du journal de fréquentation.

Les fiches communes des cours sont aussi réutilisées en mémoire. La préparation d’une mission choisit directement Grammar Rush lorsqu’il est disponible. Pour la progression connectée, le catalogue est consulté par numéro de cours. Le comparatif local retrouve les 50 fiches et missions, 15 états invités, deux comptes fictifs et le jeu proposé quand Grammar Rush est indisponible. Le coût médian de ce calcul local passe de 153 à 14 µs par itération sur cinq séries de 12 500 calculs. Le gain sur le quota total reste à mesurer sur Omega.

Les essais locaux ont vérifié le filtrage des visites, les redirections, les droits du traitement, les totaux archivés et les exercices des 50 cours. La migration est appliquée sur Supabase Omega. Une transaction annulée a confirmé la règle des doublons et l’enregistrement d’une autre page. La baisse de calcul Vercel reste à mesurer sur un créneau de classe comparable. [Utilisation Vercel](https://vercel.com/paradoxollies-projects/~/usage)

## Inkbound Arena en partie, vaisseaux et personnages · 30 novembre 2026

Dans Inkbound Arena, la scène de théâtre et les lettres se partagent la largeur sur ordinateur et en paysage. En portrait, les lettres restent sous le dessin. Le passage au bilan d’un mot puis au tirage suivant conserve le cadrage. À 1 280 pixels de large, la scène illustrée est passée de 345 à 669 pixels. Elle mesure 354 pixels sur un écran de 390 pixels de large et 460 pixels en paysage à 844 × 390.

Un nouveau mot composé avec les lettres du tirage et absent du lexique retire immédiatement un point de vie, même à zéro point de score. Le joueur garde ses lettres pour se corriger. Renvoyer la même orthographe sur ce tirage laisse les cœurs intacts. Le dernier cœur conduit au bilan du mot et à la fin de la partie. Le calcul des scores enregistrés tient compte de ces erreurs. Les essais couvrent les trois difficultés et les parties lancées avec l’ancienne règle. [Essai des dégâts et du score](scripts/tests/inkbound-mistakes.mjs).

Les onze accueils reprennent la couverture illustrée et les teintes du jeu sur un bandeau de papier tramé. Le niveau sélectionné, les règles et le bouton **Jouer** gardent la même place. Dans Lexicon Blaster, le volet **Vaisseau** montre le modèle équipé dans la collection et permet de choisir un autre modèle disponible pour cette sortie. L’image sélectionnée passe dans le vol en Salves comme en Arcade. Dans Word Run, la préparation attend la collection du compte avant d’autoriser le départ. Le héros équipé apparaît à l’ouverture. Le joueur peut en choisir un autre qu’il possède ou retrouver une pièce à recruter dans sa boutique.

Les onze lancements en invité, les départs en classe et les règles au clavier ont été parcourus sous Chromium et WebKit. L’essai du compte simulé dans Word Run couvre le chargement différé, le lien vers un héros verrouillé et le départ avec K7. Le confort au pouce et la lisibilité en classe restent à observer sur des appareils physiques. [Essai des accueils et des choix en partie](scripts/tests/game-launch-browser.cjs).

Sur le site public, une partie en invité est passée de 12 à 11 PV à la première erreur, avec un score de zéro. La même proposition a laissé la jauge à 11 PV. La scène mesurait 660 pixels de large avant et après le bilan dans le navigateur utilisé. Comète est apparue en patrouille et Maya a pris le départ dans Word Run. Avec une collection de test, Aurore équipée a volé en patrouille et Fréquence choisie pour une sortie a volé en Arcade. [Correction publiée le 30 novembre](https://github.com/Paradoxollie/englishquest/commit/c7c320283b5077b1d38b01c286e070444cd99389) · [Jouer à Inkbound Arena](https://englishquest-omega.vercel.app/play/inkbound-arena).

## Accueils des onze jeux et couverture d’Inkbound Arena · 30 novembre 2026

Les onze jeux du catalogue présentent une couverture illustrée, le but du jeu, les règles à déplier, les réglages et le bouton **Jouer**. Sur téléphone, les boutons de niveau affichent A1, A2, etc., et le nom du niveau choisi apparaît à côté du libellé. Dans Word Run, les héros, les lieux et l’atelier restent accessibles depuis la préparation. Dans Lexicon Blaster, on peut partir immédiatement en patrouille ou choisir son entraînement et son premier groupe. Dans Grammar Rush, la liste précise les chapitres disponibles pour le joueur.

La carte du catalogue et la page d’Inkbound Arena utilisent [la nouvelle couverture](public/inkbound-arena/art/arena-cover-print.webp). Ollie est une petite chihuahua noire à poil long. Le dragon plié, les rideaux du théâtre, les hachures et la trame d’impression reprennent le dessin des autres cartes. Le choix de difficulté reste stable quand on ouvre les règles de l’arène sur ordinateur.

Les onze jeux ont été lancés en invité dans Chromium et WebKit, en clair à 1 280 × 800 et en sombre à 390 × 844, avec un contrôle de largeur à 320 pixels. Les règles s’ouvrent au clavier et les contrôles de contraste passent sur les écrans testés. Les onze activités de classe ont démarré au signal du professeur. La victoire d’un compte de test simulé dans l’arène, le renvoi du même score et une course tactile hors connexion sous WebKit ont aussi été vérifiés. [Essai des accueils](scripts/tests/game-launch-browser.cjs).

Depuis le catalogue public, une partie d’Inkbound Arena en difficulté intermédiaire a atteint le premier des six actes. Dans Word Run, Sam a commencé une course A2+ aux Archives royales. Le résumé « Héros et lieu » affiche le lieu choisi dès qu’on utilise les flèches. La compilation et les régressions du projet passent. Le confort au pouce reste à confirmer sur un téléphone physique. [Catalogue public](https://englishquest-omega.vercel.app/play) · [Révision des onze accueils](https://github.com/Paradoxollie/englishquest/commit/6f64d6bfb1db6c2a65c17a0b81c14b4dd7646ca9).

## Word Run sur English Quest · 30 novembre 2026

La [version du jeu publiée le 30 novembre](https://github.com/Paradoxollie/englishquest/commit/d1aa7431baa296c487df7dc6dd6fa5e83c0ebec2) figure dans les onze cartes du catalogue. Après la mise en ligne, Chromium a ouvert la couverture et joué en invité au tactile. Une activité de classe a démarré sur le signal du professeur et lui a transmis la première réponse.

Sur l’alias public, un compte temporaire a obtenu 178 points en A2+ dans « Mots et grammaire » et 278 points en B2+ dans « Énigmes ». Le bilan, le rang, le record personnel et le solde d’XP et d’or correspondaient aux données enregistrées. Le jeu a pu renvoyer un résultat après la perte de sa confirmation. Chaque partie a donné lieu à un seul paiement. Le compte et ses scores d’essai ont ensuite été supprimés. Les anciennes adresses du prototype ouvrent la page du jeu.

Word Run devient le onzième jeu du catalogue. La [page du jeu](https://englishquest-omega.vercel.app/play/word-run) permet de jouer en invité sur ordinateur et sur téléphone. Avec un compte, le bilan enregistre le score, les récompenses et le record dans le [classement du niveau et du parcours choisis](https://englishquest-omega.vercel.app/leaderboard?game=word-run&difficulty=a1&mode=adventure). Un professeur peut aussi lancer Word Run en activité de classe.

- Sept niveaux de A1 à B2+ et quatre parcours. Les 2 313 entrées d’épellation couvrent 2 033 mots anglais distincts. S’y ajoutent 2 042 défis de traduction ou de familles de mots, 1 383 questions de grammaire issues des 50 cours et 1 082 énigmes ou phrases en contexte. Le jeu mélange les séries et les positions des réponses.
- Dès les trente premières secondes de jeu actif, la vitesse entre les exercices augmente de 12 %. Elle atteint ×1,70 à deux minutes, ×2,36 à trois minutes, ×3,43 à quatre minutes, ×5,21 à cinq minutes et ×6,4 à 5 min 28 s. Les intervalles entre obstacles se resserrent progressivement. Les pancartes gardent un temps de lecture lié à la longueur de l’énoncé. La course continue jusqu’au dernier cœur.
- La migration `20261130101037_word_run.sql` est appliquée sur la base Omega. Les 28 combinaisons niveau/parcours ont été testées en PostgreSQL, ainsi que le renvoi du même résultat et le quota de récompenses. L’historique conserve la course, et le classement demande au moins une bonne lettre ou une bonne réponse.
- La nouvelle accélération a été testée sur 4 608 passages et sur 2 016 traversées supplémentaires en portrait, avec les douze héros. Les 84 épellations complètes passent. Sur neuf minutes de jeu en A1, B1 et B2+, la plus courte des lectures observées après cinq minutes a duré 6,07 s. Reste à observer avec des élèves la durée réelle des parties et le confort de lecture à pleine vitesse sur leurs téléphones.

## Lexicon Blaster · Correctifs et mise en ligne sur `main` · 29 novembre 2026

La version par groupes (thèmes, familles de mots, connecteurs logiques) a été relue, corrigée et poussée sur `main` (les prototypes indépendants `prototypes/` et `public/essais/` restent en local sans être poussés).

- **Interface et accessibilité** : largeur complète des menus déroulants sur mobile (`<= 480 px`), grille équilibrée en 3 colonnes sur ordinateur, suppression du doublon de balise `<h1>` sur `/play/space-lex`, descriptions mises à jour sur `/play` et sur l’écran de fin, étiquettes des cibles maintenues au-dessus du vaisseau avec plafond vertical à `0,46`.
- **Son, retours en vol et bilan** : bruitages synchronisés avec le réglage global du site (`isSoundMuted`/`setSoundMuted`), alerte radio et bordure en cas d’impact météore, mise en évidence visuelle lors du changement de secteur, exemples du carnet privilégiant les mots hors vague active, réaction de Sam calibrée via `ratio`, ajout de `<SpeakButton>` dans le tableau et l’auto-test (`PatrolReview`) avec badge de contexte (groupe / hors groupe).
- **Classement, récompenses et catalogue** : séparation du classement en deux onglets (**Patrouille** et **Arcade**) sans perdre les records historiques, barème XP/or calibré pour les sorties plafonnées à 705 points (`gamePerformance.lexiconBlasterPatrol`), faux-amis visuels ajoutés sur les 28 familles de mots, suppression des indices de forme sur `1-connector-choice`, `1-connector-contrast`, `7-theme-policy` et `7-theme-team`, nettoyage des anciens modules/images inutilisés et mise à jour du test de classe en direct (`live-activities-browser.cjs`).
- **Vérifications** : `tsc --noEmit`, ESLint (0 erreur), 21/21 suites de régression (`run-regressions.cjs`), `next build` (135/135 pages), `public-search.cjs --sample` (73 entrées sitemap, 12 pages) et vérification navigateur ordinateur (1280×800) + mobile (390×844) en build de production. Restent à observer en classe : la difficulté réelle des nouveaux faux-amis et l’usage de l’audio au bilan.

## Ligne libre · Course de survie en roller · 29 novembre 2026

Pierre souhaite une course latérale continue dont on cherche à battre le temps de survie. L’essai `essai-ligne-libre` ouvre sur `/essais/ligne-libre/index.html`. Il conserve le Blaster par familles sur `/play/space-lex`. Les deux essais attendent sa validation avant une mise en ligne pour les élèves.

Maya roule sur deux voies du port. Le joueur saute les caisses, glisse sous les barres, change de voie et peut grinder sur une rampe pour enchaîner les figures. La vitesse passe progressivement d’environ 12 à 24 km/h. Le casque absorbe un choc. Six gouttes de pigment déclenchent une peinture aimantée. Le record de survie s’enregistre sur l’appareil pour chaque niveau d’anglais. Le jeu et les modèles 3D s’exécutent dans le navigateur. Le rendu léger emploie des vues des mêmes modèles.

Les 42 commandes de fresque couvrent sept niveaux de A1 à B2+. Le choix d’une voie traduit la compréhension de la commande en un motif peint pendant la course. Selon le niveau, la lecture occupe entre 7 et 9,5 secondes sur un tronçon dégagé. L’aide donne le sens en français. Une erreur revient après une autre fresque. Le bilan garde la consigne, le motif, la traduction et l’explication. Deux fresques justes consécutives peuvent rendre la protection.

Le contrôle du moteur (`node prototypes/ligne-libre/verify.mjs`) a joué quatre minutes à chacun des sept niveaux et vérifié les collisions, le changement de voie, le grind, les bonus, l’accélération et le rappel des consignes manquées. Le fichier HTML autonome pèse 1,97 Mo. Le confort des gestes et la fluidité sur les téléphones physiques des élèves, ainsi que la progression en compréhension après plusieurs parties, attendent un essai en classe.

Dans Chromium, une partie filmée en 3D enchaîne le saut des caisses, la glissade sous les portiques, un grind et une fresque comprise. L’essai hors ligne sous WebKit, à 320 × 568 et à 667 × 375, a vérifié les commandes tactiles, l’aide française, la pause, le choix de voie, le bilan et le record après la seconde chute. Chromium a aussi terminé cette séquence en rendu léger automatique lorsque WebGL était désactivé.

## Deux aperçus à valider avec Pierre · 29 novembre 2026

La branche `relecture-blaster-courrier` réunit les essais de Lexicon Blaster et du Courrier des toits. Pour situer ces essais, l’alias Omega sert la révision `eea0dca` de la patrouille précédente. Parcours de la branche d’aperçu : `/play/space-lex` et `/essais/roofline-relay/index.html`.

Dans le Blaster, chaque secteur demande de reconnaître tous les membres d’un groupe sur quatre vagues. Le catalogue réunit 107 champs lexicaux, 28 familles de mots et 28 fonctions de connecteurs, soit 1 359 formes anglaises cibles distinctes sur sept niveaux. Les cibles sont écrites en anglais. La consigne reste bilingue pendant le vol et la radio traduit le mot touché ou échappé. Le carnet en pause donne quatre exemples. Le bilan distingue les mots du groupe et les intrus et propose un rappel sans chronomètre. Le contrôle du catalogue parcourt chaque groupe et ses douze formations en mode mixte. Les essais de pilotage couvrent les tirs à la souris, les cibles multiples, les formats de 320 à 1 280 pixels, les bonus, les vies, la pause, la sortie complète et le bilan. Le vaisseau équipé et les réponses de classe ont aussi été essayés avec les services de test.

Dans le Courrier des toits, Maya, les toitures, les cheminées et la ville sont construits en 3D. Le rendu léger utilise des vues issues des mêmes modèles. Les 21 dépêches, de A1 à B2+, font choisir un colis puis son adresse et assembler le reçu. La course s’arrête aux décisions de langue. Les 63 décisions des 21 livraisons, l’alternance des missions au sein de chaque niveau et le rappel ont été vérifiés. Une livraison A2+ a abouti jusqu’au reçu en WebGL sous Chromium. Le rendu illustré a été joué jusqu’au reçu dans Chromium et WebKit. Le cadrage a été vérifié en portrait et en paysage. Le rendu et la fluidité sur les téléphones des élèves, la difficulté réelle des groupes et le rappel en classe attendent un essai humain. Les sources de la course se trouvent dans `prototypes/courrier-des-toits` et sa version navigateur dans `public/essais/roofline-relay`.

Sur l’aperçu hébergé `6a5ae37`, l’essai invité du Blaster a proposé *station*, *bus* et *tram*. Un tir sur *bus* a rapporté 25 points et laissé *tram* à chercher dans la même vague. La course a ouvert la dépêche *Take the key to the clock tower* puis le parcours de Maya. L’ajustement suivant affine la collecte : un timbre en hauteur demande de sauter. Les fichiers HTML autonomes permettent de poursuivre la validation après expiration du lien d’aperçu.

## Lexicon Blaster · Patrouille orbitale, 29 novembre

La révision fonctionnelle `237458f` a été poussée sur `main` et vérifiée le 29 novembre sur l’alias public Omega. Une sortie en invité a démarré en A1. Le clic maintenu a intercepté *ticket* pour 30 points. À la vague suivante, *femme* et la paire *ticket = billet de transport* étaient visibles ensemble. Le bilan a compté une interception du premier coup, puis a caché l’anglais à la demande de l’élève.

La patrouille validée par Pierre ouvre sur une couverture BD avec Maya et Sam, les deux modes de jeu et le nombre de mots disponibles au niveau choisi. [Ouvrir Lexicon Blaster](https://englishquest-omega.vercel.app/play/space-lex).

Une sortie comporte trois secteurs de huit vagues. Chaque secteur présente cinq mots de plusieurs thèmes, les fait traduire dans les deux sens au fil des vagues et se termine par deux associations à intercepter. Les indices anglais sont courts. En A1, l’un des douze objets illustrés ouvre la partie. Ensuite, les thèmes alternent. Le tirage tient compte des mots effectivement montrés sur cet appareil et réserve une place au rappel d’un mot manqué. Les 2 476 entrées anglaises distinctes couvrent sept niveaux, avec respectivement 469, 611, 473, 360, 329, 120 et 120 entrées de A1 à B2+. Certains mots figurent à plusieurs niveaux. Le tableau de fin réunit l’anglais, le français et le résultat pour chaque mot rencontré.

Le pilote dirige son appareil avec la souris et tire par clic gauche ou maintien du clic. Les flèches, ZQSD et Espace fonctionnent aussi. Sur écran tactile, le manche ou le glissement dans le ciel et la commande Tirer acceptent deux doigts en même temps. La consigne bilingue reste sous le champ de vol. Les soucoupes entrent en décalé. Les trois réponses sont visibles avant qu’un tir puisse compter. Une erreur affiche la traduction de la cible touchée et permet une nouvelle tentative. Un météore ou une bonne cible qui s’échappe coûte une vie.

La jauge du canon se recharge et impose une courte récupération après une longue rafale. Une capsule apparaît après deux bonnes interceptions, puis toutes les trois. Le vaisseau la ramasse au contact. Le ralenti divise par deux la vitesse des soucoupes et des météores pendant huit secondes. Le tir triple ajoute deux tirs défensifs pendant huit secondes. Le bouclier absorbe un impact de météore. Seul le tir central répond à la consigne. Le bilan et le suivi de classe distinguent les réponses linguistiques des actions de pilotage. Le vaisseau équipé du vestiaire apparaît au départ et en vol.

La compilation de production complète du site a abouti sur une copie locale avec les polices en cache. Le parcours invité de cette compilation a affiché la couverture, chargé les dessins, décollé et ouvert la pause dans Chromium. Les régressions et le contrôle TypeScript passent. Un essai de 175 sorties a parcouru 4 200 consignes sur les sept niveaux. Les essais sur Chromium et WebKit couvrent le clic, le tir maintenu, les capsules, la pause, les trois secteurs, la perte des vies, le bilan et le redécollage. Les formats vérifiés vont de 320 à 1 280 pixels, dont 667 en paysage. L’essai tactile a intercepté des cibles et récupéré le ralenti avec deux contacts simultanés. Le fichier HTML de 2,30 Mo s’exécute hors ligne. Les essais connecté et classe emploient des services simulés et le vaisseau Comète équipé a été vérifié. Le confort sur un téléphone physique et la mémorisation en classe restent à évaluer.

La consigne et la dernière paire anglais–français occupent deux lignes distinctes. La descente laisse davantage de temps pour les expressions longues, puis accélère de secteur en secteur. Un mot manqué revient dans une prochaine sortie du même niveau sur cet appareil et quitte la liste après deux reconnaissances en anglais du premier coup. Le bilan propose aussi de retrouver les mots à voix haute, traduction anglaise cachée et sans chronomètre. Les essais automatisés vérifient le délai de lecture et le rappel entre deux sorties.

## Le courrier des toits · Premier parcours jouable, 29 novembre

La branche `essai-courrier-des-toits` contient l’aperçu indépendant de Roofline Relay, révision jouable `c92d628`. L’alias Omega sert la patrouille de Lexicon Blaster, révision de documentation `eea0dca`. [Sources de la course](https://github.com/Paradoxollie/englishquest/tree/essai-courrier-des-toits/public/essais/roofline-relay) · [Version autonome sur ce poste](output/roofline-relay/Roofline-Relay.html) · [Présentation des 7 planches](output/roofline-relay/presentation/Le-Courrier-des-toits.pptx).

Maya traverse les toits, transporte un colis, choisit l’adresse indiquée dans une dépêche de Sam et assemble le reçu. Les 21 livraisons vont de A1 à B2+. Les trois décisions de chaque mission ont été vérifiées, ainsi que le saut, la collecte de timbres, la pause, les indices, le reçu et la rotation des missions. Les formats simulés couvrent 320 et 390 pixels en portrait, 667 et 844 en paysage et 1 070 sur ordinateur. La version autonome pèse environ 493 ko et s’exécute hors ligne. Sur l’aperçu hébergé, l’essai A2 a affiché la dépêche, lancé la course et ouvert la pause. Le prototype attend un essai sur téléphone physique et un rappel le lendemain en classe avec une adresse et un colis nouveaux.

## Lexicon Blaster · Salves bilingues, 29 novembre

La branche `lexicon-salves-bd` contient la nouvelle version de `/play/space-lex`. L’alias public Omega servait encore la révision `8a09f5a` pendant les essais. Pierre souhaite essayer le Blaster avant l’étude graphique de la course de côté, puis du jeu de lettres.

Un secteur travaille trois mots. Après six tirs dans les deux sens, l’élève restitue deux réponses en anglais. Les douze objets du niveau A1 pèsent ensemble 189 ko. Aux niveaux B2 et B2+, les phrases situent le sens à reconnaître et le rappel utilise une autre phrase. Une erreur signale les deux traductions et peut faire revenir le mot au secteur suivant. Le mode Arcade classique reste disponible depuis les réglages.

Une partie invitée complète sur l’aperçu Vercel a donné 210 points après une erreur de tir, un rappel réussi et une réponse révélée. Les essais de navigateur ont couvert 320 et 390 pixels en portrait, 667 en paysage et 1 280 sur ordinateur. Un contrôle vérifie les limites des cibles, leur taille tactile et la place des numéros devant les réponses longues. Les essais sur Chromium et WebKit couvrent aussi la pause et les commandes du mode classique. Les parcours connecté et de classe ont été exercés avec des services simulés. Aucun résultat d’élève n’a servi au test. Il reste à essayer le clavier sur un téléphone physique et à observer si les élèves retrouvent les mots le lendemain.

## Le Quai de givre · Essai de jeu indépendant, 29 novembre

Le [carnet et sa maquette jouable](output/etude-hillcrest-20261129/English-Quest-Quai-de-givre.html) réunissent l’examen du premier niveau des onze jeux de Hillcrest et trois propositions pour Omega. Dans Le Quai de givre, l’élève fait pivoter une jetée dessinée, brise la glace qui entoure l’objet décrit par Maya et indique à Sam où se trouve sa cloche. La cabine de bruitage prolonge le Cinéma des marées. Dernier service sur la jetée reprend l’ancienne idée de Pierre, Brew Your Words. Le catalogue public compte toujours neuf jeux. [Jeux d’Omega](https://englishquest-omega.vercel.app/play)

Le parcours de la maquette, les retours après erreur, l’ordre des deux cloches, la transmission finale et la rejouabilité ont été vérifiés localement. Les contrôles de rendu au format de la scène couvrent 296, 366 et 1 000 pixels de large. Il reste à essayer la prise en main sur un téléphone physique et à observer en classe si l’élève réemploie la préposition pour situer un objet sur une table.

## Chapitre 5 de l’Atlas · Le cinéma des marées, 28 novembre

La révision fonctionnelle est `3b965fc`. Le lien public vers la carte fonctionne pour un nouvel invité. Un joueur qui a terminé le refuge rejoint le cinéma avec « Reprendre l’aventure ». Sur l’ordinateur de Pierre, une [partie de lecture au début du chapitre 5](http://cinema.localhost:4332/) permet d’essayer les cinq escales directement. Elle utilise sa propre progression invitée. Son point d’entrée est `output/playwright/atlas-coast/ouvrir-le-cinema.cjs`. Le compte rendu du dernier essai sur l’alias public se trouve sur le poste dans `output/playwright/atlas-coast/verification-omega.md`.

Les escales 21 à 25 continuent le feu aperçu depuis le refuge. Tess projette des films sur la jetée. Sterne, un oiseau mécanique, transporte le message du dernier bateau. L’élève lit le programme du cinéma, démasque un monstre d’ombre, interroge Sam sur Tess, répond aux marins et leur écrit deux indications pour rentrer. Le carnet du chapitre suit neuf productions écrites. Les quatre premières escales tirent chacune trois questions dans trois familles. La cinquième demande un message original. Le site compte désormais 156 étapes pour 25 escales. [Chapitre 5 sur la carte](https://englishquest-omega.vercel.app/quest/atlas#atlas-chapitre-5) · [Notions, indices et suite vers 250](docs/PROGRESSION-ATLAS.md)

Les cinq planches et cinq gros plans pèsent ensemble 2,72 Mo. L’œil suit d’abord le récitatif, puis chaque bulle. Le volet du théâtre d’ombres se manipule au toucher et au clavier. L’écoute de *evening* reprend un enregistrement américain et possède un mode écrit. La base d’Omega accepte les escales jusqu’à 25. L’empreinte des sauvegardes existantes a été comparée avant et après la migration, brouillons compris. [Historique de la base](supabase/README.md)

En local, deux parcours automatisés en invité ont couvert les 156 étapes, de la première à la dernière. Les navigateurs utilisaient des écrans simulés de 320 et 1 366 pixels. Les 32 activités du nouveau chapitre ont également été terminées à 390 pixels sous WebKit en mode écrit. Une erreur d’accord et un message final incomplet ont chacun rouvert l’aide. Un compte fictif parti avec vingt escales terminées a repris au téléphone la phrase en cours d’écriture sur ordinateur, puis retrouvé la vingt-cinquième escale dans son suivi. Les données du compte de recette ont été retirées. Les captures du poste sont dans `output/playwright/atlas-coast/`. Pour l’essai en classe, observer en priorité si un débutant comprend à qui adresser *Do you…?* ou *Does she…?*, puis sait donner deux renseignements sur un autre lieu. La prochaine escale à écrire est la 26.

## Suivi des joueurs et limites de l’hébergement, 28 novembre 2026

La révision fonctionnelle `26d0958` ajoute « Suivi des joueurs » au tableau de bord administrateur. La recherche par pseudo ouvre une fiche avec les parties, les records par jeu et mode, les cours commencés, les quiz et les étapes de la BD. « À essayer ensuite » explique le choix du prochain cours ou jeu et y mène directement. Le joueur retrouve sa fiche dans son profil. Le professeur clique sur un pseudo dans sa classe. La fiche de classe montre les résultats datés depuis l’adhésion et les sauvegardes d’aventure actualisées depuis cette date. Quitter la classe en retire l’accès au professeur. Le bilan à copier omet le pseudo, l’adresse et le code. [Suivi des joueurs](https://englishquest-omega.vercel.app/dashboard/suivi)

Les anciens scores et la meilleure note de quiz connue restent disponibles sur le compte. Chaque nouvel essai conserve sa date, sa note et son cours, y compris en entraînement libre. Un seul repère de lecture suffit par compte et cours. La fiche lit les scores et les étapes de BD déjà enregistrés, à la demande. Une fiche individuelle concerne un compte. Les invités de classe ont leur bilan temporaire de dix jours. [Fonctionnement et droits](supabase/README.md)

Le 28 novembre, un élève et un professeur fictifs ont testé la version locale reliée à la base d’Omega. Le quiz libre du cours 35 a donné la même note dans le jeu, dans les deux fiches et dans la base. Deux temps à Flash Translation ont donné le bon record, et l’étape de BD a été retrouvée. À 390 pixels, le bilan tenait dans la largeur de l’écran. Le retrait de l’élève a fermé l’accès du professeur. Les données préparées pour cet essai ont été retirées. Les essais automatiques couvrent aussi deux classes indépendantes, les quiz refaits après une réussite, une nouvelle tentative d’enregistrement du même résultat et les activités antérieures à l’adhésion. Il reste à vérifier en classe si les élèves comprennent spontanément les conseils. [Essais](scripts/README.md)

Le compte gratuit Vercel avait signalé 100 % des 10 Go de stockage des versions déployées. Le 28 novembre, le tableau de l’équipe indiquait 1,22 Go sur 10 Go. Sur la période du 29 octobre au 28 novembre, le temps de calcul actif atteignait 2 h 22 sur 4 h et les appels de fonctions 329 105 sur un million. Ces chiffres couvrent toute l’équipe. La base des joueurs est hébergée chez Supabase. Sa taille mesurée après l’essai était d’environ 62,5 Mo pour 500 Mo inclus. Aucun changement d’abonnement. [Utilisation de l’équipe Vercel](https://vercel.com/paradoxollies-projects/~/usage) · [Stockage des versions](https://vercel.com/docs/deployment-storage) · [Mesure de la base Supabase](https://supabase.com/docs/guides/platform/database-size)

## Classements dans la barre du haut, 28 novembre

La révision fonctionnelle `4e65e3f` place « Classements » entre « Jeux » et « Collection ». Les six destinations sont visibles dès 320 pixels. Sous 420 pixels, le lien « Accueil » se trouve sous le nom English Quest et conduit à l’espace personnel du joueur connecté. Les cinq autres rubriques occupent la rangée suivante. Quand un jeu occupe l’écran du téléphone, « Quitter » fait réapparaître la barre. [Classements sur Omega](https://englishquest-omega.vercel.app/leaderboard)

Deux navigateurs ont servi à contrôler la barre sur la version locale de production, à vingt largeurs de 320 à 1 600 pixels. Le parcours invité couvre le menu au clavier et le retour de partie. Un compte élève temporaire a ouvert « Classements », s’est connecté et a retrouvé la ligue de la semaine, les records et son accueil personnel. Les affichages professeur et administrateur ont été simulés avec un pseudo long et des notifications. En classe, il reste à observer si les élèves trouvent spontanément leur classement sur leur propre téléphone. [Essais de navigation](scripts/README.md)

## Variété des six jeux, 28 novembre

| Jeu | Ancienne réserve | Nouvelle réserve jouable |
| --- | ---: | --- |
| Grammar Rush | 500 questions | 1 379 questions différentes, dont 600 phrases écrites pour le jeu et 279 exercices repris des cours. Chaque notion dispose de 26 à 28 questions. |
| Flash Translation et Flashback | 279 entrées partagées | 1 415 mots et expressions, dont 325 au premier niveau et 239 au dernier. Les cinq niveaux disposent chacun d’au moins 237 entrées. |
| Wordfall, mode vocabulaire | 965 traductions | 2 023 traductions, dont 485 au premier niveau. Les précisions sur le sens figurent à la fois sur le bloc et dans la correction. |
| Enigma Scroll | 1 231 mots à deviner | 1 530 cibles de quatre, cinq ou six lettres. Les 299 ajouts ont chacun une phrase d’exemple. |
| Lexicon Blaster | 1 136 mots distincts dans 25 familles | 1 860 mots et expressions distincts dans 31 familles. Le niveau guidé passe de 418 à 759 entrées dans 18 familles. Le jeu propose aussi 32 séries de synonymes. |

À l’entrée ordinaire de Grammar Rush, un invité tire ses questions parmi les 554 des deux premiers chapitres. Depuis un cours précis, le jeu intercale son entraînement ciblé. Dans une escale BD, il conserve les questions du récit. Les cinq listes de Grammar Rush sont des fichiers publics créés à la compilation. Les six jeux retiennent jusqu’à 96 identifiants de questions, de mots ou de thèmes déjà présentés dans l’onglet. Flashback répète volontairement certains mots d’une même manche. Lexicon repropose les cibles manquées après trois autres mots. Speed Verb propose 150 verbes. Pierre souhaite revenir ultérieurement sur Spell Strike et Echo Signal.

Les vérifications locales couvrent les choix et les corrigés, 300 tirages de Grammar Rush selon le chapitre et le cours ciblé, les 21 scénarios navigateur et le démarrage des neuf jeux dans une activité de classe simulée. Sur un écran simulé de 390 pixels, relancer chacun des six jeux dans le même onglet a renouvelé le premier mot, le premier thème ou la première question, même avec un tirage aléatoire identique. En décembre, faire rejouer les élèves à leur niveau et relever les formulations qui mériteraient une autre traduction acceptée. [Essais des jeux](scripts/README.md)

Dans la nouvelle famille « Musique » de Lexicon, le tir sur BELL près du bas de l’écran et le tir sur ONION ont donné chacun le retour attendu, à la souris à 1 366 pixels et au toucher simulé à 320 pixels.

**Publié et vérifié sur Omega le 28 novembre.** L’alias public a servi la révision `8bf746b`. Les six jeux ont été lancés en invité à 390 et 1 366 pixels. Sur chaque écran, une bonne réponse dans Grammar Rush a mené à une question du cours sélectionné. Les cinq fichiers publics correspondaient intégralement aux listes attendues de 276, 554, 824, 1 101 et 1 379 questions. Ces essais ont été exclus des compteurs de parties invitées. [Grammar Rush sur Omega](https://englishquest-omega.vercel.app/play/grammar-rush)

## Visibilité et relais enseignants, 25 novembre au soir

Les personnes qui cherchent une activité en français peuvent accéder directement aux neuf jeux, aux 50 cours et à la première BD. L’accueil explique les trois possibilités. Les titres des cours indiquent la notion à travailler, par exemple « Much ou many en anglais ? ». La leçon sur le prétérit permet d’ouvrir Speed Verb Challenge puis de retourner au tableau des cinq verbes. Le plan du site indique désormais 73 adresses publiques. La couverture et la première BD ont chacune leur adresse et leur illustration de partage. Les escales suivantes se débloquent dans le récit et sont exclues des résultats de recherche. [Jeux d’anglais](https://englishquest-omega.vercel.app/play) · [Cours d’anglais](https://englishquest-omega.vercel.app/tous-les-cours) · [Premier épisode](https://englishquest-omega.vercel.app/quest/atlas/1)

Les 73 adresses ont été ouvertes sans compte sur la version locale de production. Chaque page renvoie une adresse officielle, un titre et une description distincts. Les deux catalogues donnent accès aux 59 cours et jeux. En navigateur à 360 et 1 366 pixels, le parcours de l’accueil jusqu’à Lexicon Blaster, le cours sur les quantités, l’aller-retour entre le prétérit et son jeu et le premier dialogue de la BD ont été essayés. La reprise de la BD et les anciens favoris ont aussi été contrôlés à 390 et 1 366 pixels. [Essai de référencement](scripts/tests/public-search.cjs)

La version `4731c15` a été vérifiée sur l’alias de production. Les 20 scénarios des jeux ont réussi en local. Sur Omega, le contrôle a retrouvé les 73 adresses dans le plan, vérifié 12 pages représentatives et ouvert en navigateur mobile le jeu des verbes, le tableau du cours et la première bulle de Maya. Le 25 novembre, Google a confirmé la réception du plan mis à jour. À ce moment, son tableau affichait encore la lecture du 24 novembre, avec 72 pages découvertes. L’inspection de la première BD indiquait « Détectée, actuellement non indexée ». Google a refusé la demande d’indexation individuelle pour quota quotidien dépassé. La BD figure dans le plan reçu. Comparer les recherches et clics sans le nom English Quest à partir de la seconde quinzaine de décembre. [Plan public](https://englishquest-omega.vercel.app/sitemap.xml) · [Plan reçu par Google](https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Fenglishquest-omega.vercel.app%2F)

De minuit à 20 h, heure de Paris, le journal d’Omega donne 501 visites estimées dimanche 22, 285 lundi 23, 116 mardi 24 et 147 mercredi 25. Les pages individuelles de jeu ont été ouvertes respectivement 411, 439, 143 et 209 fois. Parmi les visites, 80, 9, 3 et 8 présentaient une provenance Facebook identifiable. Le regroupement des visites exclut celles qui ont ouvert le tableau d’administration et compte une nouvelle visite après 30 minutes d’interruption. À 20 h 35 mercredi, les nouveaux compteurs solo invités totalisaient 8 départs et 4 fins de partie depuis leur mise en service le matin. [Méthode de calcul](docs/FREQUENTATION-2026-11-23.md)

Avant ces changements, la propriété Google de l’alias public affichait 21 apparitions et 2 clics du 18 au 23 novembre. Dans sa lecture du 24 novembre, Google avait découvert 72 adresses dans le plan. Le rapport d’indexation global était encore en traitement. [Performances dans Search Console](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fenglishquest-omega.vercel.app%2F)

Pierre souhaite en priorité que des personnes découvrent English Quest en cherchant comment apprendre l’anglais gratuitement en jouant. Du 18 au 23 novembre, les 15 expressions visibles dans Google portaient sur la langue, par exemple « many ou much », « avoir preterit anglais » et « verbe avoir et être en anglais ». Elles affichaient toutes zéro clic. Les deux clics du rapport ont mené à l’accueil et leur expression de recherche reste inconnue. La page des jeux a enregistré une apparition. Lors d’un prochain bilan, relever les apparitions et les clics associés aux recherches de jeux, de vocabulaire et de verbes irréguliers, ainsi que les pages auxquelles ils mènent.

Trois autres groupes Facebook dont Pierre est membre écartent explicitement l’autopromotion, dont *Le coin boulot des profs d’anglais*. Pierre souhaite relire la proposition pour l’annuaire francophone La souris-web. Elle est en brouillon dans Gmail, avec l’accueil et la première BD. Le dépôt sur Enseignons.be requiert un compte. Pour les collègues qui souhaitent conserver un lien en établissement, le portail e-sidoc du CDI permet d’ajouter une fiche de site. Après un essai en classe, une autre piste pour la France est la soumission d’un scénario à l’académie en vue d’Édubase. [La souris-web](https://www.lasouris-web.org/lasouris/auteure.html) · [Partager sur Enseignons.be](https://www.enseignons.be/user/edit/0/) · [Manuel e-sidoc](https://ressources.solutionsdocumentaires.fr/manuels/esidocbackfront/college-lycee/module_9_6_1_1_print.htm) · [Circuit Édubase](https://eduscol.education.gouv.fr/6750/edubase-des-scenarios-pour-enseigner-avec-le-numerique)

La [fiche professeur du Robot du quai 7](output/diffusion/English-Quest-Le-robot-du-quai-7.pdf) est disponible sur le poste de Pierre. Elle propose douze minutes pour passer de la lecture de la BD à une présentation inventée en binôme. Le PDF d’une page, les deux liens et le code QR vers la première escale ont été vérifiés. La durée reste à essayer avec des élèves débutants.

## Classe sans inscription et suivi de fréquentation, 25 novembre

Dans sa classe, le professeur choisit la consigne « pseudo » ou « prénom », copie le lien élève ou projette le code. Depuis `/rejoindre`, l’élève rejoint le direct et les devoirs de cette classe. La participation est distincte d’un profil. L’élève peut quitter l’appareil ou se connecter à un compte. L’accès invité expire après quatre heures. Le nom affiché et les résultats aux devoirs restent consultables dix jours après l’entrée, le bilan du direct dix jours après la fin de la séance. Le professeur peut effacer une participation plus tôt. Le nettoyage horaire intervient à la minute 17. [Confidentialité](https://englishquest-omega.vercel.app/confidentialite#classe-invite)

Dans « Bilan des invités », chaque devoir indique les exercices réalisés sur le total du cours et les réponses justes parmi les exercices tentés. L’essai des 23 exercices du cours 1 a fait passer le devoir de « En cours » à « Devoir terminé ». Le total affiché au professeur a été comparé aux corrections vues sur l’appareil élève. Au 25 novembre, la taille de l’ensemble des bases du projet mesurée selon la méthode de Supabase était de 61,9 Mo. [Mesure du stockage](https://supabase.com/docs/guides/platform/database-size)

La dernière révision fonctionnelle vérifiée sur l’alias public Omega est `74d9681`. Sur deux navigateurs indépendants, l’élève a rejoint la classe depuis le lien avec un prénom demandé, repris son devoir à la deuxième question, puis terminé les 23 exercices. Un second essai a aussi vérifié le code saisi à la main. Grammar Rush s’est ouvert au départ donné par le professeur, une réponse est remontée, puis la manche a pris fin automatiquement à la durée choisie. Le podium et la réouverture du bilan depuis l’historique professeur ont été contrôlés. Quitter l’appareil a laissé le bilan au professeur. Son bouton d’effacement a ensuite retiré la participation et ses réponses. Deux autres professeurs fictifs, chacun avec son propre élève inscrit, ont retrouvé uniquement leurs codes, leurs devoirs et leur séance. Les données d’essai ont été retirées. L’essai en classe entière sur les téléphones réels reste à faire.

Les neuf jeux en solo affichent que le score d’un invité reste à l’écran. Les cours et la BD conservent des repères sur l’appareil. Le suivi durable et les récompenses des comptes sont indépendants du nettoyage. Dans le tableau de bord administrateur, les pages de jeux ouvertes et les parties invitées réellement lancées et terminées ont des colonnes distinctes. Une partie de Grammar Rush sur Omega a envoyé exactement un début et une fin, sans cookie, score ni identifiant. Les essais techniques sont écartés des compteurs. Les valeurs par jeu et par jour ont été vérifiées sur la base, dans une transaction d’essai annulée ensuite. Les compteurs de parties commencent le 25 novembre. Les réseaux distincts quotidiens peuvent regrouper plusieurs élèves.

Les totaux des 132 journées du journal jusqu’au 14 novembre inclus ont été comparés par date avant l’effacement progressif des détails. Les 32 482 pages vues, dont 4 725 ouvertures de jeux, restent comptabilisées après le retrait d’un premier lot de 6 113 lignes. Le nettoyage continue par lots de trois journées au maximum à chaque passage. Les cinq migrations du 25 novembre figurent dans l’historique de la base d’Omega. [Exploitation de la base](supabase/README.md)

## Chapitre 4 de l’Atlas et transition des parcours

**Le refuge des deux lunes** poursuit la carte d’Iris. Le joueur rencontre Pip au verger, aide June dans sa serre, prend des commandes pour un loir cuisinier, interroge les pilotes à la radio et prévient le refuge depuis un vélo suspendu. Chaque escale a une grande planche originale et un détail illustré. Les deux écoutes de mots reprennent les enregistrements américains de Spell Strike. À partir de l’escale 19, les bulles anglaises offrent une traduction que le joueur peut déplier.

Au 23 novembre, l’Atlas comptait **20 escales, 124 étapes, dont 32 nouvelles**. Sur la carte, « Mon carnet d’anglais » enregistre 11 objectifs à partir des réponses écrites corrigées. Le joueur utilise les sept pronoms sujets et apprend à articuler goûts, besoins, accords, questions et réponses. Les cours 3, 5 et 6 sont reliés aux escales du refuge. Les anciens chapitres proposent aussi des renvois ciblés vers les cours sur *be*, *have*, les questions et les possessifs. Le [plan de progression vers 250](docs/PROGRESSION-ATLAS.md) détaille ce qui a été réussi dans une situation précise, ce qui devra revenir et les tâches de communication à construire.

La version jouable `0a2015f` a été publiée sur Omega le 23 novembre. Sur l’adresse publique, un invité a terminé les **124 étapes**, du quai 7 à la traversée de Pip, sur un écran tactile simulé de 390 pixels. Le journal a montré successivement 1, 15 puis 20 escales terminées. Les entrées Aventure et Cours, les anciens favoris et la reprise ont été vérifiés à 390 et à 1 366 pixels. Un compte de test préparé avec les quinze premières escales validées a repris la même bulle du refuge dans un deuxième navigateur, validé le dernier message de l’escale 20 et retrouvé ses onze objectifs. Le compte a été retiré après l’essai.

En local, les 32 étapes du refuge ont aussi été terminées en mode écrit à 320 pixels sur WebKit. Côté cours, le test de niveau conduit à la mission 11 après un premier chapitre réussi et un second échoué. La carte et la bibliothèque retrouvent cette mission après rechargement. Le quiz du cours 1 accepte aussi bien *has got* que *’s got* pour compléter « She ___ blue eyes ». La [migration du chapitre](supabase/migrations/20261123201128_atlas_refuge_chapter.sql) est appliquée sur la base d’Omega. La borne 20, les droits privés et la conservation des points de reprise existants y ont été vérifiés. La suite de ce signal est désormais jouable dans le chapitre 5. L’essai avec de vrais débutants et sur un téléphone physique reste à faire.

Sur le poste de Pierre, [ouvrir directement le refuge](http://refuge.localhost:4320/). Ce raccourci utilise une partie de démonstration locale arrivée au chapitre 4 et conserve ensuite la progression dans le même navigateur. L’entrée locale et ses contrôles se trouvent dans `output/playwright/atlas-refuge/`, le lecteur du projet sur le port 4319.

## Essai de BD animée sur le poste de Pierre, 23 novembre 2026

Pierre souhaite retrouver le trait de la BD et voir des éléments dessinés sortir de la case. Dans **Le héron de minuit**, un héron de cuivre bat des ailes devant Maya et Sam, franchit le cadre de la galerie, puis perd une plume que le lecteur peut ramasser sous la verrière. Deux planches de l’Atlas et trois poses dessinées de l’oiseau portent une courte activité sur l’expression *out of*. Le récit avance au clic ou au toucher. Les lecteurs qui réduisent les animations passent d’une pose à la suivante à leur rythme.

Ouvrir [la planche autonome](output/essai-atlas-bd/apercu/index.html) ou [regarder les huit secondes d’animation](output/essai-atlas-bd/apercu/le-heron-de-minuit.mp4). La lecture fonctionne hors connexion. Le lecteur retrouve sa dernière étape dans le même navigateur. Le parcours complet, le retour après erreur, le ramassage dans la marge et la reprise ont été contrôlés sur ordinateur et en formats tactiles simulés de 320 et 390 pixels. L’essai sur un téléphone physique et le choix artistique de Pierre restent ouverts. Les sources et les contrôles sont dans `output/essai-atlas-bd/`, dossier local ignoré par Git. L’application Omega garde sa version publiée.

## Aperçu de l’horloge sur le poste de Pierre, 23 novembre 2026

L’essai **Le musée après minuit** se trouve dans `output/essai-atlas-3d/apercu/index.html`. Ce fichier autonome s’ouvre dans un navigateur, même hors connexion. Une couverture à feuilleter conduit à une petite leçon sur *behind* avec une horloge manipulable en Three.js. La progression est conservée dans le navigateur de l’essai. Les sources locales et les contrôles sont dans le dossier parent.

La version française a été parcourue jusqu’à la réponse finale à la souris, au clavier et avec un toucher simulé. Huit vues illustrées prennent le relais sur les appareils dépourvus de rendu 3D. La prochaine décision appartient à Pierre, après essai visuel et éventuellement sur un téléphone physique. L’aperçu reste local.

## Ce qu’un visiteur trouve aujourd’hui

| Entrée | Parcours réellement proposé |
| --- | --- |
| Accueil et Jeux | Le site se découvre sans inscription. Neuf jeux sur `/play`, un accès court via `/essayer`. Un compte permet notamment de conserver les scores, de gagner de l’or et de personnaliser son profil. |
| Cours | `/tous-les-cours` donne accès aux 50 cours individuellement. `/tous-les-cours/parcours` reprend leur carte de cinq chapitres, d’A1 à B1+. Un cours guidé se valide par lecture et quiz à 80 %. L’entraînement complémentaire donne une autre occasion de réutiliser la notion. Le positionnement permet de rejoindre le chapitre adapté. |
| Aventure | `/quest` et `/quest/atlas` ouvrent les **25 escales en cinq chapitres**. « L’histoire jusqu’ici » permet de relire les événements des escales terminées. Les favoris de la BD comme `/quest/atlas#atlas-chapitre-5` ouvrent la bonne section. Les anciens favoris `/quest#chapitre-1` à `#chapitre-5` et `#mission-courante` rejoignent leur emplacement dans le parcours guidé. Chaque parcours conserve sa propre progression. |
| Collection | Quatre albums, 27 pièces au catalogue issu de la refonte, dont 12 personnages. Portrait pour le classement, silhouette pour l’essayage. Les achats historiques sont repris. Le vestiaire permet aussi de viser des vaisseaux, des décors et des titres. |
| Professeurs | `/profs` présente le fonctionnement et `/teachers` donne accès aux classes du professeur. Il peut projeter le code ou copier le lien élève, donner des devoirs et lancer un direct. Depuis `/rejoindre`, un élève peut participer avec un pseudo ou son prénom et consulter le travail de cette classe. Se connecter à son compte permet aussi un suivi personnel durable. |
| Administration et contact | Le gestionnaire garde l’administration. Le bouton **Admin** sur téléphone devient **Tableau de bord** sur un écran assez large. **Profs / Espace prof** ouvre les outils d’un professeur. Les réponses aux demandes arrivent dans **Messages** pour les comptes et sur un lien de suivi pour les invités. |

Les neuf jeux sont Enigma Scroll, Lexicon Blaster, Speed Verb Challenge, Wordfall, Flash Translation, Grammar Rush, Flashback, Spell Strike et Echo Signal. Lexicon Blaster conserve l’adresse historique `/play/space-lex`. Les deux derniers de la liste travaillent principalement l’écoute. [Catalogue des jeux](lib/games/config.ts)

## Les derniers changements vérifiés

| Date | Ce qui a été livré et essayé |
| --- | --- |
| 18–20 novembre | Révision des 50 cours et des neuf jeux, enregistrements américains de Spell Strike et Echo Signal, albums et personnages, reprise des acquis invités. La première vague de Lexicon Blaster explore sa famille de mots. Les mots manqués peuvent revenir plus tard. [Relecture pédagogique](RELECTURE-50-COURS-2026-11-18.md) |
| 21 novembre | Accès limités aux classes du professeur et séances synchronisées. Le professeur choisit l’ordre et la durée des jeux ou cours. Les appareils suivent la même horloge, le professeur voit les réponses, puis le podium révèle les places 3, 2, 1. Reconnexion et séance à trente élèves simulés testées. [Base et essais](supabase/README.md) |
| 22 novembre | Le cours 1 précise ce que la phrase à trous attend avec *has got*. La correction commune a été contrôlée en solo et en classe. Les 15 escales de l’Atlas ont été parcourues à 390 et 1 366 pixels. Reprise en invité après fermeture et entre deux navigateurs connectés vérifiée. L’Atlas est disponible au public à titre d’essai. |
| 22 novembre | Dans Lexicon Blaster, le clic et le toucher sélectionnent le mot visé, même près du bas de l’écran. Essai public au clavier, à la souris et en format téléphone. Le retour initial d’une enseignante est traité en `c27949f`. |
| 23 novembre | Les échanges privés accueillent plusieurs réponses successives. Les cinq anciennes réponses ont été conservées. La barre principale présente Accueil, Aventure, Cours, Jeux et Collection à partir de 320 pixels. Le gestionnaire a pu ouvrir le tableau de bord depuis le petit écran. Le jeu Wordfall rend l’espace au plateau pendant une partie puis restitue la navigation à la sortie. |
| 24 novembre | Sur Omega, deux nouveaux comptes professeur ont chacun créé une « 4e B ». Chacun a retrouvé son propre code, son élève et son devoir après rechargement. Ouvrir la salle d’attente de la première classe a laissé la seconde sur sa page de préparation. Les règles de la base et le cas d’un ancien élève devenu professeur ont aussi été vérifiés. Les comptes et les classes d’essai ont été retirés. Pierre peut reconnaître les comptes qui doivent garder la vue générale dans [Gestion des utilisateurs](https://englishquest-omega.vercel.app/dashboard/users). |

## Pédagogie et direction de l’Atlas

Les quatre arcs sont **Le premier itinéraire** (1–5), **Le courrier de l’île invisible** (6–10), **Le musée après minuit** (11–15) et **Le refuge des deux lunes** (16–20). Pour continuer vers les **250 escales** visées, reprendre au feu inconnu aperçu à la fin de la traversée. Écrire le lien entre la dernière découverte et le départ suivant, et conserver des occasions de réemployer les apprentissages dans des situations nouvelles. [Catalogue des escales](lib/adventure/catalog.ts)

- Garder **Découvrir**, **S’entraîner**, **Mission finale** comme repères. Partir d’une situation compréhensible, dévoiler une bulle ou une action à la fois, retirer l’explication pendant la question et offrir une aide après une erreur. La sortie et la reprise exacte doivent rester faciles à retrouver.
- Commencer en français pour les consignes, avec des activités en anglais. Passer peu à peu à des consignes anglaises. Introduire le sens et les exemples avant de demander un réemploi personnel. Faire revenir les bases, dont le sujet et le verbe, avant d’accroître la difficulté.
- Varier les gestes et les buts entre chapitres. Prévoir de la lecture, de l’écoute ciblée, de l’écriture, des essais avec correction et des quiz dont les questions et les réponses changent d’ordre. L’expression orale enregistrée reste une piste ultérieure.
- Garder Maya et Sam reconnaissables, avec des tenues adaptées à l’univers. Viser une BD de super-héros plaisante aussi aux adolescents et aux adultes, avec plusieurs images utiles par escale. Placer les clins d’œil à la pop culture dans l’action, les décors ou les dialogues, avec des créations originales. Examiner les mains, les reflets et les objets tenus dans le cadrage réellement affiché sur téléphone.
- La progression invitée reste sur l’appareil. À la connexion, le joueur peut reprendre ses étapes invitées. Le compte permet ensuite de continuer ailleurs. Tester aussi un changement de compte sur un appareil partagé. Les cours HTML complets conçus pour les professeurs dans le dossier de production de cours constituent un projet distinct.

## Ce qui mérite le prochain essai

1. **Une vraie classe en décembre.** Faire essayer un jeu, une leçon et une séance synchronisée sur les téléphones des élèves. Relever où ils hésitent, s’ils comprennent comment quitter et reprendre, et si le tir de Lexicon atteint le mot qu’ils pensent avoir choisi. Le test de trente participants simulés laisse ouverte la question du Wi-Fi, des appareils et du volume réel sur les offres gratuites.
2. **Écoute et compréhension.** Sur un iPhone physique et un téléphone Android, essayer une salutation de l’Atlas, puis une manche de Spell Strike et d’Echo Signal. Écouter le naturel des mots et dialogues américains. Sur WebKit Windows, la lecture intégrée de l’Atlas a parfois bloqué. L’accès à l’enregistrement original et le mode écrit ont été testés. Un changement de voix se juge d’abord sur un extrait court.
3. **Cours et aventure.** Poursuivre la relecture des réponses acceptables, des consignes et du contraste au fil des vrais retours. Les 1 150 exercices ont eu des contrôles automatiques, et les textes des 50 cours ont été relus. Pour essayer le chapitre du refuge, demander quelques jours plus tard à un débutant de proposer un autre aliment et de transmettre un nouveau besoin. Observer ce qu’il sait formuler seul. Préparer ensuite les escales 21 à 25 à partir de ces observations et du carnet pédagogique.
4. **Fréquentation.** Observer sur plusieurs jours les parties invitées lancées et terminées. Comparer séparément les pages de jeu ouvertes et les scores déposés sur les comptes. Les anciennes pages vues restent disponibles par jour. [Comparaison et méthode](docs/FREQUENTATION-2026-11-23.md)
5. **Demandes d’accès prof.** Une invitation individuelle à créer un compte et à écrire une fois connectée a déjà été envoyée pour une demande concernant deux classes. L’envoi est confirmé, la lecture reste inconnue. À réception du retour, rattacher la bonne demande au bon compte et accorder le rôle professeur. Le site affiche les réponses dans Messages ou sur le suivi invité. Il n’envoie actuellement aucun e-mail automatique de réponse. L’autorisation exceptionnelle d’expédition personnelle concernait uniquement ce premier contact.
6. **Diffusion et confidentialité.** Des enseignants ont répondu favorablement dans les groupes Facebook. Présenter le site entier, gratuit, avec inscription facultative, et solliciter le retour des enseignants et des élèves. Les deux propositions aux médias éducatifs étaient destinées à la relecture. Les fichiers de diffusion et le crédit musical de *Hot Swing* se trouvent localement dans `output/diffusion/`. L’alias Omega possède une validation Search Console. Le premier passage horaire du nettoyage a réussi. L’établissement et son délégué à la protection des données accompagnent l’usage en classe.

Deux retours précis à garder pour le prochain essai : la présentation des aiguillages de l’escale 9, **Le rail des lucioles**, a déplu à Pierre, et il avait entendu une déformation de *hello* à la première escale. Rejouer le passage et réécouter le fichier sur téléphone aidera à localiser le défaut. Pour l’autre ancien fil invité, la remise initiale du lien reste à confirmer.

## Exploitation et dossiers

| Pour reprendre | Source |
| --- | --- |
| Lancer le site et retrouver les routes | [README](README.md), [scripts et essais](scripts/README.md) |
| Jeux, cours classiques et décisions éditoriales | [Audit des neuf jeux](AUDIT-JEUX-2026-11-16.md), [relecture des 50 cours](RELECTURE-50-COURS-2026-11-18.md), [idées de futurs jeux](IDEES-DE-JEUX-RETROUVEES.md) |
| Comprendre les décisions antérieures | [Audit du 15 novembre](AUDIT-2026-11-15.md), [bilan du 18](BILAN-2026-11-18.md), [bilan du 19](BILAN-2026-11-19.md), [plan de travail](PLAN-AMELIORATION.md) |
| Données, droits et messages | [Base et migrations](supabase/README.md), [règles de confidentialité](.cursor/rules/security-and-rgpd.md) |
| Historique des opérations anciennes | [Index des anciennes procédures](docs/archive/README.md), [audit du 13 octobre](AUDIT-JEUX-2026-10-13.md) |
| Sources des médias et essais | [Audio des jeux](public/audio/README.md), [illustrations de l’Atlas](public/art/passage), [tests automatisés](scripts/tests) |

Les captures de recette, les vidéos de diffusion, le journal détaillé `progress.md` et les sauvegardes sous `output/` restent consultables dans ce dossier de travail local. Une copie neuve du dépôt peut en être dépourvue. Le présent point de reprise contient les décisions nécessaires au prochain chat. Les URL de suivi privées, codes de classe, coordonnées et clés d’accès restent hors de ces notes. L’exploitation reste sur les offres gratuites.

Lors de la passation du 23, la suite locale `npm test` est passée, y compris les contrôles de droits, de séance à trente participants simulés et de podium. Le contrôle audio a retrouvé les 150 mots, 150 phrases et 40 messages attendus. Les deux requêtes du bilan ont été rejouées telles qu’elles sont écrites. Les 48 valeurs du tableau et les liens locaux des 37 documents du projet ont été vérifiés.

Quatre fichiers Markdown sous `output/` servent de pièces datées. Le dossier `backups/` garde l’état avant les migrations du 15. Sous `playwright/`, `audit-omega-20261119/jeux/bilan-jeux.md` et `polish-2026-11-18/jeux/progress.md` gardent les constats de recette d’origine. `lexicon-visee/next-generated-agent-rules.md` est une trace générée par l’outillage. Les consignes applicables au prochain chat sont dans le [guide de reprise du dépôt](AGENTS.md).
