# Soundcaster · Visuels et musique

## Accueil et collection

La version web charge la feuille `public/game-ui/launch.css` utilisée par les autres jeux. Le fichier autonome l’embarque avec les polices et les images. Les choix de pouvoir et les règles occupent le premier panneau. Le personnage, le morceau prévu et le bouton Jouer occupent le second.

| Ressource | Utilisation |
| --- | --- |
| Décor du studio | Couverture avec le personnage sélectionné |
| Quatre vignettes de 280 pixels | Choix des pouvoirs dans le menu |
| Cinq panoramas de 1 672 × 941 pixels | Décor du palier en cours |
| Douze personnages | Vingt-quatre portraits et silhouettes issus des illustrations du site |
| Six ornements | Le sélecteur dépend de la collection du joueur. Le jeu affiche l’ornement équipé si le joueur le possède. |

Les panoramas des Archives, du Studio et de l’Observatoire proviennent des originaux de Word Run. Les Toits et la Citadelle utilisent les originaux de la collection. Les WebP prêts à servir se trouvent dans `prototypes/beat-and-speak/art/`.

La scène conserve les coordonnées qui placent les cibles et les zones tactiles. Le jeu dessine les mots, les personnages et les effets à la résolution physique de la surface affichée, avec une limite de 16 mégapixels. Le décor dispose de son propre canevas. Il se redessine quand l’image arrive ou que le palier, le thème ou les dimensions changent.

## Quatre boucles à vitesse d’origine

| Fichier | Titre | Artiste | Tempo de la boucle | Mesures à quatre temps |
| --- | --- | --- | ---: | ---: |
| `song-rock.mp3` | Cool Rock | Kevin MacLeod | 129 BPM | 48 |
| `song-electro.mp3` | Ethernight Club | Kevin MacLeod | 117 BPM | 40 |
| `song-rap.mp3` | Basic Implosion | Kevin MacLeod | 95 BPM | 40 |
| `song-funk.mp3` | Funky Chunk | Kevin MacLeod | 115 BPM | 44 |

En mode Aléatoire, les quatre titres sont disponibles quel que soit le pouvoir. Le menu annonce le morceau de la prochaine partie et exclut le dernier morceau commencé du prochain tirage. Changer de personnage ou de pouvoir conserve le tirage affiché. Le joueur peut aussi choisir un genre ou garder seulement les voix et les effets.

Les cibles et les animations suivent le temps du MP3. Chaque tour de boucle compte le nombre de mesures indiqué dans le tableau. La pause suspend ensemble la lecture et les cibles. Le volume musical se règle de 0 à 100 % et commence à 52 %. Les réglages audio comprennent aussi un décalage de frappe pour le casque. La fenêtre des règles donne les liens vers les auteurs, la licence CC BY 4.0 et les adaptations effectuées sur les enregistrements.

## Compilation et essais

La compilation réutilise les MP3 du prototype.



```powershell
node prototypes/beat-and-speak/build.mjs
node prototypes/beat-and-speak/verify.mjs
node prototypes/beat-and-speak/verify-browser.cjs
```

Les scripts `generate-studio-audio.py` et `generate-voices.py` servent à recréer les sources audio lors d’un travail de production distinct.
