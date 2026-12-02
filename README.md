# English Quest

Site gratuit d'apprentissage de l'anglais par le jeu, créé par Pierre Marienne, professeur
d'anglais. Parcours de 70 cours illustrés de A1 à B2+, quiz, jeux, progression par XP et or,
quatre albums illustrés, douze personnages à collectionner et classements. L’Atlas des
passages compte 25 escales en BD dans cette version du projet. L’espace professeur permet de donner des devoirs
et de lancer une séance synchronisée sur les téléphones de sa classe. Les élèves peuvent utiliser un code
et un pseudo ou un prénom, sans inscription. Le professeur retrouve le bilan pendant dix jours.

[Ouvrir le site public](https://englishquest-omega.vercel.app) · [Reprendre le projet dans une autre conversation](REPRISE.md) · [Bilan de fréquentation des 22 et 23 novembre](docs/FREQUENTATION-2026-11-23.md)

La [fiche de mise en ligne d’Inkbound Arena](docs/INKBOUND-ARENA-2026-11-29.md) donne le barème, le fonctionnement des classements et les résultats des essais sur le site publié.

**Aventure** suit Maya et Sam jusqu’au cinquième chapitre, **Le cinéma des marées**. Le journal restitue l’histoire des escales terminées. Les carnets des chapitres 4 et 5 montrent les objectifs écrits réussis. **Cours** propose une bibliothèque par notion et une carte guidée de sept chapitres. Chacune des 70 missions contient un article du journal du lycée, une activité à écouter ou à lire, deux modèles de production et un quiz. Les 68 scènes orales et les cinq extraits de prononciation sont répartis entre les cours sans doublon. Le mode « Lire sans son » conserve le choix de l’élève et les mêmes règles de validation. [Ouvrir l’épopée](https://englishquest-omega.vercel.app/quest/atlas) · [Ouvrir le parcours guidé](https://englishquest-omega.vercel.app/tous-les-cours/parcours) · [Progression pédagogique vers 250 escales](docs/PROGRESSION-ATLAS.md)

## Pile technique

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- Supabase : authentification, base Postgres, stockage
- Hébergement Vercel

## Démarrer en local

```bash
npm install
cp .env.example .env.local   # puis renseigner les clés Supabase
npm run dev                  # http://localhost:3000
```

Variables attendues dans `.env.local` :

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (serveur uniquement, jamais exposée au navigateur)
- `NEXT_PUBLIC_SITE_URL` (optionnelle, URL publique du site)

## Vérifier avant de déployer

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Les contrôles de régression des jeux, des récompenses, des quiz et des niveaux :

```bash
npm test
npm run test:browser -- http://127.0.0.1:3000
```

`npm test` fonctionne hors ligne, sans toucher aux comptes ni envoyer d'e-mail.
Le contrôle navigateur utilise Playwright installé localement (ou son cache npm),
avec `PLAYWRIGHT_MODULE` et `PLAYWRIGHT_EXECUTABLE_PATH` si nécessaire. Il joue
en invité et enregistre ses captures dans `output/playwright/audit-2026-10-13/`.

## Structure

| Dossier | Contenu |
| --- | --- |
| `app/` | Pages et actions serveur (App Router). `(public)` = accès libre, `(protected)` = connexion requise |
| `app/play/<jeu>/` | Interface de chaque jeu, soumission des scores, classements |
| `app/cours/[id]/` | Affichage d'un cours et validation de mission |
| `components/` | Navigation selon le rôle, cours, quiz, BD, séances en direct, vestiaire et composants de base |
| `lib/adventure/` | Escales, scènes, bulles, activités, quiz et reprise de l’Atlas |
| `lib/classes/`, `lib/contact/` | Gestion de classe et séances synchronisées, suivi privé des demandes |
| `lib/courses/` | Les 70 cours, lectures, scénarios d’écoute, catalogue, métadonnées, progression et missions |
| `lib/games/` | Moteurs de jeu (logique pure, testable) et listes de mots |
| `lib/profile/` | XP, niveaux, récompenses, défi du jour |
| `lib/shop/` | Albums, progression du vestiaire et prochains objectifs |
| `lib/supabase/` | Clients Supabase navigateur, serveur et admin |
| `supabase/migrations/` | Scripts SQL à exécuter, dans l'ordre |
| `supabase/archive/` | Scripts historiques, déjà exécutés, à ne pas relancer |
| `docs/archive/` | Anciennes notes de dépannage |
| `scripts/` | Tests, maintenance des listes de mots, contrôle de l’audio et préparation des visuels |

## Ajouter un cours

1. Créer `lib/courses/list/courseN.tsx` sur le modèle d'un cours existant (titre, objectif,
   sections, quiz de 10 questions).
2. L'enregistrer dans `lib/courses/lessons.tsx` et dans le catalogue `lib/courses/data.ts`.

## Ajouter du vocabulaire

Les cinq niveaux de vocabulaire correspondent à A1, A2, A2+, B1 et B1+, voir
`lib/games/levels.ts`. Un joueur connecté joue au niveau de son chapitre en cours ; un
invité choisit son niveau (Débutant par défaut). Les jeux tirent environ 70 % des mots au
niveau du joueur et 30 % au niveau inférieur.

- Flash Translation et Flashback : `lib/games/flashTranslation.ts` (`VOCABULARY` : mot
  français, réponse anglaise, trois distracteurs jamais acceptables, niveau)
- Wordfall : `lib/games/words/wordfall-words.json` (`manualWords.translations`,
  `manualWords.levels`, `expressions`)
- Enigma Scroll : `lib/games/enigma-scroll-targets.ts` (mots à deviner avec traduction et
  niveau) ; les propositions acceptées sont dans `public/data/enigma-guesses-4.json`, `-5`,
  `-6`, chargées à la demande (`node scripts/update-word-lists.js` pour les régénérer)
- Lexicon Blaster : `lib/games/space-lex-families.ts` contient les familles ; `lib/games/spaceLexShooter.ts` organise les tirages, les synonymes et les reprises.
- Speed Verb Challenge : `lib/games/speed-verb-challenge.ts` (`VERBS`)

## Sessions de partie et scores

Dans [Inkbound Arena](https://englishquest-omega.vercel.app/play/inkbound-arena), les invités peuvent jouer les trois parcours. Un compte permet d’inscrire un résultat dans le classement du niveau choisi et de recevoir les gains de la partie. Une victoire complète vaut 15, 25 ou 39 XP et 1, 2 ou 3 pièces. Les cinq premières parties d’arène terminées dans la journée de Paris comptent à plein tarif, tous niveaux confondus. Ensuite, les XP passent au quart et l’or reprend le lendemain. Le classement conserve le meilleur score de chaque joueur à chaque difficulté. [Classements](https://englishquest-omega.vercel.app/leaderboard?game=inkbound-arena)

Un joueur connecté ouvre une session côté serveur au lancement de chaque partie
(`lib/games/game-session-server.ts`, table `game_sessions`). L'action de score exige cette
session, une seule fois, avec une durée compatible avec l'horloge du serveur, et un score
plausible pour cette durée (`lib/games/score-plausibility.ts`). Les invités n'envoient
aucun score.

## Règles du projet

- Le site est gratuit et sans publicité. Les activités individuelles s’essaient en invité.
  Un compte est nécessaire pour le suivi entre appareils et pour rejoindre une classe.
- Aucune image envoyée par un utilisateur n'est affichée sans validation.
- Toute modification de la base passe par un fichier dans `supabase/migrations/`.
- Le texte du site est en français, avec ses accents.
