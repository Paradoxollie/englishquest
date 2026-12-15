# Scripts

## Essais utilisés pour la version Omega de novembre 2026

Exécuter les commandes depuis la racine du dépôt. `npm test` lance les régressions locales, y compris les contrôles PostgreSQL en mémoire. `npm run lint`, `npx tsc --noEmit` et `npm run build` vérifient le code et sa compilation. Pour tester le parcours visible, démarrer le serveur local puis lancer les essais navigateur qui correspondent à la modification. [Guide de démarrage](../README.md)

| Sujet | Essai ou point d’entrée |
| --- | --- |
| Accueils des douze jeux et récompenses | `node scripts/tests/game-launch-browser.cjs http://127.0.0.1:3000 --classroom` vérifie les cartes et boutons de réglage, l’ouverture des règles au clavier, le plein écran, le retour au menu et les récompenses en invité sur ordinateur et téléphone. Le test vérifie aussi le départ au signal du professeur. `GAME_LAUNCH_SHOTS` permet de conserver les captures. |
| Inkbound Arena | `node scripts/tests/inkbound-site-browser.cjs http://127.0.0.1:3000` joue les cinq actes en invité sur mobile. L’option `--disposable` vérifie aussi une victoire et une défaite sur un compte temporaire, le renvoi après interruption, le solde, les classements et la suppression du compte dans le projet Supabase configuré. |
| Suivi individuel des joueurs | `node scripts/tests/learning-report-postgres.cjs` vérifie les notes successives, le record conservé après un échec, l’entraînement libre, le positionnement, les doublons, la pagination, les dates d’adhésion et le retrait d’un élève. Dans le navigateur, terminer un quiz connecté, ouvrir « Voir mon suivi », puis retrouver la même note depuis le pseudo dans la classe. Le bilan à copier doit omettre le pseudo, l’adresse et le code. |
| Barre du haut et classements | Le scénario `rankings-visible-in-header-and-return-after-game` du [test navigateur](tests/browser-games-audit.cjs) contrôle que les six rubriques tiennent à l’écran et que le lien vers les classements conserve sa destination après une partie et sur les formulaires de connexion et d’inscription. |
| Pages proposées aux moteurs de recherche | `node scripts/tests/public-search.cjs http://127.0.0.1:3000` vérifie les titres, les descriptions, les adresses publiques et les liens vers les activités. Ajouter `--sample` pour un contrôle court sur Omega. |
| Onze jeux, écrans de jeu et validation des scores | `npm run test:browser -- http://127.0.0.1:3000`, [partie, compte et classement de Word Run](tests/word-run-site-browser.cjs), [partie et classement d’Inkbound Arena](tests/inkbound-site-browser.cjs), [règles des jeux de chute et de tir](tests/falling-games-regression.cjs), [validation des scores](tests/score-plausibility-regression.cjs) |
| Variété des parties | Le scénario navigateur `six-games-fresh-openings-same-phone` vérifie les cinq listes de Grammar Rush et deux départs par jeu dans le même onglet. Les [contrôles de vocabulaire](tests/round-games-regression.cjs) vérifient les niveaux, les choix proposés et les équivalents admis. |
| Exercices et quiz | [Vérification des corrigés](tests/exercise-invariants.cjs), [questions des cours](tests/course-question-invariants.cjs), [interactions du quiz](tests/quiz-interaction-regression.cjs) |
| Atlas et positionnement en invité | [Règles des escales](tests/atlas-regression.cjs), [parcours de la carte](tests/atlas-trial-browser.cjs), [reprise du positionnement](tests/guest-placement-browser.cjs) |
| Chapitre 5 de la BD | Le test des escales rejoue les 25 aventures et vérifie aussi la conservation d’un ancien brouillon, les neuf objectifs écrits du cinéma, les formes pleines et contractées, et le message final incomplet ou erroné. Le test de la carte ouvre le favori du chapitre 5 à deux largeurs et vérifie l’accès séquentiel d’un nouvel invité. |
| Professeurs et podium | [Isolation des classes](tests/class-visibility-postgres.cjs), [séance synchronisée](tests/live-class-postgres.cjs), [podium](tests/live-ceremony.cjs), [activités dans le navigateur](tests/live-activities-browser.cjs) |
| Participation temporaire et fréquentation | [Expiration à quatre heures, effacement à dix jours, conservation des comptes et des totaux quotidiens](tests/guest-retention-postgres.cjs). Le test de séance ci-dessus couvre aussi un invité, ses devoirs et le renouvellement du code. |
| Messages, or et inventaire | [Fil privé et accusés](tests/contact-followups-postgres.cjs), [albums](tests/collection-shop-postgres.cjs), [personnages](tests/character-roster-postgres.cjs) |
| Voix de jeu | `npm run audio:restore`, puis `node scripts/audit-audio-coverage.cjs --check`. Le [test navigateur](tests/browser-recordings.cjs) lit les pistes sur Chromium et WebKit. Il accepte l’origine du serveur local ou l’adresse publique d’Omega. Le scénario de l’Atlas utilise un serveur local de test. [Enregistrements](../public/audio/README.md) |

Les captures et journaux du poste sont dans `output/playwright/`, en particulier `navigation-omega`, `atlas-omega`, `atlas-coast`, `lexicon-visee` et `suivi-contact`. Les essais automatisés de classe utilisent des données fictives. L’écoute en salle, le tactile sur iPhone physique et le comportement d’un groupe réel sont des essais humains à part. [État des essais](../REPRISE.md)

## Vidéos des cours

1. Utiliser la chaîne [English Quest](https://www.youtube.com/@EnglishQuestFR). Avant un nouvel import, chercher le cours dans les vidéos, les Shorts et les brouillons de Studio. Conserver les liens déjà publiés. Ranger le cours, la révision puis le défi vertical dans la playlist du niveau. Vérifier les sous-titres avec minutage, les chapitres, la visibilité publique, l’intégration et le lien vers la bonne leçon.
2. Ajouter les trois vidéos au [catalogue](../lib/courses/lesson-videos.ts) avec l’identifiant permanent de l’adresse. Le cours 2 sur le présent simple garde la clé 3 et le cours 3 sur le présent continu la clé 2. Les durées affichées par Studio et les débuts de chapitre sont en secondes. Les couvertures WebP 640 × 360 vont dans `public/art/cours`. Les fichiers vidéo restent hors du dépôt.
3. Lancer `node scripts/tests/lesson-videos.cjs`. Pour vérifier le présent continu avec le serveur local et les métadonnées publiques de YouTube, lancer `node scripts/tests/lesson-videos.cjs --public 2 http://127.0.0.1:3000`. Après déploiement, lancer `node scripts/tests/lesson-videos.cjs --public 2` en utilisant toujours l’identifiant du lien.
4. Sur ordinateur et téléphone, tester le choix vidéo ou texte, le refus, un chapitre, les trois formats et le retour au quiz. Le lecteur ne se charge qu’après accord. La lecture reste manuelle. Vérifier la révision Vercel sur l’alias public.

## update-word-lists.js

Script pour télécharger et mettre à jour automatiquement les listes de mots depuis des sources libres de droits.

### Sources utilisées (toutes libres de droits)

1. **dwyl/english-words** (Public Domain)
   - Grande liste de mots anglais
   - URL: https://github.com/dwyl/english-words

2. **google-10000-english** (MIT License)
   - Top 10,000 mots anglais les plus communs
   - Déjà filtré pour exclure les gros mots
   - URL: https://github.com/first20hours/google-10000-english

3. **SCOWL** (Public Domain)
   - Listes de mots orientées correcteur orthographique
   - URL: https://github.com/en-wl/wordlist

### Utilisation

```bash
npm run update-word-lists
```

ou

```bash
node scripts/update-word-lists.js
```

### Fonctionnement

1. **Télécharge** les listes depuis les sources GitHub (fichiers texte bruts)
2. **Filtre** les mots :
   - Longueur entre 4 et 6 lettres
   - Uniquement des lettres (A-Z)
   - Exclut les mots inappropriés (depuis `inappropriate-words.txt`)
3. Regroupe les propositions par longueur, puis y ajoute chaque cible du [catalogue pédagogique relu](../lib/games/enigma-scroll-targets.ts). Le mot secret, sa traduction et son niveau se choisissent dans ce catalogue.
4. Écrit trois tableaux de mots dans `public/data/enigma-guesses-4.json`, `enigma-guesses-5.json` et `enigma-guesses-6.json`. Le jeu charge celui de la longueur en cours.

### Personnalisation

#### Ajouter des sources

Éditez `scripts/update-word-lists.js` et ajoutez dans `WORD_LIST_SOURCES` :

```javascript
{
  name: 'ma-source',
  url: 'https://example.com/words.txt',
  description: 'Description de la source'
}
```

#### Filtrer des mots inappropriés

Éditez `lib/games/words/inappropriate-words.txt` et ajoutez un mot par ligne :

```
WORD1
WORD2
...
```

#### Changer les longueurs de mots

Le générateur, le chargeur du jeu et le catalogue prévoient 4, 5 et 6 lettres. Une nouvelle longueur implique d’adapter ces trois endroits et de vérifier une partie de bout en bout.

### Mise à jour automatique

Pour automatiser les mises à jour, vous pouvez :

1. **Ajouter un cron job** (Linux/Mac) :
   ```bash
   # Mettre à jour tous les lundis à 2h du matin
   0 2 * * 1 cd /path/to/project && npm run update-word-lists
   ```

2. **GitHub Actions** : Créer un workflow qui met à jour les listes périodiquement

3. **Script de build** : Intégrer dans votre processus de déploiement

### Notes

- Les listes sont téléchargées depuis GitHub (fichiers bruts)
- Tous les mots sont normalisés en MAJUSCULES
- Les doublons sont automatiquement supprimés
- Les mots sont triés alphabétiquement
- Le script affiche les nombres de cibles et de propositions dans le terminal. Les fichiers JSON contiennent les mots.

