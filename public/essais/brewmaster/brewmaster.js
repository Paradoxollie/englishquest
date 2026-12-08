"use strict";
(() => {
/* === vocab-bank.mjs === */
// Auto-generated from lib/games/words/vocabulary-topics.ts & prototypes/word-run/riddles.mjs
const VOCAB_TOPICS = [{"id":"vt-1","theme":"TRAVEL","titleFr":"Voyages & Transports","titleEn":"Travel","level":1,"entries":[["train","train"],["bus","bus"],["boat","bateau"],["plane","avion"],["bike","vélo"],["taxi","taxi"],["ticket","billet de transport"],["map","carte géographique"],["wheel","roue"],["bus stop","arrêt de bus"],["seat","siège"],["bag","sac"]]},{"id":"vt-2","theme":"FOOD","titleFr":"Nourriture & Aliments","titleEn":"Food","level":1,"entries":[["banana","banane"],["pear","poire"],["lemon","citron"],["peach","pêche (fruit)"],["melon","melon"],["plum","prune"],["cherry","cerise"],["kiwi","kiwi"],["grape","grain de raisin"],["apricot","abricot"]]},{"id":"vt-3","theme":"FOOD","titleFr":"Nourriture & Aliments","titleEn":"Food","level":1,"entries":[["carrot","carotte"],["potato","pomme de terre"],["tomato","tomate"],["pea","petit pois"],["onion","oignon"],["mushroom","champignon"],["bean","haricot"],["corn","maïs"],["cucumber","concombre"],["lettuce","laitue"]]},{"id":"vt-4","theme":"FOOD","titleFr":"Nourriture & Aliments","titleEn":"Food","level":1,"entries":[["rice","riz"],["pasta","pâtes"],["soup","soupe"],["butter","beurre"],["pepper","poivre"],["salt","sel"],["sugar","sucre"],["honey","miel"],["flour","farine"],["oil","huile"]]},{"id":"vt-5","theme":"SPORTS","titleFr":"Sports & Actions","titleEn":"Sports","level":1,"entries":[["ball","ballon"],["goal","but (au football)"],["racket","raquette"],["net","filet de sport"],["team","équipe"],["race","course sportive"],["helmet","casque de protection"],["medal","médaille"],["whistle","sifflet"],["bat","batte de sport"]]},{"id":"vt-6","theme":"SPORTS","titleFr":"Sports & Actions","titleEn":"Sports","level":1,"entries":[["run","courir"],["jump","sauter"],["throw","lancer"],["catch","attraper"],["kick","donner un coup de pied"],["climb","grimper"],["dance","danser"],["skate","patiner"],["walk","marcher"],["ride a bike","faire du vélo"]]},{"id":"vt-7","theme":"NATURE","titleFr":"Nature & Paysages","titleEn":"Nature","level":1,"entries":[["tree","arbre"],["leaf","feuille d’arbre"],["rock","rocher"],["river","rivière"],["lake","lac"],["hill","colline"],["flower","fleur"],["grass","herbe"],["wood","bois (matière)"],["sand","sable"]]},{"id":"vt-8","theme":"EDUCATION","titleFr":"École & Classe","titleEn":"School","level":1,"entries":[["desk","bureau d’élève"],["board","tableau de classe"],["book","livre"],["pen","stylo"],["glue","colle"],["page","page"],["folder","chemise de classement"],["chalk","craie"],["school bell","sonnerie de l’école"],["paintbrush","pinceau"]]},{"id":"vt-9","theme":"CLOTHES","titleFr":"Vêtements","titleEn":"Clothes","level":1,"entries":[["coat","manteau"],["dress","robe"],["shirt","chemise"],["shoe","chaussure"],["boot","botte"],["cap","casquette"],["glove","gant"],["belt","ceinture"],["tie","cravate"],["shorts","short"]]},{"id":"vt-10","theme":"HOUSE & HOME","titleFr":"Maison & Objets","titleEn":"Home","level":1,"entries":[["door","porte"],["wall","mur"],["roof","toit"],["step","marche d’escalier"],["lamp","lampe"],["rug","tapis"],["sofa","canapé"],["shelf","étagère"],["drawer","tiroir"],["mirror","miroir"]]},{"id":"vt-11","theme":"HOUSE & HOME","titleFr":"Maison & Objets","titleEn":"Home","level":1,"entries":[["teacup","tasse à thé"],["plate","assiette"],["bowl","bol"],["bottle","bouteille"],["glass","verre à boire"],["jug","carafe"],["teapot","théière"],["tray","plateau"],["pan","casserole"],["lid","couvercle"]]},{"id":"vt-12","theme":"FAMILY","titleFr":"Famille & Proches","titleEn":"Family","level":1,"entries":[["baby","bébé"],["child","enfant"],["mother","mère"],["father","père"],["parent","parent"],["grandfather","grand-père"],["cousin","cousin ou cousine"],["family tree","arbre généalogique"],["twins","jumeaux ou jumelles"],["family photo","photo de famille"]]},{"id":"vt-13","theme":"BODY PARTS","titleFr":"Corps humain","titleEn":"Body","level":1,"entries":[["eye","œil"],["ear","oreille"],["nose","nez"],["face","visage"],["arm","bras"],["finger","doigt"],["thumb","pouce"],["toe","orteil"],["knee","genou"],["back","dos"]]},{"id":"vt-14","theme":"ANIMALS","titleFr":"Animaux","titleEn":"Animals","level":1,"entries":[["cat","chat"],["rabbit","lapin"],["fox","renard"],["mouse","souris (animal)"],["cow","vache"],["sheep","mouton"],["goat","chèvre"],["duck","canard"],["hen","poule"],["frog","grenouille"]]},{"id":"vt-15","theme":"ANIMALS","titleFr":"Animaux","titleEn":"Animals","level":1,"entries":[["bear","ours"],["lion","lion"],["wolf","loup"],["snake","serpent"],["whale","baleine"],["shark","requin"],["tiger","tigre"],["zebra","zèbre"],["monkey","singe"],["deer","cerf"]]},{"id":"vt-16","theme":"WEATHER","titleFr":"Météo & Climat","titleEn":"Weather","level":1,"entries":[["wind","vent"],["fog","brouillard"],["ice","glace (eau gelée)"],["storm","orage"],["sunshine","soleil (lumière)"],["rainbow","arc-en-ciel"],["snowflake","flocon de neige"],["raindrop","goutte de pluie"],["thunder","tonnerre"],["lightning","éclair (météo)"]]},{"id":"vt-17","theme":"COLOURS","titleFr":"Couleurs","titleEn":"Colours","level":1,"entries":[["red","rouge"],["blue","bleu"],["green","vert"],["black","noir"],["white","blanc"],["pink","rose (couleur)"],["purple","violet"],["grey","gris"],["brown","marron"],["orange","orange (couleur)"]]},{"id":"vt-18","theme":"MUSIC","titleFr":"Musique","titleEn":"Music","level":1,"entries":[["song","chanson"],["drum","tambour"],["flute","flûte"],["violin","violon"],["guitar","guitare"],["piano","piano"],["bell","cloche"],["band","groupe de musique"],["stage","scène de spectacle"],["singer","chanteur ou chanteuse"]]},{"id":"vt-19","theme":"GARDEN","titleFr":"Jardin","titleEn":"Garden","level":1,"entries":[["seed","graine"],["pot","pot de fleurs"],["rose","rose (fleur)"],["bee","abeille"],["worm","ver de terre"],["gate","portail"],["fence","clôture"],["pond","étang"],["path","sentier"],["soil","terre de jardin"]]},{"id":"vt-20","theme":"SEASIDE","titleFr":"Bord de mer","titleEn":"Seaside","level":1,"entries":[["beach","plage"],["sea","mer"],["wave","vague"],["shell","coquillage"],["crab","crabe"],["bathing suit","maillot de bain"],["towel","serviette"],["sun hat","chapeau de soleil"],["bucket","seau"],["spade","bêche ou pelle de plage"]]},{"id":"vt-21","theme":"CAMPING","titleFr":"Camping & Plein air","titleEn":"Camping","level":1,"entries":[["tent","tente"],["rope","corde"],["torch","lampe de poche"],["blanket","couverture"],["sleeping bag","sac de couchage"],["fire","feu"],["sleeping mat","tapis de couchage"],["picnic","pique-nique"],["bootlace","lacet de botte"],["water bottle","gourde"]]},{"id":"vt-22","theme":"TIME","titleFr":"Temps & Dates","titleEn":"Time","level":1,"entries":[["Monday","lundi"],["Tuesday","mardi"],["Wednesday","mercredi"],["Thursday","jeudi"],["Friday","vendredi"],["Saturday","samedi"],["Sunday","dimanche"],["weekend","week-end"],["month","mois"],["year","année"]]},{"id":"vt-23","theme":"TRAVEL","titleFr":"Voyages & Transports","titleEn":"Travel","level":2,"entries":[["ferry","ferry"],["platform","quai de gare"],["passport","passeport"],["suitcase","valise"],["passenger","passager"],["driver","conducteur"],["route","itinéraire"],["coach","autocar"],["queue","file d’attente"],["return ticket","billet aller-retour"],["taxi rank","station de taxis"],["bus lane","couloir de bus"]]},{"id":"vt-24","theme":"FOOD","titleFr":"Nourriture & Aliments","titleEn":"Food","level":2,"entries":[["porridge","bouillie d’avoine"],["toast","pain grillé"],["jam","confiture"],["pancake","crêpe épaisse"],["omelette","omelette"],["sausage","saucisse"],["olive","olive"],["garlic","ail"],["spinach","épinards"],["leek","poireau"],["beetroot","betterave"],["radish","radis"]]},{"id":"vt-25","theme":"SPORTS","titleFr":"Sports & Actions","titleEn":"Sports","level":2,"entries":[["rowing","aviron"],["archery","tir à l’arc"],["hiking","randonnée"],["skiing","ski"],["wrestling","lutte sportive"],["cycling","cyclisme"],["diving","plongeon"],["fencing","escrime"],["surfing","surf"],["basketball","basket-ball"]]},{"id":"vt-26","theme":"NATURE","titleFr":"Nature & Paysages","titleEn":"Nature","level":2,"entries":[["forest","forêt"],["island","île"],["waterfall","cascade"],["cliff","falaise"],["cave","grotte"],["valley","vallée"],["stream","ruisseau"],["meadow","prairie"],["desert","désert"],["mountain","montagne"]]},{"id":"vt-27","theme":"EDUCATION","titleFr":"École & Classe","titleEn":"School","level":2,"entries":[["timetable","emploi du temps"],["partner","partenaire"],["school trip","sortie scolaire"],["classmate","camarade de classe"],["essay","rédaction"],["break time","récréation"],["headteacher","chef d’établissement"],["register","registre d’appel"],["mark","note scolaire"],["worksheet","fiche d’exercices"]]},{"id":"vt-28","theme":"CLOTHES","titleFr":"Vêtements","titleEn":"Clothes","level":2,"entries":[["sleeve","manche de vêtement"],["pocket","poche"],["zip","fermeture éclair"],["button","bouton de chemise"],["hood","capuche"],["collar","col"],["lace","lacet"],["sole","semelle"],["heel","talon"],["stripe","rayure"],["badge","insigne"],["bow tie","nœud papillon"]]},{"id":"vt-29","theme":"HOUSE & HOME","titleFr":"Maison & Objets","titleEn":"Home","level":2,"entries":[["attic","grenier"],["cellar","cave de maison"],["balcony","balcon"],["hallway","couloir d’entrée"],["landing","palier"],["ceiling","plafond"],["tiles","carrelage"],["carpet","moquette"],["curtain","rideau"],["shutter","volet"]]},{"id":"vt-30","theme":"HOUSE & HOME","titleFr":"Maison & Objets","titleEn":"Home","level":2,"entries":[["kettle","bouilloire"],["toaster","grille-pain"],["freezer","congélateur"],["oven","four"],["sink","évier"],["tap","robinet"],["bin","poubelle"],["sponge","éponge"],["dishcloth","lavette"],["kitchen scales","balance de cuisine"]]},{"id":"vt-31","theme":"FAMILY","titleFr":"Famille & Proches","titleEn":"Family","level":2,"entries":[["niece","nièce"],["nephew","neveu"],["grandchild","petit-enfant"],["stepson","beau-fils de son conjoint"],["stepmother","belle-mère (seconde épouse d’un parent)"],["only child","enfant unique"],["relative","membre de la famille"],["eldest","aîné"],["ancestor","ancêtre"],["granddaughter","petite-fille"]]},{"id":"vt-32","theme":"BODY PARTS","titleFr":"Corps humain","titleEn":"Body","level":2,"entries":[["chin","menton"],["cheek","joue"],["forehead","front du visage"],["eyebrow","sourcil"],["eyelash","cil"],["wrist","poignet"],["ankle","cheville"],["elbow","coude"],["shoulder","épaule"],["neck","cou"]]},{"id":"vt-33","theme":"ANIMALS","titleFr":"Animaux","titleEn":"Animals","level":2,"entries":[["hedgehog","hérisson"],["squirrel","écureuil"],["otter","loutre"],["badger","blaireau"],["goose","oie"],["swan","cygne"],["moth","papillon de nuit"],["snail","escargot"],["seal","phoque"],["owl","hibou"]]},{"id":"vt-34","theme":"WEATHER","titleFr":"Météo & Climat","titleEn":"Weather","level":2,"entries":[["chilly","frisquet"],["windy","venteux"],["cloudy","nuageux"],["sunny","ensoleillé"],["foggy","brumeux"],["icy","verglacé"],["stormy","orageux"],["dry","sec"],["damp","humide"],["changeable","changeant (temps)"]]},{"id":"vt-35","theme":"COLOURS","titleFr":"Couleurs","titleEn":"Colours","level":2,"entries":[["turquoise","turquoise"],["gold","or (couleur)"],["silver","argent (couleur)"],["beige","beige"],["lilac","lilas (couleur)"],["navy blue","bleu marine"],["sky blue","bleu ciel"],["lime green","vert citron"],["cream","crème (couleur)"],["pearl grey","gris perle"]]},{"id":"vt-36","theme":"MUSIC","titleFr":"Musique","titleEn":"Music","level":2,"entries":[["choir","chorale"],["tune","air de musique"],["chorus","refrain"],["verse","couplet"],["beat","pulsation musicale"],["keyboard","clavier"],["trumpet","trompette"],["cello","violoncelle"],["harp","harpe"],["cymbal","cymbale"]]},{"id":"vt-37","theme":"GARDEN","titleFr":"Jardin","titleEn":"Garden","level":2,"entries":[["rake","râteau"],["hoe","houe"],["watering can","arrosoir"],["wheelbarrow","brouette"],["lawn","pelouse"],["twig","brindille"],["hedge","haie"],["thorn","épine"],["weed","mauvaise herbe"],["greenhouse","serre"]]},{"id":"vt-38","theme":"SEASIDE","titleFr":"Bord de mer","titleEn":"Seaside","level":2,"entries":[["lighthouse","phare"],["harbour","port"],["pebble","galet"],["tide","marée"],["seagull","mouette"],["seaweed","algue marine"],["dune","dune"],["pier","jetée"],["rock pool","flaque entre les rochers"],["sun cream","crème solaire"]]},{"id":"vt-39","theme":"CAMPING","titleFr":"Camping & Plein air","titleEn":"Camping","level":2,"entries":[["campsite","terrain de camping"],["compass","boussole"],["first-aid kit","trousse de secours"],["tent peg","piquet de tente"],["campfire","feu de camp"],["lantern","lanterne"],["hammock","hamac"],["footpath","sentier piétonnier"],["raincoat","imperméable"],["rucksack","sac à dos"]]},{"id":"vt-40","theme":"WORKSHOP","titleFr":"Atelier & Outils","titleEn":"Workshop","level":2,"entries":[["hammer","marteau"],["nail","clou"],["screw","vis"],["drill","perceuse"],["brush","brosse"],["toolbox","boîte à outils"],["saw","scie"],["pliers","pince"],["bolt","boulon"],["hook","crochet"]]},{"id":"vt-41","theme":"CITY_LIFE","titleFr":"Vie en ville","titleEn":"City Life","level":2,"entries":[["pavement","trottoir"],["crossroads","carrefour"],["roundabout","rond-point"],["traffic lights","feux de circulation"],["bridge","pont"],["market","marché"],["town square","place de la ville"],["chemist's","pharmacie"],["post office","bureau de poste"],["bakery","boulangerie"]]},{"id":"vt-42","theme":"FEELINGS","titleFr":"Émotions & Sentiments","titleEn":"Feelings","level":2,"entries":[["hungry","qui a faim"],["thirsty","qui a soif"],["tired","fatigué"],["scared","effrayé"],["surprised","surpris"],["calm","calme"],["lonely","qui se sent seul"],["excited","enthousiaste"],["nervous","nerveux"],["relieved","soulagé"]]},{"id":"vt-43","theme":"TRAVEL","titleFr":"Voyages & Transports","titleEn":"Travel","level":3,"entries":[["luggage","bagages"],["departure","départ"],["arrival","arrivée"],["delay","retard"],["aisle","allée entre les sièges"],["carriage","voiture de train"],["fare","prix du trajet"],["customs","douane"],["boarding pass","carte d’embarquement"],["transfer","correspondance (transports)"]]},{"id":"vt-44","theme":"FOOD","titleFr":"Nourriture & Aliments","titleEn":"Food","level":3,"entries":[["crunchy","croquant"],["ripe","mûr"],["raw","cru"],["stale","rassis"],["spicy","épicé"],["sour","acide (goût)"],["bitter","amer"],["sweet","sucré"],["salty","salé"],["juicy","juteux"]]},{"id":"vt-45","theme":"SPORTS","titleFr":"Sports & Actions","titleEn":"Sports","level":3,"entries":[["goalkeeper","gardien de but"],["referee","arbitre"],["opponent","adversaire"],["spectator","spectateur"],["coach's whistle","sifflet de l’entraîneur"],["scoreboard","tableau des scores"],["relay","course de relais"],["hurdle","haie d’athlétisme"],["finish line","ligne d’arrivée"],["draw","match nul"]]},{"id":"vt-46","theme":"NATURE","titleFr":"Nature & Paysages","titleEn":"Nature","level":3,"entries":[["bark","écorce"],["root","racine"],["trunk","tronc"],["shoot","jeune pousse"],["petal","pétale"],["stem","tige"],["pollen","pollen"],["bud","bourgeon"],["fern","fougère"],["moss","mousse"]]},{"id":"vt-47","theme":"EDUCATION","titleFr":"École & Classe","titleEn":"School","level":3,"entries":[["draft","brouillon"],["heading","titre de rubrique"],["paragraph","paragraphe"],["summary","résumé"],["quote","citation"],["margin","marge"],["footnote","note de bas de page"],["glossary","glossaire"],["index","index"],["diagram","schéma"]]},{"id":"vt-48","theme":"TECHNOLOGY","titleFr":"Technologie","titleEn":"Tech","level":3,"entries":[["screen","écran"],["charger","chargeur"],["battery","batterie"],["plug","fiche électrique"],["socket","prise murale"],["cable","câble"],["printer","imprimante"],["headphones","casque audio"],["microphone","microphone"],["trackpad","pavé tactile"]]},{"id":"vt-49","theme":"SOCIAL_MEDIA","titleFr":"Médias & Réseaux","titleEn":"Media","level":3,"entries":[["message","message"],["photo","photo"],["profile","profil"],["nickname","pseudo"],["comment","commentaire"],["link","lien"],["notification","notification"],["password","mot de passe"],["group chat","discussion de groupe"],["video call","appel vidéo"]]},{"id":"vt-50","theme":"FEELINGS","titleFr":"Émotions & Sentiments","titleEn":"Feelings","level":3,"entries":[["puzzled","perplexe"],["grateful","reconnaissant"],["upset","contrarié"],["cheerful","enjoué"],["ashamed","honteux"],["curious","curieux"],["impatient","impatient"],["peaceful","paisible"],["homesick","qui a le mal du pays"],["amazed","émerveillé"]]},{"id":"vt-51","theme":"FUTURE_JOBS","titleFr":"Métiers & Travail","titleEn":"Jobs","level":3,"entries":[["plumber","plombier"],["electrician","électricien"],["carpenter","charpentier"],["gardener","jardinier"],["pilot","pilote"],["baker","boulanger"],["vet","vétérinaire"],["tailor","tailleur (métier)"],["librarian","bibliothécaire"],["mechanic","mécanicien"]]},{"id":"vt-52","theme":"ENVIRONMENT_ISSUES","titleFr":"Environnement","titleEn":"Ecology","level":3,"entries":[["litter","déchets jetés au sol"],["smoke","fumée"],["flood","inondation"],["drought","sécheresse"],["heatwave","vague de chaleur"],["recycling","recyclage"],["landfill","décharge"],["wildlife","faune sauvage"],["footprint","empreinte"],["waste","déchets ou gaspillage"]]},{"id":"vt-53","theme":"SPACE_MISSION","titleFr":"Espace & Astronomie","titleEn":"Space","level":3,"entries":[["planet","planète"],["moon","lune"],["star","étoile"],["rocket","fusée"],["orbit","orbite"],["comet","comète"],["crew","équipage"],["spacesuit","combinaison spatiale"],["telescope","télescope"],["crater","cratère"]]},{"id":"vt-54","theme":"HEALTH & MEDICINE","titleFr":"Santé & Médecine","titleEn":"Health","level":3,"entries":[["cough","toux"],["rash","éruption cutanée"],["fever","fièvre"],["bruise","bleu sur la peau"],["bandage","bandage"],["cast","plâtre médical"],["crutch","béquille"],["thermometer","thermomètre"],["sneeze","éternuement"],["blister","ampoule au pied"]]},{"id":"vt-55","theme":"ART & CULTURE","titleFr":"Art & Culture","titleEn":"Culture","level":3,"entries":[["canvas","toile de peintre"],["frame","cadre"],["sketch","croquis"],["mural","fresque murale"],["portrait","portrait"],["statue","statue"],["gallery","galerie d’art"],["costume","costume de scène"],["mask","masque"],["puppet","marionnette"]]},{"id":"vt-56","theme":"COOKING","titleFr":"Cuisine & Recettes","titleEn":"Cooking","level":3,"entries":[["slice","couper en tranches"],["peel","éplucher"],["stir","remuer"],["pour","verser"],["grate","râper"],["knead","pétrir"],["whisk","fouetter au fouet"],["bake","cuire au four"],["boil","faire bouillir"],["fry","faire frire"]]},{"id":"vt-57","theme":"MUSIC","titleFr":"Musique","titleEn":"Music","level":3,"entries":[["rehearsal","répétition de spectacle"],["audience","public d’un spectacle"],["conductor","chef d’orchestre"],["orchestra","orchestre"],["string","corde d’instrument"],["reed","anche"],["bow","archet"],["chord","accord musical"],["duet","duo musical"],["solo","solo"]]},{"id":"vt-58","theme":"GARDEN","titleFr":"Jardin","titleEn":"Garden","level":3,"entries":[["compost","compost"],["orchard","verger"],["vine","vigne"],["blossom","fleur d’arbre fruitier"],["sapling","jeune arbre"],["seedling","plantule"],["prune","tailler les branches"],["harvest","récolte"],["mulch","paillis"],["watering hose","tuyau d’arrosage"]]},{"id":"vt-59","theme":"SEASIDE","titleFr":"Bord de mer","titleEn":"Seaside","level":3,"entries":[["shoreline","rivage"],["ripple","ride sur l’eau"],["current","courant marin"],["lifeguard","sauveteur de plage"],["lifeboat","canot de sauvetage"],["buoy","balise flottante"],["anchor","ancre"],["kelp","laminaire"],["starfish","étoile de mer"],["surfboard","planche de surf"]]},{"id":"vt-60","theme":"CAMPING","titleFr":"Camping & Plein air","titleEn":"Camping","level":3,"entries":[["shelter","abri"],["poncho","poncho"],["flask","bouteille isotherme"],["trail map","carte de randonnée"],["groundsheet","tapis de sol"],["insect repellent","répulsif anti-insectes"],["headlamp","lampe frontale"],["waterproof cover","housse étanche"],["folding chair","chaise pliante"],["camp stove","réchaud de camping"]]},{"id":"vt-61","theme":"WORKSHOP","titleFr":"Atelier & Outils","titleEn":"Workshop","level":3,"entries":[["clamp","serre-joint"],["file","lime à métal"],["washer","rondelle de fixation"],["hinge","charnière"],["sandpaper","papier de verre"],["chisel","ciseau à bois"],["workbench","établi"],["tape measure","mètre ruban"],["spanner","clé de serrage"],["screwdriver","tournevis"]]},{"id":"vt-62","theme":"CITY_LIFE","titleFr":"Vie en ville","titleEn":"City Life","level":3,"entries":[["town hall","mairie"],["pedestrian","piéton"],["cycle path","piste cyclable"],["underpass","passage souterrain"],["zebra crossing","passage piéton"],["suburb","banlieue"],["block of flats","immeuble d’habitation"],["community centre","maison de quartier"],["noticeboard","panneau d’affichage"],["taxi driver","chauffeur de taxi"]]},{"id":"vt-63","theme":"TRAVEL","titleFr":"Voyages & Transports","titleEn":"Travel","level":4,"entries":[["stopover","escale entre deux vols"],["hand luggage","bagage à main"],["round trip","voyage aller-retour"],["jet lag","décalage horaire ressenti"],["border crossing","point de passage frontalier"],["connection","correspondance entre deux vols"],["departure lounge","salle d’embarquement"],["currency","devise monétaire"],["refund","remboursement"],["reservation","réservation"]]},{"id":"vt-64","theme":"EDUCATION","titleFr":"École & Classe","titleEn":"School","level":4,"entries":[["assignment","travail à rendre"],["deadline","date limite"],["feedback","retour sur un travail"],["source","source d’information"],["outline","plan d’un texte"],["claim","affirmation à défendre"],["evidence","éléments de preuve"],["survey","enquête par questionnaire"],["excerpt","extrait"],["caption","légende d’une illustration"]]},{"id":"vt-65","theme":"TECHNOLOGY","titleFr":"Technologie","titleEn":"Tech","level":4,"entries":[["sensor","capteur"],["storage","stockage"],["shortcut","raccourci"],["update","mise à jour"],["backup","copie de sauvegarde"],["attachment","pièce jointe"],["spreadsheet","feuille de calcul"],["toolbar","barre d’outils"],["wireless","sans fil"],["brightness","luminosité"]]},{"id":"vt-66","theme":"SOCIAL_MEDIA","titleFr":"Médias & Réseaux","titleEn":"Media","level":4,"entries":[["follower","abonné à un compte"],["thread","fil de discussion"],["hashtag","mot-dièse"],["livestream","diffusion en direct"],["poll","sondage"],["mute","mettre en sourdine"],["crop","recadrer une image"],["subtitle","sous-titre"],["thumbnail","miniature de vidéo"],["upload","téléverser"]]},{"id":"vt-67","theme":"ENVIRONMENT_ISSUES","titleFr":"Environnement","titleEn":"Ecology","level":4,"entries":[["erosion","érosion"],["habitat","habitat naturel"],["emissions","émissions de gaz"],["compost bin","bac à compost"],["solar panel","panneau solaire"],["wind turbine","éolienne"],["water shortage","pénurie d’eau"],["spill","déversement accidentel"],["pollinator","insecte pollinisateur"],["tree cover","couverture arborée"]]},{"id":"vt-68","theme":"FUTURE_JOBS","titleFr":"Métiers & Travail","titleEn":"Jobs","level":4,"entries":[["shift","créneau de travail"],["wage","salaire horaire"],["vacancy","poste vacant"],["colleague","collègue"],["employer","employeur"],["apprentice","apprenti"],["interview","entretien"],["commute","trajet domicile-travail"],["uniform","uniforme"],["workload","charge de travail"]]},{"id":"vt-69","theme":"SPACE_MISSION","titleFr":"Espace & Astronomie","titleEn":"Space","level":4,"entries":[["gravity","gravité"],["launch","lancement"],["capsule","capsule"],["fuel","carburant"],["airlock","sas"],["module","module spatial"],["probe","sonde spatiale"],["satellite","satellite"],["meteor","météore"],["eclipse","éclipse"]]},{"id":"vt-70","theme":"DIPLOMACY","titleFr":"Diplomatie & Société","titleEn":"Society","level":4,"entries":[["border","frontière"],["agreement","accord entre parties"],["delegate","délégué"],["embassy","ambassade"],["negotiation","négociation"],["ally","allié"],["ban","interdiction"],["vote","vote"],["summit","sommet diplomatique"],["proposal","proposition officielle"]]},{"id":"vt-71","theme":"HEALTH & MEDICINE","titleFr":"Santé & Médecine","titleEn":"Health","level":4,"entries":[["symptom","symptôme"],["appointment","rendez-vous"],["recovery","guérison"],["prescription","ordonnance"],["ward","service hospitalier"],["stitch","point de suture"],["sprain","entorse"],["swelling","gonflement"],["ointment","pommade"],["check-up","bilan de santé"]]},{"id":"vt-72","theme":"ART & CULTURE","titleFr":"Art & Culture","titleEn":"Culture","level":4,"entries":[["exhibition","exposition"],["sculptor","sculpteur"],["engraving","gravure"],["pottery","poterie"],["landscape","paysage"],["backdrop","toile de fond"],["spotlight","projecteur de scène"],["interval","entracte"],["script","texte du spectacle"],["screening","projection de film"]]},{"id":"vt-73","theme":"BUSINESS & ECONOMY","titleFr":"Économie & Budget","titleEn":"Economy","level":4,"entries":[["receipt","ticket de caisse"],["invoice","facture"],["budget","budget"],["price tag","étiquette de prix"],["profit","bénéfice d’une entreprise"],["discount","réduction de prix"],["stock","stock de marchandises"],["customer","client"],["order","commande"],["supplier","fournisseur"]]},{"id":"vt-74","theme":"CRIME & JUSTICE","titleFr":"Justice & Enquête","titleEn":"Justice","level":4,"entries":[["witness","témoin"],["clue","indice"],["verdict","verdict"],["jury","jury"],["fine","amende"],["trial","procès"],["judge","juge"],["theft","vol d’un bien"],["suspect","personne soupçonnée"],["alibi","alibi"]]},{"id":"vt-75","theme":"COOKING","titleFr":"Cuisine & Recettes","titleEn":"Cooking","level":4,"entries":[["simmer","mijoter"],["drain","égoutter"],["sift","tamiser"],["blend","mixer"],["steam","cuire à la vapeur"],["roast","rôtir"],["crush","écraser"],["chop","hacher"],["spread","étaler"],["sprinkle","saupoudrer"]]},{"id":"vt-76","theme":"SPORTS","titleFr":"Sports & Actions","titleEn":"Sports","level":4,"entries":[["qualifying round","tour de qualification"],["team captain","capitaine d’équipe"],["substitute","remplaçant sportif"],["warm-up","échauffement"],["time trial","contre-la-montre"],["lap","tour de piste"],["stamina","endurance"],["fixture","rencontre sportive programmée"],["tie-break","jeu décisif"],["personal best","record personnel"]]},{"id":"vt-77","theme":"NATURE","titleFr":"Nature & Paysages","titleEn":"Nature","level":4,"entries":[["reed bed","roselière"],["estuary","estuaire"],["marsh","marais"],["grove","bosquet"],["ridge","crête"],["ravine","ravin"],["spring","source d’eau"],["plateau","haut plateau"],["boulder","gros rocher"],["limestone","calcaire"]]},{"id":"vt-78","theme":"MUSIC","titleFr":"Musique","titleEn":"Music","level":4,"entries":[["pitch","hauteur d’un son"],["tempo","tempo"],["rhythm","rythme"],["harmony","harmonie"],["melody","mélodie"],["composer","compositeur"],["set list","liste des morceaux du concert"],["music stand","pupitre à partitions"],["tuning fork","diapason"],["sheet music","partition"]]},{"id":"vt-79","theme":"WORKSHOP","titleFr":"Atelier & Outils","titleEn":"Workshop","level":4,"entries":[["measurement","mesure"],["blueprint","plan technique"],["handle","poignée"],["blade","lame"],["lever","levier"],["pulley","poulie"],["axle","essieu"],["spring clamp","pince à ressort"],["spare part","pièce de rechange"],["spirit level","niveau à bulle"]]},{"id":"vt-80","theme":"CAMPING","titleFr":"Camping & Plein air","titleEn":"Camping","level":4,"entries":[["signpost","poteau indicateur"],["trailhead","départ d’un sentier"],["detour","détour"],["stepping stone","pierre de gué"],["footbridge","passerelle"],["ridge tent","tente canadienne"],["guy rope","hauban de tente"],["survival blanket","couverture de survie"],["kindling","petit bois d’allumage"],["windbreak","paravent coupe-vent"]]},{"id":"vt-81","theme":"FEELINGS","titleFr":"Émotions & Sentiments","titleEn":"Feelings","level":4,"entries":[["doubtful","qui a des doutes"],["confident","sûr de soi"],["overwhelmed","débordé"],["nostalgic","nostalgique"],["restless","agité"],["stunned","stupéfait"],["contented","satisfait"],["guilty","qui se sent coupable"],["uneasy","mal à l’aise"],["frustrated","frustré"]]},{"id":"vt-82","theme":"TRAVEL","titleFr":"Voyages & Transports","titleEn":"Travel","level":5,"entries":[["diversion","déviation de circulation"],["excess baggage","excédent de bagages"],["travel insurance","assurance voyage"],["overnight stay","nuitée"],["restricted area","zone à accès limité"],["entry permit","permis d’entrée"],["travel voucher","bon de voyage"],["connecting flight","vol de correspondance"],["season ticket","abonnement de transport"],["vehicle inspection","contrôle de véhicule"]]},{"id":"vt-83","theme":"EDUCATION","titleFr":"École & Classe","titleEn":"School","level":5,"entries":[["viewpoint","point de vue"],["assumption","hypothèse tenue pour acquise"],["counterargument","contre-argument"],["quotation marks","guillemets"],["bibliography","bibliographie"],["assessment","évaluation"],["reliability","fiabilité"],["reasoning","raisonnement"],["interpretation","interprétation"],["relevance","pertinence"]]},{"id":"vt-84","theme":"TECHNOLOGY","titleFr":"Technologie","titleEn":"Tech","level":5,"entries":[["bandwidth","bande passante"],["accessibility","accessibilité"],["power supply","alimentation électrique"],["file extension","extension de fichier"],["resolution","résolution d’image"],["prototype","prototype"],["hardware","matériel informatique"],["settings","paramètres"],["compatibility","compatibilité"],["latency","latence"]]},{"id":"vt-85","theme":"SOCIAL_MEDIA","titleFr":"Médias & Réseaux","titleEn":"Media","level":5,"entries":[["privacy settings","paramètres de confidentialité"],["target audience","public visé"],["fact-check","vérifier les faits"],["byline","signature d’un article"],["correction","rectificatif"],["headline","titre à la une"],["misleading","trompeur"],["source credit","mention de la source"],["press release","communiqué de presse"],["editorial","éditorial"]]},{"id":"vt-86","theme":"ENVIRONMENT_ISSUES","titleFr":"Environnement","titleEn":"Ecology","level":5,"entries":[["conservation","protection de la nature"],["restoration","remise en état"],["wetland","zone humide"],["runoff","ruissellement"],["carbon footprint","empreinte carbone"],["biodiversity","biodiversité"],["reforestation","reboisement"],["compostable","compostable"],["endangered","menacé d’extinction"],["renewable","renouvelable"]]},{"id":"vt-87","theme":"FUTURE_JOBS","titleFr":"Métiers & Travail","titleEn":"Jobs","level":5,"entries":[["qualification","qualification"],["recruitment","recrutement"],["probation period","période d’essai"],["promotion","promotion professionnelle"],["reference","référence professionnelle"],["permanent contract","contrat à durée indéterminée"],["paid leave","congés payés"],["notice period","préavis"],["job description","description de poste"],["trainee","personne en formation"]]},{"id":"vt-88","theme":"SPACE_MISSION","titleFr":"Espace & Astronomie","titleEn":"Space","level":5,"entries":[["trajectory","trajectoire"],["observatory","observatoire"],["constellation","constellation"],["thrust","poussée du moteur"],["payload","charge utile"],["countdown","compte à rebours"],["rover","véhicule d’exploration spatiale"],["spacewalk","sortie extravéhiculaire"],["heat shield","bouclier thermique"],["docking","amarrage spatial"]]},{"id":"vt-89","theme":"DIPLOMACY","titleFr":"Diplomatie & Société","titleEn":"Society","level":5,"entries":[["treaty","traité"],["amendment","amendement"],["mediation","médiation"],["envoy","émissaire"],["compromise","compromis"],["sanction","sanction"],["coalition","coalition"],["consensus","consensus"],["spokesperson","porte-parole"],["ballot","bulletin de vote"]]},{"id":"vt-90","theme":"HEALTH & MEDICINE","titleFr":"Santé & Médecine","titleEn":"Health","level":5,"entries":[["referral","orientation vers un spécialiste"],["follow-up","suivi après consultation"],["diagnosis","diagnostic"],["rehabilitation","rééducation"],["mobility","mobilité"],["prevention","prévention"],["waiting list","liste d’attente"],["patient record","dossier médical"],["side effect","effet secondaire"],["vaccination","vaccination"]]},{"id":"vt-91","theme":"ART & CULTURE","titleFr":"Art & Culture","titleEn":"Culture","level":5,"entries":[["curator","commissaire d’exposition"],["archive","archives"],["manuscript","manuscrit"],["installation","installation artistique"],["restorer","restaurateur d’œuvres"],["perspective","perspective"],["texture","texture"],["palette","palette"],["foreground","premier plan"],["silhouette","silhouette"]]},{"id":"vt-92","theme":"BUSINESS & ECONOMY","titleFr":"Économie & Budget","titleEn":"Economy","level":5,"entries":[["revenue","recettes d’une entreprise"],["expenditure","dépenses"],["turnover rate","taux de rotation"],["forecast","prévision"],["demand","demande du marché"],["funding","financement"],["investment","investissement"],["loss","perte financière"],["shortage","pénurie"],["retailer","détaillant"]]},{"id":"vt-93","theme":"CRIME & JUSTICE","titleFr":"Justice & Enquête","titleEn":"Justice","level":5,"entries":[["testimony","témoignage"],["appeal","appel d’un jugement"],["defendant","personne poursuivie"],["hearing","audience judiciaire"],["acquittal","acquittement"],["burglary","cambriolage"],["fraud","fraude"],["courtroom","salle d’audience"],["compensation","indemnisation"],["statement","déclaration"]]},{"id":"vt-94","theme":"COOKING","titleFr":"Cuisine & Recettes","titleEn":"Cooking","level":5,"entries":[["glaze","napper d’un glaçage"],["garnish","garnir un plat"],["marinate","faire mariner"],["poach","pocher un aliment"],["sear","saisir à feu vif"],["caramelise","caraméliser"],["ferment","fermenter"],["reduce","faire réduire une sauce"],["season","assaisonner"],["fillet","lever les filets d’un poisson"]]},{"id":"vt-95","theme":"MUSIC","titleFr":"Musique","titleEn":"Music","level":5,"entries":[["arrangement","arrangement musical"],["accompaniment","accompagnement musical"],["improvisation","improvisation"],["tempo change","changement de tempo"],["percussion","percussions"],["acoustics","acoustique d’une salle"],["encore","rappel en fin de concert"],["release date","date de sortie"],["recording booth","cabine d’enregistrement"],["soundcheck","balance avant un concert"]]},{"id":"vt-96","theme":"GARDEN","titleFr":"Jardin","titleEn":"Garden","level":5,"entries":[["germination","germination"],["cutting","bouture"],["crop rotation","rotation des cultures"],["rootstock","porte-greffe"],["drainage","drainage"],["pruning shears","sécateur"],["yield","rendement d’une récolte"],["seed tray","bac à semis"],["raised bed","carré de culture surélevé"],["perennial","plante vivace"]]},{"id":"vt-97","theme":"SEASIDE","titleFr":"Bord de mer","titleEn":"Seaside","level":5,"entries":[["breakwater","brise-lames"],["ebb tide","marée descendante"],["sea wall","digue côtière"],["lifeline","ligne de sauvetage"],["porthole","hublot"],["headland","promontoire côtier"],["seabed","fond marin"],["shipwreck","épave"],["foghorn","corne de brume"],["deckhand","matelot de pont"]]},{"id":"vt-98","theme":"WORKSHOP","titleFr":"Atelier & Outils","titleEn":"Workshop","level":5,"entries":[["bracket","équerre de fixation"],["threaded rod","tige filetée"],["rivet","rivet"],["gasket","joint d’étanchéité"],["ball bearing","roulement à billes"],["insulation","isolant"],["alignment","alignement"],["template","gabarit"],["torque","couple de serrage"],["gauge","instrument de mesure"]]},{"id":"vt-99","theme":"CITY_LIFE","titleFr":"Vie en ville","titleEn":"City Life","level":5,"entries":[["zoning","zonage urbain"],["affordable housing","logement abordable"],["public hearing","réunion publique de consultation"],["urban sprawl","étalement urbain"],["restoration grant","subvention de restauration"],["pedestrian zone","zone piétonne"],["housing estate","ensemble résidentiel"],["building permit","permis de construire"],["town planning","urbanisme"],["residents' association","association de riverains"]]},{"id":"vt-100","theme":"WEATHER","titleFr":"Météo & Climat","titleEn":"Weather","level":5,"entries":[["visibility","visibilité"],["air pressure","pression atmosphérique"],["precipitation","précipitations"],["humidity","humidité de l’air"],["gust","rafale"],["hailstone","grêlon"],["sleet","pluie mêlée de neige"],["wind chill","température ressentie sous le vent"],["dew point","point de rosée"],["barometer","baromètre"]]},{"id":"vt-101","theme":"TIME","titleFr":"Temps & Dates","titleEn":"Time","level":1,"entries":[["hour","heure (durée)"],["minute","minute"],["second","seconde"],["noon","midi"],["midnight","minuit"],["night","nuit"],["evening","soir"],["afternoon","après-midi"],["springtime","printemps"],["summer","été"],["autumn","automne"],["winter","hiver"]]},{"id":"vt-102","theme":"TIME","titleFr":"Temps & Dates","titleEn":"Time","level":2,"entries":[["January","janvier"],["February","février"],["March","mars"],["April","avril"],["May","mai"],["June","juin"],["July","juillet"],["August","août"],["September","septembre"],["October","octobre"],["November","novembre"],["December","décembre"]]},{"id":"vt-103","theme":"TIME","titleFr":"Temps & Dates","titleEn":"Time","level":3,"entries":[["leap year","année bissextile"],["decade","décennie"],["century","siècle"],["fortnight","quinzaine de jours"],["dawn","aube"],["dusk","crépuscule"],["anniversary","date anniversaire"],["calendar","calendrier"]]},{"id":"vt-104","theme":"WORKSHOP","titleFr":"Atelier & Outils","titleEn":"Workshop","level":1,"entries":[["wood glue","colle à bois"],["paint pot","pot de peinture"],["paint roller","rouleau de peinture"],["safety glasses","lunettes de protection"],["work gloves","gants de travail"],["metal","métal"],["wooden board","planche en bois"],["work boots","chaussures de sécurité"]]},{"id":"vt-105","theme":"WORKSHOP","titleFr":"Atelier & Outils","titleEn":"Workshop","level":2,"entries":[["drill bit","foret"],["wire","fil métallique"],["wood shavings","copeaux de bois"],["hook screw","crochet à visser"],["tool belt","ceinture à outils"],["paint thinner","diluant à peinture"],["masking tape","ruban de masquage"],["ear defenders","casque antibruit"],["dustpan","pelle à poussière"]]},{"id":"vt-106","theme":"MUSIC","titleFr":"Musique","titleEn":"Music","level":2,"entries":[["tambourine","tambourin"],["triangle","triangle musical"],["recorder","flûte à bec"],["maracas","maracas"],["music lesson","cours de musique"],["music teacher","professeur de musique"],["music room","salle de musique"],["drumstick","baguette de batterie"]]},{"id":"vt-107","theme":"CAMPING","titleFr":"Camping & Plein air","titleEn":"Camping","level":2,"entries":[["tent pole","arceau de tente"],["camp bed","lit de camp"],["picnic table","table de pique-nique"],["camp kitchen","cuisine de camping"],["cool box","glacière"],["mess tin","gamelle de camping"],["camp chair","chaise de camping"],["tent door","porte de tente"]]},{"id":"vt-108","theme":"GARDEN","titleFr":"Jardin","titleEn":"Garden","level":2,"entries":[["flowerbed","plate-bande"],["garden shed","abri de jardin"],["seed packet","sachet de graines"],["garden fork","fourche de jardin"],["plant label","étiquette de plante"],["mud","boue"],["daisy","pâquerette"],["tulip","tulipe"]]},{"id":"vt-109","theme":"SEASIDE","titleFr":"Bord de mer","titleEn":"Seaside","level":2,"entries":[["sandcastle","château de sable"],["deckchair","transat"],["beach ball","ballon de plage"],["beach hut","cabine de plage"],["sunglasses","lunettes de soleil"],["sunshade","parasol"],["beach flag","drapeau de plage"],["seashore","bord de mer"]]},{"id":"vt-110","theme":"ANIMALS","titleFr":"Animaux","titleEn":"Animals","level":2,"entries":[["donkey","âne"],["turkey","dinde"],["magpie","pie"],["crow","corneille"],["robin","rouge-gorge"],["newt","triton"],["toad","crapaud"],["hare","lièvre"]]},{"id":"vt-111","theme":"FAMILY","titleFr":"Famille & Proches","titleEn":"Family","level":2,"entries":[["family name","nom de famille"],["godmother","marraine"],["godfather","parrain"],["great-aunt","grand-tante"],["great-uncle","grand-oncle"],["newborn","nouveau-né"],["big brother","grand frère"],["little sister","petite sœur"]]},{"id":"vt-112","theme":"CLOTHES","titleFr":"Vêtements","titleEn":"Clothes","level":2,"entries":[["waistcoat","gilet de costume"],["swimsuit","maillot de bain une pièce"],["hairband","serre-tête"],["earmuffs","cache-oreilles"],["wristband","bracelet de sport"],["flip-flops","tongs"],["nightdress","chemise de nuit"],["apron","tablier"]]},{"id":"vt-113","theme":"BODY PARTS","titleFr":"Corps humain","titleEn":"Body","level":2,"entries":[["knuckle","articulation d’un doigt"],["palm","paume"],["spine","colonne vertébrale"],["shin","tibia"],["waist","taille du corps"],["nostril","narine"],["lip","lèvre"],["skull","crâne"]]},{"id":"vt-114","theme":"EDUCATION","titleFr":"École & Classe","titleEn":"School","level":1,"entries":[["open your book","ouvre ton livre"],["raise your hand","lève la main"],["listen carefully","écoute attentivement"],["work in pairs","travaillez par deux"],["read aloud","lis à voix haute"],["write your name","écris ton nom"],["look at the board","regarde le tableau"],["swap seats","échangez vos places"]]},{"id":"vt-115","theme":"TRAVEL","titleFr":"Voyages & Transports","titleEn":"Travel","level":2,"entries":[["cross the street","traverse la rue"],["turn left","tourne à gauche"],["go straight ahead","va tout droit"],["get off here","descends ici (du bus)"],["follow the signs","suis les panneaux"],["change trains","change de train"],["fasten your belt","attache ta ceinture"],["take the lift","prends l’ascenseur"]]},{"id":"vt-116","theme":"TIME","titleFr":"Temps & Dates","titleEn":"Time","level":3,"entries":[["once a week","une fois par semaine"],["twice a month","deux fois par mois"],["the day before","la veille"],["the following day","le lendemain"],["every other day","un jour sur deux"],["within an hour","dans un délai d’une heure"],["in the meantime","entre-temps"],["ahead of schedule","en avance sur le planning"]]},{"id":"vt-117","theme":"FEELINGS","titleFr":"Émotions & Sentiments","titleEn":"Feelings","level":4,"entries":[["change your mind","changer d’avis"],["keep your cool","garder son calme"],["take offence","se vexer"],["lose your temper","se mettre en colère"],["put someone at ease","mettre quelqu’un à l’aise"],["bear a grudge","garder rancune"],["breathe a sigh of relief","pousser un soupir de soulagement"],["look on the bright side","voir le bon côté des choses"]]},{"id":"vt-118","theme":"SOCIAL_MEDIA","titleFr":"Médias & Réseaux","titleEn":"Media","level":5,"entries":[["verify a source","vérifier une source"],["back up a claim","étayer une affirmation"],["quote an expert","citer un spécialiste"],["flag a post","signaler une publication"],["blur a face","flouter un visage"],["withdraw consent","retirer son consentement"],["crop a photo","recadrer une photo"],["mute a thread","désactiver les notifications d’un fil"]]}];
const VOCAB_RIDDLES = [{"level":1,"clueEn":"I have four legs, I say 'woof', and I love walks.","clueFr":"J’ai quatre pattes, je fais « ouaf » et j’adore me promener.","ansEn":"dog","ansFr":"chien","decoys":[["cat","chat"],["duck","canard"]]},{"level":1,"clueEn":"I shine in the sky every day and keep you warm.","clueFr":"Je brille dans le ciel chaque jour et je te réchauffe.","ansEn":"sun","ansFr":"soleil","decoys":[["moon","lune"],["wind","vent"]]},{"level":1,"clueEn":"You carry your books to school inside me.","clueFr":"Tu transportes tes livres à l’école à l’intérieur de moi.","ansEn":"bag","ansFr":"sac","decoys":[["desk","bureau"],["shoe","chaussure"]]},{"level":1,"clueEn":"I have two wheels and you pedal to move fast.","clueFr":"J’ai deux roues et tu pédales pour avancer vite.","ansEn":"bike","ansFr":"vélo","decoys":[["boat","bateau"],["train","train"]]},{"level":1,"clueEn":"I am a yellow fruit that monkeys love to eat.","clueFr":"Je suis un fruit jaune que les singes adorent manger.","ansEn":"banana","ansFr":"banane","decoys":[["carrot","carotte"],["onion","oignon"]]},{"level":1,"clueEn":"You wear me on your feet when it rains or snows.","clueFr":"Tu me portes aux pieds quand il pleut ou qu’il neige.","ansEn":"boot","ansFr":"botte","decoys":[["coat","manteau"],["glove","gant"]]},{"level":1,"clueEn":"I have keys and strings, and I make music when you play me.","clueFr":"J’ai des touches et des cordes, et je fais de la musique quand tu joues.","ansEn":"piano","ansFr":"piano","decoys":[["drum","tambour"],["flute","flûte"]]},{"level":1,"clueEn":"I live in water, I have fins, and I can swim all day.","clueFr":"Je vis dans l’eau, j’ai des nageoires et je peux nager toute la journée.","ansEn":"fish","ansFr":"poisson","decoys":[["frog","grenouille"],["bird","oiseau"]]},{"level":1,"clueEn":"You read my pages to discover a story.","clueFr":"Tu lis mes pages pour découvrir une histoire.","ansEn":"book","ansFr":"livre","decoys":[["chalk","craie"],["ruler","règle"]]},{"level":1,"clueEn":"I fall from dark clouds as drops of water.","clueFr":"Je tombe des nuages sombres en gouttes d’eau.","ansEn":"rain","ansFr":"pluie","decoys":[["sand","sable"],["grass","herbe"]]},{"level":2,"clueEn":"I have a bright light at the top and guide ships at night.","clueFr":"J’ai une lumière vive au sommet et je guide les navires la nuit.","ansEn":"lighthouse","ansFr":"phare","decoys":[["harbour","port"],["island","île"]]},{"level":2,"clueEn":"You open me over your head so the rain stays off you.","clueFr":"Tu m’ouvres au-dessus de ta tête pour rester au sec sous la pluie.","ansEn":"umbrella","ansFr":"parapluie","decoys":[["blanket","couverture"],["curtain","rideau"]]},{"level":2,"clueEn":"I am the small room right under the roof of a house.","clueFr":"Je suis la pièce située juste sous le toit d’une maison.","ansEn":"attic","ansFr":"grenier","decoys":[["cellar","cave"],["balcony","balcon"]]},{"level":2,"clueEn":"My needle always points north when you hike in the forest.","clueFr":"Mon aiguille pointe toujours vers le nord en randonnée.","ansEn":"compass","ansFr":"boussole","decoys":[["lantern","lanterne"],["hammock","hamac"]]},{"level":2,"clueEn":"You boil water inside me to make a hot cup of tea.","clueFr":"Tu fais bouillir de l’eau en moi pour préparer du thé chaud.","ansEn":"kettle","ansFr":"bouilloire","decoys":[["toaster","grille-pain"],["oven","four"]]},{"level":2,"clueEn":"I am a small animal with sharp spines that curls into a ball.","clueFr":"Je suis un petit animal à piquants qui se met en boule.","ansEn":"hedgehog","ansFr":"hérisson","decoys":[["squirrel","écureuil"],["badger","blaireau"]]},{"level":2,"clueEn":"You need me at the airport to cross the border to another country.","clueFr":"Tu as besoin de moi à l’aéroport pour passer la frontière.","ansEn":"passport","ansFr":"passeport","decoys":[["suitcase","valise"],["platform","quai"]]},{"level":2,"clueEn":"I am the list that tells you which lessons you have each day.","clueFr":"Je suis la liste qui t’indique tes cours chaque jour.","ansEn":"timetable","ansFr":"emploi du temps","decoys":[["worksheet","fiche d’exercices"],["essay","rédaction"]]},{"level":2,"clueEn":"You hit nails into wood using my heavy metal head.","clueFr":"Tu enfonces des clous dans le bois avec ma tête en métal.","ansEn":"hammer","ansFr":"marteau","decoys":[["saw","scie"],["drill","perceuse"]]},{"level":2,"clueEn":"Water drops from a high cliff to form me.","clueFr":"L’eau tombe d’une haute falaise pour me former.","ansEn":"waterfall","ansFr":"cascade","decoys":[["meadow","prairie"],["desert","désert"]]},{"level":3,"clueEn":"I stand in front of the net and try to stop every shot.","clueFr":"Je me tiens devant le but et j’essaie d’arrêter chaque tir.","ansEn":"goalkeeper","ansFr":"gardien de but","decoys":[["referee","arbitre"],["spectator","spectateur"]]},{"level":3,"clueEn":"I fix leaking pipes and broken taps in homes.","clueFr":"Je répare les tuyaux qui fuient et les robinets cassés.","ansEn":"plumber","ansFr":"plombier","decoys":[["carpenter","charpentier"],["baker","boulanger"]]},{"level":3,"clueEn":"I stand in front of an orchestra and guide the musicians.","clueFr":"Je me tiens devant un orchestre et je dirige les musiciens.","ansEn":"conductor","ansFr":"chef d’orchestre","decoys":[["composer","compositeur"],["choir","chorale"]]},{"level":3,"clueEn":"I am the tough outer skin that protects a tree trunk.","clueFr":"Je suis l’enveloppe solide qui protège le tronc d’un arbre.","ansEn":"bark","ansFr":"écorce","decoys":[["root","racine"],["petal","pétale"]]},{"level":3,"clueEn":"Which word describes the texture of crisps and fresh apples?","clueFr":"Quel mot décrit la texture des chips et des pommes fraîches ?","ansEn":"crunchy","ansFr":"croquant","decoys":[["sour","acide"],["bitter","amer"]]},{"level":3,"clueEn":"You use me when your phone battery is nearly empty.","clueFr":"Tu m’utilises quand la batterie de ton téléphone est presque vide.","ansEn":"charger","ansFr":"chargeur","decoys":[["printer","imprimante"],["screen","écran"]]},{"level":3,"clueEn":"I am a period of one hundred years.","clueFr":"Je suis une durée de cent ans.","ansEn":"century","ansFr":"siècle","decoys":[["decade","décennie"],["fortnight","quinzaine"]]},{"level":3,"clueEn":"I happen when no rain falls for months and the soil turns dry.","clueFr":"J’arrive quand il ne pleut pas pendant des mois et que la terre sèche.","ansEn":"drought","ansFr":"sécheresse","decoys":[["flood","inondation"],["litter","déchets"]]},{"level":3,"clueEn":"You wear me on your head to light up a dark path while camping.","clueFr":"Tu me portes sur la tête pour éclairer un sentier dans le noir.","ansEn":"headlamp","ansFr":"lampe frontale","decoys":[["poncho","poncho"],["flask","gourde"]]},{"level":3,"clueEn":"I am the painted black-and-white stripes where pedestrians cross.","clueFr":"Je suis les bandes peintes où les piétons traversent la rue.","ansEn":"zebra crossing","ansFr":"passage piéton","decoys":[["cycle path","piste cyclable"],["underpass","passage souterrain"]]},{"level":4,"clueEn":"The jury announces this final decision at the end of a trial.","clueFr":"Le jury annonce cette décision finale à la fin d’un procès.","ansEn":"verdict","ansFr":"verdict","decoys":[["alibi","alibi"],["witness","témoin"]]},{"level":4,"clueEn":"This invisible force pulls apples down and keeps planets in orbit.","clueFr":"Cette force invisible attire les pommes et maintient les planètes en orbite.","ansEn":"gravity","ansFr":"gravité","decoys":[["eclipse","éclipse"],["capsule","capsule"]]},{"level":4,"clueEn":"I am the place where a wide river meets the open sea.","clueFr":"Je suis l’endroit où un fleuve rencontre la mer.","ansEn":"estuary","ansFr":"estuaire","decoys":[["ravine","ravin"],["grove","bosquet"]]},{"level":4,"clueEn":"You feel me after flying across several time zones.","clueFr":"Tu me ressens après avoir traversé plusieurs fuseaux horaires en avion.","ansEn":"jet lag","ansFr":"décalage horaire","decoys":[["stopover","escale"],["refund","remboursement"]]},{"level":4,"clueEn":"A doctor writes me so the pharmacy gives you the right medicine.","clueFr":"Un médecin m’écrit pour que la pharmacie te donne le bon médicament.","ansEn":"prescription","ansFr":"ordonnance","decoys":[["symptom","symptôme"],["recovery","guérison"]]},{"level":4,"clueEn":"You save an extra copy of your files in case the computer breaks.","clueFr":"Tu gardes une copie de secours de tes fichiers en cas de panne.","ansEn":"backup","ansFr":"copie de sauvegarde","decoys":[["shortcut","raccourci"],["toolbar","barre d’outils"]]},{"level":4,"clueEn":"I am a pause in the middle of a concert or theatre show.","clueFr":"Je suis une pause au milieu d’un concert ou d’un spectacle.","ansEn":"interval","ansFr":"entracte","decoys":[["backdrop","toile de fond"],["spotlight","projecteur"]]},{"level":4,"clueEn":"You cook soup slowly over low heat, with just a few bubbles.","clueFr":"Tu fais cuire la soupe à feu doux. Quelques bulles remontent.","ansEn":"simmer","ansFr":"mijoter","decoys":[["roast","rôtir"],["sift","tamiser"]]},{"level":4,"clueEn":"I am the final date by which a piece of work must be handed in.","clueFr":"Je suis la date limite pour rendre un travail.","ansEn":"deadline","ansFr":"date limite","decoys":[["outline","plan"],["caption","légende"]]},{"level":4,"clueEn":"Two sides meet at this big conference to negotiate peace or trade.","clueFr":"Deux pays se réunissent lors de cette grande rencontre diplomatique.","ansEn":"summit","ansFr":"sommet diplomatique","decoys":[["border","frontière"],["embassy","ambassade"]]},{"level":5,"clueEn":"I protect a spacecraft from extreme heat as it re-enters the atmosphere.","clueFr":"Je protège un vaisseau de la chaleur extrême à la rentrée atmosphérique.","ansEn":"heat shield","ansFr":"bouclier thermique","decoys":[["payload","charge utile"],["countdown","compte à rebours"]]},{"level":5,"clueEn":"The amount of data a connection can carry per second.","clueFr":"La quantité de données qu’une connexion peut transporter par seconde.","ansEn":"bandwidth","ansFr":"bande passante","decoys":[["latency","latence"],["hardware","matériel"]]},{"level":5,"clueEn":"I am a short line under a newspaper headline naming the journalist.","clueFr":"Je suis la ligne sous un titre de journal qui nomme le journaliste.","ansEn":"byline","ansFr":"signature d’article","decoys":[["editorial","éditorial"],["correction","rectificatif"]]},{"level":5,"clueEn":"You soak meat or vegetables in herbs and oil before cooking.","clueFr":"Tu fais tremper un aliment dans une sauce parfumée avant cuisson.","ansEn":"marinate","ansFr":"faire mariner","decoys":[["poach","pocher"],["glaze","napper"]]},{"level":5,"clueEn":"I am the person who selects and cares for artworks in a museum.","clueFr":"Je suis la personne qui choisit et conserve les œuvres d’un musée.","ansEn":"curator","ansFr":"commissaire d’exposition","decoys":[["restorer","restaurateur"],["archive","archives"]]},{"level":5,"clueEn":"I sound loud across the harbour to warn ships in thick mist.","clueFr":"Je résonne sur le port pour avertir les navires dans le brouillard.","ansEn":"foghorn","ansFr":"corne de brume","decoys":[["breakwater","brise-lames"],["porthole","hublot"]]},{"level":5,"clueEn":"This instrument measures air pressure to forecast weather changes.","clueFr":"Cet instrument mesure la pression atmosphérique pour prévoir la météo.","ansEn":"barometer","ansFr":"baromètre","decoys":[["hailstone","grêlon"],["visibility","visibilité"]]},{"level":5,"clueEn":"An outsider helps two disagreeing parties reach a compromise.","clueFr":"Une personne neutre aide deux parties en désaccord à trouver un accord.","ansEn":"mediation","ansFr":"médiation","decoys":[["sanction","sanction"],["coalition","coalition"]]},{"level":5,"clueEn":"When a court decides a defendant is not guilty, this is the result.","clueFr":"Quand un tribunal juge une personne innocente, voici la décision.","ansEn":"acquittal","ansFr":"acquittement","decoys":[["testimony","témoignage"],["burglary","cambriolage"]]},{"level":5,"clueEn":"Farmers alternate different plants each year to keep the soil fertile.","clueFr":"Les cultivateurs alternent les plantes chaque année pour garder un sol riche.","ansEn":"crop rotation","ansFr":"rotation des cultures","decoys":[["germination","germination"],["drainage","drainage"]]},{"level":6,"clueEn":"An actor who learns the lead role in case the star falls ill.","clueFr":"Un acteur qui apprend le rôle principal au cas où la vedette tombe malade.","ansEn":"understudy","ansFr":"doublure de théâtre","decoys":[["intermission","entracte"],["prop","accessoire de scène"]]},{"level":6,"clueEn":"Money paid upfront to reserve a large purchase before the rest is due.","clueFr":"Une somme versée d’avance lors d’un achat important.","ansEn":"down payment","ansFr":"acompte","decoys":[["overdraft","découvert bancaire"],["refund","remboursement"]]},{"level":6,"clueEn":"You carefully compare pros and cons before making a big decision.","clueFr":"Tu compares attentivement le pour et le contre avant de décider.","ansEn":"weigh up","ansFr":"peser le pour et le contre","decoys":[["put off","remettre à plus tard"],["rule out","écarter"]]},{"level":6,"clueEn":"The percentage of eligible citizens who actually cast a vote.","clueFr":"La proportion de citoyens inscrits qui vont effectivement voter.","ansEn":"voter turnout","ansFr":"participation électorale","decoys":[["opinion poll","sondage d’opinion"],["ballot paper","bulletin de vote"]]},{"level":6,"clueEn":"A temporary obstacle that slows down your progress towards a goal.","clueFr":"Un contretemps qui ralentit l’avancée vers un objectif.","ansEn":"setback","ansFr":"revers","decoys":[["shortage","pénurie"],["fundraiser","collecte de fonds"]]},{"level":6,"clueEn":"The period you must continue working after announcing you will leave a job.","clueFr":"Le délai à respecter entre l’annonce de son départ et la fin d’un emploi.","ansEn":"notice period","ansFr":"préavis","decoys":[["sick leave","congé maladie"],["payslip","fiche de paie"]]},{"level":6,"clueEn":"A written document recording everything that was spoken on air.","clueFr":"Un texte écrit retranscrivant tout ce qui a été dit à l’antenne.","ansEn":"transcript","ansFr":"transcription","decoys":[["voice-over","voix hors champ"],["jingle","indicatif musical"]]},{"level":6,"clueEn":"When you have just enough income to cover your basic living costs.","clueFr":"Quand tes revenus suffisent tout juste à payer tes dépenses courantes.","ansEn":"make ends meet","ansFr":"joindre les deux bouts","decoys":[["set aside","mettre de côté"],["cut down on","réduire sa consommation"]]},{"level":6,"clueEn":"Financial aid awarded to a student based on merit or need.","clueFr":"Une aide financière accordée à un étudiant pour ses études.","ansEn":"scholarship","ansFr":"bourse d’études","decoys":[["assignment","travail à rendre"],["placement","stage pratique"]]},{"level":6,"clueEn":"A sudden discovery that unlocks a difficult investigation.","clueFr":"Une découverte décisive qui débloque une enquête difficile.","ansEn":"breakthrough","ansFr":"avancée décisive","decoys":[["motive","mobile"],["statement","déclaration"]]},{"level":7,"clueEn":"A misleading clue deliberately planted to distract the detective or reader.","clueFr":"Un faux indice volontairement placé pour détourner l’attention.","ansEn":"red herring","ansFr":"fausse piste","decoys":[["cliffhanger","fin en suspens"],["subplot","intrigue secondaire"]]},{"level":7,"clueEn":"A gap in a rule or contract that lets someone avoid its intended effect.","clueFr":"Une faille dans une règle permettant d’en contourner l’esprit.","ansEn":"loophole","ansFr":"faille juridique","decoys":[["premise","prémisse"],["caveat","réserve"]]},{"level":7,"clueEn":"Prices fall a long way very quickly. Which verb describes this?","clueFr":"Les prix baissent fortement en très peu de temps. Quel verbe décrit ce mouvement ?","ansEn":"plummet","ansFr":"chuter brutalement","decoys":[["rebound","repartir à la hausse"],["level off","se stabiliser"]]},{"level":7,"clueEn":"To publicly withdraw a statement after discovering it was untrue.","clueFr":"Retirer publiquement une affirmation reconnue inexacte.","ansEn":"retract","ansFr":"retirer une affirmation","decoys":[["corroborate","confirmer"],["disclose","divulguer"]]},{"level":7,"clueEn":"A narrow point in a workflow that slows down the entire team.","clueFr":"Un point d’étranglement qui ralentit tout le travail d’une équipe.","ansEn":"bottleneck","ansFr":"goulet d’étranglement","decoys":[["milestone","étape marquante"],["handover","passation"]]},{"level":7,"clueEn":"A treasured family object handed down across generations.","clueFr":"Un objet précieux transmis de génération en génération.","ansEn":"heirloom","ansFr":"objet de famille","decoys":[["forgery","faux"],["attribution","attribution"]]},{"level":7,"clueEn":"To gradually stop using something, such as coal or single-use plastics.","clueFr":"Abandonner progressivement quelque chose par étapes.","ansEn":"phase out","ansFr":"supprimer progressivement","decoys":[["curb demand","freiner la demande"],["offset emissions","compenser des émissions"]]},{"level":7,"clueEn":"To infer the hidden meaning that was not explicitly stated.","clueFr":"Déduire le sens implicite qui n’est pas écrit noir sur blanc.","ansEn":"read between the lines","ansFr":"lire entre les lignes","decoys":[["jump to conclusions","conclure trop vite"],["miss the point","rater l’essentiel"]]},{"level":7,"clueEn":"Something that brings both welcome advantages and unwelcome downsides.","clueFr":"Quelque chose qui comporte à la fois un avantage et un inconvénient.","ansEn":"mixed blessing","ansFr":"avantage à double tranchant","decoys":[["rule of thumb","règle approximative"],["tipping point","seuil de basculement"]]},{"level":7,"clueEn":"An online space where people only hear opinions that mirror their own.","clueFr":"Un espace en ligne où l’on n’entend que des avis identiques aux siens.","ansEn":"echo chamber","ansFr":"chambre d’écho","decoys":[["paywall","accès payant"],["data breach","fuite de données"]]}];


/* === characters.mjs === */
/**
 * Playable heroes and customer cast for Brewmaster: The Quest Café & Lab.
 * All portraits and silhouettes map directly to English Quest's real WebP assets.
 */
const HERO_STRIDE = { columns: 8, rows: 4, side: 128, ground: 236 / 256 };
const BREWMASTER_STARTERS = Object.freeze(["maya", "sam"]);
const HEROES = [
  {
    id: "maya",
    name: "Maya",
    roleFr: "Héroïne des Mots",
    roleEn: "Word Heroine",
    accent: "#e11d48",
    ring: "#f6c332",
    featured: true,
    quipsOk: ["Sorted!", "Spot on!", "Coming right up!"],
    quipsSlip: ["Whoa, slippery!", "Watch the spill!"],
  },
  {
    id: "sam",
    name: "Sam",
    roleFr: "Éclaireur du Savoir",
    roleEn: "Knowledge Scout",
    accent: "#1e4ed8",
    ring: "#3ec6e8",
    featured: true,
    quipsOk: ["Express delivery!", "Right on time!"],
    quipsSlip: ["Yikes!", "Careful on the tiles!"],
  },
  {
    id: "juno",
    name: "Juno",
    roleFr: "Rebelle du Rythme",
    roleEn: "Rhythm Rebel",
    accent: "#9333ea",
    ring: "#f472b6",
    featured: true,
    quipsOk: ["Right on beat!", "Boom, served!"],
    quipsSlip: ["Whoa, off-beat!", "Hold steady!"],
  },
  {
    id: "k7",
    name: "K7",
    roleFr: "Automate Arcade",
    roleEn: "Arcade Bot",
    accent: "#ea580c",
    ring: "#2dd4bf",
    featured: true,
    quipsOk: ["BEEP-BOOP: SERVED!", "100% ACCURATE!"],
    quipsSlip: ["TRACTION ERROR!", "WHEEL SLIP!"],
  },
  {
    id: "basile",
    name: "Basile",
    roleFr: "Limier de Londres",
    roleEn: "London Sleuth",
    accent: "#b45309",
    ring: "#facc15",
    featured: true,
    quipsOk: ["Case solved!", "Elementary brew!"],
    quipsSlip: ["Blimey!", "A tricky puddle!"],
  },
  {
    id: "alma",
    name: "Alma",
    roleFr: "Exploratrice d'Atlas",
    roleEn: "Atlas Explorer",
    accent: "#0f766e",
    ring: "#fb7185",
    featured: true,
    quipsOk: ["Mapped & delivered!", "First-class service!"],
    quipsSlip: ["Careful on deck!", "Stormy floor!"],
  },
  {
    id: "ollie",
    name: "Ollie",
    roleFr: "Mascotte du Port",
    roleEn: "Harbour Mascot",
    accent: "#2563eb",
    ring: "#f6c332",
    featured: true,
    isQuadruped: true,
    quipsOk: ["Woof! Best cup ever!", "Tail-wagging brew!"],
    quipsSlip: ["Woof-whoa!", "Paws slipping!"],
  },
  {
    id: "brune",
    name: "Brune",
    roleFr: "Gardienne des Clés",
    roleEn: "Key Keeper",
    accent: "#991b1b",
    ring: "#f59e0b",
    featured: false,
    quipsOk: ["Locked & served!", "Golden timing!"],
    quipsSlip: ["Mind the keys!", "Slippery deck!"],
  },
  {
    id: "atlas",
    name: "Atlas",
    roleFr: "Gardien Polaire",
    roleEn: "Polar Guardian",
    accent: "#0284c7",
    ring: "#7dd3fc",
    featured: false,
    quipsOk: ["Cool as ice!", "Peak service!"],
    quipsSlip: ["Not even ice stops me!", "Whoa!"],
  },
  {
    id: "zenith",
    name: "Zénith",
    roleFr: "Tisseuse d'Étoiles",
    roleEn: "Star Weaver",
    accent: "#7e22ce",
    ring: "#34d399",
    featured: false,
    quipsOk: ["Pure starlight!", "Magic in a cup!"],
    quipsSlip: ["Gravity check!", "Oops!"],
  },
  {
    id: "rowan",
    name: "Rowan",
    roleFr: "Courrier du Ciel",
    roleEn: "Sky Courier",
    accent: "#9a3412",
    ring: "#fbbf24",
    featured: false,
    quipsOk: ["Express airmail!", "Touchdown!"],
    quipsSlip: ["Turbulence!", "Crosswind!"],
  },
  {
    id: "iona",
    name: "Iona",
    roleFr: "Coureuse des Brumes",
    roleEn: "Mist Runner",
    accent: "#0d9488",
    ring: "#a7f3d0",
    featured: false,
    quipsOk: ["Swift as mist!", "Crystal clear!"],
    quipsSlip: ["Misty floor!", "Steady!"],
  },
  {
    id: "silex",
    name: "Silex",
    roleFr: "Dragon d'Ambre",
    roleEn: "Amber Dragon",
    accent: "#c2410c",
    ring: "#fde047",
    featured: false,
    quipsOk: ["Piping hot!", "Fiery speed!"],
    quipsSlip: ["Watch the claws!", "Whoa!"],
  },
  {
    id: "leo",
    name: "Léo",
    roleFr: "Skateur des Quais",
    roleEn: "Quays Skater",
    accent: "#1d4ed8",
    ring: "#facc15",
    featured: true,
    quipsOk: ["Kickflip delivery!", "Rolling hot!"],
    quipsSlip: ["Whoa, wheel wobble!", "Watch the ramp!"],
  },
  {
    id: "toby",
    name: "Toby",
    roleFr: "Renard Messager",
    roleEn: "Fox Courier",
    accent: "#c2410c",
    ring: "#fbbf24",
    featured: true,
    isQuadruped: true,
    quipsOk: ["Special delivery!", "Swift as a fox!"],
    quipsSlip: ["Tail spin!", "Mind the papers!"],
  },
  {
    id: "ollie-chef",
    name: "Ollie Maître-Chef",
    roleFr: "Chef Étoilé",
    roleEn: "Head Chef",
    accent: "#b91c1c",
    ring: "#fde047",
    featured: true,
    isQuadruped: true,
    quipsOk: ["Five-star woof!", "Chef's special!"],
    quipsSlip: ["Hold my toque!", "Slippery sauce!"],
  },
  {
    id: "nora",
    name: "Laura",
    roleFr: "Apothicaire",
    roleEn: "Greenhouse Alchemist",
    accent: "#15803d",
    ring: "#86efac",
    featured: false,
    quipsOk: ["Freshly brewed!", "Botanical perfection!"],
    quipsSlip: ["Careful with the herbs!", "Puddle alert!"],
  },
  {
    id: "milo",
    name: "Milo",
    roleFr: "Gardien des Lettres",
    roleEn: "Golden Quill",
    accent: "#b45309",
    ring: "#fde047",
    featured: false,
    quipsOk: ["Written to perfection!", "Top marks!"],
    quipsSlip: ["Mind the ink!", "Steady nib!"],
  },
  {
    id: "yuki",
    name: "Yuki",
    roleFr: "Chouette des Archives",
    roleEn: "Archive Owl",
    accent: "#475569",
    ring: "#fbbf24",
    featured: false,
    quipsOk: ["Hoo-ray! Served!", "Wise choice!"],
    quipsSlip: ["Ruffled feathers!", "Hold the lantern!"],
  },
  {
    id: "sora",
    name: "Sora",
    roleFr: "Aviatrice des Toits",
    roleEn: "Rooftop Aviator",
    accent: "#dc2626",
    ring: "#e2e8f0",
    featured: false,
    quipsOk: ["Cleared for service!", "Sky-high speed!"],
    quipsSlip: ["Rough landing!", "Crosswind!"],
  },
  {
    id: "vega",
    name: "Vega",
    roleFr: "Capitaine Céleste",
    roleEn: "Star Captain",
    accent: "#1e3a8a",
    ring: "#fcd34d",
    featured: false,
    quipsOk: ["Stars aligned!", "Smooth sailing!"],
    quipsSlip: ["Charting a detour!", "Hold the helm!"],
  },
  {
    id: "griff",
    name: "Griff",
    roleFr: "Griffon Royal",
    roleEn: "Royal Griffin",
    accent: "#a16207",
    ring: "#fde68a",
    featured: false,
    isQuadruped: true,
    quipsOk: ["Royal banquet ready!", "Noble speed!"],
    quipsSlip: ["Steady talons!", "Whoa there!"],
  },
];
const HEROES_BY_ID = Object.fromEntries(HEROES.map((h) => [h.id, h]));
const CUSTOMER_GREETINGS = [
  "Hello!",
  "Quick please!",
  "Excuse me!",
  "Hi there!",
  "Ready to order!",
];
const CUSTOMER_HAPPY_LINES = [
  "Cheers! Delicious!",
  "Spot on! Thank you!",
  "Brilliant! Just what I needed!",
  "Five stars! Thanks!",
  "You're a lifesaver!",
];
const CUSTOMER_VIP_LINES = [
  "VIP speed! Double tip for you!",
  "Extraordinary brew! Merci & cheers!",
  "Golden service! Worth every coin!",
];


/* === content-cafe.mjs === */
/**
 * Mode A: La Cuisine des Héros (Single continuous A1 -> B2+ Overcooked progression)
 * - ~136 distinct, concrete, 100%-illustrable English words:
 *     * 32 Cooking Action Verbs (all 30 COOKING words from vocabulary-topics.ts + HEAT & TOAST)
 *     * 89 Foods, Drinks, Fruits, Vegetables, Proteins, Spices & Kitchen Containers (FOOD 1-2 + HOUSE & HOME 1-2)
 *     * 15 Taste, Temperature & State Adjectives (FOOD 3 + core states: HOT, ICED, SWEET, SPICY, SOUR, SALTY, BITTER, RAW...)
 * - Ultra-short scannable 100%-English commands (3-7 words) + clickable French glossary
 * - Built for progressive label fade-out (Discovery Image+Word -> Memory Image-Only -> Concept Clues!)
 */
const PREP_VERBS = {
  // A1 (Paliers 1-4)
  heat: { id: "heat", label: "HEAT", past: "Hot", fr: "chauffer", color: "#ef4444", kind: "kettle" },
  pour: { id: "pour", label: "POUR", past: "Poured", fr: "verser", color: "#0284c7", kind: "jug" },
  toast: { id: "toast", label: "TOAST", past: "Toasted", fr: "griller (grille-pain)", color: "#d97706", kind: "toaster" },
  spread: { id: "spread", label: "SPREAD", past: "Spread", fr: "étaler / tartiner", color: "#eab308", kind: "knife" },
  peel: { id: "peel", label: "PEEL", past: "Peeled", fr: "éplucher", color: "#16a34a", kind: "peeler" },
  slice: { id: "slice", label: "SLICE", past: "Sliced", fr: "couper en tranches", color: "#0ea5e9", kind: "board" },
  stir: { id: "stir", label: "STIR", past: "Stirred", fr: "remuer", color: "#2563eb", kind: "pot" },
  sprinkle: { id: "sprinkle", label: "SPRINKLE", past: "Sprinkled", fr: "saupoudrer", color: "#a855f7", kind: "shaker" },
  // A2 (Paliers 5-8)
  boil: { id: "boil", label: "BOIL", past: "Boiled", fr: "faire bouillir", color: "#2563eb", kind: "pot" },
  fry: { id: "fry", label: "FRY", past: "Fried", fr: "faire frire", color: "#ea580c", kind: "pan" },
  bake: { id: "bake", label: "BAKE", past: "Baked", fr: "cuire au four", color: "#b45309", kind: "oven" },
  knead: { id: "knead", label: "KNEAD", past: "Kneaded", fr: "pétrir la pâte", color: "#ca8a04", kind: "roller" },
  whisk: { id: "whisk", label: "WHISK", past: "Whisked", fr: "fouetter", color: "#9333ea", kind: "whisk" },
  grate: { id: "grate", label: "GRATE", past: "Grated", fr: "râper", color: "#64748b", kind: "grater" },
  chop: { id: "chop", label: "CHOP", past: "Chopped", fr: "hacher", color: "#0f766e", kind: "board" },
  roast: { id: "roast", label: "ROAST", past: "Roasted", fr: "rôtir au four", color: "#c2410c", kind: "oven" },
  // B1 (Paliers 9-12)
  steam: { id: "steam", label: "STEAM", past: "Steamed", fr: "cuire à la vapeur", color: "#06b6d4", kind: "steamer" },
  blend: { id: "blend", label: "BLEND", past: "Blended", fr: "mixer", color: "#7c3aed", kind: "blender" },
  drain: { id: "drain", label: "DRAIN", past: "Drained", fr: "égoutter", color: "#0284c7", kind: "colander" },
  crush: { id: "crush", label: "CRUSH", past: "Crushed", fr: "écraser / piler", color: "#78716c", kind: "mortar" },
  sift: { id: "sift", label: "SIFT", past: "Sifted", fr: "tamiser", color: "#d97706", kind: "sieve" },
  caramelise: { id: "caramelise", label: "CARAMELISE", past: "Caramelised", fr: "caraméliser", color: "#b45309", kind: "pan" },
  season: { id: "season", label: "SEASON", past: "Seasoned", fr: "assaisonner", color: "#15803d", kind: "shaker" },
  garnish: { id: "garnish", label: "GARNISH", past: "Garnished", fr: "garnir / dresser", color: "#16a34a", kind: "plate" },
  // B2 (Paliers 13-16)
  simmer: { id: "simmer", label: "SIMMER", past: "Simmered", fr: "faire mijoter", color: "#be123c", kind: "pot" },
  sear: { id: "sear", label: "SEAR", past: "Seared", fr: "saisir à feu vif", color: "#dc2626", kind: "pan" },
  fillet: { id: "fillet", label: "FILLET", past: "Filleted", fr: "lever les filets", color: "#0369a1", kind: "knife" },
  poach: { id: "poach", label: "POACH", past: "Poached", fr: "pocher doucement", color: "#0891b2", kind: "pot" },
  marinate: { id: "marinate", label: "MARINATE", past: "Marinated", fr: "faire mariner", color: "#15803d", kind: "bowl" },
  glaze: { id: "glaze", label: "GLAZE", past: "Glazed", fr: "napper d'un glaçage", color: "#d946ef", kind: "brush" },
  reduce: { id: "reduce", label: "REDUCE", past: "Reduced", fr: "faire réduire", color: "#991b1b", kind: "pot" },
  ferment: { id: "ferment", label: "FERMENT", past: "Fermented", fr: "faire fermenter", color: "#65a30d", kind: "jar" },
};
const KITCHEN_ITEMS = {
  // Drinks (8)
  tea: { id: "tea", label: "Tea", short: "TEA", fr: "thé", color: "#22a06b", icon: "tea" },
  coffee: { id: "coffee", label: "Coffee", short: "COFFEE", fr: "café", color: "#7c3f1d", icon: "coffee" },
  cocoa: { id: "cocoa", label: "Cocoa", short: "COCOA", fr: "chocolat chaud", color: "#9a4b23", icon: "cocoa" },
  lemonade: { id: "lemonade", label: "Lemonade", short: "LEMONADE", fr: "citronnade", color: "#eab308", icon: "lemonade" },
  juice: { id: "juice", label: "Juice", short: "JUICE", fr: "jus de fruit", color: "#f97316", icon: "juice" },
  water: { id: "water", label: "Water", short: "WATER", fr: "eau", color: "#38bdf8", icon: "water" },
  smoothie: { id: "smoothie", label: "Smoothie", short: "SMOOTHIE", fr: "smoothie", color: "#ec4899", icon: "smoothie" },
  broth: { id: "broth", label: "Broth", short: "BROTH", fr: "bouillon", color: "#d97706", icon: "soup" },

  // Bakery & Breakfast (13)
  bread: { id: "bread", label: "Bread", short: "BREAD", fr: "pain", color: "#d97706", icon: "bread" },
  toast: { id: "toast", label: "Toast", short: "TOAST", fr: "pain grillé", color: "#b45309", icon: "toast" },
  croissant: { id: "croissant", label: "Croissant", short: "CROISSANT", fr: "croissant", color: "#eab308", icon: "croissant" },
  muffin: { id: "muffin", label: "Muffin", short: "MUFFIN", fr: "muffin", color: "#d97706", icon: "muffin" },
  brownie: { id: "brownie", label: "Brownie", short: "BROWNIE", fr: "brownie", color: "#5c260d", icon: "brownie" },
  pancake: { id: "pancake", label: "Pancake", short: "PANCAKE", fr: "crêpe épaisse", color: "#c2410c", icon: "pancake" },
  waffle: { id: "waffle", label: "Waffle", short: "WAFFLE", fr: "gaufre", color: "#eab308", icon: "waffle" },
  porridge: { id: "porridge", label: "Porridge", short: "PORRIDGE", fr: "bouillie d'avoine", color: "#ca8a04", icon: "porridge" },
  dough: { id: "dough", label: "Dough", short: "DOUGH", fr: "pâte à pain", color: "#fef3c7", icon: "dough" },
  cake: { id: "cake", label: "Cake", short: "CAKE", fr: "gâteau", color: "#f472b6", icon: "cake" },
  pie: { id: "pie", label: "Pie", short: "PIE", fr: "tarte", color: "#d97706", icon: "pie" },
  cookie: { id: "cookie", label: "Cookie", short: "COOKIE", fr: "biscuit", color: "#b45309", icon: "cookie" },
  sandwich: { id: "sandwich", label: "Sandwich", short: "SANDWICH", fr: "sandwich", color: "#d97706", icon: "sandwich" },

  // Mains, Proteins & Dishes (15)
  egg: { id: "egg", label: "Egg", short: "EGG", fr: "œuf", color: "#fef08a", icon: "egg" },
  omelette: { id: "omelette", label: "Omelette", short: "OMELETTE", fr: "omelette", color: "#facc15", icon: "omelette" },
  cheese: { id: "cheese", label: "Cheese", short: "CHEESE", fr: "fromage", color: "#fbbf24", icon: "cheese" },
  sausage: { id: "sausage", label: "Sausage", short: "SAUSAGE", fr: "saucisse", color: "#991b1b", icon: "sausage" },
  chicken: { id: "chicken", label: "Chicken", short: "CHICKEN", fr: "poulet", color: "#c2410c", icon: "chicken" },
  steak: { id: "steak", label: "Steak", short: "STEAK", fr: "steak", color: "#7f1d1d", icon: "steak" },
  fish: { id: "fish", label: "Fish", short: "FISH", fr: "poisson", color: "#0ea5e9", icon: "fish" },
  salmon: { id: "salmon", label: "Salmon", short: "SALMON", fr: "saumon", color: "#fb7185", icon: "salmon" },
  shrimp: { id: "shrimp", label: "Shrimp", short: "SHRIMP", fr: "crevette", color: "#fb923c", icon: "shrimp" },
  soup: { id: "soup", label: "Soup", short: "SOUP", fr: "soupe", color: "#ea580c", icon: "soup" },
  pasta: { id: "pasta", label: "Pasta", short: "PASTA", fr: "pâtes", color: "#eab308", icon: "pasta" },
  rice: { id: "rice", label: "Rice", short: "RICE", fr: "riz", color: "#e2e8f0", icon: "rice" },
  salad: { id: "salad", label: "Salad", short: "SALAD", fr: "salade", color: "#16a34a", icon: "salad" },
  pizza: { id: "pizza", label: "Pizza", short: "PIZZA", fr: "pizza", color: "#dc2626", icon: "pizza" },
  sauce: { id: "sauce", label: "Sauce", short: "SAUCE", fr: "sauce", color: "#b91c1c", icon: "sauce" },

  // Vegetables (16)
  carrot: { id: "carrot", label: "Carrot", short: "CARROT", fr: "carotte", color: "#f97316", icon: "carrot" },
  potato: { id: "potato", label: "Potato", short: "POTATO", fr: "pomme de terre", color: "#b45309", icon: "potato" },
  tomato: { id: "tomato", label: "Tomato", short: "TOMATO", fr: "tomate", color: "#ef4444", icon: "tomato" },
  onion: { id: "onion", label: "Onion", short: "ONION", fr: "oignon", color: "#a855f7", icon: "onion" },
  mushroom: { id: "mushroom", label: "Mushroom", short: "MUSHROOM", fr: "champignon", color: "#92400e", icon: "mushroom" },
  cucumber: { id: "cucumber", label: "Cucumber", short: "CUCUMBER", fr: "concombre", color: "#16a34a", icon: "cucumber" },
  lettuce: { id: "lettuce", label: "Lettuce", short: "LETTUCE", fr: "laitue", color: "#22c55e", icon: "lettuce" },
  corn: { id: "corn", label: "Corn", short: "CORN", fr: "maïs", color: "#facc15", icon: "corn" },
  pea: { id: "pea", label: "Peas", short: "PEAS", fr: "petits pois", color: "#22c55e", icon: "pea" },
  bean: { id: "bean", label: "Beans", short: "BEANS", fr: "haricots", color: "#78350f", icon: "bean" },
  spinach: { id: "spinach", label: "Spinach", short: "SPINACH", fr: "épinards", color: "#15803d", icon: "spinach" },
  leek: { id: "leek", label: "Leek", short: "LEEK", fr: "poireau", color: "#65a30d", icon: "leek" },
  beetroot: { id: "beetroot", label: "Beetroot", short: "BEETROOT", fr: "betterave", color: "#9f1239", icon: "beetroot" },
  radish: { id: "radish", label: "Radish", short: "RADISH", fr: "radis", color: "#e11d48", icon: "radish" },
  cabbage: { id: "cabbage", label: "Cabbage", short: "CABBAGE", fr: "chou", color: "#4ade80", icon: "cabbage" },
  avocado: { id: "avocado", label: "Avocado", short: "AVOCADO", fr: "avocat", color: "#15803d", icon: "avocado" },

  // Fruits (12)
  apple: { id: "apple", label: "Apple", short: "APPLE", fr: "pomme", color: "#dc2626", icon: "apple" },
  banana: { id: "banana", label: "Banana", short: "BANANA", fr: "banane", color: "#facc15", icon: "banana" },
  pear: { id: "pear", label: "Pear", short: "PEAR", fr: "poire", color: "#84cc16", icon: "pear" },
  lemon: { id: "lemon", label: "Lemon", short: "LEMON", fr: "citron", color: "#fde047", icon: "lemon" },
  peach: { id: "peach", label: "Peach", short: "PEACH", fr: "pêche", color: "#fb923c", icon: "peach" },
  melon: { id: "melon", label: "Melon", short: "MELON", fr: "melon", color: "#f59e0b", icon: "melon" },
  plum: { id: "plum", label: "Plum", short: "PLUM", fr: "prune", color: "#7e22ce", icon: "plum" },
  cherry: { id: "cherry", label: "Cherry", short: "CHERRY", fr: "cerise", color: "#be123c", icon: "cherry" },
  kiwi: { id: "kiwi", label: "Kiwi", short: "KIWI", fr: "kiwi", color: "#65a30d", icon: "kiwi" },
  grape: { id: "grape", label: "Grapes", short: "GRAPES", fr: "raisin", color: "#9333ea", icon: "grape" },
  apricot: { id: "apricot", label: "Apricot", short: "APRICOT", fr: "abricot", color: "#fb923c", icon: "apricot" },
  strawberry: { id: "strawberry", label: "Strawberry", short: "STRAWBERRY", fr: "fraise", color: "#e11d48", icon: "strawberry" },

  // Modifiers, Seasonings, Herbs & Spices (19)
  milk: { id: "milk", label: "Milk", short: "MILK", fr: "lait", color: "#3ec6e8", icon: "milk" },
  cream: { id: "cream", label: "Cream", short: "CREAM", fr: "crème", color: "#fef3c7", icon: "cream" },
  honey: { id: "honey", label: "Honey", short: "HONEY", fr: "miel", color: "#f59e0b", icon: "honey" },
  sugar: { id: "sugar", label: "Sugar", short: "SUGAR", fr: "sucre", color: "#f8fafc", icon: "sugar" },
  ice: { id: "ice", label: "Ice", short: "ICE", fr: "glaçons", color: "#38bdf8", icon: "ice" },
  butter: { id: "butter", label: "Butter", short: "BUTTER", fr: "beurre", color: "#fde047", icon: "butter" },
  jam: { id: "jam", label: "Jam", short: "JAM", fr: "confiture", color: "#e11d48", icon: "jam" },
  salt: { id: "salt", label: "Salt", short: "SALT", fr: "sel", color: "#cbd5e1", icon: "salt" },
  pepper: { id: "pepper", label: "Pepper", short: "PEPPER", fr: "poivre", color: "#334155", icon: "pepper" },
  garlic: { id: "garlic", label: "Garlic", short: "GARLIC", fr: "ail", color: "#f1f5f9", icon: "garlic" },
  oil: { id: "oil", label: "Oil", short: "OIL", fr: "huile", color: "#eab308", icon: "oil" },
  olive: { id: "olive", label: "Olive", short: "OLIVE", fr: "olive", color: "#4d7c0f", icon: "olive" },
  flour: { id: "flour", label: "Flour", short: "FLOUR", fr: "farine", color: "#fef3c7", icon: "flour" },
  chili: { id: "chili", label: "Chili", short: "CHILI", fr: "piment", color: "#dc2626", icon: "chili" },
  ginger: { id: "ginger", label: "Ginger", short: "GINGER", fr: "gingembre", color: "#ca8a04", icon: "ginger" },
  mint: { id: "mint", label: "Mint", short: "MINT", fr: "menthe", color: "#10b981", icon: "mint" },
  basil: { id: "basil", label: "Basil", short: "BASIL", fr: "basilic", color: "#16a34a", icon: "basil" },
  cinnamon: { id: "cinnamon", label: "Cinnamon", short: "CINNAMON", fr: "cannelle", color: "#92400e", icon: "cinnamon" },
  vinegar: { id: "vinegar", label: "Vinegar", short: "VINEGAR", fr: "vinaigre", color: "#7f1d1d", icon: "vinegar" },
  mustard: { id: "mustard", label: "Mustard", short: "MUSTARD", fr: "moutarde", color: "#ca8a04", icon: "mustard" },
  nut: { id: "nut", label: "Nuts", short: "NUTS", fr: "noix", color: "#92400e", icon: "nut" },

  // Serving Containers (HOUSE & HOME 1-2 — 6 containers)
  teacup: { id: "teacup", label: "Teacup", short: "TEACUP", fr: "tasse à thé", color: "#0ea5e9", icon: "teacup", container: true, prepPhrase: "in a teacup" },
  glass: { id: "glass", label: "Glass", short: "GLASS", fr: "verre", color: "#38bdf8", icon: "glass", container: true, prepPhrase: "in a glass" },
  bowl: { id: "bowl", label: "Bowl", short: "BOWL", fr: "bol", color: "#f97316", icon: "bowl_item", container: true, prepPhrase: "in a bowl" },
  plate: { id: "plate", label: "Plate", short: "PLATE", fr: "assiette", color: "#94a3b8", icon: "plate_item", container: true, prepPhrase: "on a plate" },
  jug: { id: "jug", label: "Jug", short: "JUG", fr: "carafe", color: "#2563eb", icon: "jug_item", container: true, prepPhrase: "in a jug" },
  bottle: { id: "bottle", label: "Bottle", short: "BOTTLE", fr: "bouteille", color: "#10b981", icon: "bottle", container: true, prepPhrase: "in a bottle" },
};

/**
 * 15 Taste, Temperature & State concepts (FOOD 3 + core culinary adjectives)
 * STRICTLY logical: e.g. CREAMY = cream ONLY (never butter!), HOT = heat/boil/simmer on hot dishes,
 * ICED/COLD = ice on drinks only, SPICY = chili/pepper/ginger on savoury dishes only!
 */
const TASTE_CONCEPTS = {
  hot: { id: "hot", label: "HOT", fr: "chaud (fais chauffer !)", kind: "prep", preps: ["heat", "boil", "simmer"], mains: ["tea", "coffee", "cocoa", "soup", "broth", "pasta", "porridge", "rice", "sauce"] },
  toasted: { id: "toasted", label: "TOASTED", fr: "grillé (grille-pain !)", kind: "prep", preps: ["toast"], mains: ["bread", "croissant", "sandwich", "waffle"] },
  raw: { id: "raw", label: "RAW", fr: "cru (ne le cuis pas !)", kind: "no-prep", mains: ["carrot", "tomato", "cucumber", "mushroom", "salmon", "avocado", "cabbage", "radish", "apple", "pear", "spinach", "beetroot"] },
  iced: { id: "iced", label: "ICED", fr: "glacé (ajoute des glaçons)", kind: "mod", mods: ["ice"], mains: ["tea", "coffee", "lemonade", "water", "smoothie", "juice"] },
  cold: { id: "cold", label: "COLD", fr: "froid (ajoute des glaçons)", kind: "mod", mods: ["ice"], mains: ["tea", "lemonade", "water", "smoothie", "juice"] },
  sweet: { id: "sweet", label: "SWEET", fr: "sucré (miel, sucre ou confiture)", kind: "mod", mods: ["honey", "sugar", "jam"], mains: ["tea", "coffee", "cocoa", "lemonade", "porridge", "bread", "croissant", "waffle", "pancake", "banana", "pear", "peach", "melon", "cake", "pie", "smoothie", "apple", "apricot", "plum"] },
  salty: { id: "salty", label: "SALTY", fr: "salé (ajoute du sel)", kind: "mod", mods: ["salt"], mains: ["soup", "broth", "pasta", "rice", "egg", "omelette", "sausage", "chicken", "steak", "fish", "salmon", "shrimp", "potato", "carrot", "mushroom", "corn", "beetroot", "cabbage", "radish", "salad", "sauce", "avocado", "cheese", "leek", "spinach"] },
  sour: { id: "sour", label: "SOUR", fr: "acide (citron ou vinaigre)", kind: "mod", mods: ["lemon", "vinegar"], mains: ["lemonade", "salad", "sauce", "cabbage", "radish"] },
  spicy: { id: "spicy", label: "SPICY", fr: "épicé (piment, poivre ou gingembre)", kind: "mod", mods: ["chili", "pepper", "ginger"], mains: ["soup", "broth", "pasta", "egg", "omelette", "sausage", "chicken", "steak", "fish", "salmon", "shrimp", "potato", "mushroom", "corn", "beetroot", "cabbage", "radish", "salad", "sauce"] },
  creamy: { id: "creamy", label: "CREAMY", fr: "crémeux (ajoute de la crème !)", kind: "mod", mods: ["cream"], mains: ["pancake", "omelette", "cake", "apple", "pear", "banana", "broth", "mushroom", "soup", "pasta"] },
  fresh: { id: "fresh", label: "FRESH", fr: "frais (menthe ou basilic)", kind: "mod", mods: ["mint", "basil"], mains: ["melon", "peach", "pear", "soup", "pasta", "rice", "salad", "steak", "shrimp", "avocado", "potato"] },
  crunchy: { id: "crunchy", label: "CRUNCHY", fr: "croquant (ajoute des noix)", kind: "mod", mods: ["nut"], mains: ["porridge", "salad", "cake", "pie", "apple", "pear", "waffle", "pancake"] },
  bitter: { id: "bitter", label: "BITTER", fr: "amer (sans sucre ni miel !)", kind: "forbid", mods: ["honey", "sugar", "milk", "cream"], mains: ["coffee", "cocoa", "tea"] },
  juicy: { id: "juicy", label: "JUICY", fr: "juteux (bien frais)", kind: "flavor", mains: ["peach", "pear", "melon", "steak", "chicken", "apple", "plum", "apricot"] },
  ripe: { id: "ripe", label: "RIPE", fr: "mûr (à point)", kind: "flavor", mains: ["banana", "pear", "peach", "melon", "avocado", "apricot", "plum"] },
};

/**
 * 16 Continuous Kitchen Stages (4 per CEFR band: A1 P1-P4 -> A2 P5-P8 -> B1 P9-P12 -> B2+ P13-P16)
 * Every single one of the 32 Cooking Action Verbs gets its own central station!
 */
const KITCHEN_STAGES = [
  // --- A1 (Paliers 1-4: LIGHTER, CLEANER TABLES: 8 to 10 stations max!) ---
  {
    id: "stage-1", index: 1, cefr: "A1",
    titleFr: "Palier 1 (A1) · Café du QG", titleEn: "Hero HQ Café",
    ordersNeeded: 4, maxCustomers: 2, patienceSec: 48, enableRoamer: false,
    mains: ["tea", "coffee", "lemonade"],
    preps: ["heat"],
    mods: ["milk", "honey"],
    sides: ["muffin", "croissant"],
    prepRate: 0.45, maxMods: 1, negationRate: 0.0, sideRate: 0.35, twistRate: 0.0, conceptRate: 0.25,
  },
  {
    id: "stage-2", index: 2, cefr: "A1",
    titleFr: "Palier 2 (A1) · Petit-Déjeuner", titleEn: "Morning Bakery",
    ordersNeeded: 4, maxCustomers: 2, patienceSec: 46, enableRoamer: false,
    mains: ["bread", "waffle", "sandwich"],
    preps: ["toast", "spread"],
    mods: ["butter", "jam", "plate"],
    sides: ["apple", "cookie"],
    prepRate: 0.65, maxMods: 1, negationRate: 0.15, sideRate: 0.4, twistRate: 0.0, conceptRate: 0.3,
  },
  {
    id: "stage-3", index: 3, cefr: "A1",
    titleFr: "Palier 3 (A1+) · Verger & Fruits", titleEn: "Hero Orchard",
    ordersNeeded: 4, maxCustomers: 2, patienceSec: 44, enableRoamer: false,
    mains: ["banana", "pear", "peach"],
    preps: ["peel", "slice"],
    mods: ["sugar", "honey", "bowl"],
    sides: ["cherry", "strawberry"],
    prepRate: 0.7, maxMods: 1, negationRate: 0.2, sideRate: 0.4, twistRate: 0.0, conceptRate: 0.35,
  },
  {
    id: "stage-4", index: 4, cefr: "A1",
    titleFr: "Palier 4 (A1+) · Potager & Bols", titleEn: "Garden Kitchen",
    ordersNeeded: 4, maxCustomers: 2, patienceSec: 43, enableRoamer: false,
    mains: ["porridge", "soup", "salad"],
    preps: ["stir", "sprinkle"],
    mods: ["salt", "oil", "nut"],
    sides: ["carrot", "tomato"],
    prepRate: 0.75, maxMods: 1, negationRate: 0.25, sideRate: 0.45, twistRate: 0.0, conceptRate: 0.4,
  },

  // --- A2 (Paliers 5-8: Full variety, still crisp & punchy!) ---
  {
    id: "stage-5", index: 5, cefr: "A2",
    titleFr: "Palier 5 (A2) · Bistro de Londres", titleEn: "London Bistro",
    ordersNeeded: 5, maxCustomers: 2, patienceSec: 42, enableRoamer: true,
    mains: ["soup", "pasta", "egg", "sausage"],
    preps: ["boil", "fry"],
    mods: ["salt", "pepper", "garlic", "oil"],
    sides: ["tomato", "onion", "bread"],
    prepRate: 0.8, maxMods: 2, negationRate: 0.3, sideRate: 0.45, twistRate: 0.0, conceptRate: 0.45,
  },
  {
    id: "stage-6", index: 6, cefr: "A2",
    titleFr: "Palier 6 (A2) · Four & Boulangerie", titleEn: "Hero Bakery",
    ordersNeeded: 5, maxCustomers: 2, patienceSec: 41, enableRoamer: true,
    mains: ["pizza", "dough", "pie", "cake"],
    preps: ["bake", "knead"],
    mods: ["flour", "butter", "sugar", "plate"],
    sides: ["plum", "grape", "cookie"],
    prepRate: 0.8, maxMods: 2, negationRate: 0.3, sideRate: 0.45, twistRate: 0.12, conceptRate: 0.45,
  },
  {
    id: "stage-7", index: 7, cefr: "A2",
    titleFr: "Palier 7 (A2+) · Brunch & Fromage", titleEn: "Brunch Counter",
    ordersNeeded: 5, maxCustomers: 3, patienceSec: 40, enableRoamer: true,
    mains: ["pancake", "omelette", "cheese", "carrot"],
    preps: ["whisk", "grate"],
    mods: ["milk", "cream", "butter", "salt"],
    sides: ["avocado", "strawberry", "toast"],
    prepRate: 0.85, maxMods: 2, negationRate: 0.35, sideRate: 0.45, twistRate: 0.15, conceptRate: 0.5,
  },
  {
    id: "stage-8", index: 8, cefr: "A2",
    titleFr: "Palier 8 (A2+) · Rôtisserie du Port", titleEn: "Harbour Roast",
    ordersNeeded: 5, maxCustomers: 3, patienceSec: 39, enableRoamer: true,
    mains: ["chicken", "potato", "mushroom", "corn"],
    preps: ["chop", "roast"],
    mods: ["garlic", "pepper", "oil", "salt"],
    sides: ["lettuce", "pea", "bean"],
    prepRate: 0.85, maxMods: 2, negationRate: 0.35, sideRate: 0.5, twistRate: 0.16, conceptRate: 0.5,
  },

  // --- B1 (Paliers 9-12: Simple, natural, polite English sentences — playable!) ---
  {
    id: "stage-9", index: 9, cefr: "B1",
    titleFr: "Palier 9 (B1) · Vapeur & Smoothies", titleEn: "Steam & Blend Bar",
    ordersNeeded: 5, maxCustomers: 3, patienceSec: 40, enableRoamer: true,
    mains: ["leek", "spinach", "smoothie", "apricot"],
    preps: ["steam", "blend"],
    mods: ["salt", "honey", "ice", "glass"],
    sides: ["grape", "peach", "water"],
    prepRate: 0.85, maxMods: 2, negationRate: 0.35, sideRate: 0.45, twistRate: 0.18, conceptRate: 0.55,
  },
  {
    id: "stage-10", index: 10, cefr: "B1",
    titleFr: "Palier 10 (B1) · Pâtes & Mortier", titleEn: "Pasta & Spice Lab",
    ordersNeeded: 5, maxCustomers: 3, patienceSec: 39, enableRoamer: true,
    mains: ["pasta", "rice", "avocado", "potato"],
    preps: ["drain", "crush"],
    mods: ["garlic", "olive", "basil", "bowl"],
    sides: ["tomato", "onion", "bean"],
    prepRate: 0.85, maxMods: 2, negationRate: 0.35, sideRate: 0.45, twistRate: 0.18, conceptRate: 0.55,
  },
  {
    id: "stage-11", index: 11, cefr: "B1",
    titleFr: "Palier 11 (B1+) · Pâtisserie Fine", titleEn: "Sweet Studio",
    ordersNeeded: 5, maxCustomers: 3, patienceSec: 39, enableRoamer: true,
    mains: ["cake", "apple", "pear", "banana"],
    preps: ["sift", "caramelise"],
    mods: ["flour", "sugar", "cinnamon", "cream"],
    sides: ["plum", "cherry", "nut"],
    prepRate: 0.9, maxMods: 2, negationRate: 0.35, sideRate: 0.45, twistRate: 0.2, conceptRate: 0.55,
  },
  {
    id: "stage-12", index: 12, cefr: "B1",
    titleFr: "Palier 12 (B1+) · Table Épicée", titleEn: "Spice Bistro",
    ordersNeeded: 5, maxCustomers: 3, patienceSec: 38, enableRoamer: true,
    mains: ["steak", "salad", "shrimp", "soup"],
    preps: ["season", "garnish"],
    mods: ["chili", "ginger", "basil", "mustard"],
    sides: ["radish", "cucumber", "lemon"],
    prepRate: 0.9, maxMods: 2, negationRate: 0.4, sideRate: 0.5, twistRate: 0.2, conceptRate: 0.6,
  },

  // --- B2+ (Paliers 13-16: Natural Chef-Table sentences, max 3-4 playable steps!) ---
  {
    id: "stage-13", index: 13, cefr: "B2",
    titleFr: "Palier 13 (B2) · Haute Cuisine", titleEn: "London Chef Table",
    ordersNeeded: 6, maxCustomers: 3, patienceSec: 38, enableRoamer: true,
    mains: ["broth", "steak", "mushroom", "beetroot"],
    preps: ["simmer", "sear"],
    mods: ["garlic", "pepper", "cream", "salt"],
    sides: ["leek", "spinach", "radish"],
    prepRate: 0.9, maxMods: 2, negationRate: 0.4, sideRate: 0.5, twistRate: 0.22, conceptRate: 0.6,
  },
  {
    id: "stage-14", index: 14, cefr: "B2",
    titleFr: "Palier 14 (B2) · Poissons & Pochage", titleEn: "Thames Seafood",
    ordersNeeded: 6, maxCustomers: 3, patienceSec: 38, enableRoamer: true,
    mains: ["fish", "salmon", "egg", "chicken"],
    preps: ["fillet", "poach"],
    mods: ["lemon", "butter", "vinegar", "plate"],
    sides: ["pea", "leek", "spinach"],
    prepRate: 0.9, maxMods: 2, negationRate: 0.4, sideRate: 0.5, twistRate: 0.22, conceptRate: 0.6,
  },
  {
    id: "stage-15", index: 15, cefr: "B2",
    titleFr: "Palier 15 (B2+) · Saveurs du Monde", titleEn: "Flavour Studio",
    ordersNeeded: 6, maxCustomers: 3, patienceSec: 37, enableRoamer: true,
    mains: ["chicken", "shrimp", "apricot", "plum"],
    preps: ["marinate", "glaze"],
    mods: ["honey", "chili", "ginger", "oil"],
    sides: ["avocado", "beetroot", "cabbage"],
    prepRate: 0.95, maxMods: 2, negationRate: 0.45, sideRate: 0.5, twistRate: 0.24, conceptRate: 0.65,
  },
  {
    id: "stage-16", index: 16, cefr: "B2",
    titleFr: "Palier 16 (B2+) · Maître Étoilé", titleEn: "Master Kitchen",
    ordersNeeded: 6, maxCustomers: 3, patienceSec: 36, enableRoamer: true,
    mains: ["sauce", "broth", "cabbage", "radish"],
    preps: ["reduce", "ferment"],
    mods: ["vinegar", "salt", "chili", "bottle"],
    sides: ["beetroot", "olive", "garlic"],
    prepRate: 0.95, maxMods: 2, negationRate: 0.45, sideRate: 0.5, twistRate: 0.24, conceptRate: 0.65,
  },
];

// Idiomatic English culinary verb pairings so EVERY order reads like 100% authentic English!
const NATURAL_PREPS = {
  tea: ["heat", "pour"],
  coffee: ["heat", "pour"],
  cocoa: ["heat", "pour"],
  lemonade: ["pour"],
  water: ["pour", "stir"],
  smoothie: ["blend", "pour"],
  broth: ["simmer", "reduce", "boil", "stir"],
  bread: ["toast", "spread", "slice"],
  toast: ["spread", "toast"],
  croissant: ["heat"],
  sandwich: ["toast", "spread"],
  waffle: ["toast", "bake"],
  banana: ["peel", "slice", "blend", "caramelise"],
  pear: ["peel", "slice", "poach", "caramelise"],
  peach: ["peel", "slice", "blend", "poach"],
  melon: ["peel", "slice"],
  porridge: ["stir", "sprinkle", "boil"],
  soup: ["stir", "sprinkle", "boil", "season", "garnish", "simmer"],
  salad: ["sprinkle", "season", "garnish", "marinate"],
  pasta: ["boil", "drain"],
  egg: ["boil", "fry", "poach", "whisk"],
  sausage: ["fry", "boil", "roast"],
  pizza: ["bake"],
  dough: ["knead", "bake"],
  pie: ["bake"],
  cake: ["bake", "sift", "glaze"],
  pancake: ["whisk", "fry"],
  omelette: ["whisk", "fry"],
  cheese: ["grate"],
  carrot: ["grate", "peel", "slice", "chop", "roast"],
  chicken: ["roast", "poach", "marinate", "glaze", "sear"],
  potato: ["chop", "roast", "crush", "peel", "boil"],
  mushroom: ["chop", "roast", "sear"],
  corn: ["roast", "boil"],
  leek: ["steam", "chop", "simmer"],
  spinach: ["steam", "blend"],
  apricot: ["blend", "glaze", "poach"],
  rice: ["drain", "steam", "boil", "simmer", "stir", "sprinkle"],
  avocado: ["crush", "slice"],
  apple: ["caramelise", "peel", "slice", "bake"],
  onion: ["caramelise", "chop", "fry"],
  steak: ["season", "garnish", "sear"],
  shrimp: ["season", "garnish", "marinate", "sear"],
  beetroot: ["simmer", "sear", "roast"],
  fish: ["fillet", "poach", "sear"],
  salmon: ["fillet", "poach", "glaze", "marinate"],
  plum: ["glaze", "marinate", "poach"],
  sauce: ["reduce", "simmer", "stir"],
  cabbage: ["ferment", "chop", "steam"],
  radish: ["ferment", "slice"],
};

// Strict culinary modifier compatibility: ZERO weird pairings (never "lemonade + milk", "pizza + sugar", "leek + ice", etc.)
const ALLOWED_MODS_BY_MAIN = {
  tea: ["milk", "honey", "ice", "sugar", "lemon", "mint", "teacup", "glass"],
  coffee: ["milk", "honey", "ice", "sugar", "cream", "teacup"],
  cocoa: ["milk", "honey", "sugar", "cream", "cinnamon", "teacup"],
  lemonade: ["honey", "ice", "sugar", "mint", "glass"],
  smoothie: ["honey", "ice", "mint", "glass", "jug"],
  bread: ["butter", "jam", "honey", "plate"],
  croissant: ["butter", "jam", "honey", "plate"],
  sandwich: ["butter", "mustard", "plate"],
  waffle: ["butter", "jam", "honey", "sugar", "cream", "plate"],
  banana: ["sugar", "honey", "cinnamon", "cream", "bowl"],
  pear: ["sugar", "honey", "mint", "cinnamon", "cream", "butter", "bowl", "plate"],
  peach: ["sugar", "honey", "mint", "bowl"],
  melon: ["sugar", "honey", "mint", "bowl"],
  porridge: ["honey", "sugar", "milk", "cream", "butter", "cinnamon", "nut", "bowl"],
  soup: ["salt", "pepper", "garlic", "oil", "chili", "ginger", "basil", "cream", "bowl"],
  salad: ["salt", "oil", "nut", "vinegar", "lemon", "basil", "mustard", "bowl", "plate"],
  rice: ["salt", "oil", "garlic", "olive", "basil", "bowl"],
  pasta: ["salt", "pepper", "garlic", "oil", "olive", "basil", "cream", "bowl"],
  egg: ["salt", "pepper", "oil", "butter", "vinegar", "plate"],
  sausage: ["salt", "pepper", "garlic", "oil", "mustard", "plate"],
  pizza: ["flour", "oil", "basil", "plate"],
  dough: ["flour", "butter", "salt", "oil"],
  pie: ["flour", "butter", "sugar", "cinnamon", "cream", "plate"],
  cake: ["flour", "butter", "sugar", "cinnamon", "cream", "plate"],
  pancake: ["milk", "cream", "butter", "honey", "sugar", "jam", "plate"],
  omelette: ["cream", "butter", "salt", "pepper", "garlic", "plate"],
  cheese: ["butter", "salt", "pepper", "plate"],
  carrot: ["salt", "oil", "butter", "pepper", "garlic"],
  chicken: ["garlic", "pepper", "oil", "salt", "honey", "chili", "ginger", "lemon", "butter", "plate"],
  potato: ["garlic", "pepper", "oil", "salt", "olive", "basil", "butter", "bowl"],
  mushroom: ["garlic", "pepper", "oil", "salt", "cream", "butter"],
  corn: ["salt", "pepper", "oil", "butter"],
  leek: ["salt", "oil", "butter", "cream"],
  spinach: ["salt", "oil", "garlic", "cream"],
  apricot: ["honey", "ice", "sugar", "ginger", "glass"],
  avocado: ["garlic", "olive", "basil", "salt", "lemon", "bowl"],
  apple: ["flour", "sugar", "cinnamon", "cream", "butter"],
  steak: ["chili", "ginger", "basil", "mustard", "garlic", "pepper", "salt", "cream", "plate"],
  shrimp: ["chili", "ginger", "basil", "garlic", "oil", "honey", "lemon"],
  broth: ["garlic", "pepper", "cream", "salt", "chili", "vinegar", "bottle"],
  beetroot: ["garlic", "pepper", "salt", "oil", "vinegar"],
  fish: ["lemon", "butter", "salt", "pepper", "plate"],
  salmon: ["lemon", "butter", "salt", "pepper", "plate"],
  plum: ["honey", "ginger", "sugar", "cinnamon"],
  sauce: ["vinegar", "salt", "chili", "garlic", "pepper", "bottle"],
  cabbage: ["vinegar", "salt", "chili"],
  radish: ["vinegar", "salt", "chili"],
};

// Full instant French gloss dictionary for clickable words in English tickets!
// Keeps dotted glosses on meaningful vocabulary (foods, verbs, tastes, containers, negations) — not noise like "a"/"in"
const CLICKABLE_GLOSSARY = (() => {
  const dict = {
    no: "sans",
    not: "pas (ne mets pas !)",
    without: "sans",
    actually: "en fait (changement !)",
    first: "d'abord (étape 1)",
    then: "ensuite / puis (étape 2)",
    before: "avant (à faire en premier !)",
    after: "après (à faire en second !)",
  };
  for (const pv of Object.values(PREP_VERBS)) {
    dict[pv.id] = pv.fr;
    dict[pv.label.toLowerCase()] = pv.fr;
    dict[pv.past.toLowerCase()] = pv.fr;
  }
  for (const it of Object.values(KITCHEN_ITEMS)) {
    dict[it.id] = it.fr;
    dict[it.label.toLowerCase()] = it.fr;
    dict[it.short.toLowerCase()] = it.fr;
  }
  for (const tc of Object.values(TASTE_CONCEPTS)) {
    dict[tc.id] = tc.fr;
    dict[tc.label.toLowerCase()] = tc.fr;
  }
  return dict;
})();
function getLexiconCount() {
  return (
    Object.keys(PREP_VERBS).length +
    Object.keys(KITCHEN_ITEMS).length +
    Object.keys(TASTE_CONCEPTS).length
  );
}

/**
 * Generates an ULTRA-SHORT, 100%-English scannable Overcooked order (3-7 words!)
 * Optionally replaces an explicit verb or modifier with a TASTE/STATE CONCEPT
 * (e.g. "HOT coffee", "ICED tea", "SWEET porridge", "SPICY soup", "RAW carrot", "BITTER coffee")
 * so students actively COMPREHEND English rather than matching letters!
 */
// Verbs whose grammatical English object is a topping/ingredient ("SPREAD butter on bread", "SPRINKLE salt on soup", "SIFT flour for cake")
const PREP_TOPPING_RULES = {
  spread: { mods: ["butter", "jam", "honey"], prepWord: "on" },
  sprinkle: { mods: ["salt", "nut", "sugar", "cinnamon"], prepWord: "on" },
  sift: { mods: ["flour", "sugar"], prepWord: "for" },
};

const SWEET_ITEMS = new Set([
  "banana", "pear", "peach", "melon", "porridge", "pie", "cake", "pancake", "waffle",
  "smoothie", "apricot", "apple", "plum", "cherry", "strawberry", "grape", "kiwi",
  "muffin", "croissant", "brownie", "cookie",
]);
const SAVOURY_ITEMS = new Set([
  "soup", "pasta", "egg", "sausage", "pizza", "dough", "omelette", "cheese", "carrot",
  "chicken", "potato", "mushroom", "corn", "leek", "spinach", "rice", "avocado", "steak",
  "salad", "shrimp", "broth", "beetroot", "fish", "salmon", "sauce", "cabbage", "radish",
  "sandwich", "tomato", "onion", "cucumber", "lettuce", "pea", "bean", "olive", "garlic",
]);

function isSideCompatible(mainId, sideId) {
  if (SAVOURY_ITEMS.has(mainId) && SWEET_ITEMS.has(sideId)) return false;
  if (SWEET_ITEMS.has(mainId) && SAVOURY_ITEMS.has(sideId)) return false;
  return true;
}

function buildSingleKitchenOrder(stage, rng, existingIds = new Set()) {
  const mains = stage.mains;
  const mods = stage.mods;
  const sides = stage.sides;
  const preps = stage.preps;

  const freshMains = mains.filter((m) => !existingIds.has(m));
  const mainPool = freshMains.length ? freshMains : mains;
  const mainId = mainPool[Math.floor(rng() * mainPool.length)];
  const mainMeta = KITCHEN_ITEMS[mainId];

  // Filter stage mods to ONLY those that are 100% culinarily logical for this main!
  const allowedList = ALLOWED_MODS_BY_MAIN[mainId];
  const compatMods = allowedList ? mods.filter((m) => allowedList.includes(m)) : [...mods];

  // Pick idiomatic cooking/prep verb — STRICTLY NO incompatible fallback (e.g. NEVER "HEAT lemonade"!)
  // Also ensure topping-verbs (SPREAD / SPRINKLE / SIFT) only trigger when a matching topping exists on this stage!
  let requiredPrep = null;
  const allowedPreps = preps.filter((p) => {
    if (NATURAL_PREPS[mainId] && !NATURAL_PREPS[mainId].includes(p)) return false;
    const rule = PREP_TOPPING_RULES[p];
    if (rule && !compatMods.some((m) => rule.mods.includes(m))) return false;
    return true;
  });
  if (rng() < stage.prepRate && allowedPreps.length) {
    requiredPrep = allowedPreps[Math.floor(rng() * allowedPreps.length)];
  }

  // Decide concept mode using STRICT per-concept culinary whitelist (`tc.mains`)!
  const useConcept = rng() < (stage.conceptRate || 0);
  let prepConcept = null; // "hot" | "toasted" | "raw"
  let modConcept = null;  // { id, label, fr, acceptedMods }
  let bitterConcept = false;
  let flavorConcept = null; // "juicy" | "ripe"

  if (useConcept) {
    if (requiredPrep && TASTE_CONCEPTS.hot.preps.includes(requiredPrep) && TASTE_CONCEPTS.hot.mains.includes(mainId) && rng() < 0.45) {
      prepConcept = "hot";
    } else if (requiredPrep === "toast" && TASTE_CONCEPTS.toasted.mains.includes(mainId) && rng() < 0.5) {
      prepConcept = "toasted";
    } else if (!requiredPrep && TASTE_CONCEPTS.raw.mains.includes(mainId) && rng() < 0.45) {
      prepConcept = "raw";
    }
  }

  const requiredMods = [];
  const requiredConceptGroups = [];
  const usedModIds = new Set();

  // If the chosen verb is a topping-object verb (SPREAD / SPRINKLE / SIFT), pick its exact grammatical topping first!
  let verbObjectMod = null;
  const toppingRule = requiredPrep ? PREP_TOPPING_RULES[requiredPrep] : null;
  if (toppingRule) {
    const validToppings = compatMods.filter((m) => toppingRule.mods.includes(m));
    verbObjectMod = validToppings[Math.floor(rng() * validToppings.length)];
    requiredMods.push(verbObjectMod);
    usedModIds.add(verbObjectMod);
  }

  // Check ONLY taste/temperature concepts valid for BOTH this main AND this stage's remaining compatible mods!
  const candidateModConcepts = [];
  if (useConcept && !toppingRule) {
    for (const tc of Object.values(TASTE_CONCEPTS)) {
      if (tc.kind !== "mod") continue;
      if (tc.mains && !tc.mains.includes(mainId)) continue;
      if (prepConcept === "hot" && (tc.id === "iced" || tc.id === "cold")) continue;
      const matching = compatMods.filter((m) => tc.mods.includes(m) && !usedModIds.has(m));
      if (matching.length > 0) {
        candidateModConcepts.push({ ...tc, acceptedMods: matching });
      }
    }
  }

  if (candidateModConcepts.length && rng() < 0.68) {
    const picked = candidateModConcepts[Math.floor(rng() * candidateModConcepts.length)];
    modConcept = picked;
    requiredConceptGroups.push({
      conceptId: picked.id,
      label: picked.label,
      fr: picked.fr,
      acceptedMods: picked.acceptedMods,
    });
    for (const m of picked.acceptedMods) usedModIds.add(m);
  } else if (
    useConcept &&
    !toppingRule &&
    TASTE_CONCEPTS.bitter.mains.includes(mainId) &&
    compatMods.some((m) => ["honey", "sugar"].includes(m)) &&
    rng() < 0.35
  ) {
    bitterConcept = true;
  }

  // Optionally add an authentic appetizing flavor word (JUICY / RIPE) when no conflicting concept is active
  if (!prepConcept && !modConcept && !bitterConcept && !toppingRule && rng() < 0.28) {
    const flavorCands = ["juicy", "ripe"].filter((fid) => TASTE_CONCEPTS[fid].mains.includes(mainId));
    if (flavorCands.length) {
      flavorConcept = flavorCands[Math.floor(rng() * flavorCands.length)];
    }
  }

  // Pick optional side strictly compatible (sweet with sweet, savoury with savoury — never "pizza + plum" or "leek + grape"!)
  const compatSides = sides.filter((s) => isSideCompatible(mainId, s));
  const wantsSide = compatSides.length > 0 && rng() < stage.sideRate;
  const sideId = wantsSide ? compatSides[Math.floor(rng() * compatSides.length)] : null;
  const sideMeta = sideId ? KITCHEN_ITEMS[sideId] : null;

  // Keep every order achievable & snappy: if both prep + side are active, max 1 modifier!
  const allowTwoMods = stage.maxMods >= 2 && !(requiredPrep && sideId);
  const targetModCount = allowTwoMods && rng() < 0.42 ? 2 : 1;
  const remainingPool = compatMods.filter((m) => {
    if (usedModIds.has(m)) return false;
    if (bitterConcept && ["honey", "sugar", "milk", "cream"].includes(m)) return false;
    if (prepConcept === "hot" && m === "ice") return false;
    if (requiredPrep === "heat" && m === "ice") return false;
    return true;
  }).sort(() => rng() - 0.5);

  while (requiredMods.length + requiredConceptGroups.length < targetModCount && remainingPool.length > 0) {
    const m = remainingPool.shift();
    requiredMods.push(m);
    usedModIds.add(m);
  }

  // Forbidden modifiers = any stage mod not required & not part of an accepted concept group
  const allowedSet = new Set(requiredMods);
  for (const g of requiredConceptGroups) {
    for (const m of g.acceptedMods) allowedSet.add(m);
  }
  const forbiddenMods = mods.filter((m) => !allowedSet.has(m));

  // Optional explicit "NO X" trap — ONLY pick a plausible compatible mod (never "CARAMELISE without sugar"!)
  const explicitNoCandidates = forbiddenMods.filter(
    (m) => compatMods.includes(m) && !KITCHEN_ITEMS[m]?.container && !(requiredPrep === "caramelise" && m === "sugar")
  );
  const explicitNoMod = !bitterConcept && explicitNoCandidates.length && rng() < stage.negationRate
    ? explicitNoCandidates[0]
    : null;

  // Format prompt according to CEFR progression:
  //  - A1 / A2: ultra-short direct commands ("HOT coffee + milk!", "SPREAD butter on bread!", "BOIL pasta + garlic, NO pepper!")
  //  - B1 / B2: simple, natural, polite English sentences ("Can you SIFT flour for the cake?", "Could you SEAR the steak with pepper?")
  const prepMeta = requiredPrep ? PREP_VERBS[requiredPrep] : null;
  const adjPrefix = [];
  if (prepConcept) adjPrefix.push(TASTE_CONCEPTS[prepConcept].label);
  if (modConcept) adjPrefix.push(modConcept.label);
  if (bitterConcept) adjPrefix.push("BITTER");
  if (flavorConcept) adjPrefix.push(TASTE_CONCEPTS[flavorConcept].label);

  const otherSeasonings = requiredMods.filter((m) => m !== verbObjectMod && !KITCHEN_ITEMS[m]?.container);
  const explicitContainers = requiredMods.filter((m) => KITCHEN_ITEMS[m]?.container);
  const isSentenceTier = stage.cefr === "B1" || stage.cefr === "B2";

  let prompt = "";
  if (isSentenceTier) {
    const adjStr = adjPrefix.length ? `${adjPrefix.join(" ")} ` : "";
    const dishPhrase = `${adjStr}${mainMeta.label.toLowerCase()}`;
    const extras = otherSeasonings.map((mId) => KITCHEN_ITEMS[mId].label.toLowerCase());
    if (sideMeta) extras.push(sideMeta.label.toLowerCase());
    const withPart = extras.length ? ` with ${extras.join(" and ")}` : "";
    const containerPart = explicitContainers.length ? ` ${KITCHEN_ITEMS[explicitContainers[0]].prepPhrase}` : "";
    const noPart = explicitNoMod
      ? (rng() < 0.5 ? `, without ${KITCHEN_ITEMS[explicitNoMod].label.toLowerCase()}` : `, no ${KITCHEN_ITEMS[explicitNoMod].label.toLowerCase()}`)
      : "";

    if (prepMeta && toppingRule && verbObjectMod) {
      // Idiomatic topping-object sentence: "Can you SIFT flour for the cake?"
      const topName = KITCHEN_ITEMS[verbObjectMod].label.toLowerCase();
      const openers = [
        `Can you ${prepMeta.label} ${topName} ${toppingRule.prepWord} the ${dishPhrase}`,
        `Could you ${prepMeta.label} ${topName} ${toppingRule.prepWord} the ${dishPhrase}`,
        `Please ${prepMeta.label} ${topName} ${toppingRule.prepWord} the ${dishPhrase}`,
      ];
      const opener = openers[Math.floor(rng() * openers.length)];
      const endPunct = opener.startsWith("Please") ? "!" : "?";
      prompt = `${opener}${withPart}${containerPart}${noPart}${endPunct}`;
    } else if (prepMeta && !prepConcept) {
      const openers = stage.cefr === "B2"
        ? [
            `Could you ${prepMeta.label} the ${dishPhrase}`,
            `Please ${prepMeta.label} the ${dishPhrase}`,
            `Can you ${prepMeta.label} the ${dishPhrase}`,
          ]
        : [
            `Can you ${prepMeta.label} the ${dishPhrase}`,
            `Please ${prepMeta.label} the ${dishPhrase}`,
            `Could you ${prepMeta.label} the ${dishPhrase}`,
          ];
      const opener = openers[Math.floor(rng() * openers.length)];
      const endPunct = opener.startsWith("Please") ? "!" : "?";
      prompt = `${opener}${withPart}${containerPart}${noPart}${endPunct}`;
    } else {
      const openers = stage.cefr === "B2"
        ? [`I'll have ${dishPhrase}`, `Could I get ${dishPhrase}`, `I'd love ${dishPhrase}`]
        : [`I'd like ${dishPhrase}`, `Can I have ${dishPhrase}`, `I'll have ${dishPhrase}`];
      const opener = openers[Math.floor(rng() * openers.length)];
      const endPunct = opener.startsWith("I") ? ", please!" : ", please?";
      prompt = `${opener}${withPart}${containerPart}${noPart}${endPunct}`;
    }
  } else {
    const chunks = [];
    if (prepMeta && toppingRule && verbObjectMod) {
      // Idiomatic A1/A2 topping-object command: "SPREAD butter on bread!", "SPRINKLE nuts on porridge!"
      const topName = KITCHEN_ITEMS[verbObjectMod].label.toLowerCase();
      chunks.push(`${prepMeta.label} ${topName} ${toppingRule.prepWord} ${mainMeta.label.toLowerCase()}`);
    } else if (prepMeta && !prepConcept) {
      const prefixStr = adjPrefix.length ? `${adjPrefix.join(" ")} ` : "";
      chunks.push(`${prepMeta.label} ${prefixStr}${mainMeta.label.toLowerCase()}`);
    } else if (adjPrefix.length) {
      chunks.push(`${adjPrefix.join(" ")} ${mainMeta.label.toLowerCase()}`);
    } else {
      chunks.push(mainMeta.label);
    }
    for (const mId of otherSeasonings) {
      chunks.push(`+ ${KITCHEN_ITEMS[mId].label.toLowerCase()}`);
    }
    if (sideMeta) {
      chunks.push(`+ ${sideMeta.label.toLowerCase()}`);
    }
    for (const cId of explicitContainers) {
      const cm = KITCHEN_ITEMS[cId];
      chunks.push(cm.prepPhrase || `+ ${cm.label.toLowerCase()}`);
    }
    prompt = chunks.join(" ");
    if (explicitNoMod) {
      prompt += `, NO ${KITCHEN_ITEMS[explicitNoMod].label.toLowerCase()}`;
    }
    prompt += "!";
  }

  // Optional ULTRA-SHORT live twist on A2+/B1/B2 — only if order isn't already packed!
  let twistPrompt = null;
  let twistRequiredMods = null;
  let twistForbiddenMods = null;
  if (rng() < stage.twistRate && requiredMods.length <= 1) {
    const twistMod = forbiddenMods.find(
      (m) =>
        compatMods.includes(m) &&
        m !== explicitNoMod &&
        !(bitterConcept && ["honey", "sugar", "milk", "cream"].includes(m)) &&
        !((prepConcept === "hot" || requiredPrep === "heat") && m === "ice")
    );
    if (twistMod) {
      twistRequiredMods = [...requiredMods, twistMod];
      twistForbiddenMods = forbiddenMods.filter((m) => m !== twistMod);
      const tMeta = KITCHEN_ITEMS[twistMod];
      const addStr = tMeta.container ? tMeta.prepPhrase : (isSentenceTier ? `add ${tMeta.label.toLowerCase()}` : `+ ${tMeta.label.toLowerCase()}`);
      twistPrompt = `${prompt.slice(0, -1)} — actually, ${addStr}!`;
    }
  }

  const targetWords = [mainMeta.label];
  const practicedStationKeys = [mainId];
  if (prepMeta) {
    targetWords.push(prepMeta.label.toLowerCase());
    practicedStationKeys.push(prepMeta.id);
  }
  if (prepConcept) targetWords.push(prepConcept);
  if (modConcept) {
    targetWords.push(modConcept.id);
    for (const m of modConcept.acceptedMods) practicedStationKeys.push(m);
  }
  if (bitterConcept) targetWords.push("bitter");
  if (flavorConcept) targetWords.push(flavorConcept);
  for (const mId of requiredMods) {
    targetWords.push(KITCHEN_ITEMS[mId].label);
    practicedStationKeys.push(mId);
  }
  if (sideMeta) {
    targetWords.push(sideMeta.label);
    practicedStationKeys.push(sideId);
  }

  return {
    id: mainId,
    stageId: stage.id,
    level: stage.cefr,
    prompt,
    activePrompt: prompt,
    twistPrompt,
    twistDelay: 4.5,
    hasTwisted: false,
    requiredMain: mainId,
    requiredPrep,
    prepConcept,
    bitterConcept,
    flavorConcept,
    requiredConceptGroups,
    activeRequiredMods: requiredMods,
    activeForbiddenMods: forbiddenMods,
    requiredSide: sideId,
    targetWords,
    practicedStationKeys,
    twistRequiredMods,
    twistForbiddenMods,
  };
}

// Authentic 2-step Overcooked cooking sequences on stages whose 2 central islands form a real recipe!
const ORDERED_PREP_SEQUENCES = {
  "stage-3": { mains: ["banana", "pear", "peach"], seq: ["peel", "slice"] },
  "stage-6": { mains: ["dough"], seq: ["knead", "bake"] },
  "stage-8": { mains: ["potato", "mushroom"], seq: ["chop", "roast"] },
  "stage-12": { mains: ["steak", "salad", "shrimp", "soup"], seq: ["season", "garnish"] },
  "stage-14": { mains: ["fish", "salmon"], seq: ["fillet", "poach"] },
  "stage-15": { mains: ["chicken", "shrimp"], seq: ["marinate", "glaze"] },
};

// Realistic BEFORE/AFTER seasoning recipes on all other stages (A2 -> B2+)
const BEFORE_ONLY_MODS = new Set(["flour", "milk", "sugar", "cinnamon"]); // naturally mixed BEFORE cooking
const AFTER_ONLY_MODS = new Set(["ice", "cream", "oil", "basil", "vinegar", "mustard"]); // naturally added AFTER cooking

function buildOrderedRecipeOrder(stage, rng, existingIds = new Set()) {
  if (stage.index < 3) return null;
  const mods = stage.mods;
  const seqSpec = ORDERED_PREP_SEQUENCES[stage.id];

  // Mode 1: Two-Prep Sequential Recipe (e.g. PEEL -> SLICE, KNEAD -> BAKE, CHOP -> ROAST, FILLET -> POACH, MARINATE -> GLAZE)
  if (seqSpec) {
    const fresh = seqSpec.mains.filter((m) => !existingIds.has(m));
    const pool = fresh.length ? fresh : seqSpec.mains;
    const mainId = pool[Math.floor(rng() * pool.length)];
    const mainMeta = KITCHEN_ITEMS[mainId];
    const [p1, p2] = seqSpec.seq;
    const pv1 = PREP_VERBS[p1];
    const pv2 = PREP_VERBS[p2];

    const allowedList = ALLOWED_MODS_BY_MAIN[mainId];
    const compatMods = (allowedList ? mods.filter((m) => allowedList.includes(m)) : [...mods])
      .filter((m) => !KITCHEN_ITEMS[m]?.container);
    const optMod = compatMods.length && rng() < 0.55 ? compatMods[Math.floor(rng() * compatMods.length)] : null;
    const requiredMods = optMod ? [optMod] : [];
    const forbiddenMods = mods.filter((m) => !requiredMods.includes(m));
    const modMeta = optMod ? KITCHEN_ITEMS[optMod] : null;
    const modSuffix = modMeta
      ? (modMeta.container ? ` ${modMeta.prepPhrase}` : ` with ${modMeta.label.toLowerCase()}`)
      : "";

    let prompt;
    if (stage.cefr === "B2" && rng() < 0.65) {
      // B2 inverted chronological challenge ("POACH the salmon AFTER you FILLET it!")
      prompt = rng() < 0.5
        ? `${pv2.label} the ${mainMeta.label.toLowerCase()}${modSuffix} AFTER you ${pv1.label} it!`
        : `${pv1.label} the ${mainMeta.label.toLowerCase()} BEFORE you ${pv2.label} it${modSuffix}!`;
    } else if (stage.cefr === "B1" && rng() < 0.45) {
      prompt = `${pv1.label} the ${mainMeta.label.toLowerCase()} BEFORE you ${pv2.label} it${modSuffix}!`;
    } else {
      prompt = `First ${pv1.label} the ${mainMeta.label.toLowerCase()}, then ${pv2.label} it${modSuffix}!`;
    }

    const targetWords = [mainMeta.label, pv1.label.toLowerCase(), pv2.label.toLowerCase(), "first", "then"];
    if (prompt.includes("BEFORE")) targetWords.push("before");
    if (prompt.includes("AFTER")) targetWords.push("after");
    if (modMeta) targetWords.push(modMeta.label);

    return {
      id: mainId,
      stageId: stage.id,
      level: stage.cefr,
      prompt,
      activePrompt: prompt,
      isOrderedRecipe: true,
      recipeBadge: "ÉTAPE 1→2",
      twistPrompt: null,
      twistDelay: 99,
      hasTwisted: false,
      requiredMain: mainId,
      requiredPrep: p2,
      prepSequence: [p1, p2],
      modOrderRule: null,
      prepConcept: null,
      bitterConcept: false,
      flavorConcept: null,
      requiredConceptGroups: [],
      activeRequiredMods: requiredMods,
      activeForbiddenMods: forbiddenMods,
      requiredSide: null,
      targetWords,
      practicedStationKeys: [mainId, p1, p2, ...requiredMods],
      twistRequiredMods: null,
      twistForbiddenMods: null,
    };
  }

  // Mode 2: Season BEFORE vs AFTER Cooking (Stages 5, 7, 9, 10, 11, 13, 16)
  if (stage.index < 5) return null;
  const candidates = [];
  for (const mainId of stage.mains) {
    const allowedList = ALLOWED_MODS_BY_MAIN[mainId];
    const compatMods = (allowedList ? mods.filter((m) => allowedList.includes(m)) : [...mods])
      .filter((m) => !KITCHEN_ITEMS[m]?.container);
    const allowedPreps = stage.preps.filter((p) => {
      if (NATURAL_PREPS[mainId] && !NATURAL_PREPS[mainId].includes(p)) return false;
      if (PREP_TOPPING_RULES[p]) return false; // keep BEFORE/AFTER crisp on direct-object cooking verbs
      return true;
    });
    for (const pId of allowedPreps) {
      for (const mId of compatMods) {
        if (pId === "heat" && mId === "ice") continue;
        const timings = [];
        if (pId === "ferment") {
          timings.push("before"); // You always add salt/vinegar/chili BEFORE fermenting!
        } else if (pId === "drain" || pId === "grate") {
          timings.push("after"); // You always season AFTER draining pasta or grating cheese/carrot!
        } else {
          if (!AFTER_ONLY_MODS.has(mId)) timings.push("before");
          if (!BEFORE_ONLY_MODS.has(mId)) timings.push("after");
        }
        for (const when of timings) {
          candidates.push({ mainId, prepId: pId, modId: mId, when });
        }
      }
    }
  }
  if (!candidates.length) return null;

  const fresh = candidates.filter((c) => !existingIds.has(c.mainId));
  const pool = fresh.length ? fresh : candidates;
  const pick = pool[Math.floor(rng() * pool.length)];
  const mainMeta = KITCHEN_ITEMS[pick.mainId];
  const pv = PREP_VERBS[pick.prepId];
  const modMeta = KITCHEN_ITEMS[pick.modId];
  const forbiddenMods = mods.filter((m) => m !== pick.modId);

  let prompt;
  if (pick.when === "before") {
    prompt = rng() < 0.65
      ? `Add ${modMeta.label.toLowerCase()} BEFORE you ${pv.label} the ${mainMeta.label.toLowerCase()}!`
      : `First add ${modMeta.label.toLowerCase()}, then ${pv.label} the ${mainMeta.label.toLowerCase()}!`;
  } else {
    prompt = rng() < 0.65
      ? `${pv.label} the ${mainMeta.label.toLowerCase()}, then add ${modMeta.label.toLowerCase()} AFTER!`
      : `First ${pv.label} the ${mainMeta.label.toLowerCase()}, then add ${modMeta.label.toLowerCase()}!`;
  }

  return {
    id: pick.mainId,
    stageId: stage.id,
    level: stage.cefr,
    prompt,
    activePrompt: prompt,
    isOrderedRecipe: true,
    recipeBadge: "ÉTAPE 1→2",
    twistPrompt: null,
    twistDelay: 99,
    hasTwisted: false,
    requiredMain: pick.mainId,
    requiredPrep: pick.prepId,
    prepSequence: null,
    modOrderRule: { modId: pick.modId, when: pick.when },
    prepConcept: null,
    bitterConcept: false,
    flavorConcept: null,
    requiredConceptGroups: [],
    activeRequiredMods: [pick.modId],
    activeForbiddenMods: forbiddenMods,
    requiredSide: null,
    targetWords: [mainMeta.label, pv.label.toLowerCase(), modMeta.label, pick.when],
    practicedStationKeys: [pick.mainId, pick.prepId, pick.modId],
    twistRequiredMods: null,
    twistForbiddenMods: null,
  };
}
function generateKitchenOrder(stage, rng, existingIds = new Set(), recentPrompts = [], isVip = false) {
  const recentSet = new Set(recentPrompts || []);
  const orderedChance = stage.index < 3
    ? 0
    : isVip
      ? 0.9
      : stage.cefr === "A1"
        ? 0.25
        : stage.cefr === "A2"
          ? 0.28
          : 0.36;
  const wantOrdered = rng() < orderedChance;

  let candidate = null;
  for (let attempt = 0; attempt < 10; attempt++) {
    candidate = (wantOrdered && buildOrderedRecipeOrder(stage, rng, existingIds))
      || buildSingleKitchenOrder(stage, rng, existingIds);
    if (!recentSet.has(candidate.prompt)) return candidate;
  }
  return candidate;
}
function applyCafeTwist(order) {
  if (!order.twistPrompt || order.hasTwisted) return false;
  order.hasTwisted = true;
  order.activePrompt = order.twistPrompt;
  if (order.twistRequiredMods) order.activeRequiredMods = [...order.twistRequiredMods];
  if (order.twistForbiddenMods) order.activeForbiddenMods = [...order.twistForbiddenMods];
  return true;
}

/**
 * Evaluates the hero's tray against the active Hero Kitchen order.
 * Returns { ok: true } OR { ok: false, needsTrash, lineEn, lineFr, revealWords: [...] }
 * `revealWords` temporarily reveals hidden labels on the exact stations involved!
 */
function evaluateKitchenTray(tray, order) {
  if (!tray.drink && !tray.snack) {
    return {
      ok: false,
      needsTrash: false,
      lineEn: "Empty tray!",
      lineFr: "Plateau vide : attrape d'abord l'ingrédient principal à gauche.",
      revealWords: [order.requiredMain],
    };
  }

  const wantedMain = KITCHEN_ITEMS[order.requiredMain];
  if (!tray.drink) {
    return {
      ok: false,
      needsTrash: false,
      lineEn: `Missing ${wantedMain.label}!`,
      lineFr: `Il manque « ${wantedMain.label} » (${wantedMain.fr}).`,
      revealWords: [order.requiredMain],
    };
  }

  if (tray.drink !== order.requiredMain) {
    const got = KITCHEN_ITEMS[tray.drink];
    return {
      ok: false,
      needsTrash: true,
      lineEn: `Wanted ${wantedMain.label}, not ${got.label}!`,
      lineFr: `Erreur : « ${wantedMain.label} » = ${wantedMain.fr} (tu as pris « ${got.label} » = ${got.fr}). Vide à la poubelle !`,
      revealWords: [order.requiredMain, tray.drink],
    };
  }

  // Check cooking / prep steps (including 2-step ORDERED RECIPES: First P1, then P2!)
  const donePreps = Array.isArray(tray.preps) && tray.preps.length
    ? tray.preps
    : (tray.prep ? [tray.prep] : []);

  if (order.prepSequence && order.prepSequence.length === 2) {
    const [p1, p2] = order.prepSequence;
    const pv1 = PREP_VERBS[p1];
    const pv2 = PREP_VERBS[p2];
    if (donePreps.length === 0) {
      return {
        ok: false,
        needsTrash: false,
        lineEn: `First ${pv1.label}, then ${pv2.label}!`,
        lineFr: `Étape 1/2 : passe d'abord par « ${pv1.label} » (${pv1.fr}), puis « ${pv2.label} » (${pv2.fr}) !`,
        revealWords: [p1],
      };
    }
    if (donePreps[0] !== p1) {
      return {
        ok: false,
        needsTrash: true,
        lineEn: `Wrong order! First ${pv1.label}!`,
        lineFr: `Ordre inversé ! Il fallait d'abord « ${pv1.label} » (${pv1.fr}), puis « ${pv2.label} » (${pv2.fr}). Vide à la poubelle !`,
        revealWords: [p1, p2],
      };
    }
    if (donePreps.length === 1) {
      return {
        ok: false,
        needsTrash: false,
        lineEn: `Step 2: now ${pv2.label}!`,
        lineFr: `Étape 1 réussie ! Passe maintenant par « ${pv2.label} » (${pv2.fr}) !`,
        revealWords: [p2],
      };
    }
    if (donePreps[1] !== p2) {
      return {
        ok: false,
        needsTrash: true,
        lineEn: `Step 2 must be ${pv2.label}!`,
        lineFr: `Mauvaise étape 2 : après « ${pv1.label} », il fallait « ${pv2.label} » (${pv2.fr}). Vide à la poubelle !`,
        revealWords: [p2],
      };
    }
  } else {
    if (
      order.modOrderRule &&
      order.modOrderRule.when === "after" &&
      donePreps.length === 0 &&
      tray.mods?.[order.modOrderRule.modId] &&
      tray.modTiming?.[order.modOrderRule.modId] === "before"
    ) {
      const mMeta = KITCHEN_ITEMS[order.modOrderRule.modId];
      const pv = PREP_VERBS[order.requiredPrep];
      return {
        ok: false,
        needsTrash: true,
        lineEn: `Add ${mMeta.label.toLowerCase()} AFTER ${pv.label}!`,
        lineFr: `Ordre inversé ! « AFTER » = après → passe d'abord par « ${pv.label} », puis ajoute « ${mMeta.label} » (${mMeta.fr}) APRÈS ! Vide à la poubelle.`,
        revealWords: [order.requiredPrep, order.modOrderRule.modId],
      };
    }
    if (order.requiredPrep && donePreps.length === 0) {
      const pv = PREP_VERBS[order.requiredPrep];
      const conceptTip = order.prepConcept === "hot"
        ? `« HOT » = chaud → passe par « ${pv.label} » (${pv.fr}) !`
        : order.prepConcept === "toasted"
          ? `« TOASTED » = grillé → passe par « ${pv.label} » (${pv.fr}) !`
          : `Presque ! Passe par le poste central « ${pv.label} » (${pv.fr}) !`;
      return {
        ok: false,
        needsTrash: false,
        lineEn: order.prepConcept ? `Make it ${order.prepConcept.toUpperCase()}!` : `Use ${pv.label} first!`,
        lineFr: conceptTip,
        revealWords: [order.requiredPrep],
      };
    }
    if (order.requiredPrep && (donePreps.length > 1 || donePreps[0] !== order.requiredPrep)) {
      const wantPv = PREP_VERBS[order.requiredPrep];
      const gotPv = PREP_VERBS[donePreps[donePreps.length - 1] || tray.prep];
      return {
        ok: false,
        needsTrash: true,
        lineEn: `Asked for ${wantPv.label}, not ${gotPv.label}!`,
        lineFr: `Mauvaise action : « ${wantPv.label} » = ${wantPv.fr} (et non « ${gotPv.label} » = ${gotPv.fr}).`,
        revealWords: [order.requiredPrep, gotPv.id],
      };
    }
    if (!order.requiredPrep && donePreps.length > 0) {
      const gotPv = PREP_VERBS[donePreps[0]];
      return {
        ok: false,
        needsTrash: true,
        lineEn: order.prepConcept === "raw" ? "Wanted it RAW!" : `No ${gotPv.label} needed!`,
        lineFr: order.prepConcept === "raw"
          ? `« RAW » = cru ! Ne le cuis pas (pas de « ${gotPv.label} »).`
          : `Le client le voulait nature, sans passer par « ${gotPv.label} » (${gotPv.fr}).`,
        revealWords: [donePreps[0]],
      };
    }
  }

  // Check forbidden modifiers (including BITTER = no sugar/honey/milk!)
  for (const modId of order.activeForbiddenMods || []) {
    const mMeta = KITCHEN_ITEMS[modId];
    if (!mMeta) continue;
    if (tray.mods?.[modId]) {
      return {
        ok: false,
        needsTrash: true,
        lineEn: order.bitterConcept ? "Wanted it BITTER!" : `NO ${mMeta.label.toLowerCase()}!`,
        lineFr: order.bitterConcept
          ? `« BITTER » = amer ! Sans « ${mMeta.label} » (${mMeta.fr}). Vide à la poubelle !`
          : `Piège : pas de « ${mMeta.label} » (${mMeta.fr}) sur cette commande. Vide à la poubelle !`,
        revealWords: [modId],
      };
    }
  }

  // Wrong side check
  if (!order.requiredSide && tray.snack) {
    const gotSide = KITCHEN_ITEMS[tray.snack];
    return {
      ok: false,
      needsTrash: true,
      lineEn: `No ${gotSide.label.toLowerCase()} asked!`,
      lineFr: `Pas de « ${gotSide.label} » (${gotSide.fr}) sur cette commande.`,
      revealWords: [tray.snack],
    };
  }
  if (order.requiredSide && tray.snack && tray.snack !== order.requiredSide) {
    const wantSide = KITCHEN_ITEMS[order.requiredSide];
    const gotSide = KITCHEN_ITEMS[tray.snack];
    return {
      ok: false,
      needsTrash: true,
      lineEn: `Wanted ${wantSide.label}, not ${gotSide.label}!`,
      lineFr: `Il fallait « ${wantSide.label} » (${wantSide.fr}), pas « ${gotSide.label} » (${gotSide.fr}).`,
      revealWords: [order.requiredSide, tray.snack],
    };
  }

  // Check required concept modifier groups (e.g. SWEET -> honey OR sugar; SPICY -> chili OR pepper)
  for (const grp of order.requiredConceptGroups || []) {
    const hasAny = grp.acceptedMods.some((mId) => tray.mods?.[mId]);
    if (!hasAny) {
      const names = grp.acceptedMods.map((mId) => `« ${KITCHEN_ITEMS[mId].label} » (${KITCHEN_ITEMS[mId].fr})`).join(" ou ");
      return {
        ok: false,
        needsTrash: false,
        lineEn: `Make it ${grp.label}!`,
        lineFr: `Presque ! « ${grp.label} » = ${grp.fr} → ajoute ${names} !`,
        revealWords: [...grp.acceptedMods],
      };
    }
  }

  // Missing explicit required modifiers (forgiven without trashing — UNLESS a BEFORE-cooking mod was missed after cooking!)
  for (const modId of order.activeRequiredMods || []) {
    const mMeta = KITCHEN_ITEMS[modId];
    if (mMeta && !tray.mods?.[modId]) {
      if (
        order.modOrderRule &&
        order.modOrderRule.modId === modId &&
        order.modOrderRule.when === "before" &&
        donePreps.length > 0
      ) {
        const pv = PREP_VERBS[order.requiredPrep];
        return {
          ok: false,
          needsTrash: true,
          lineEn: `Add ${mMeta.label.toLowerCase()} BEFORE ${pv.label}!`,
          lineFr: `Ordre inversé ! « BEFORE » = avant → il fallait ajouter « ${mMeta.label} » (${mMeta.fr}) AVANT « ${pv.label} » ! Vide à la poubelle.`,
          revealWords: [modId, order.requiredPrep],
        };
      }
      return {
        ok: false,
        needsTrash: false,
        lineEn: mMeta.container ? `Use ${mMeta.label}!` : `Add ${mMeta.label}!`,
        lineFr: mMeta.container
          ? `Presque ! Sers-le avec « ${mMeta.label} » (${mMeta.fr}) en bas.`
          : `Presque ! Ajoute « ${mMeta.label} » (${mMeta.fr}).`,
        revealWords: [modId],
      };
    }
  }

  // Check BEFORE / AFTER seasoning order rule!
  if (order.modOrderRule) {
    const { modId, when } = order.modOrderRule;
    const actualWhen = tray.modTiming?.[modId];
    if (actualWhen && actualWhen !== when) {
      const mMeta = KITCHEN_ITEMS[modId];
      const pv = PREP_VERBS[order.requiredPrep];
      return {
        ok: false,
        needsTrash: true,
        lineEn: when === "before"
          ? `Add ${mMeta.label.toLowerCase()} BEFORE ${pv.label}!`
          : `Add ${mMeta.label.toLowerCase()} AFTER ${pv.label}!`,
        lineFr: when === "before"
          ? `Ordre inversé ! « BEFORE » = avant → ajoute « ${mMeta.label} » (${mMeta.fr}) AVANT de passer à « ${pv.label} » ! Vide à la poubelle.`
          : `Ordre inversé ! « AFTER » = après → passe d'abord par « ${pv.label} », puis ajoute « ${mMeta.label} » (${mMeta.fr}) APRÈS ! Vide à la poubelle.`,
        revealWords: [modId, order.requiredPrep],
      };
    }
  }

  // Missing side (forgiven without trashing!)
  if (order.requiredSide && !tray.snack) {
    const wantSide = KITCHEN_ITEMS[order.requiredSide];
    return {
      ok: false,
      needsTrash: false,
      lineEn: `Add ${wantSide.label}!`,
      lineFr: `Presque ! Il manque « ${wantSide.label} » (${wantSide.fr}) à droite.`,
      revealWords: [order.requiredSide],
    };
  }

  return { ok: true };
}


/* === content-lab.mjs === */
/**
 * Mode B: L'Alambic des Potions (True A1 -> B2+ Progression!)
 * 8 full Alchemy Tables (100 curated recipes total!) with Pedagogical Booms:
 *  1. daily-actions (A1)  : 8 everyday 6e verb+object pairs (RIDE A BIKE, PLAY FOOTBALL, WATCH TV...)
 *  2. compounds     (A1+) : 8 magic compound words (SUN+GLASSES, RAIN+BOW, TOOTH+BRUSH, SNOW+MAN...)
 *  3. be-have-do    (A2)  : 13 BE / HAVE / DO & THERE IS/ARE agreements (anti-French-trap!)
 *  4. questions     (A2+) : 10 WH- / HOW question pairs (HOW OLD, HOW MANY vs HOW MUCH, WHAT TIME...)
 *  5. collocations  (B1)  : 12 anti-French-trap collocations (MAKE, DO, HAVE, TAKE, GIVE, PAY)
 *  6. phrasals-1    (B1)  : 22 essential phrasal verbs (TURN, LOOK, RUN, PUT, GIVE, GET, TAKE, PICK)
 *  7. phrasals-2    (B1+) : 16 advanced phrasal verbs (BREAK, BRING, CARRY, COME, FIND, KEEP, SET, WORK)
 *  8. word-alchemy  (B2)  : 11 prefix & suffix morphology brews (UN-, DIS-, IM-, IN-, RE-, -LESS, -FUL, MIS-)
 */
const ALCHEMY_TABLES = {
  "daily-actions": {
    id: "daily-actions",
    titleFr: "Actions du Quotidien (A1)",
    subtitleFr: "8 paires verbe + objet de 6e (table allégée A1 !)",
    leftLabel: "Verbe",
    rightLabel: "Objet",
    leftItems: ["PLAY", "RIDE", "WATCH", "LISTEN TO", "READ", "DRINK"],
    rightItems: ["A BIKE", "FOOTBALL", "TV", "MUSIC", "A BOOK", "WATER"],
    leftColor: "#16a34a",
    rightColor: "#0284c7",
    recipes: [
      {
        id: "act-ride-bike", verb: "RIDE", particle: "A BIKE", level: "A1", potionName: "Two-Wheel Dash", color: "#22c55e",
        meaningEn: "cycle on a bicycle", meaningFr: "faire du vélo",
        exampleEn: "I ride a bike to school every morning.",
        prompts: { A1: "Go to the park on two wheels: [ ___ ___ ]!", A2: "Cycle to school on two wheels: [ ___ ___ ]!" },
        contrasts: {
          "PLAY+A BIKE": "Piège ! En anglais on ne joue pas au vélo : c'est toujours « RIDE a bike » !",
          "DRINK+A BIKE": "On boit de l'eau (DRINK), mais on monte à vélo : « RIDE a bike » !",
        },
      },
      {
        id: "act-play-football", verb: "PLAY", particle: "FOOTBALL", level: "A1", potionName: "Golden Goal Brew", color: "#10b981",
        meaningEn: "play soccer", meaningFr: "jouer au football",
        exampleEn: "Sam and Juno play football on Saturday.",
        prompts: { A1: "Kick the ball and score a goal: [ ___ ___ ]!", A2: "Run on the pitch and score: [ ___ ___ ]!" },
        contrasts: {
          "WATCH+FOOTBALL": "« WATCH football » = regarder un match ; pour jouer sur le terrain, c'est « PLAY football » !",
        },
      },
      {
        id: "act-watch-tv", verb: "WATCH", particle: "TV", level: "A1", potionName: "Screen-Glow Tonic", color: "#3b82f6",
        meaningEn: "watch television", meaningFr: "regarder la télévision",
        exampleEn: "We watch TV after dinner.",
        prompts: { A1: "My favourite cartoon is on screen: [ ___ ___ ]!", A2: "Sit on the sofa and see the show: [ ___ ___ ]!" },
        contrasts: {
          "READ+TV": "On lit un livre (READ a book), mais on regarde un écran : « WATCH TV » !",
          "LISTEN TO+TV": "Pour la télévision on regarde l'écran : « WATCH TV » !",
        },
      },
      {
        id: "act-listen-music", verb: "LISTEN TO", particle: "MUSIC", level: "A1", potionName: "Headphone Melody", color: "#a855f7",
        meaningEn: "enjoy songs with your ears", meaningFr: "écouter de la musique",
        exampleEn: "Juno loves to listen to music on the bus.",
        prompts: { A1: "Put on your headphones and [ ___ ___ ]!", A2: "Enjoy your favourite songs: [ ___ ___ ]!" },
        contrasts: {
          "WATCH+MUSIC": "On ne regarde pas la musique ! Avec les oreilles, c'est « LISTEN TO music » !",
          "PLAY+MUSIC": "« PLAY music » = jouer d'un instrument ; avec un casque, c'est « LISTEN TO music » !",
        },
      },
      {
        id: "act-play-music", verb: "PLAY", particle: "MUSIC", level: "A1", potionName: "Band Spark Elixir", color: "#ec4899",
        meaningEn: "perform songs on an instrument", meaningFr: "jouer de la musique",
        exampleEn: "Let's grab our guitars and play music!",
        prompts: { A1: "Grab your guitar on stage and [ ___ ___ ]!", A2: "Perform live with your band: [ ___ ___ ]!" },
        contrasts: {
          "LISTEN TO+MUSIC": "« LISTEN TO music » = écouter ; ici tu tiens une guitare : « PLAY music » !",
        },
      },
      {
        id: "act-read-book", verb: "READ", particle: "A BOOK", level: "A1", potionName: "Story-Page Elixir", color: "#f59e0b",
        meaningEn: "read a novel or comic", meaningFr: "lire un livre",
        exampleEn: "Maya reads a book every evening.",
        prompts: { A1: "Enjoy a great story in the library: [ ___ ___ ]!", A2: "Discover every chapter of this novel: [ ___ ___ ]!" },
        contrasts: {
          "WATCH+A BOOK": "On ne regarde pas un livre comme la télé : on le lit (« READ a book ») !",
        },
      },
      {
        id: "act-drink-water", verb: "DRINK", particle: "WATER", level: "A1", potionName: "Fresh-Splash Potion", color: "#06b6d4",
        meaningEn: "have a glass of water", meaningFr: "boire de l'eau",
        exampleEn: "Drink water after running!",
        prompts: { A1: "I'm really thirsty after sport: [ ___ ___ ]!", A2: "Stay hydrated in summer: [ ___ ___ ]!" },
        contrasts: {
          "PLAY+WATER": "Quand on a soif, on boit de l'eau : « DRINK water » !",
        },
      },
      {
        id: "act-watch-football", verb: "WATCH", particle: "FOOTBALL", level: "A1", potionName: "Stadium-Cheer Brew", color: "#14b8a6",
        meaningEn: "see a match as a spectator", meaningFr: "regarder un match de foot",
        exampleEn: "We watch football together at the stadium.",
        prompts: { A1: "Sit in the stadium stands and [ ___ ___ ]!", A2: "Cheer from your seat and [ ___ ___ ]!" },
        contrasts: {
          "PLAY+FOOTBALL": "« PLAY football » = jouer sur le terrain ; depuis les tribunes, on dit « WATCH football » !",
        },
      },
    ],
  },

  compounds: {
    id: "compounds",
    titleFr: "Mots Composés Magiques (A1+)",
    subtitleFr: "8 mots fusionnés dans le chaudron (table allégée A1+ !)",
    leftLabel: "Mot 1",
    rightLabel: "Mot 2",
    leftItems: ["SUN", "RAIN", "TOOTH", "BED", "CLASS", "SNOW"],
    rightItems: ["GLASSES", "BOW", "BRUSH", "ROOM", "MAN", "BALL"],
    leftColor: "#eab308",
    rightColor: "#0ea5e9",
    recipes: [
      {
        id: "cmp-sunglasses", verb: "SUN", particle: "GLASSES", level: "A1", potionName: "SUNGLASSES", color: "#f59e0b",
        meaningEn: "dark glasses for sunny days", meaningFr: "lunettes de soleil (SUNGLASSES)",
        exampleEn: "Put on your sunglasses — it's super bright!",
        prompts: { A1: "Bright summer sky! Protect your eyes: [ ___ + ___ ]!", A2: "Dark shades for a sunny beach: [ ___ + ___ ]!" },
        contrasts: { "RAIN+GLASSES": "On les met quand il y a du soleil (SUN) : « SUN + GLASSES = SUNGLASSES » !" },
      },
      {
        id: "cmp-rainbow", verb: "RAIN", particle: "BOW", level: "A1", potionName: "RAINBOW", color: "#ec4899",
        meaningEn: "colourful arch in the sky", meaningFr: "arc-en-ciel (RAINBOW)",
        exampleEn: "Look at that giant rainbow over Tower Bridge!",
        prompts: { A1: "Seven colours in the sky after rain: [ ___ + ___ ]!", A2: "A colourful arch after a shower: [ ___ + ___ ]!" },
        contrasts: { "SUN+BOW": "En anglais, l'arc-en-ciel est un « arc de pluie » : « RAIN + BOW = RAINBOW » !" },
      },
      {
        id: "cmp-toothbrush", verb: "TOOTH", particle: "BRUSH", level: "A1", potionName: "TOOTHBRUSH", color: "#06b6d4",
        meaningEn: "brush for cleaning teeth", meaningFr: "brosse à dents (TOOTHBRUSH)",
        exampleEn: "Don't forget your toothbrush for the school trip!",
        prompts: { A1: "Clean your teeth every night with a [ ___ + ___ ]!", A2: "Minty paste goes on your [ ___ + ___ ]!" },
        contrasts: { "SUN+BRUSH": "Pour les dents (TOOTH), on fusionne « TOOTH + BRUSH = TOOTHBRUSH » !" },
      },
      {
        id: "cmp-bedroom", verb: "BED", particle: "ROOM", level: "A1", potionName: "BEDROOM", color: "#6366f1",
        meaningEn: "room where you sleep", meaningFr: "chambre à coucher (BEDROOM)",
        exampleEn: "My bedroom has posters of London on the wall.",
        prompts: { A1: "The room where you sleep at home: [ ___ + ___ ]!", A2: "Pillow, duvet and desk at home: [ ___ + ___ ]!" },
        contrasts: { "CLASS+ROOM": "« CLASSROOM » = salle de classe ! La chambre avec ton lit (BED), c'est « BED + ROOM » !" },
      },
      {
        id: "cmp-classroom", verb: "CLASS", particle: "ROOM", level: "A1", potionName: "CLASSROOM", color: "#2563eb",
        meaningEn: "room at school for lessons", meaningFr: "salle de classe (CLASSROOM)",
        exampleEn: "Our English classroom is on the second floor.",
        prompts: { A1: "Desks, a board and a teacher at school: [ ___ + ___ ]!", A2: "Where your English lesson takes place: [ ___ + ___ ]!" },
        contrasts: { "BED+ROOM": "« BEDROOM » = ta chambre ! À l'école, c'est « CLASS + ROOM = CLASSROOM » !" },
      },
      {
        id: "cmp-snowman", verb: "SNOW", particle: "MAN", level: "A1", potionName: "SNOWMAN", color: "#38bdf8",
        meaningEn: "winter figure made of snow", meaningFr: "bonhomme de neige (SNOWMAN)",
        exampleEn: "We built a giant snowman with a carrot nose!",
        prompts: { A1: "A carrot nose in winter! Build a [ ___ + ___ ]!", A2: "Scarf, hat and white snow in the garden: [ ___ + ___ ]!" },
        contrasts: { "SNOW+BALL": "« SNOWBALL » = boule de neige ! Le bonhomme avec une carotte, c'est « SNOW + MAN » !" },
      },
      {
        id: "cmp-snowball", verb: "SNOW", particle: "BALL", level: "A1", potionName: "SNOWBALL", color: "#0ea5e9",
        meaningEn: "round ball of packed snow", meaningFr: "boule de neige (SNOWBALL)",
        exampleEn: "Watch out! Sam just threw a snowball!",
        prompts: { A1: "Winter fight! Roll white snow into a [ ___ + ___ ]!", A2: "Throw a round icy sphere in winter: [ ___ + ___ ]!" },
        contrasts: { "SNOW+MAN": "« SNOWMAN » = bonhomme de neige ! La boule à lancer, c'est « SNOW + BALL » !" },
      },
      {
        id: "cmp-sunroom", verb: "SUN", particle: "ROOM", level: "A1", potionName: "SUNROOM", color: "#eab308",
        meaningEn: "bright glass room full of sunshine", meaningFr: "véranda ensoleillée (SUNROOM)",
        exampleEn: "Ollie loves napping in the warm sunroom.",
        prompts: { A1: "A bright warm glass room full of sunshine: [ ___ + ___ ]!", A2: "A sunny veranda full of light: [ ___ + ___ ]!" },
        contrasts: { "BED+ROOM": "« BEDROOM » = chambre ! La pièce pleine de soleil (SUN), c'est « SUN + ROOM » !" },
      },
    ],
  },

  "be-have-do": {
    id: "be-have-do",
    titleFr: "Accords BE / HAVE / DO (A2)",
    subtitleFr: "13 accords indispensables (SHE HAS, THEY ARE, THERE ARE…)",
    leftLabel: "Sujet",
    rightLabel: "Auxiliaire",
    leftItems: ["I", "YOU", "HE", "SHE", "WE", "THEY", "THERE"],
    rightItems: ["AM", "IS", "ARE", "HAVE", "HAS", "DO", "DOES"],
    leftColor: "#0ea5e9",
    rightColor: "#e11d48",
    recipes: [
      {
        id: "agr-i-am", verb: "I", particle: "AM", level: "A2", potionName: "I AM Elixir", color: "#22c55e",
        meaningEn: "1st person singular of BE", meaningFr: "je suis (I AM)",
        exampleEn: "I am ready for English Quest!",
        prompts: { A1: "Me? [ ___ ___ ] ready for the mission!", A2: "Me? [ ___ ___ ] super happy today!" },
        contrasts: {
          "I+IS": "Piège ! Avec « I », le verbe BE est toujours « I AM » (jamais I IS) !",
          "I+ARE": "Avec « I », on dit toujours « I AM » !",
        },
      },
      {
        id: "agr-she-is", verb: "SHE", particle: "IS", level: "A2", potionName: "SHE IS Tonic", color: "#ec4899",
        meaningEn: "3rd person singular feminine of BE", meaningFr: "elle est (SHE IS)",
        exampleEn: "She is our fastest runner!",
        prompts: { A1: "Maya? [ ___ ___ ] my best friend!", A2: "Alma? [ ___ ___ ] from London!" },
        contrasts: {
          "SHE+ARE": "« SHE » est singulier → toujours « SHE IS » !",
          "SHE+AM": "« AM » ne s'utilise qu'avec « I » ! Avec SHE, c'est « SHE IS » !",
        },
      },
      {
        id: "agr-he-is", verb: "HE", particle: "IS", level: "A2", potionName: "HE IS Tonic", color: "#3b82f6",
        meaningEn: "3rd person singular masculine of BE", meaningFr: "il est (HE IS)",
        exampleEn: "He is very tall and kind.",
        prompts: { A1: "Sam? [ ___ ___ ] a brave hero!", A2: "Sam? [ ___ ___ ] twelve years old!" },
        contrasts: {
          "HE+HAS": "Piège français ! Pour l'âge en anglais on utilise BE (« HE IS twelve »), jamais HAVE !",
          "HE+ARE": "« HE » est singulier → toujours « HE IS » !",
        },
      },
      {
        id: "agr-they-are", verb: "THEY", particle: "ARE", level: "A2", potionName: "THEY ARE Brew", color: "#f59e0b",
        meaningEn: "3rd person plural of BE", meaningFr: "ils / elles sont (THEY ARE)",
        exampleEn: "They are waiting at Tower Bridge.",
        prompts: { A1: "Maya & Sam? [ ___ ___ ] at the café!", A2: "My friends? [ ___ ___ ] all ready to play!" },
        contrasts: {
          "THEY+IS": "« THEY » est pluriel ! En anglais, toujours « THEY ARE » (jamais THEY IS) !",
        },
      },
      {
        id: "agr-we-are", verb: "WE", particle: "ARE", level: "A2", potionName: "WE ARE Shield", color: "#14b8a6",
        meaningEn: "1st person plural of BE", meaningFr: "nous sommes (WE ARE)",
        exampleEn: "We are the English Quest team!",
        prompts: { A1: "You and I? [ ___ ___ ] a great team!", A2: "My sister and I? [ ___ ___ ] in the same class!" },
        contrasts: { "WE+IS": "« WE » est pluriel → toujours « WE ARE » !" },
      },
      {
        id: "agr-you-are", verb: "YOU", particle: "ARE", level: "A2", potionName: "YOU ARE Spark", color: "#8b5cf6",
        meaningEn: "2nd person of BE", meaningFr: "tu es / vous êtes (YOU ARE)",
        exampleEn: "You are amazing at this game!",
        prompts: { A1: "Hey friend, [ ___ ___ ] super fast!", A2: "Hey chef, [ ___ ___ ] amazing today!" },
        contrasts: { "YOU+IS": "Avec « YOU », on dit toujours « YOU ARE » (même pour une seule personne) !" },
      },
      {
        id: "agr-she-has", verb: "SHE", particle: "HAS", level: "A2", potionName: "SHE HAS Gem", color: "#e11d48",
        meaningEn: "3rd person singular of HAVE", meaningFr: "elle a (SHE HAS)",
        exampleEn: "She has got a red cape!",
        prompts: { A1: "Maya? [ ___ ___ ] got a red cape!", A2: "Juno? [ ___ ___ ] got purple hair!" },
        contrasts: {
          "SHE+HAVE": "Classique piège ! À la 3e personne (HE / SHE / IT), HAVE devient toujours « HAS » !",
        },
      },
      {
        id: "agr-he-has", verb: "HE", particle: "HAS", level: "A2", potionName: "HE HAS Gem", color: "#dc2626",
        meaningEn: "3rd person singular of HAVE", meaningFr: "il a (HE HAS)",
        exampleEn: "He has got a cute puppy.",
        prompts: { A1: "Sam? [ ___ ___ ] got a cute puppy!", A2: "Basile? [ ___ ___ ] got long ears!" },
        contrasts: {
          "HE+HAVE": "À la 3e personne (HE / SHE / IT), on dit toujours « HE HAS » (jamais HE HAVE) !",
        },
      },
      {
        id: "agr-they-have", verb: "THEY", particle: "HAVE", level: "A2", potionName: "THEY HAVE Chest", color: "#d97706",
        meaningEn: "3rd person plural of HAVE", meaningFr: "ils / elles ont (THEY HAVE)",
        exampleEn: "They have got three London tickets.",
        prompts: { A1: "Maya & Sam? [ ___ ___ ] got three tickets!", A2: "My neighbours? [ ___ ___ ] got a big dog!" },
        contrasts: {
          "THEY+HAS": "« HAS » est réservé au singulier (HE/SHE/IT) ! Au pluriel : « THEY HAVE » !",
        },
      },
      {
        id: "agr-he-does", verb: "HE", particle: "DOES", level: "A2", potionName: "HE DOES Bolt", color: "#7c3aed",
        meaningEn: "3rd person singular of DO", meaningFr: "auxiliaire 3e pers. (HE DOES)",
        exampleEn: "Does he like pizza? — Yes, he does!",
        prompts: { A1: "Does Sam like tea? — Yes, [ ___ ___ ]!", A2: "Sam? [ ___ ___ ] his homework every evening!" },
        contrasts: {
          "HE+DO": "Piège ! À la 3e personne (HE / SHE / IT), DO prend -ES : « HE DOES » !",
        },
      },
      {
        id: "agr-you-do", verb: "YOU", particle: "DO", level: "A2", potionName: "YOU DO Spark", color: "#0284c7",
        meaningEn: "2nd person of DO", meaningFr: "auxiliaire tu/vous (YOU DO)",
        exampleEn: "You do great work in class!",
        prompts: { A1: "Great job! [ ___ ___ ] your homework every day!", A2: "Well done! [ ___ ___ ] your best in class!" },
        contrasts: {
          "YOU+DOES": "« DOES » ne s'utilise qu'avec HE / SHE / IT ! Avec YOU : « YOU DO » !",
        },
      },
      {
        id: "agr-there-is", verb: "THERE", particle: "IS", level: "A2", potionName: "THERE IS Lantern", color: "#10b981",
        meaningEn: "there exists (singular)", meaningFr: "il y a — singulier (THERE IS)",
        exampleEn: "There is one golden key on the desk.",
        prompts: { A1: "Look! [ ___ ___ ] ONE cat on the bridge!", A2: "Look! [ ___ ___ ] a secret door here!" },
        contrasts: {
          "THERE+HAVE": "Piège francophone ! « Il y a » ne se dit JAMAIS « THERE HAVE », mais « THERE IS » !",
          "THERE+ARE": "Un seul objet (singulier) → « THERE IS » !",
        },
      },
      {
        id: "agr-there-are", verb: "THERE", particle: "ARE", level: "A2", potionName: "THERE ARE Lantern", color: "#16a34a",
        meaningEn: "there exist (plural)", meaningFr: "il y a — pluriel (THERE ARE)",
        exampleEn: "There are two buses at the stop.",
        prompts: { A1: "Look! [ ___ ___ ] TWO dogs in the park!", A2: "Look! [ ___ ___ ] ten books on the shelf!" },
        contrasts: {
          "THERE+HAVE": "Piège francophone ! « Il y a » ne se dit JAMAIS « THERE HAVE », mais « THERE ARE » !",
          "THERE+IS": "Plusieurs objets (pluriel) → « THERE ARE » !",
        },
      },
    ],
  },

  questions: {
    id: "questions",
    titleFr: "Questions WH- & HOW (A2+)",
    subtitleFr: "10 mots interrogatifs clés (HOW OLD, HOW MANY vs MUCH, WHAT TIME…)",
    leftLabel: "Mot WH-",
    rightLabel: "Suite",
    leftItems: ["HOW", "WHAT", "WHERE", "WHO", "WHEN", "WHY"],
    rightItems: ["OLD", "MANY", "MUCH", "OFTEN", "TIME", "COLOUR", "IS"],
    leftColor: "#7c3aed",
    rightColor: "#f59e0b",
    recipes: [
      {
        id: "q-how-old", verb: "HOW", particle: "OLD", level: "A2", potionName: "Age-Finder Vial", color: "#f59e0b",
        meaningEn: "ask someone's age", meaningFr: "quel âge… ? (HOW OLD)",
        exampleEn: "How old are you? — I'm thirteen!",
        prompts: { A2: "[ ___ ___ ] are you? — I'm twelve!", B1: "[ ___ ___ ] is Sam? — He's thirteen!" },
        contrasts: { "WHAT+OLD": "Piège français (« quel âge ») ! En anglais on demande toujours « HOW OLD » !" },
      },
      {
        id: "q-how-many", verb: "HOW", particle: "MANY", level: "A2", potionName: "Count-All Potion", color: "#22c55e",
        meaningEn: "ask quantity (countable plural)", meaningFr: "combien de… (objets comptables)",
        exampleEn: "How many apples are on the table?",
        prompts: { A2: "[ ___ ___ ] apples are in the basket? — Five!", B1: "[ ___ ___ ] students are in your class?" },
        contrasts: {
          "HOW+MUCH": "On peut compter les pommes (1, 2, 3…) → « HOW MANY » (et non HOW MUCH) !",
        },
      },
      {
        id: "q-how-much", verb: "HOW", particle: "MUCH", level: "A2", potionName: "Price-Tag Elixir", color: "#eab308",
        meaningEn: "ask price or uncountable amount", meaningFr: "combien coûte / quantité incomptable",
        exampleEn: "How much is this hot chocolate? — £3!",
        prompts: { A2: "[ ___ ___ ] is this muffin? — £2!", B1: "[ ___ ___ ] sugar do you want in your tea?" },
        contrasts: {
          "HOW+MANY": "Pour un prix ou de l'incomptable (eau, sucre, argent), toujours « HOW MUCH » !",
        },
      },
      {
        id: "q-how-often", verb: "HOW", particle: "OFTEN", level: "A2", potionName: "Habit-Clock Brew", color: "#0ea5e9",
        meaningEn: "ask frequency", meaningFr: "à quelle fréquence… ? (HOW OFTEN)",
        exampleEn: "How often do you play football? — Twice a week!",
        prompts: { A2: "[ ___ ___ ] do you play sport? — Every day!", B1: "[ ___ ___ ] do you read? — Twice a week!" },
        contrasts: { "HOW+MANY": "Pour demander la fréquence (« combien de fois / tous les combien »), c'est « HOW OFTEN » !" },
      },
      {
        id: "q-what-time", verb: "WHAT", particle: "TIME", level: "A2", potionName: "Big-Ben Chime", color: "#ef4444",
        meaningEn: "ask the hour", meaningFr: "quelle heure… ? (WHAT TIME)",
        exampleEn: "What time is it? — It's half past eight!",
        prompts: { A2: "[ ___ ___ ] is it? — It's 8:30 AM!", B1: "[ ___ ___ ] does the train leave?" },
        contrasts: { "HOW+TIME": "Pour demander l'heure, c'est toujours « WHAT TIME » !" },
      },
      {
        id: "q-what-colour", verb: "WHAT", particle: "COLOUR", level: "A2", potionName: "Prism-Tint Brew", color: "#ec4899",
        meaningEn: "ask the colour of something", meaningFr: "de quelle couleur… ? (WHAT COLOUR)",
        exampleEn: "What colour is your coat? — Bright red!",
        prompts: { A2: "[ ___ ___ ] is Ollie's fur? — Black and white!", B1: "[ ___ ___ ] are the London buses? — Red!" },
        contrasts: { "WHO+COLOUR": "« WHO » = qui (une personne) ! Pour la couleur : « WHAT COLOUR » !" },
      },
      {
        id: "q-where-is", verb: "WHERE", particle: "IS", level: "A2", potionName: "Compass-Spot Vial", color: "#14b8a6",
        meaningEn: "ask location (singular)", meaningFr: "où est… ? (WHERE IS)",
        exampleEn: "Where is Tower Bridge? — In London!",
        prompts: { A2: "[ ___ ___ ] Tower Bridge? — In London!", B1: "[ ___ ___ ] my backpack? — Under the desk!" },
        contrasts: { "WHEN+IS": "« WHEN » = quand (moment) ! Pour un lieu (« où »), c'est « WHERE IS » !" },
      },
      {
        id: "q-who-is", verb: "WHO", particle: "IS", level: "A2", potionName: "Identity Lens", color: "#3b82f6",
        meaningEn: "ask about a person", meaningFr: "qui est… ? (WHO IS)",
        exampleEn: "Who is your English teacher?",
        prompts: { A2: "[ ___ ___ ] that superhero? — That's Maya!", B1: "[ ___ ___ ] the captain? — Sam!" },
        contrasts: { "WHAT+IS": "Pour une personne (« qui »), on utilise « WHO IS » (pas WHAT) !" },
      },
      {
        id: "q-when-is", verb: "WHEN", particle: "IS", level: "A2", potionName: "Calendar Spark", color: "#8b5cf6",
        meaningEn: "ask date or moment", meaningFr: "quand est… ? (WHEN IS)",
        exampleEn: "When is your birthday? — In June!",
        prompts: { A2: "[ ___ ___ ] your birthday? — In May!", B1: "[ ___ ___ ] the concert? — On Friday!" },
        contrasts: { "WHERE+IS": "« WHERE » = où (lieu) ! Pour une date (« quand »), c'est « WHEN IS » !" },
      },
      {
        id: "q-why-is", verb: "WHY", particle: "IS", level: "A2", potionName: "Curiosity Elixir", color: "#d97706",
        meaningEn: "ask the reason", meaningFr: "pourquoi… ? (WHY IS)",
        exampleEn: "Why is Ollie barking? — Because he's hungry!",
        prompts: { A2: "[ ___ ___ ] Ollie barking? — Because he's hungry!", B1: "[ ___ ___ ] K7 dancing? — Because he won!" },
        contrasts: { "WHAT+IS": "Pour demander la cause (« pourquoi »), c'est « WHY IS » !" },
      },
    ],
  },

  "phrasals-1": {
    id: "phrasals-1",
    titleFr: "Phrasal Potions I",
    subtitleFr: "22 phrasal verbs essentiels (A2-B1)",
    leftLabel: "Verbe",
    rightLabel: "Particule",
    leftItems: ["TURN", "LOOK", "RUN", "PUT", "GIVE", "GET", "TAKE", "PICK"],
    rightItems: ["UP", "DOWN", "AFTER", "OUT OF", "OFF", "ON", "FOR"],
    leftColor: "#2563eb",
    rightColor: "#c026d3",
    recipes: [
      {
        id: "turn-up", verb: "TURN", particle: "UP", level: "A2", potionName: "Echo Amplifier", color: "#f59e0b",
        meaningEn: "increase volume / arrive unexpectedly", meaningFr: "monter le son / arriver à l'improviste",
        exampleEn: "Turn up the music, it's too quiet!",
        prompts: { A2: "I can barely hear the radio — [ ___ ___ ] the volume!", B1: "This song is way too quiet — make it louder right now!", B2: "Nobody invited him, yet he decided to appear unexpectedly at the door!" },
        contrasts: { "TURN+DOWN": "« TURN DOWN » baisse le son (ou refuse une offre) ; ici il faut « TURN UP » !", "TURN+ON": "« TURN ON » allume l'appareil ; pour monter le volume ou arriver, c'est « TURN UP »." },
      },
      {
        id: "turn-down", verb: "TURN", particle: "DOWN", level: "A2", potionName: "Hush Tonic", color: "#3b82f6",
        meaningEn: "lower volume / refuse an offer", meaningFr: "baisser le son / refuser une offre",
        exampleEn: "Please turn down the speakers — my ears hurt!",
        prompts: { A2: "The speakers are way too loud — [ ___ ___ ] the sound!", B1: "Whoa, that bass is shaking the windows — lower the volume!", B2: "That sneaky contract looks risky — help me politely reject the offer!" },
        contrasts: { "TURN+UP": "« TURN UP » monte le son (ou fait apparaître quelqu'un). Pour baisser ou refuser, c'est « TURN DOWN » !", "TURN+OFF": "« TURN OFF » éteint complètement l'appareil ; pour simplement baisser ou refuser, c'est « TURN DOWN » !" },
      },
      {
        id: "turn-on", verb: "TURN", particle: "ON", level: "A2", potionName: "Spark Bulb Brew", color: "#fde047",
        meaningEn: "switch on a light or machine", meaningFr: "allumer (lampe, appareil)",
        exampleEn: "It's dark in here — turn on the lantern!",
        prompts: { A2: "It's pitch dark in the studio — [ ___ ___ ] the spotlight!", B1: "We can't see a thing! Power up the studio lamps please!", B2: "Power up the neon stage lights so the show can begin!" },
        contrasts: { "TURN+OFF": "« TURN OFF » éteint la lumière ! Pour allumer, c'est « TURN ON ».", "PUT+ON": "« PUT ON » veut dire enfiler un vêtement ; pour allumer une lampe, c'est « TURN ON »." },
      },
      {
        id: "turn-off", verb: "TURN", particle: "OFF", level: "A2", potionName: "Night-Switch Draught", color: "#475569",
        meaningEn: "switch off a light or device", meaningFr: "éteindre (lumière, écran, robinet)",
        exampleEn: "Save energy and turn off the oven when you leave.",
        prompts: { A2: "Time to lock the café — [ ___ ___ ] the coffee machine!", B1: "Save electricity before leaving — stop all the studio lights!", B2: "Shut down the stage projector completely before closing time!" },
        contrasts: { "TURN+ON": "« TURN ON » allume l'appareil ! Pour éteindre, il faut « TURN OFF ».", "TURN+DOWN": "« TURN DOWN » baisse seulement le volume ; pour éteindre complètement, c'est « TURN OFF ».", "TAKE+OFF": "« TAKE OFF » enlève un vêtement ou fait décoller un avion ; pour éteindre un appareil, c'est « TURN OFF »." },
      },
      {
        id: "look-up", verb: "LOOK", particle: "UP", level: "A2", potionName: "Lexicon Lens Elixir", color: "#06b6d4",
        meaningEn: "search for a word in a dictionary", meaningFr: "chercher un mot dans un dictionnaire",
        exampleEn: "Look up that strange word in the dictionary.",
        prompts: { A2: "I don't know this word — [ ___ ___ ] its meaning in the book!", B1: "Check that strange English word in the dictionary right now!", B2: "Verify that tricky date in the Royal Archives encyclopedia!" },
        contrasts: { "LOOK+FOR": "« LOOK FOR » = chercher un objet perdu (clés, sac). Dans un dictionnaire/livre, on dit « LOOK UP » !", "LOOK+AFTER": "« LOOK AFTER » = prendre soin de quelqu'un. Pour chercher un mot, c'est « LOOK UP » !" },
      },
      {
        id: "look-after", verb: "LOOK", particle: "AFTER", level: "A2", potionName: "Guardian Care Potion", color: "#10b981",
        meaningEn: "take care of someone or a pet", meaningFr: "s'occuper de / prendre soin de",
        exampleEn: "Will you look after Ollie while I'm away?",
        prompts: { A2: "Ollie needs food and water — [ ___ ___ ] him while I'm out!", B1: "My train leaves soon — can you take care of my puppy tonight?", B2: "Keep my fragile plants safe and healthy while I travel abroad!" },
        contrasts: { "LOOK+FOR": "« LOOK FOR » = chercher un objet perdu ! Pour prendre soin d'un animal ou d'un ami, c'est « LOOK AFTER » !", "RUN+AFTER": "« RUN AFTER » = courir après quelqu'un ! Pour s'occuper de quelqu'un, c'est « LOOK AFTER » !" },
      },
      {
        id: "look-for", verb: "LOOK", particle: "FOR", level: "A2", potionName: "Lost-Key Compass", color: "#38bdf8",
        meaningEn: "try to find something missing", meaningFr: "chercher quelque chose de perdu",
        exampleEn: "I'm looking for my golden backstage key!",
        prompts: { A2: "Where is my golden key? Help me [ ___ ___ ] it!", B1: "I dropped my glasses somewhere on the pier — help me search for them!", B2: "My backstage pass has vanished — scan every corner to track it down!" },
        contrasts: { "LOOK+UP": "« LOOK UP » cherche un mot dans un livre. Pour un objet perdu, c'est « LOOK FOR » !", "LOOK+AFTER": "« LOOK AFTER » signifie garder / prendre soin de ; pour chercher un objet, c'est « LOOK FOR » !" },
      },
      {
        id: "run-out-of", verb: "RUN", particle: "OUT OF", level: "B1", potionName: "Empty-Jar Remedy", color: "#ef4444",
        meaningEn: "have none left / exhaust supply", meaningFr: "ne plus avoir de / tomber à court de",
        exampleEn: "Disaster! We've run out of fresh milk!",
        prompts: { A2: "Oh no, zero honey left in the jar — we have [ ___ ___ ] honey!", B1: "Zero milk left in the fridge and ten guests waiting!", B2: "Our printer ink supply has dropped to absolute zero right before press!" },
        contrasts: { "RUN+AFTER": "« RUN AFTER » = poursuivre quelqu'un en courant ! Tomber à court de stock, c'est « RUN OUT OF » !" },
      },
      {
        id: "run-after", verb: "RUN", particle: "AFTER", level: "A2", potionName: "Dash Pursuit Vial", color: "#fb923c",
        meaningEn: "chase someone quickly", meaningFr: "courir après / poursuivre",
        exampleEn: "Quick! Run after that cheeky seagull!",
        prompts: { A2: "That seagull stole my muffin! [ ___ ___ ] it!", B1: "The wind blew my London map down the pier — chase it fast!", B2: "That spy bolted with our secret recipe — pursue them down the alley!" },
        contrasts: { "LOOK+AFTER": "« LOOK AFTER » = prendre soin de ! Pour poursuivre en courant, c'est « RUN AFTER » !" },
      },
      {
        id: "put-on", verb: "PUT", particle: "ON", level: "A2", potionName: "Warm-Cloak Balm", color: "#8b5cf6",
        meaningEn: "dress in clothes or accessories", meaningFr: "enfiler / mettre (un vêtement)",
        exampleEn: "It's chilly on the pier — put on your scarf!",
        prompts: { A2: "It's freezing outside — [ ___ ___ ] your warm coat!", B1: "Heavy rain on the quays! Slip into your waterproof jacket now!", B2: "Time for the stage rehearsal — get your superhero cape onto your shoulders!" },
        contrasts: { "TAKE+OFF": "« TAKE OFF » enlève un vêtement ! Pour le mettre/enfiler, c'est « PUT ON ».", "PUT+OFF": "« PUT OFF » veut dire reporter un événement — pas s'habiller (« PUT ON ») !" },
      },
      {
        id: "put-off", verb: "PUT", particle: "OFF", level: "B1", potionName: "Time-Shift Elixir", color: "#ec4899",
        meaningEn: "postpone / delay to a later time", meaningFr: "reporter à plus tard / remettre",
        exampleEn: "Because of the storm, we put off the match until Friday.",
        prompts: { A2: "Heavy rain! Let's [ ___ ___ ] the picnic until tomorrow!", B1: "The storm flooded the pitch — postpone the match until Friday!", B2: "Our lead singer lost her voice, so we must reschedule the gig to next week!" },
        contrasts: { "GIVE+UP": "« GIVE UP » = abandonner définitivement ! Reporter à une date ultérieure, c'est « PUT OFF » !" },
      },
      {
        id: "put-down", verb: "PUT", particle: "DOWN", level: "A2", potionName: "Feather-Rest Potion", color: "#a855f7",
        meaningEn: "place an object down / jot down", meaningFr: "poser quelque chose / noter par écrit",
        exampleEn: "Your arms must ache — put down that heavy crate!",
        prompts: { A2: "That box is super heavy — [ ___ ___ ] it on the table!", B1: "Stop holding that giant crate and rest it gently on the counter!", B2: "Before you forget my phone number, write every digit onto your notepad!" },
        contrasts: { "PICK+UP": "« PICK UP » ramasse un objet par terre ! Pour le déposer ou le noter, c'est « PUT DOWN »." },
      },
      {
        id: "give-up", verb: "GIVE", particle: "UP", level: "B1", potionName: "Never-Quit Antidote", color: "#f43f5e",
        meaningEn: "quit / stop trying", meaningFr: "abandonner / baisser les bras",
        exampleEn: "This riddle is tricky, but don't give up!",
        prompts: { A2: "I refuse to quit! I will never [ ___ ___ ]!", B1: "My friend wants to quit practising guitar — stop them from quitting!", B2: "After five failed clues, I'm tempted to throw in the towel completely!" },
        contrasts: { "PUT+OFF": "« PUT OFF » = reporter à plus tard ! Abandonner complètement se dit « GIVE UP » !", "GIVE+OFF": "« GIVE OFF » = dégager une odeur/chaleur ! Abandonner se dit « GIVE UP » !" },
      },
      {
        id: "give-off", verb: "GIVE", particle: "OFF", level: "B2", potionName: "Aroma Mist Flask", color: "#84cc16",
        meaningEn: "emit a smell, heat, or light", meaningFr: "dégager / émettre (odeur, chaleur)",
        exampleEn: "Freshly roasted beans give off an amazing aroma.",
        prompts: { A2: "These herbs smell super strong — they [ ___ ___ ] a mint scent!", B1: "Fresh cinnamon buns release a wonderful warm smell across the street!", B2: "That glowing crystal emits a strange lavender fragrance and soft heat!" },
        contrasts: { "GIVE+UP": "« GIVE UP » = abandonner ! Émettre une odeur ou de la chaleur, c'est « GIVE OFF » !" },
      },
      {
        id: "get-up", verb: "GET", particle: "UP", level: "A2", potionName: "Sunrise Wake-Up", color: "#fbbf24",
        meaningEn: "rise out of bed", meaningFr: "se lever (du lit)",
        exampleEn: "Sam gets up at 6:30 AM every morning.",
        prompts: { A2: "The alarm clock is ringing — time to [ ___ ___ ] from bed!", B1: "It's 7:15 AM and you're still under the duvet — rise and shine!", B2: "I can't drag myself out of bed on rainy Monday mornings!" },
        contrasts: { "PICK+UP": "« PICK UP » = ramasser un objet. Se lever du lit, c'est « GET UP » !" },
      },
      {
        id: "get-on", verb: "GET", particle: "ON", level: "A2", potionName: "Red-Bus Boarding Brew", color: "#dc2626",
        meaningEn: "board a bus/train / get along well", meaningFr: "monter dans (un bus) / bien s'entendre",
        exampleEn: "Quick, get on the bus before the doors close!",
        prompts: { A2: "Here comes the red London bus — [ ___ ___ ] quickly!", B1: "The train doors are closing! Board the carriage right now!", B2: "Everyone at the café gets along wonderfully — zero arguments all shift!" },
        contrasts: { "GET+OFF": "« GET OFF » = descendre du bus/train ! Pour monter à bord, c'est « GET ON » !" },
      },
      {
        id: "get-off", verb: "GET", particle: "OFF", level: "A2", potionName: "Station-Exit Potion", color: "#0ea5e9",
        meaningEn: "step off a bus or train", meaningFr: "descendre de (bus, train)",
        exampleEn: "We get off at Tower Bridge station.",
        prompts: { A2: "This is London Quays stop — [ ___ ___ ] the bus here!", B1: "Wake up! We must leave the train at this station right now!", B2: "Step down from the double-decker before it pulls away toward Soho!" },
        contrasts: { "GET+ON": "« GET ON » = monter dans le bus/train ! Pour descendre à l'arrêt, c'est « GET OFF » !" },
      },
      {
        id: "take-off", verb: "TAKE", particle: "OFF", level: "A2", potionName: "Sky-Launch Serum", color: "#0284c7",
        meaningEn: "remove clothes / plane leaves ground", meaningFr: "enlever (vêtement) / décoller (avion)",
        exampleEn: "Please take off your muddy boots!",
        prompts: { A2: "Your boots are muddy! [ ___ ___ ] them at the door!", B1: "Fasten your seatbelts — our plane leaves the runway in 10 seconds!", B2: "Remove that soaked raincoat immediately and hang it near the stove!" },
        contrasts: { "PUT+ON": "« PUT ON » = enfiler un vêtement ! Pour l'enlever ou décoller, c'est « TAKE OFF » !" },
      },
      {
        id: "take-after", verb: "TAKE", particle: "AFTER", level: "B2", potionName: "Family-Echo Elixir", color: "#d946ef",
        meaningEn: "resemble a parent or relative", meaningFr: "tenir de / ressembler à (un parent)",
        exampleEn: "She really takes after her grandmother!",
        prompts: { A2: "Same curly hair as my dad — I [ ___ ___ ] him!", B1: "Everyone says I inherited my mother's curly hair and quick smile!", B2: "With that fearless curiosity, you clearly resemble your explorer grandfather!" },
        contrasts: { "LOOK+AFTER": "« LOOK AFTER » = prendre soin de quelqu'un ! Ressembler à un parent, c'est « TAKE AFTER » !" },
      },
      {
        id: "take-up", verb: "TAKE", particle: "UP", level: "B1", potionName: "New-Hobby Spark", color: "#14b8a6",
        meaningEn: "start a new hobby or sport", meaningFr: "se mettre à / commencer (un loisir)",
        exampleEn: "Juno convinced Sam to take up the drums.",
        prompts: { A2: "I want a new hobby — I'll [ ___ ___ ] painting!", B1: "Next month I'm going to start learning a brand-new sport: climbing!", B2: "Looking for a creative pastime? Begin playing the cello this autumn!" },
        contrasts: { "GIVE+UP": "« GIVE UP » = abandonner ! Commencer un nouveau loisir se dit « TAKE UP » !" },
      },
      {
        id: "pick-up", verb: "PICK", particle: "UP", level: "A2", potionName: "Magnet-Lift Brew", color: "#22c55e",
        meaningEn: "lift from the floor / collect someone", meaningFr: "ramasser / passer chercher quelqu'un",
        exampleEn: "Your notebooks fell — please pick them up!",
        prompts: { A2: "Oops, my pencils fell on the floor — [ ___ ___ ] them please!", B1: "Can you collect me at the train station at 6 PM with your van?", B2: "Scoop those scattered sheet-music pages off the stage before rehearsal!" },
        contrasts: { "PUT+DOWN": "« PUT DOWN » = poser par terre ! Pour ramasser, c'est « PICK UP » !", "PICK+ON": "« PICK ON » = embêter quelqu'un ! Pour ramasser, c'est « PICK UP » !" },
      },
      {
        id: "pick-on", verb: "PICK", particle: "ON", level: "B2", potionName: "Anti-Bully Shield", color: "#f97316",
        meaningEn: "tease or treat someone unfairly", meaningFr: "s'en prendre à / embêter injustement",
        exampleEn: "Hey! Stop picking on the youngest player!",
        prompts: { A2: "Be kind! Never [ ___ ___ ] the new kid!", B1: "Hey! Why do those bullies always tease the smallest player?", B2: "Stop singling out the rookie unfairly just because it's their first shift!" },
        contrasts: { "PICK+UP": "« PICK UP » = ramasser ! Embêter injustement quelqu'un, c'est « PICK ON » !" },
      },
    ],
  },

  collocations: {
    id: "collocations",
    titleFr: "Chaudron des Collocations",
    subtitleFr: "MAKE, DO, HAVE, TAKE, GIVE, PAY (anti-calques FR)",
    leftLabel: "Verbe",
    rightLabel: "Nom",
    leftItems: ["MAKE", "DO", "HAVE", "TAKE", "GIVE", "PAY", "KEEP", "CATCH"],
    rightItems: ["A MISTAKE", "HOMEWORK", "A DECISION", "A PHOTO", "ATTENTION", "ADVICE", "A COLD"],
    leftColor: "#d97706",
    rightColor: "#7c3aed",
    recipes: [
      {
        id: "col-make-mistake", verb: "MAKE", particle: "A MISTAKE", level: "A2", potionName: "Error-Fix Ink", color: "#ef4444",
        meaningEn: "commit an error", meaningFr: "faire une erreur (toujours MAKE !)",
        exampleEn: "Don't worry if you make a mistake — learn from it!",
        prompts: { A2: "Oops, I wrote the wrong date — I didn't mean to [ ___ ___ ]!", B1: "Even champions sometimes get an answer wrong in front of the class!", B2: "A tiny slip in the blueprint — we must never commit that error again!" },
        contrasts: { "DO+A MISTAKE": "Piège francophone ! En anglais on ne dit JAMAIS « DO a mistake » : c'est toujours « MAKE a mistake » !" },
      },
      {
        id: "col-do-homework", verb: "DO", particle: "HOMEWORK", level: "A2", potionName: "Study-Boost Brew", color: "#2563eb",
        meaningEn: "complete school assignments", meaningFr: "faire ses devoirs (toujours DO !)",
        exampleEn: "Sam always does his homework before dinner.",
        prompts: { A2: "After school, I always [ ___ ___ ] at my desk!", B1: "Finish all your maths and English exercises before the show!", B2: "Before going out to the pier, complete every single school assignment!" },
        contrasts: {
          "MAKE+HOMEWORK": "Piège francophone ! En anglais on dit « DO homework », jamais « MAKE homework » !",
          "HAVE+HOMEWORK": "« HAVE homework » = avoir des devoirs à faire ; pour les faire / les terminer, c'est « DO homework » !",
        },
      },
      {
        id: "col-make-decision", verb: "MAKE", particle: "A DECISION", level: "A2", potionName: "Choice Compass", color: "#f59e0b",
        meaningEn: "choose / decide", meaningFr: "prendre une décision (MAKE !)",
        exampleEn: "We need to make a decision before noon.",
        prompts: { A2: "Left or right? Hurry up and [ ___ ___ ]!", B1: "Stop hesitating between tea and cocoa — choose once and for all!", B2: "The committee must finally settle on a clear choice before midnight!" },
        contrasts: { "TAKE+A DECISION": "En anglais courant on privilégie « MAKE a decision » (calque FR « prendre une décision ») !", "DO+A DECISION": "On ne dit pas « DO a decision », mais « MAKE a decision » !" },
      },
      {
        id: "col-take-photo", verb: "TAKE", particle: "A PHOTO", level: "A2", potionName: "Flash-Lens Vial", color: "#06b6d4",
        meaningEn: "capture a picture", meaningFr: "prendre une photo (TAKE !)",
        exampleEn: "Smile everyone — let's take a photo by Tower Bridge!",
        prompts: { A2: "Say cheese! Grab the camera and [ ___ ___ ]!", B1: "Capture a nice picture of Maya and Ollie in front of the harbour!", B2: "Snap a crisp portrait of the whole cast before the curtain drops!" },
        contrasts: { "MAKE+A PHOTO": "Piège francophone ! On ne dit jamais « MAKE a photo », mais « TAKE a photo » !" },
      },
      {
        id: "col-pay-attention", verb: "PAY", particle: "ATTENTION", level: "A2", potionName: "Focus Beam", color: "#10b981",
        meaningEn: "listen carefully / focus", meaningFr: "faire attention / être attentif (PAY !)",
        exampleEn: "Please pay attention to the customer's allergy!",
        prompts: { A2: "Listen closely! Always [ ___ ___ ] to the instructions!", B1: "Stay sharp and watch every single word on the ticket!", B2: "Concentrate carefully on the speaker's tone — don't miss a detail!" },
        contrasts: { "MAKE+ATTENTION": "Piège francophone ! « Faire attention » ne se traduit pas par MAKE, mais par « PAY attention » !", "DO+ATTENTION": "En anglais on « paie » son attention : « PAY attention » !" },
      },
      {
        id: "col-give-advice", verb: "GIVE", particle: "ADVICE", level: "B1", potionName: "Mentor Scroll", color: "#8b5cf6",
        meaningEn: "offer helpful recommendations", meaningFr: "donner des conseils (GIVE !)",
        exampleEn: "Alma gave me great advice for my trip to London.",
        prompts: { A2: "I don't know what to do — can you [ ___ ___ ]?", B1: "Share some smart tips to help the rookie pass the exam!", B2: "Offer your wisest guidance to a nervous colleague before their speech!" },
        contrasts: { "MAKE+ADVICE": "On dit « GIVE advice » (donner un conseil, indénombrable en anglais) !" },
      },
      {
        id: "col-catch-cold", verb: "CATCH", particle: "A COLD", level: "B1", potionName: "Winter-Scarf Cure", color: "#38bdf8",
        meaningEn: "become ill with a cold", meaningFr: "attraper un rhume (CATCH !)",
        exampleEn: "Wear your scarf or you'll catch a cold!",
        prompts: { A2: "Achoo! Put on your coat or you'll [ ___ ___ ]!", B1: "Standing in the London rain without a coat will make you sniffle and sneeze!", B2: "Bundle up on the windy pier unless you want to come down with a sniffly chill!" },
        contrasts: { "TAKE+A COLD": "On dit « CATCH a cold » (attraper un rhume), jamais « TAKE a cold » !" },
      },
      {
        id: "col-have-mistake", verb: "HAVE", particle: "A PHOTO", level: "B1", potionName: "Memory Snapshot", color: "#ec4899",
        meaningEn: "own or keep a picture", meaningFr: "avoir une photo (en sa possession)",
        exampleEn: "I have a photo of Ollie on my desk.",
        prompts: { A2: "Look in my album — I already [ ___ ___ ] of Tower Bridge!", B1: "I've got a framed picture of our whole team right on my shelf!", B2: "Do you possess a snapshot of the harbour café from last summer?" },
        contrasts: {
          "TAKE+A PHOTO": "« TAKE a photo » = prendre la photo ; ici le client veut dire « posséder une photo » : « HAVE a photo » !",
          "KEEP+A PHOTO": "« KEEP a photo » = conserver une photo en souvenir ; ici le client dit simplement qu'il en a déjà une : « HAVE a photo » !",
        },
      },
      {
        id: "col-take-advice", verb: "TAKE", particle: "ADVICE", level: "B1", potionName: "Wise-Ear Tonic", color: "#14b8a6",
        meaningEn: "accept and follow someone's advice", meaningFr: "suivre / accepter un conseil (TAKE !)",
        exampleEn: "I'm glad I took your advice and brought an umbrella.",
        prompts: { A2: "You were right! I will [ ___ ___ ] next time!", B1: "Follow your coach's recommendation — it will save you trouble!", B2: "Heed the mentor's counsel wisely instead of ignoring it!" },
        contrasts: { "GIVE+ADVICE": "« GIVE advice » = donner un conseil ; pour le suivre/l'accepter, c'est « TAKE advice » !" },
      },
      {
        id: "col-keep-attention", verb: "KEEP", particle: "ATTENTION", level: "B2", potionName: "Spotlight Magnet", color: "#f97316",
        meaningEn: "hold an audience's interest", meaningFr: "retenir l'attention (d'un public)",
        exampleEn: "Great storytellers keep the audience's attention.",
        prompts: { A2: "A good show must [ ___ ___ ] from start to finish!", B1: "Hold the whole classroom's focus throughout your presentation!", B2: "Maintain your audience's undivided focus until the very final slide!" },
        contrasts: { "PAY+ATTENTION": "« PAY attention » = être attentif soi-même ; pour retenir l'attention du public, c'est « KEEP attention » !" },
      },
      {
        id: "col-have-homework", verb: "HAVE", particle: "HOMEWORK", level: "A2", potionName: "Backpack Ledger", color: "#64748b",
        meaningEn: "be assigned schoolwork to complete", meaningFr: "avoir des devoirs (à faire)",
        exampleEn: "We have homework in English tonight.",
        prompts: { A2: "Sorry, I can't play yet — I [ ___ ___ ] tonight!", B1: "The teacher assigned three pages — we've got assignments due tomorrow!", B2: "Every Friday we are assigned reading exercises for the weekend!" },
        contrasts: { "DO+HOMEWORK": "« DO homework » = faire ses devoirs ; ici on dit « avoir des devoirs » : « HAVE homework » !" },
      },
      {
        id: "col-keep-photo", verb: "KEEP", particle: "A PHOTO", level: "B1", potionName: "Locket Keepsake", color: "#a855f7",
        meaningEn: "preserve a picture as a souvenir", meaningFr: "garder une photo en souvenir",
        exampleEn: "Keep a photo of the concert in your wallet.",
        prompts: { A2: "Don't delete it — [ ___ ___ ] in your album forever!", B1: "Save that souvenir picture carefully so you never lose the memory!", B2: "Preserve that precious snapshot in your travel journal for years!" },
        contrasts: { "TAKE+A PHOTO": "« TAKE a photo » = photographier ; pour la conserver en souvenir, c'est « KEEP a photo » !" },
      },
    ],
  },

  "phrasals-2": {
    id: "phrasals-2",
    titleFr: "Phrasal Potions II",
    subtitleFr: "16 phrasal verbs lycée & B1-B2+",
    leftLabel: "Verbe",
    rightLabel: "Particule",
    leftItems: ["BREAK", "BRING", "CARRY", "COME", "FIND", "KEEP", "SET", "WORK"],
    rightItems: ["OUT", "UP", "DOWN", "ON", "OFF", "BACK", "ACROSS"],
    leftColor: "#0f766e",
    rightColor: "#db2777",
    recipes: [
      {
        id: "break-down", verb: "BREAK", particle: "DOWN", level: "B1", potionName: "Engine-Fix Oil", color: "#ef4444",
        meaningEn: "stop working (vehicle / machine)", meaningFr: "tomber en panne (voiture, machine)",
        exampleEn: "Our tour bus broke down in the rain!",
        prompts: { A2: "Smoke from the engine! The bus is going to [ ___ ___ ]!", B1: "Disaster — the delivery van stopped working right on Tower Bridge!", B2: "Our espresso machine suddenly suffered a total mechanical failure mid-rush!" },
        contrasts: { "BREAK+UP": "« BREAK UP » = rompre ou finir le trimestre scolaire ; tomber en panne, c'est « BREAK DOWN » !", "BREAK+OUT": "« BREAK OUT » = éclater (incendie, épidémie) ; pour une panne mécanique, c'est « BREAK DOWN » !" },
      },
      {
        id: "break-up", verb: "BREAK", particle: "UP", level: "B1", potionName: "Split-Bell Potion", color: "#f43f5e",
        meaningEn: "end a relationship / finish school term", meaningFr: "rompre / finir les cours (vacances)",
        exampleEn: "Schools break up for summer in July.",
        prompts: { A2: "Good news! Schools [ ___ ___ ] for summer holidays on Friday!", B1: "After endless arguments, the famous rock band decided to split!", B2: "Our term finishes next Friday before the long summer vacation begins!" },
        contrasts: { "BREAK+DOWN": "« BREAK DOWN » = tomber en panne ! Finir le trimestre ou se séparer, c'est « BREAK UP » !" },
      },
      {
        id: "break-out", verb: "BREAK", particle: "OUT", level: "B2", potionName: "Alarm-Spark Vial", color: "#f97316",
        meaningEn: "start suddenly (fire, storm, conflict)", meaningFr: "éclater soudainement (feu, épidémie)",
        exampleEn: "A fire broke out in the old warehouse.",
        prompts: { A2: "Call the firefighters — a fire might [ ___ ___ ]!", B1: "Panic on stage when a sudden blaze erupted behind the curtains!", B2: "Chaos erupted across the docks as a fierce storm suddenly began!" },
        contrasts: { "BREAK+DOWN": "« BREAK DOWN » = tomber en panne ; éclater brutalement (feu/conflit), c'est « BREAK OUT » !" },
      },
      {
        id: "bring-up", verb: "BRING", particle: "UP", level: "B1", potionName: "Topic-Raise Brew", color: "#8b5cf6",
        meaningEn: "raise a child / mention a topic", meaningFr: "élever un enfant / aborder un sujet",
        exampleEn: "Don't bring up that secret during dinner!",
        prompts: { A2: "My grandparents helped [ ___ ___ ] my cousin in Scotland!", B1: "Wait — why did you mention that awkward topic during the meeting?", B2: "Her aunt raised three energetic kids in a cosy cottage by the sea!" },
        contrasts: { "BRING+BACK": "« BRING BACK » = rapporter un objet ou raviver un souvenir ; élever ou mentionner un sujet, c'est « BRING UP » !" },
      },
      {
        id: "bring-back", verb: "BRING", particle: "BACK", level: "A2", potionName: "Nostalgia Echo", color: "#3b82f6",
        meaningEn: "return something / trigger a memory", meaningFr: "rapporter / faire revenir un souvenir",
        exampleEn: "This song brings back memories of London!",
        prompts: { A2: "If you borrow my umbrella, please [ ___ ___ ] it tomorrow!", B1: "Smelling hot cinnamon immediately revives happy childhood memories!", B2: "Please return the borrowed dictionary to the Royal Archives before dusk!" },
        contrasts: { "COME+BACK": "« COME BACK » = revenir soi-même ! Pour rapporter quelque chose, c'est « BRING BACK » !" },
      },
      {
        id: "carry-on", verb: "CARRY", particle: "ON", level: "B1", potionName: "Keep-Going Fuel", color: "#10b981",
        meaningEn: "continue doing something", meaningFr: "continuer (sans s'arrêter)",
        exampleEn: "Keep calm and carry on!",
        prompts: { A2: "Don't stop now — [ ___ ___ ] serving the customers!", B1: "Keep calm and continue working despite the loud thunderstorm!", B2: "Even after the power flickered, the orchestra refused to pause and pressed ahead!" },
        contrasts: { "CARRY+OUT": "« CARRY OUT » = mener à bien une mission/expérience ! Pour simplement continuer, c'est « CARRY ON » !" },
      },
      {
        id: "carry-out", verb: "CARRY", particle: "OUT", level: "B2", potionName: "Mission-Complete Serum", color: "#0284c7",
        meaningEn: "perform or complete a task / experiment", meaningFr: "mener à bien / effectuer (une enquête, test)",
        exampleEn: "Scientists carried out three experiments.",
        prompts: { A2: "The lab team will [ ___ ___ ] a quick test today!", B1: "The detectives must conduct a careful investigation on the pier!", B2: "Our engineers executed every single safety check ahead of schedule!" },
        contrasts: { "CARRY+ON": "« CARRY ON » = continuer ; réaliser/exécuter une expérience ou une enquête, c'est « CARRY OUT » !" },
      },
      {
        id: "come-across", verb: "COME", particle: "ACROSS", level: "B1", potionName: "Lucky-Find Tonic", color: "#d946ef",
        meaningEn: "find or meet by chance", meaningFr: "tomber par hasard sur",
        exampleEn: "I came across an old map in the attic!",
        prompts: { A2: "Look what I found by chance — I [ ___ ___ ] an old coin!", B1: "While tidying the archives, Alma discovered a hidden diary by accident!", B2: "I stumbled unexpectedly upon an intriguing manuscript in a dusty bookshop!" },
        contrasts: { "FIND+OUT": "« FIND OUT » = découvrir une information en cherchant ; tomber sur quelque chose par pur hasard, c'est « COME ACROSS » !" },
      },
      {
        id: "come-back", verb: "COME", particle: "BACK", level: "A2", potionName: "Boomerang Brew", color: "#06b6d4",
        meaningEn: "return to a place", meaningFr: "revenir (à un endroit)",
        exampleEn: "We loved this café — we'll come back soon!",
        prompts: { A2: "Best hot chocolate ever! I will [ ___ ___ ] tomorrow!", B1: "Don't stay away too long — return to London Quays next week!", B2: "After a year touring Europe, the band finally returned to Studio Minuit!" },
        contrasts: { "BRING+BACK": "« BRING BACK » = rapporter un objet ; revenir soi-même, c'est « COME BACK » !" },
      },
      {
        id: "find-out", verb: "FIND", particle: "OUT", level: "A2", potionName: "Truth-Lens Elixir", color: "#eab308",
        meaningEn: "discover a fact or secret", meaningFr: "découvrir / apprendre (une info, un secret)",
        exampleEn: "Let's find out when the next ferry leaves!",
        prompts: { A2: "What time does the ferry leave? Let's [ ___ ___ ]!", B1: "Basile is determined to uncover who switched the backstage passes!", B2: "Investigate the timetable and learn the exact truth behind the mystery!" },
        contrasts: { "COME+ACROSS": "« COME ACROSS » = tomber dessus par hasard ; découvrir une info/un fait, c'est « FIND OUT » !" },
      },
      {
        id: "keep-up", verb: "KEEP", particle: "UP", level: "B1", potionName: "Turbo-Pace Tonic", color: "#22c55e",
        meaningEn: "move or progress at the same speed", meaningFr: "suivre le rythme / rester à niveau",
        exampleEn: "Slow down! I can't keep up with you!",
        prompts: { A2: "You're running too fast — I can't [ ___ ___ ]!", B1: "Slow down a little so the whole team can stay at the same pace!", B2: "With three VIP orders at once, it takes real agility to match the tempo!" },
        contrasts: { "KEEP+ON": "« KEEP ON » = continuer sans relâche ; suivre le rythme de quelqu'un, c'est « KEEP UP » !" },
      },
      {
        id: "keep-off", verb: "KEEP", particle: "OFF", level: "B1", potionName: "No-Step Barrier", color: "#dc2626",
        meaningEn: "stay away from / do not walk on", meaningFr: "ne pas marcher sur / rester éloigné de",
        exampleEn: "Sign in the park: Please keep off the grass!",
        prompts: { A2: "Look at the park sign: [ ___ ___ ] the wet grass!", B1: "The floor was just waxed — stay off that glossy patch!", B2: "For your own safety, remain strictly away from the slippery pier edge!" },
        contrasts: { "KEEP+ON": "« KEEP ON » = continuer ; ne pas marcher sur / s'écarter, c'est « KEEP OFF » !" },
      },
      {
        id: "set-off", verb: "SET", particle: "OFF", level: "B1", potionName: "Dawn-Journey Vial", color: "#f59e0b",
        meaningEn: "start a journey / trigger an alarm", meaningFr: "partir en voyage / déclencher (alarme)",
        exampleEn: "We set off at 6 AM to catch the ferry.",
        prompts: { A2: "Bags packed! Let's [ ___ ___ ] on our trip at dawn!", B1: "Depart early tomorrow morning before London traffic builds up!", B2: "Careful! That burnt toast might accidentally trigger the smoke alarm!" },
        contrasts: { "SET+UP": "« SET UP » = installer ou fonder ; partir en voyage ou déclencher une alarme, c'est « SET OFF » !" },
      },
      {
        id: "set-up", verb: "SET", particle: "UP", level: "B1", potionName: "Founder's Blueprint", color: "#14b8a6",
        meaningEn: "install equipment / start a business", meaningFr: "installer / monter / fonder (un projet)",
        exampleEn: "They set up a cosy café on the docks.",
        prompts: { A2: "Help me [ ___ ___ ] the chairs and tent before guests arrive!", B1: "Maya wants to launch her own bookshop right beside the harbour!", B2: "Arrange all the microphones and speakers before the live broadcast starts!" },
        contrasts: { "SET+OFF": "« SET OFF » = partir en voyage ; installer ou créer un projet, c'est « SET UP » !" },
      },
      {
        id: "work-out", verb: "WORK", particle: "OUT", level: "B1", potionName: "Brain-Gym Elixir", color: "#6366f1",
        meaningEn: "solve a puzzle / exercise physically", meaningFr: "résoudre (un problème) / faire du sport",
        exampleEn: "Can you work out the answer to this riddle?",
        prompts: { A2: "This maths riddle is tricky — help me [ ___ ___ ] the answer!", B1: "Atlas goes to the gym every morning to train and stay strong!", B2: "Put our heads together and figure out the exact solution to this cipher!" },
        contrasts: { "FIND+OUT": "« FIND OUT » = se renseigner ; calculer/résoudre par réflexion ou faire du sport, c'est « WORK OUT » !" },
      },
      {
        id: "set-back", verb: "SET", particle: "BACK", level: "B2", potionName: "Delay-Shield Potion", color: "#9333ea",
        meaningEn: "delay progress", meaningFr: "retarder / faire prendre du retard",
        exampleEn: "The heavy fog set back our departure by two hours.",
        prompts: { A2: "Oh no, this storm will [ ___ ___ ] our schedule!", B1: "A broken wheel delayed the whole expedition by three full hours!", B2: "Unexpected rain hindered our festival preparations for an entire afternoon!" },
        contrasts: { "SET+OFF": "« SET OFF » = partir ! Retarder un projet ou un planning, c'est « SET BACK » !" },
      },
    ],
  },

  "word-alchemy": {
    id: "word-alchemy",
    titleFr: "Word Alchemy (Affixes)",
    subtitleFr: "Préfixes & suffixes : UN-, DIS-, IM-, IN-, RE-, -LESS, -FUL, MIS-",
    leftLabel: "Affixe",
    rightLabel: "Radical",
    leftItems: ["UN-", "DIS-", "IM-", "IN-", "RE-", "-LESS", "-FUL", "MIS-"],
    rightItems: ["HAPPY", "HONEST", "POSSIBLE", "CORRECT", "BUILD", "CARE", "USE"],
    leftColor: "#059669",
    rightColor: "#ea580c",
    recipes: [
      {
        id: "wa-unhappy", verb: "UN-", particle: "HAPPY", level: "A2", potionName: "UNHAPPY", color: "#3b82f6",
        meaningEn: "not happy / sad", meaningFr: "malheureux (UN- + HAPPY)",
        exampleEn: "He felt unhappy when he dropped his croissant.",
        prompts: { A2: "Form the opposite of HAPPY: sad / not happy!", B1: "Brew the exact negative adjective for HAPPY!", B2: "Create the antonym of HAPPY with the right English prefix!" },
        contrasts: { "DIS-+HAPPY": "On utilise le préfixe « UN- » devant happy → UNHAPPY (jamais dishappy) !", "IN-+HAPPY": "Devant happy, c'est « UN- » → UNHAPPY !" },
      },
      {
        id: "wa-dishonest", verb: "DIS-", particle: "HONEST", level: "B1", potionName: "DISHONEST", color: "#ef4444",
        meaningEn: "not honest / deceitful", meaningFr: "malhonnête (DIS- + HONEST)",
        exampleEn: "A dishonest guest tried to use a fake ticket.",
        prompts: { A2: "Form the opposite of HONEST (telling lies)!", B1: "Brew the negative adjective meaning 'not honest'!", B2: "Transform HONEST into its exact opposite using the right prefix!" },
        contrasts: { "UN-+HONEST": "Avec honest, le préfixe négatif est « DIS- » → DISHONEST (jamais unhonest) !", "IN-+HONEST": "Attention, pas IN- : on dit « DISHONEST » !" },
      },
      {
        id: "wa-impossible", verb: "IM-", particle: "POSSIBLE", level: "A2", potionName: "IMPOSSIBLE", color: "#dc2626",
        meaningEn: "not possible", meaningFr: "impossible (IM- devant P/B/M !)",
        exampleEn: "Serving ten VIPs in two seconds is impossible!",
        prompts: { A2: "Form the opposite of POSSIBLE!", B1: "Brew the negative form of POSSIBLE (watch the P rule!)!", B2: "Pick the exact prefix required before words starting with P: POSSIBLE!" },
        contrasts: { "IN-+POSSIBLE": "Règle d'or ! Devant P, B ou M, IN- devient toujours « IM- » → IMPOSSIBLE !", "UN-+POSSIBLE": "Pas UN- : devant POSSIBLE on utilise « IM- » → IMPOSSIBLE !" },
      },
      {
        id: "wa-incorrect", verb: "IN-", particle: "CORRECT", level: "B1", potionName: "INCORRECT", color: "#f97316",
        meaningEn: "not correct / wrong", meaningFr: "incorrect / faux (IN- + CORRECT)",
        exampleEn: "Oops — that spelling is incorrect!",
        prompts: { A2: "Form the opposite of CORRECT (wrong)!", B1: "Brew the exact negative adjective for CORRECT!", B2: "Select the precise prefix to mean 'not accurate' from CORRECT!" },
        contrasts: { "UN-+CORRECT": "Pour le contraire de correct, on utilise « IN- » → INCORRECT !", "IM-+CORRECT": "IM- s'utilise devant P, B ou M ; devant C c'est « IN- » → INCORRECT !" },
      },
      {
        id: "wa-rebuild", verb: "RE-", particle: "BUILD", level: "A2", potionName: "REBUILD", color: "#eab308",
        meaningEn: "build again", meaningFr: "reconstruire (RE- = à nouveau)",
        exampleEn: "After the storm, we will rebuild the wooden pier.",
        prompts: { A2: "Form the verb meaning 'BUILD again'!", B1: "The storm broke the dock — brew 'construct again' from BUILD!", B2: "Combine the repetition prefix with BUILD to restore the harbour!" },
        contrasts: { "UN-+BUILD": "Pour « faire à nouveau », le préfixe est toujours « RE- » → REBUILD !" },
      },
      {
        id: "wa-reuse", verb: "RE-", particle: "USE", level: "A2", potionName: "REUSE", color: "#10b981",
        meaningEn: "use again / recycle", meaningFr: "réutiliser (RE- + USE)",
        exampleEn: "Bring your mug so we can reuse it!",
        prompts: { A2: "Form the eco-friendly verb 'USE again'!", B1: "Protect the planet: brew the verb meaning 'use a second time'!", B2: "Form the sustainability verb from USE meaning 'utilise again'!" },
        contrasts: { "-FUL+USE": "USEFUL = utile ! Pour « réutiliser », il faut le préfixe « RE- » → REUSE !" },
      },
      {
        id: "wa-misuse", verb: "MIS-", particle: "USE", level: "B2", potionName: "MISUSE", color: "#9333ea",
        meaningEn: "use wrongly or badly", meaningFr: "mal utiliser / abuser de (MIS- = mal)",
        exampleEn: "Do not misuse the alchemy cauldron!",
        prompts: { A2: "Form the word meaning 'USE in the wrong way'!", B1: "Brew the verb meaning 'use badly / wrongly' from USE!", B2: "Combine the prefix meaning 'wrongly' with USE!" },
        contrasts: { "RE-+USE": "REUSE = réutiliser ! Pour « mal utiliser », le préfixe est « MIS- » → MISUSE !" },
      },
      {
        id: "wa-careless", verb: "-LESS", particle: "CARE", level: "B1", potionName: "CARELESS", color: "#f43f5e",
        meaningEn: "without care / reckless", meaningFr: "imprudent / sans soin (-LESS = sans)",
        exampleEn: "A careless chef spilled lemonade everywhere!",
        prompts: { A2: "Form the adjective meaning 'WITHOUT care' (clumsy)!", B1: "He spilled milk everywhere — brew 'without any care' from CARE!", B2: "Form the antonym of attentive using the privative suffix + CARE!" },
        contrasts: { "-FUL+CARE": "CAREFUL = prudent / plein de soin ! Pour « SANS soin / imprudent », c'est « -LESS » → CARELESS !", "UN-+CARE": "On utilise le suffixe « -LESS » (sans) → CARELESS !" },
      },
      {
        id: "wa-careful", verb: "-FUL", particle: "CARE", level: "A2", potionName: "CAREFUL", color: "#22c55e",
        meaningEn: "full of care / cautious", meaningFr: "prudent / attentif (-FUL = plein de)",
        exampleEn: "Be careful around that slippery puddle!",
        prompts: { A2: "Form the adjective meaning 'FULL of care' (cautious)!", B1: "Watch out for the wet floor — brew 'cautious' from CARE!", B2: "Build the adjective meaning 'attentive and thorough' from CARE!" },
        contrasts: { "-LESS+CARE": "CARELESS = imprudent (sans soin) ! Pour « prudent / plein de soin », c'est « -FUL » → CAREFUL !" },
      },
      {
        id: "wa-useless", verb: "-LESS", particle: "USE", level: "B1", potionName: "USELESS", color: "#64748b",
        meaningEn: "having no use / pointless", meaningFr: "inutile (USE + -LESS)",
        exampleEn: "A broken umbrella is useless in a storm!",
        prompts: { A2: "Form the adjective meaning 'WITHOUT any use'!", B1: "A phone with 0% battery is completely pointless — form it from USE!", B2: "Build the adjective meaning 'of zero practical value' from USE!" },
        contrasts: { "-FUL+USE": "USEFUL = utile ! Pour « inutile » (sans utilité), c'est « -LESS » → USELESS !", "UN-+USE": "Pour « inutile », on ajoute le suffixe « -LESS » → USELESS !" },
      },
      {
        id: "wa-useful", verb: "-FUL", particle: "USE", level: "A2", potionName: "USEFUL", color: "#06b6d4",
        meaningEn: "helpful / practical", meaningFr: "utile (USE + -FUL)",
        exampleEn: "The Grimoire is super useful in the lab!",
        prompts: { A2: "Form the adjective meaning 'FULL of use' (helpful)!", B1: "A London map is very practical — build the adjective from USE!", B2: "Form the adjective meaning 'genuinely helpful' from USE!" },
        contrasts: { "-LESS+USE": "USELESS = inutile ! Pour « utile », c'est le suffixe « -FUL » → USEFUL !" },
      },
    ],
  },
};
const ALCHEMY_TABLE_LIST = Object.values(ALCHEMY_TABLES);

// Flat library of ALL 61+ curated alchemy recipes across all 4 tables for Grimoire & mastery tracking
const ALL_ALCHEMY_RECIPES = ALCHEMY_TABLE_LIST.flatMap((t) =>
  t.recipes.map((r) => ({ ...r, tableId: t.id, tableTitle: t.titleFr }))
);

// Backwards-compatible exports for verify.mjs / Phrasal Pack 1
const LAB_VERBS = ALCHEMY_TABLES["phrasals-1"].leftItems;
const LAB_PARTICLES = ALCHEMY_TABLES["phrasals-1"].rightItems;
const PHRASAL_RECIPES = ALCHEMY_TABLES["phrasals-1"].recipes;
const RECIPE_MAP = new Map(PHRASAL_RECIPES.map((r) => [`${r.verb}+${r.particle}`, r]));
const WORD_ALCHEMY_BONUS = [
  { formula: "UN + COMFORT + ABLE", result: "UNCOMFORTABLE", fr: "inconfortable (préfixe négatif UN + radical + suffixe ABLE)" },
  { formula: "DIS + HONEST", result: "DISHONEST", fr: "malhonnête (préfixe DIS = contraire)" },
  { formula: "IM + POSSIBLE", result: "IMPOSSIBLE", fr: "impossible (IN- devient IM- devant P, B, M)" },
  { formula: "CARE + LESS / FUL", result: "CARELESS / CAREFUL", fr: "-LESS = sans soin (imprudent) · -FUL = plein de soin (prudent)" },
];
const IDIOM_ELIXIRS_BONUS = [
  { idiom: "PIECE OF CAKE", meaningEn: "Super easy", fr: "C'est du gâteau (très facile) !" },
  { idiom: "SPILL THE BEANS", meaningEn: "Reveal a secret", fr: "Vendre la mèche (révéler un secret)" },
  { idiom: "UNDER THE WEATHER", meaningEn: "Feeling slightly ill", fr: "Ne pas être dans son assiette" },
  { idiom: "BREAK A LEG!", meaningEn: "Good luck before a show!", fr: "Bon courage avant de monter sur scène !" },
];
function getTableRecipeMap(tableId) {
  const table = ALCHEMY_TABLES[tableId] || ALCHEMY_TABLES["daily-actions"];
  return new Map(table.recipes.map((r) => [`${r.verb}+${r.particle}`, r]));
}

const LAB_PROMPT_FALLBACKS = {
  A1: ["A1", "A2", "B1", "B2"],
  A2: ["A2", "A1", "B1", "B2"],
  B1: ["B1", "A2", "B2", "A1"],
  B2: ["B2", "B1", "A2", "A1"],
};

function pickPromptForCefr(prompts, levelSetting) {
  if (!prompts) return "";
  const order = LAB_PROMPT_FALLBACKS[levelSetting] || ["B1", "A2", "B2", "A1"];
  for (const key of order) {
    if (prompts[key]) return prompts[key];
  }
  return Object.values(prompts)[0] || "";
}
function formatLabRecipeLabel(recipe) {
  if (!recipe) return "";
  const isAffix = recipe.verb.startsWith("-") || recipe.verb.endsWith("-");
  const isCompound = recipe.potionName === `${recipe.verb}${recipe.particle}`;
  if (isAffix || isCompound) return recipe.potionName;
  return `${recipe.verb} ${recipe.particle}`;
}
function formatLabFormula(recipe) {
  if (!recipe) return "";
  const isAffix = recipe.verb.startsWith("-") || recipe.verb.endsWith("-");
  const isCompound = recipe.potionName === `${recipe.verb}${recipe.particle}`;
  if (isAffix || isCompound) return `${recipe.verb} + ${recipe.particle} = ${recipe.potionName}`;
  return `${recipe.verb} + ${recipe.particle}`;
}
function pickLabRecipe(levelSetting, servedCount, rng, tableId = "daily-actions", existingIds = new Set(), missedIds = [], recentIds = []) {
  const table = ALCHEMY_TABLES[tableId] || ALCHEMY_TABLES["daily-actions"];
  // Each Lab stage already selects a CEFR-calibrated Alchemy Table and every recipe carries
  // stage-level prompts, so always draw from the full table pool (never starve B1/B2 tables!).
  const pool = table.recipes;
  const recentSet = new Set(recentIds || []);
  const freshAndVaried = pool.filter((r) => !existingIds.has(r.id) && !recentSet.has(r.id));
  const fresh = pool.filter((r) => !existingIds.has(r.id));
  const candidates = freshAndVaried.length ? freshAndVaried : (fresh.length ? fresh : pool);

  // Spaced repetition: lightly favor previously missed recipes!
  const missedSet = new Set(missedIds || []);
  const reviewPool = candidates.filter((r) => missedSet.has(r.id));
  const activePool = reviewPool.length && rng() < 0.45 ? reviewPool : candidates;

  const recipe = activePool[Math.floor(rng() * activePool.length)];
  return {
    recipe,
    prompt: pickPromptForCefr(recipe.prompts, levelSetting),
  };
}

function stripBoomPrefix(text) {
  return String(text || "").replace(/^BOOM\s*!\s*/i, "");
}

/**
 * Evaluates a Cauldron combination (left + right) against active Lab customers on the current Alchemy Table.
 */
function evaluateLabBrew(verb, particle, customers, tableId = "phrasals-1") {
  const table = ALCHEMY_TABLES[tableId] || ALCHEMY_TABLES["phrasals-1"];
  const map = getTableRecipeMap(table.id);
  const key = `${verb}+${particle}`;
  const brewedRecipe = map.get(key) || null;

  const matchIdx = customers.findIndex(
    (c) => c.order?.recipe && `${c.order.recipe.verb}+${c.order.recipe.particle}` === key
  );
  if (matchIdx !== -1) {
    return {
      ok: true,
      customerIndex: matchIdx,
      recipe: brewedRecipe,
    };
  }

  // Match the active customer the player was most likely trying to serve (contrast match -> shared root/verb -> first customer)
  const targetCustomer =
    customers.find((c) => c.order?.recipe?.contrasts?.[key]) ||
    customers.find((c) => c.order?.recipe && (c.order.recipe.particle === particle || c.order.recipe.verb === verb)) ||
    customers[0];
  const target = targetCustomer?.order?.recipe || null;
  if (target) {
    const customContrast = target.contrasts?.[key];
    if (customContrast) {
      return {
        ok: false,
        isRealPhrasal: Boolean(brewedRecipe),
        brewedRecipe,
        targetRecipe: target,
        boomTitle: `BOOM! ${verb} + ${particle}`,
        boomExplainFr: stripBoomPrefix(customContrast),
      };
    }
    if (brewedRecipe) {
      const brewedLabel = formatLabRecipeLabel(brewedRecipe);
      const hintPair = table.id === "word-alchemy" ? `? + ${target.particle}` : `${target.verb} + ?`;
      return {
        ok: false,
        isRealPhrasal: true,
        brewedRecipe,
        targetRecipe: target,
        boomTitle: `BOOM! ${verb} + ${particle}`,
        boomExplainFr: `« ${brewedLabel} » signifie « ${brewedRecipe.meaningFr} » ! Pour « ${target.meaningFr} », essaie une autre combinaison (${hintPair}).`,
      };
    }
    return {
      ok: false,
      isRealPhrasal: false,
      brewedRecipe: null,
      targetRecipe: target,
      boomTitle: `PSCHITT! ${verb} + ${particle}`,
      boomExplainFr: `« ${verb} + ${particle} » n'est pas valide sur cette table ! Ouvre le Grimoire ou cherche la bonne paire pour « ${target.meaningFr} ».`,
    };
  }

  return {
    ok: false,
    isRealPhrasal: Boolean(brewedRecipe),
    brewedRecipe,
    targetRecipe: null,
    boomTitle: `BOOM! ${verb} + ${particle}`,
    boomExplainFr: brewedRecipe
      ? `« ${formatLabRecipeLabel(brewedRecipe)} » signifie « ${brewedRecipe.meaningFr} », mais aucun client ne l'a commandé !`
      : `« ${verb} + ${particle} » ne forme pas une potion valide.`,
  };
}


/* === campaigns.mjs === */
/**
 * Unified A1 -> B2+ Continuous Progression Ladder for Brewmaster: The Quest Kitchen & Lab.
 * ULTRA-SIMPLE single ruleset (no Arcade/Zen split, no global timer):
 *  - Kitchen: 16 continuous paliers (A1 -> B2+, 138 concrete words)
 *  - Alchemy Lab: 8 continuous paliers (True A1 Actions & Compounds -> A2 BE/HAVE/DO & Questions -> B1 Collocations & Phrasals -> B2 Affixes)
 */
const LAB_STAGES = [
  // --- A1 (6e — ZERO phrasal verbs!) ---
  {
    id: "lab-stage-1",
    index: 1,
    cefr: "A1",
    tableId: "daily-actions",
    titleFr: "Palier 1 (A1) · Actions du Quotidien",
    titleEn: "Daily Actions Lab",
    ordersNeeded: 4,
    maxCustomers: 2,
    patienceSec: 46,
    enableRoamer: false,
  },
  {
    id: "lab-stage-2",
    index: 2,
    cefr: "A1",
    tableId: "compounds",
    titleFr: "Palier 2 (A1+) · Mots Composés Magiques",
    titleEn: "Compound Words",
    ordersNeeded: 4,
    maxCustomers: 2,
    patienceSec: 44,
    enableRoamer: false,
  },
  // --- A2 (5e / 4e — Core Grammar & Questions!) ---
  {
    id: "lab-stage-3",
    index: 3,
    cefr: "A2",
    tableId: "be-have-do",
    titleFr: "Palier 3 (A2) · Accords BE / HAVE / DO",
    titleEn: "BE / HAVE / DO Lab",
    ordersNeeded: 5,
    maxCustomers: 2,
    patienceSec: 42,
    enableRoamer: true,
  },
  {
    id: "lab-stage-4",
    index: 4,
    cefr: "A2",
    tableId: "questions",
    titleFr: "Palier 4 (A2+) · Questions WH- & HOW",
    titleEn: "Question Alchemy",
    ordersNeeded: 5,
    maxCustomers: 2,
    patienceSec: 40,
    enableRoamer: true,
  },
  // --- B1 (Collocations & Phrasals) ---
  {
    id: "lab-stage-5",
    index: 5,
    cefr: "B1",
    tableId: "collocations",
    titleFr: "Palier 5 (B1) · Collocations MAKE / DO",
    titleEn: "Collocations Clash",
    ordersNeeded: 5,
    maxCustomers: 3,
    patienceSec: 39,
    enableRoamer: true,
  },
  {
    id: "lab-stage-6",
    index: 6,
    cefr: "B1",
    tableId: "phrasals-1",
    titleFr: "Palier 6 (B1) · Phrasal Potions I",
    titleEn: "Phrasal Potions I",
    ordersNeeded: 5,
    maxCustomers: 3,
    patienceSec: 38,
    enableRoamer: true,
  },
  {
    id: "lab-stage-7",
    index: 7,
    cefr: "B1",
    tableId: "phrasals-2",
    titleFr: "Palier 7 (B1+) · Phrasal Potions II",
    titleEn: "Phrasal Potions II",
    ordersNeeded: 6,
    maxCustomers: 3,
    patienceSec: 36,
    enableRoamer: true,
  },
  // --- B2 (Word Alchemy Morphology) ---
  {
    id: "lab-stage-8",
    index: 8,
    cefr: "B2",
    tableId: "word-alchemy",
    titleFr: "Palier 8 (B2) · Word Alchemy (Affixes)",
    titleEn: "Word Alchemy",
    ordersNeeded: 6,
    maxCustomers: 3,
    patienceSec: 35,
    enableRoamer: true,
  },
];
const CHEF_RANKS = [
  { minWords: 0, title: "Apprenti du QG" },
  { minWords: 15, title: "Commis Bilingue" },
  { minWords: 35, title: "Chef du Port" },
  { minWords: 65, title: "Maître des Saveurs" },
  { minWords: 100, title: "Légende Brewmaster" },
];
function getChefRank(masteredCount) {
  let current = CHEF_RANKS[0];
  for (const r of CHEF_RANKS) {
    if (masteredCount >= r.minWords) current = r;
  }
  return current;
}

// After Palier 8 (Word Alchemy B2), Lab loops through all 4 advanced B2 tables (61 B2 recipes!)
// instead of dropping a B2 player back down to A1 Daily Actions.
const LAB_B2_MASTER_CYCLE = [
  { baseIdx: 6, labelFr: "Phrasal Potions II" },
  { baseIdx: 5, labelFr: "Phrasal Potions I" },
  { baseIdx: 4, labelFr: "Collocations MAKE / DO" },
  { baseIdx: 7, labelFr: "Word Alchemy (Affixes)" },
];
function getStageForRun(mode, stageIdx) {
  if (mode === "lab" && stageIdx >= LAB_STAGES.length) {
    const extra = stageIdx - LAB_STAGES.length;
    const entry = LAB_B2_MASTER_CYCLE[extra % LAB_B2_MASTER_CYCLE.length];
    const base = LAB_STAGES[entry.baseIdx];
    const loopNum = Math.floor(extra / LAB_B2_MASTER_CYCLE.length) + 1;
    const runPalier = stageIdx + 1;
    return {
      ...base,
      cefr: "B2",
      titleFr: `Palier ${runPalier} (B2) · ${entry.labelFr}`,
      runPalier,
      loopNum,
      ordersNeeded: 6 + (loopNum - 1) * 2,
      patienceSec: Math.max(25, 35 - loopNum * 2),
      maxCustomers: 3,
      enableRoamer: true,
    };
  }
  const list = mode === "lab" ? LAB_STAGES : KITCHEN_STAGES;
  const base = list[stageIdx % list.length];
  const loopNum = Math.floor(stageIdx / list.length);
  return {
    ...base,
    runPalier: stageIdx + 1,
    loopNum,
    ordersNeeded: base.ordersNeeded + loopNum * 2,
    patienceSec: Math.max(25, base.patienceSec - loopNum * 3),
    maxCustomers: loopNum > 0 ? 3 : base.maxCustomers,
    enableRoamer: loopNum > 0 ? true : base.enableRoamer,
  };
}
function getStartStageIdxForCefr(mode, cefr) {
  if (mode === "lab") {
    // 8 Lab stages: A1 (0-1), A2 (2-3), B1 (4-6), B2 (7)
    if (cefr === "A2") return 2;
    if (cefr === "B1") return 4;
    if (cefr === "B2") return 7;
    return 0;
  }
  // 16 Kitchen stages: A1 (0-3), A2 (4-7), B1 (8-11), B2+ (12-15)
  if (cefr === "A2") return 4;
  if (cefr === "B1") return 8;
  if (cefr === "B2") return 12;
  return 0;
}


/* === audio.mjs === */
/**
 * Zero-dependency Web Audio API arcade sound synthesizer for Brewmaster.
 * Tactile kitchen & alchemy SFX: dash whoosh, pop pickup, cauldron bubble,
 * comic boom, slip slide, café bell, fever chord, victory fanfare.
 */

let audioCtx = null;
let muted = false;

try {
  if (typeof window !== "undefined") {
    muted = window.localStorage.getItem("eq-sound-muted") === "1";
  }
} catch {
  muted = false;
}

function getCtx() {
  if (muted || typeof window === "undefined") return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) audioCtx = new Ctor();
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  return audioCtx;
}
function isMuted() {
  return muted;
}
function setMuted(next) {
  muted = Boolean(next);
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("eq-sound-muted", muted ? "1" : "0");
    }
  } catch {}
  return muted;
}

function tone(freq, duration, type = "triangle", gainVal = 0.1, delay = 0, endFreq = null) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function noiseBurst(duration, gainVal = 0.08, delay = 0, filterFreq = 1200) {
  const c = getCtx();
  if (!c) return;
  const len = Math.max(1, Math.floor(c.sampleRate * duration));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  const gain = c.createGain();
  gain.gain.value = gainVal;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  src.start(c.currentTime + delay);
}
function playSfx(kind, combo = 1) {
  if (muted) return;
  const lift = Math.min(1.4, 1 + Math.max(0, combo - 1) * 0.06);
  switch (kind) {
    case "click":
      tone(660, 0.035, "sine", 0.05, 0, 780);
      break;
    case "step":
      tone(150, 0.03, "triangle", 0.025, 0, 110);
      break;
    case "dash":
      noiseBurst(0.11, 0.08, 0, 1600);
      tone(340, 0.11, "sine", 0.08, 0, 680);
      break;
    case "pickup":
      tone(520, 0.07, "triangle", 0.09, 0, 740);
      break;
    case "toggle":
      tone(440, 0.05, "sine", 0.07, 0, 660);
      break;
    case "trash":
      noiseBurst(0.08, 0.08, 0, 650);
      tone(220, 0.11, "triangle", 0.08, 0, 110);
      break;
    case "brew-splash":
      tone(310, 0.09, "sine", 0.1, 0, 560);
      tone(490, 0.11, "sine", 0.07, 0.06, 720);
      break;
    case "brew-ready":
      tone(523.25, 0.09, "triangle", 0.09, 0);
      tone(659.25, 0.09, "triangle", 0.09, 0.06);
      tone(1046.5, 0.18, "sine", 0.1, 0.12);
      break;
    case "cook-start":
      noiseBurst(0.14, 0.09, 0, 2200);
      tone(290, 0.09, "triangle", 0.07, 0, 420);
      break;
    case "cook-done":
      tone(740, 0.08, "sine", 0.09, 0);
      tone(1108.73, 0.14, "sine", 0.09, 0.06);
      break;
    case "boom":
      noiseBurst(0.28, 0.18, 0, 420);
      tone(160, 0.28, "sawtooth", 0.15, 0, 45);
      tone(320, 0.22, "triangle", 0.09, 0.05, 110);
      break;
    case "slip":
      tone(680, 0.16, "sine", 0.09, 0, 260);
      tone(260, 0.14, "sine", 0.08, 0.14, 520);
      break;
    case "bump":
      tone(140, 0.12, "square", 0.08, 0, 80);
      break;
    case "serve-ok":
      tone(987.77 * lift, 0.09, "sine", 0.1, 0);
      tone(1318.51 * lift, 0.2, "sine", 0.11, 0.07);
      if (combo >= 3) tone(1567.98 * lift, 0.18, "triangle", 0.08, 0.13);
      break;
    case "serve-bad":
      tone(240, 0.15, "sawtooth", 0.09, 0, 175);
      tone(175, 0.2, "sawtooth", 0.09, 0.13, 130);
      break;
    case "order-twist":
      tone(587.33, 0.08, "triangle", 0.08, 0);
      tone(880, 0.12, "triangle", 0.09, 0.08);
      break;
    case "fever":
      tone(523.25, 0.08, "triangle", 0.1, 0);
      tone(659.25, 0.08, "triangle", 0.1, 0.06);
      tone(783.99, 0.09, "triangle", 0.11, 0.12);
      tone(1046.5, 0.2, "sine", 0.11, 0.18);
      break;
    case "timeout":
      tone(330, 0.14, "triangle", 0.08, 0, 220);
      break;
    case "victory":
      tone(523.25, 0.1, "triangle", 0.1, 0);
      tone(659.25, 0.1, "triangle", 0.1, 0.09);
      tone(783.99, 0.12, "triangle", 0.11, 0.18);
      tone(1046.5, 0.28, "sine", 0.12, 0.28);
      break;
  }
}


/* === engine.mjs === */
/**
 * Pure deterministic 60 FPS simulation engine for Brewmaster: The Quest Kitchen & Lab.
 * - Single continuous A1 -> B2+ Overcooked progression (ZERO global countdown timer, 3 Reputation Hearts)
 * - Real central Cooking/Prep stations (PEEL, SLICE, BOIL, FRY, BAKE, WHISK, CHOP, ROAST, BLEND, STEAM, SIMMER, SEAR, GLAZE, MARINATE)
 * - Wide spatial separation between Customer Counter (top) and Left/Right Stations (y >= 204)
 * - Full 4-table Alchemy Lab continuous loop (Phrasals I -> Collocations -> Phrasals II -> Word Alchemy)
 */
const WORLD_W = 960;
const WORLD_H = 540;
const FLOOR_MIN_X = 148;
const FLOOR_MAX_X = 812;
const FLOOR_MIN_Y = 152;
const FLOOR_MAX_Y = 418;
const HERO_RADIUS = 24;
const CAULDRON_POS = { x: 480, y: 288, radius: 40 };

// Two spacious central Cooking/Prep stations with wide 200px center aisle between them!
const PREP_SLOTS = [
  { idx: 0, x: 375, y: 292, radius: 32 },
  { idx: 1, x: 585, y: 292, radius: 32 },
];
const CEFR_OPTIONS = [
  { id: "A1", label: "A1", descFr: "Démarrer au Palier 1 (A1 → B2+)" },
  { id: "A2", label: "A2", descFr: "Démarrer au Palier 5 (A2 → B2+)" },
  { id: "B1", label: "B1", descFr: "Démarrer au Palier 9 (B1 → B2+)" },
  { id: "B2", label: "B2", descFr: "Démarrer au Palier 13 (B2 → B2+)" },
];

/**
 * Progressive Scaffolding Fade-Out (Pierre's core memorization mechanic):
 *  - Discovery: Image + English word shown while wordHits[word] < 2.
 *  - Memory (Image-Only): Once a word is successfully used 2+ times (or on Master Loop 2+),
 *    the English text fades away -> only the icon remains!
 *  - Mistake Safety Net: On any mistake, missed stations temporarily flash their text for 3.8s!
 */
const FADE_OUT_THRESHOLD = 2;
function isStationLabelHidden(state, station) {
  if (!state || !station) return false;
  if (state.mode !== "cafe") return false;
  if (station.kind === "trash" || station.kind === "cauldron") return false;
  const key = station.value;
  if ((state.stationRevealTimers?.[key] || 0) > 0) return false;
  if ((state.activeStage?.loopNum || 0) >= 1) return true;
  return (state.wordHits?.[key] || 0) >= FADE_OUT_THRESHOLD;
}
function isStationTemporarilyRevealed(state, station) {
  if (!state || !station || state.mode !== "cafe") return false;
  return (state.stationRevealTimers?.[station.value] || 0) > 0;
}
function revealStationLabels(state, keys = [], duration = 3.8) {
  if (!state || !state.stationRevealTimers) return;
  for (const k of keys) {
    if (!k) continue;
    state.stationRevealTimers[k] = Math.max(state.stationRevealTimers[k] || 0, duration);
  }
}
const CUSTOMER_SLOTS = [
  { slot: 0, x: 240, y: 92, ax: 240, ay: 136 },
  { slot: 1, x: 480, y: 92, ax: 480, ay: 136 },
  { slot: 2, x: 720, y: 92, ax: 720, ay: 136 },
];

function createSeededRng(seed) {
  let s = (Number(seed) || Date.now()) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function createEmptyTray() {
  return {
    drink: null,    // main item id
    prep: null,     // latest applied cooking verb id (e.g. "boil", "roast", "simmer")
    preps: [],      // ordered sequence of applied cooking verb ids (e.g. ["peel", "slice"])
    mods: {},       // seasonings / options
    modTiming: {},  // modId -> "before" | "after" (recorded relative to cooking step!)
    snack: null,    // side fruit / veg / snack id
    // Mode B (Lab)
    verb: null,
    particle: null,
    potion: null,
  };
}
function buildStationsForStage(mode, stage) {
  if (mode === "cafe") {
    // Auto-centered variable layouts: lighter & airier in A1 (8-10 stations), full kitchen in A2-B2+!
    const leftYs = stage.mains.length === 3 ? [224, 304, 384] : [204, 274, 344, 414];
    const rightYs = stage.sides.length === 2 ? [224, 314] : [204, 274, 344];
    const botXs = stage.mods.length === 2
      ? [360, 560]
      : stage.mods.length === 3
        ? [280, 460, 640]
        : [226, 374, 522, 670];
    const prepPosList = stage.preps.length === 1
      ? [{ idx: 0, x: 480, y: 292, radius: 32 }]
      : PREP_SLOTS;

    const mainStations = stage.mains.map((id, i) => {
      const m = KITCHEN_ITEMS[id];
      return {
        id: `drink-${id}`,
        kind: "drink",
        value: id,
        label: m.short,
        sub: m.label,
        x: 76,
        y: leftYs[i],
        ax: 128,
        ay: leftYs[i],
        color: m.color,
      };
    });

    const modStations = stage.mods.map((id, i) => {
      const m = KITCHEN_ITEMS[id];
      return {
        id: `mod-${id}`,
        kind: "mod",
        value: id,
        label: m.short,
        sub: m.label,
        x: botXs[i],
        y: 482,
        ax: botXs[i],
        ay: 436,
        color: m.color,
      };
    });

    const sideStations = stage.sides.map((id, i) => {
      const s = KITCHEN_ITEMS[id];
      return {
        id: `snack-${id}`,
        kind: "snack",
        value: id,
        label: s.short,
        sub: s.label,
        x: 884,
        y: rightYs[i],
        ax: 832,
        ay: rightYs[i],
        color: s.color,
      };
    });

    const prepStations = stage.preps.map((prepId, i) => {
      const pv = PREP_VERBS[prepId];
      const pos = prepPosList[i];
      return {
        id: `prep-${prepId}`,
        kind: "prep",
        prepIdx: i,
        value: prepId,
        label: pv.label,
        sub: pv.fr,
        x: pos.x,
        y: pos.y,
        ax: pos.x,
        ay: pos.y,
        radius: pos.radius || 32,
        color: pv.color,
        prepKind: pv.kind,
      };
    });

    return [
      ...mainStations,
      ...modStations,
      ...sideStations,
      ...prepStations,
      { id: "trash", kind: "trash", value: "trash", label: "TRASH", sub: "Vider", x: 884, y: 418, ax: 832, ay: 418, color: "#dc2626" },
    ];
  }

  // Alchemy Lab (shifted cleanly below Customer Counter and above bottom-right Trash so every station is reachable!)
  const table = ALCHEMY_TABLES[stage.tableId] || ALCHEMY_TABLES["daily-actions"];
  const wallYs = [190, 254, 318, 382];
  const botLeftXs = [186, 276, 366, 456];
  const botRightXs = [568, 658, 748];

  const leftStations = table.leftItems.slice(0, 8).map((item, idx) => {
    const onWall = idx < 4;
    return {
      id: `verb-${item}`,
      kind: "verb",
      value: item,
      label: item,
      sub: table.leftLabel,
      x: onWall ? 76 : botLeftXs[idx - 4],
      y: onWall ? wallYs[idx] : 482,
      ax: onWall ? 128 : botLeftXs[idx - 4],
      ay: onWall ? wallYs[idx] : 436,
      color: table.leftColor,
    };
  });

  const rightStations = table.rightItems.slice(0, 7).map((item, idx) => {
    const onWall = idx < 4;
    return {
      id: `part-${item}`,
      kind: "particle",
      value: item,
      label: item,
      sub: table.rightLabel,
      x: onWall ? 884 : botRightXs[idx - 4],
      y: onWall ? wallYs[idx] : 482,
      ax: onWall ? 832 : botRightXs[idx - 4],
      ay: onWall ? wallYs[idx] : 436,
      color: table.rightColor,
    };
  });

  return [
    ...leftStations,
    ...rightStations,
    { id: "cauldron", kind: "cauldron", value: "cauldron", label: "CAULDRON", sub: "Chaudron", x: CAULDRON_POS.x, y: CAULDRON_POS.y, ax: CAULDRON_POS.x, ay: CAULDRON_POS.y, color: "#10b981" },
    { id: "trash", kind: "trash", value: "trash", label: "TRASH", sub: "Vider", x: 884, y: 466, ax: 828, ay: 426, color: "#dc2626" },
  ];
}
function formatTrayLabel(tray, mode) {
  if (mode === "lab") {
    if (tray.potion) return `Potion : ${formatLabRecipeLabel(tray.potion)}`;
    const parts = [];
    if (tray.verb) parts.push(tray.verb);
    if (tray.particle) parts.push(tray.particle);
    return parts.length ? parts.join(" + ") : "Mains vides";
  }

  const parts = [];
  if (tray.drink) {
    const base = KITCHEN_ITEMS[tray.drink]?.label || tray.drink;
    const donePreps = Array.isArray(tray.preps) && tray.preps.length
      ? tray.preps
      : (tray.prep ? [tray.prep] : []);
    const prefix = donePreps.length
      ? `${donePreps.map((pId) => PREP_VERBS[pId]?.past || pId).join(" → ")} `
      : "";
    parts.push(`${prefix}${base}`);
    for (const [mId, active] of Object.entries(tray.mods || {})) {
      if (!active) continue;
      const meta = KITCHEN_ITEMS[mId];
      parts.push(meta?.toggle ? meta.label : `+ ${meta?.label || mId}`);
    }
  }
  if (tray.snack) parts.push(`+ ${KITCHEN_ITEMS[tray.snack]?.label || tray.snack}`);
  return parts.length ? parts.join(" · ") : "Plateau vide";
}
function createGameState({
  mode = "cafe",
  cefr = "A1",
  heroId = "maya",
  masteredWords = [],
  wordHits = {},
  discoveredPotions = [],
  missedRecipes = [],
  seed = 12345,
} = {}) {
  const actualMode = mode === "lab" ? "lab" : "cafe";
  const heroMeta = HEROES_BY_ID[heroId] || HEROES[0];
  const startIdx = getStartStageIdxForCefr(actualMode, cefr);
  const rng = createSeededRng(seed);

  const state = {
    mode: actualMode,
    startCefr: cefr,
    heroId: heroMeta.id,
    phase: "playing", // playing | paused | ended
    outcome: null, // failed | finished
    elapsedSec: 0,
    rng,

    // Single unified Overcooked ruleset (NO global timer, 3 Reputation Hearts!)
    lives: 3,
    maxLives: 3,
    stageIndex: startIdx,
    paliersCleared: 0,
    stageServed: 0,
    stageWalkouts: 0,
    activeStage: null,
    stations: [],

    // Progressive Label Fade-Out (word -> successful uses count; >= 2 hides label on station!)
    wordHits: { ...wordHits },
    stationRevealTimers: {},
    hasShownFadeIntro: Object.values(wordHits || {}).some((n) => n >= FADE_OUT_THRESHOLD),
    newlyFadedWords: [],

    // Central Cooking/Prep station live slots (2 slots in Kitchen mode)
    prepSlots: [
      { itemId: null, prepId: null, preps: [], mods: {}, modTiming: {}, progress: 0, ready: false },
      { itemId: null, prepId: null, preps: [], mods: {}, modTiming: {}, progress: 0, ready: false },
    ],

    // Scores & Progression
    score: 0,
    streak: 0,
    bestStreak: 0,
    isFever: false,
    servedCount: 0,
    vipServedCount: 0,
    walkoutsCount: 0,
    errorsCount: 0,
    boomsCount: 0,
    mistakeLog: [],

    masteredWords: [...masteredWords],
    newlyMasteredWords: [],
    discoveredPotions: [...discoveredPotions],
    missedRecipes: [...missedRecipes],
    newlyMissedRecipes: [],

    spawnedTotal: 0,
    nextSpawnTimer: 0.25,
    puddleSpawnTimer: 7.5,
    roamerSpawnTimer: 12.5,
    recentOrderPrompts: [],
    recentLabIds: [],
    bellBounce: [0, 0, 0],

    player: {
      x: 480,
      y: 374,
      vx: 0,
      vy: 0,
      facingX: 1,
      facingY: 0,
      walkCycle: 0,
      stepDustTimer: 0,
      dashTimer: 0,
      dashCooldown: 0,
      dashDirX: 1,
      dashDirY: 0,
      turboTimer: 0,
      slipTimer: 0,
      slipImmunity: 0,
      knockTimer: 0,
      knockVx: 0,
      knockVy: 0,
      autoDropCooldown: 0,
      bubbleText: "",
      bubbleTimer: 0,
      bubbleTone: "neutral",
      tray: createEmptyTray(),
    },

    cauldron: {
      verb: null,
      particle: null,
      brewFlash: 0,
      boomFlash: 0,
    },

    customers: [null, null, null],
    puddles: [],
    roamer: null,
    particles: [],
    floatingTexts: [],
    afterimages: [],
    events: [],
    banner: null,
    shakeTimer: 0,
    shakeStrength: 0,
  };

  state.activeStage = getStageForRun(actualMode, startIdx);
  state.stations = buildStationsForStage(actualMode, state.activeStage);

  spawnCustomer(state, 0);
  spawnCustomer(state, 2);
  return state;
}

function pushEvent(state, type, payload = {}) {
  state.events.push({ type, ...payload });
}

function addFloatingText(state, x, y, text, color = "#f6c332", size = 17) {
  state.floatingTexts.push({ x, y, text, color, size, life: 1.2, maxLife: 1.2 });
}

function spawnBurst(state, x, y, color, count = 12, speed = 150) {
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + (state.rng() - 0.5) * 0.4;
    const spd = speed * (0.45 + state.rng() * 0.75);
    state.particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 20,
      size: 4 + state.rng() * 5,
      color,
      life: 0.4 + state.rng() * 0.35,
      maxLife: 0.75,
    });
  }
}

function setHeroBubble(state, text, tone = "neutral", duration = 1.6) {
  state.player.bubbleText = text;
  state.player.bubbleTone = tone;
  state.player.bubbleTimer = duration;
}

function setBanner(state, tone, title, detail, duration = 4.0) {
  state.banner = { tone, title, detail, timer: duration };
}

function pickCustomerCharacter(state) {
  const activeIds = new Set(state.customers.filter(Boolean).map((c) => c.char.id));
  const candidates = HEROES.filter((h) => h.id !== state.heroId && !activeIds.has(h.id));
  const pool = candidates.length ? candidates : HEROES.filter((h) => h.id !== state.heroId);
  return pool[Math.floor(state.rng() * pool.length)];
}
function spawnCustomer(state, slotIdx) {
  if (slotIdx < 0 || slotIdx >= CUSTOMER_SLOTS.length || state.customers[slotIdx]) return null;
  state.spawnedTotal += 1;
  const isVip = state.spawnedTotal % 4 === 0;
  const char = pickCustomerCharacter(state);

  const existingOrderIds = new Set(
    state.customers
      .filter((c) => c && !c.leaving)
      .map((c) => (state.mode === "lab" ? c.order?.recipe?.id : c.order?.id))
      .filter(Boolean)
  );

  const stage = state.activeStage;
  const patience = (stage.patienceSec || 38) + (isVip ? 3 : 0);

  let order;
  if (state.mode === "lab") {
    const picked = pickLabRecipe(
      stage.cefr,
      state.servedCount,
      state.rng,
      stage.tableId,
      existingOrderIds,
      state.missedRecipes,
      state.recentLabIds
    );
    order = {
      recipe: picked.recipe,
      activePrompt: picked.prompt,
      level: stage.cefr,
    };
    state.recentLabIds.push(picked.recipe.id);
    if (state.recentLabIds.length > 5) state.recentLabIds.shift();
  } else {
    order = generateKitchenOrder(stage, state.rng, existingOrderIds, state.recentOrderPrompts, isVip);
    state.recentOrderPrompts.push(order.prompt);
    if (state.recentOrderPrompts.length > 6) state.recentOrderPrompts.shift();
  }

  const customer = {
    uid: state.spawnedTotal,
    slot: slotIdx,
    char,
    isVip,
    order,
    ageSec: 0,
    patience,
    maxPatience: patience,
    reactText: "",
    reactTone: "neutral",
    reactTimer: 0,
    leaving: false,
    leaveTimer: 0,
    enterAnim: 0,
  };
  state.customers[slotIdx] = customer;
  if (isVip) pushEvent(state, "vip", { charId: char.id });
  return customer;
}
function getStationsForState(state) {
  return state.stations || [];
}

/**
 * Spatial-corridor aware nearest target selector:
 * - In the top service corridor (y <= 178): strictly prioritizes customers (no overlap with top stations!)
 * - In the main kitchen floor (y > 184): never accidentally triggers a customer behind you!
 */
function getNearestInteractTarget(state, maxDist = 78) {
  const { player, mode, customers } = state;
  const tray = player.tray;

  // Top Service Corridor priority (y <= 180)
  if (player.y <= 180) {
    let bestCustomer = null;
    let bestCustDist = Infinity;
    for (const slot of CUSTOMER_SLOTS) {
      const c = customers[slot.slot];
      if (!c || c.leaving) continue;
      const d = Math.hypot(player.x - slot.ax, player.y - slot.ay);
      if (d <= 84 && d < bestCustDist) {
        bestCustDist = d;
        bestCustomer = { kind: "customer", slot: slot.slot, customer: c, dist: d, x: slot.ax, y: slot.ay };
      }
    }
    if (bestCustomer) return bestCustomer;
  }

  // Lab Cauldron priority when holding raw verb/particle nearby
  if (mode === "lab" && (tray.verb || tray.particle)) {
    const dc = Math.hypot(player.x - CAULDRON_POS.x, player.y - CAULDRON_POS.y);
    if (dc <= 102) {
      const cauldronSt = state.stations.find((s) => s.id === "cauldron");
      if (cauldronSt) {
        return { kind: "station", station: cauldronSt, dist: dc, x: CAULDRON_POS.x, y: CAULDRON_POS.y };
      }
    }
  }

  let bestStation = null;
  let bestStDist = Infinity;
  for (const st of state.stations) {
    const d = Math.hypot(player.x - st.ax, player.y - st.ay);
    const limit = st.kind === "cauldron" ? 102 : st.kind === "prep" ? 86 : maxDist;
    if (d <= limit && d < bestStDist) {
      bestStDist = d;
      bestStation = { kind: "station", station: st, dist: d, x: st.ax, y: st.ay };
    }
  }

  return bestStation;
}
function triggerDash(state) {
  if (state.phase !== "playing") return false;
  const p = state.player;
  if (p.dashCooldown > 0 || p.dashTimer > 0 || p.knockTimer > 0) return false;
  let dx = p.facingX;
  let dy = p.facingY;
  const mag = Math.hypot(dx, dy) || 1;
  dx /= mag;
  dy /= mag;
  p.dashDirX = dx;
  p.dashDirY = dy;
  p.dashTimer = 0.16;
  p.dashCooldown = 0.7;
  p.slipTimer = 0;
  spawnBurst(state, p.x, p.y + 8, "#3ec6e8", 10, 130);
  pushEvent(state, "sfx", { kind: "dash" });
  return true;
}
function interactAtTarget(state, explicitTarget = null) {
  if (state.phase !== "playing") return null;
  const target = explicitTarget || getNearestInteractTarget(state, 78);
  if (!target) return null;
  if (target.kind === "customer") return serveCustomerSlot(state, target.slot);
  if (target.kind === "station") return interactWithStation(state, target.station);
  return null;
}
function interactByStationId(state, stationId) {
  const st = state.stations.find((s) => s.id === stationId);
  if (!st) return null;
  return interactWithStation(state, st);
}
function interactWithStation(state, st) {
  const p = state.player;
  const tray = p.tray;

  if (st.kind === "trash") {
    const hadAnything = Boolean(
      tray.drink || tray.snack || tray.verb || tray.particle || tray.potion ||
      state.cauldron.verb || state.cauldron.particle
    );
    p.tray = createEmptyTray();
    if (state.mode === "lab") {
      state.cauldron.verb = null;
      state.cauldron.particle = null;
    }
    if (hadAnything) {
      spawnBurst(state, st.x, st.y, "#94a3b8", 8, 90);
      setHeroBubble(state, "Cleared!", "neutral", 1.0);
      pushEvent(state, "sfx", { kind: "trash" });
    }
    return { action: "trash", hadAnything };
  }

  // Kitchen Mode (with real central Cooking/Prep stations!)
  if (state.mode === "cafe") {
    if (st.kind === "prep") {
      const slot = state.prepSlots[st.prepIdx];
      // Case 1: Pick up a finished cooked dish waiting on the stove/board!
      if (slot.itemId && slot.ready) {
        if (tray.drink) {
          setHeroBubble(state, "Hands full! Serve or Trash", "warn", 1.3);
          pushEvent(state, "sfx", { kind: "serve-bad" });
          return { action: "hands-full" };
        }
        tray.drink = slot.itemId;
        const nextPreps = [...(slot.preps || []), slot.prepId];
        tray.preps = nextPreps;
        tray.prep = slot.prepId;
        tray.mods = { ...(slot.mods || {}), ...(tray.mods || {}) };
        tray.modTiming = { ...(slot.modTiming || {}), ...(tray.modTiming || {}) };
        slot.itemId = null;
        slot.prepId = null;
        slot.preps = [];
        slot.mods = {};
        slot.modTiming = {};
        slot.progress = 0;
        slot.ready = false;
        spawnBurst(state, st.x, st.y - 8, "#22c55e", 10, 110);
        const stepTag = nextPreps.length >= 2 ? "Step 2: " : "";
        setHeroBubble(state, `${stepTag}${PREP_VERBS[tray.prep].past} ${KITCHEN_ITEMS[tray.drink].label}!`, "ok", 1.3);
        pushEvent(state, "sfx", { kind: "cook-done" });
        return { action: "prep-pickup", prep: tray.prep, preps: [...nextPreps], item: tray.drink };
      }

      // Case 2: Currently cooking
      if (slot.itemId && !slot.ready) {
        setHeroBubble(state, "Cooking...", "neutral", 0.8);
        return { action: "cooking" };
      }

      // Case 3: Start cooking/prepping the main ingredient in hands (supports 2-step recipes!)
      if (!tray.drink) {
        setHeroBubble(state, "Grab an ingredient left first!", "warn", 1.3);
        pushEvent(state, "sfx", { kind: "serve-bad" });
        return { action: "need-drink" };
      }
      const donePreps = Array.isArray(tray.preps) && tray.preps.length
        ? tray.preps
        : (tray.prep ? [tray.prep] : []);
      if (donePreps.includes(st.value)) {
        setHeroBubble(state, `Already ${PREP_VERBS[st.value].past}!`, "neutral", 1.1);
        return { action: "noop" };
      }
      if (donePreps.length >= 2) {
        setHeroBubble(state, "Already 2 steps done!", "warn", 1.2);
        return { action: "noop" };
      }

      slot.itemId = tray.drink;
      slot.prepId = st.value;
      slot.preps = [...donePreps];
      slot.mods = { ...(tray.mods || {}) };
      slot.modTiming = { ...(tray.modTiming || {}) };
      slot.progress = 0;
      slot.ready = false;
      tray.drink = null;
      tray.prep = null;
      tray.preps = [];
      tray.mods = {};
      tray.modTiming = {};
      spawnBurst(state, st.x, st.y - 8, st.color, 10, 100);
      setHeroBubble(state, `${st.label}...`, "ok", 0.9);
      pushEvent(state, "sfx", { kind: "cook-start" });
      return { action: "prep-start", prep: st.value, item: slot.itemId };
    }

    if (st.kind === "drink") {
      const mMeta = KITCHEN_ITEMS[st.value];
      const hasPrep = Boolean((tray.preps && tray.preps.length) || tray.prep);
      if (tray.drink === st.value && !hasPrep) {
        setHeroBubble(state, `${mMeta.label} ready!`, "neutral", 1.0);
        return { action: "noop" };
      }
      const hasMods = Object.values(tray.mods || {}).some(Boolean);
      if (tray.drink && (hasMods || hasPrep)) {
        setHeroBubble(state, "Serve or Trash first!", "warn", 1.3);
        pushEvent(state, "sfx", { kind: "serve-bad" });
        return { action: "hands-full" };
      }
      tray.drink = st.value;
      tray.prep = null;
      tray.preps = [];
      tray.modTiming = {};
      spawnBurst(state, st.x, st.y, st.color, 9, 95);
      setHeroBubble(state, `+ ${mMeta.label}`, "ok", 1.0);
      pushEvent(state, "sfx", { kind: "pickup" });
      return { action: "drink", value: st.value };
    }

    if (st.kind === "mod") {
      const modMeta = KITCHEN_ITEMS[st.value];
      if (!tray.drink) {
        setHeroBubble(state, "Grab main ingredient first!", "warn", 1.3);
        pushEvent(state, "sfx", { kind: "serve-bad" });
        return { action: "need-drink" };
      }
      const hasPrep = Boolean((tray.preps && tray.preps.length) || tray.prep);
      if (!tray.modTiming) tray.modTiming = {};
      if (modMeta?.toggle) {
        tray.mods[st.value] = !tray.mods[st.value];
        if (tray.mods[st.value]) tray.modTiming[st.value] = hasPrep ? "after" : "before";
        else delete tray.modTiming[st.value];
        spawnBurst(state, st.x, st.y, st.color, 7, 85);
        setHeroBubble(state, tray.mods[st.value] ? `${modMeta.short}: ON` : `${modMeta.offLabel || "For Here"}`, "ok", 1.1);
        pushEvent(state, "sfx", { kind: "toggle" });
        return { action: "mod", value: st.value, state: tray.mods[st.value] };
      }
      if (tray.mods[st.value]) {
        setHeroBubble(state, `Already +${modMeta.label}`, "neutral", 1.0);
        return { action: "noop" };
      }
      tray.mods[st.value] = true;
      tray.modTiming[st.value] = hasPrep ? "after" : "before";
      spawnBurst(state, st.x, st.y, st.color, 8, 95);
      setHeroBubble(state, modMeta?.container ? modMeta.prepPhrase : `+ ${modMeta.label}`, "ok", 1.0);
      pushEvent(state, "sfx", { kind: "pickup" });
      return { action: "mod", value: st.value, state: true };
    }

    if (st.kind === "snack") {
      const sideMeta = KITCHEN_ITEMS[st.value];
      if (tray.snack === st.value) {
        setHeroBubble(state, `${sideMeta.label} on tray!`, "neutral", 1.0);
        return { action: "noop" };
      }
      if (tray.snack && tray.snack !== st.value) {
        setHeroBubble(state, "Trash old side first!", "warn", 1.3);
        pushEvent(state, "sfx", { kind: "serve-bad" });
        return { action: "hands-full" };
      }
      tray.snack = st.value;
      spawnBurst(state, st.x, st.y, st.color, 9, 95);
      setHeroBubble(state, `+ ${sideMeta.label}`, "ok", 1.0);
      pushEvent(state, "sfx", { kind: "pickup" });
      return { action: "snack", value: st.value };
    }
  }

  // Alchemy Lab
  if (state.mode === "lab") {
    if (st.kind === "verb") {
      if (tray.potion) {
        setHeroBubble(state, "Deliver Potion first!", "warn", 1.3);
        pushEvent(state, "sfx", { kind: "serve-bad" });
        return { action: "hands-full" };
      }
      tray.verb = st.value;
      spawnBurst(state, st.x, st.y, st.color, 8, 90);
      setHeroBubble(state, `Picked: ${st.value}`, "ok", 1.1);
      pushEvent(state, "sfx", { kind: "pickup" });
      return { action: "verb", value: st.value };
    }
    if (st.kind === "particle") {
      if (tray.potion) {
        setHeroBubble(state, "Deliver Potion first!", "warn", 1.3);
        pushEvent(state, "sfx", { kind: "serve-bad" });
        return { action: "hands-full" };
      }
      tray.particle = st.value;
      spawnBurst(state, st.x, st.y, st.color, 8, 90);
      setHeroBubble(state, `Picked: ${st.value}`, "ok", 1.1);
      pushEvent(state, "sfx", { kind: "pickup" });
      return { action: "particle", value: st.value };
    }
    if (st.kind === "cauldron") {
      return pourIntoCauldron(state);
    }
  }

  return null;
}
function pourIntoCauldron(state) {
  if (state.mode !== "lab") return null;
  const p = state.player;
  const tray = p.tray;
  if (tray.potion) return null;

  let pouredSomething = false;
  if (tray.verb) {
    state.cauldron.verb = tray.verb;
    tray.verb = null;
    pouredSomething = true;
  }
  if (tray.particle) {
    state.cauldron.particle = tray.particle;
    tray.particle = null;
    pouredSomething = true;
  }

  const tbl = ALCHEMY_TABLES[state.activeStage?.tableId || "phrasals-1"];
  if (!pouredSomething) {
    setHeroBubble(state, `Grab ${tbl.leftLabel} + ${tbl.rightLabel}!`, "warn", 1.3);
    return { action: "cauldron-wait" };
  }

  p.autoDropCooldown = 0.45;
  spawnBurst(state, CAULDRON_POS.x, CAULDRON_POS.y - 10, "#10b981", 12, 110);
  pushEvent(state, "sfx", { kind: "brew-splash" });

  if (!state.cauldron.verb || !state.cauldron.particle) {
    const missing = !state.cauldron.verb ? tbl.leftLabel : tbl.rightLabel;
    setHeroBubble(state, `Added! Now grab ${missing}`, "ok", 1.2);
    return { action: "cauldron-half", verb: state.cauldron.verb, particle: state.cauldron.particle };
  }

  const verb = state.cauldron.verb;
  const particle = state.cauldron.particle;
  const activeCustomers = state.customers.filter((c) => c && !c.leaving);
  const res = evaluateLabBrew(verb, particle, activeCustomers, tbl.id);

  state.cauldron.verb = null;
  state.cauldron.particle = null;

  if (res.ok) {
    tray.potion = { ...res.recipe };
    if (!state.discoveredPotions.includes(res.recipe.id)) {
      state.discoveredPotions.push(res.recipe.id);
    }
    const brewedLabel = formatLabRecipeLabel(res.recipe);
    state.cauldron.brewFlash = 0.55;
    spawnBurst(state, CAULDRON_POS.x, CAULDRON_POS.y - 12, res.recipe.color, 20, 175);
    addFloatingText(state, CAULDRON_POS.x, CAULDRON_POS.y - 44, `${brewedLabel}!`, "#22c55e", 19);
    setHeroBubble(state, `Ready: ${brewedLabel}!`, "ok", 1.5);
    pushEvent(state, "sfx", { kind: "brew-ready" });
    return { action: "brew-success", recipe: res.recipe };
  }

  // PEDAGOGICAL BOOM!
  state.boomsCount += 1;
  state.errorsCount += 1;
  state.streak = 0;
  state.isFever = false;
  state.cauldron.boomFlash = 0.75;
  state.shakeTimer = 0.35;
  state.shakeStrength = 10;

  if (res.targetRecipe && !state.newlyMissedRecipes.includes(res.targetRecipe.id)) {
    state.newlyMissedRecipes.push(res.targetRecipe.id);
  }

  let kx = p.x - CAULDRON_POS.x;
  let ky = p.y - CAULDRON_POS.y;
  const klen = Math.hypot(kx, ky);
  if (klen < 1) {
    kx = 0;
    ky = 1;
  } else {
    kx /= klen;
    ky /= klen;
  }
  p.knockTimer = 0.36;
  p.knockVx = kx * 430;
  p.knockVy = ky * 430;

  spawnBurst(state, CAULDRON_POS.x, CAULDRON_POS.y - 10, "#f97316", 24, 240);
  spawnBurst(state, CAULDRON_POS.x, CAULDRON_POS.y - 10, "#e11d48", 16, 190);
  addFloatingText(state, CAULDRON_POS.x, CAULDRON_POS.y - 52, "KA-BOOM!", "#ff6b6b", 24);
  setHeroBubble(state, "WHOA! Wrong potion!", "bad", 1.7);
  setBanner(state, "boom", res.boomTitle, res.boomExplainFr, 5.2);
  state.mistakeLog.push({
    mode: "lab",
    attempt: `${verb} + ${particle}`,
    expected: res.targetRecipe ? `${res.targetRecipe.verb} + ${res.targetRecipe.particle}` : "-",
    explainFr: res.boomExplainFr,
  });
  pushEvent(state, "sfx", { kind: "boom" });
  return { action: "boom", ...res };
}
function serveCustomerSlot(state, slotIdx) {
  const c = state.customers[slotIdx];
  if (!c || c.leaving) return null;

  const p = state.player;
  const tray = p.tray;
  const slotPos = CUSTOMER_SLOTS[slotIdx];

  if (state.mode === "cafe") {
    const check = evaluateKitchenTray(tray, c.order);
    if (!check.ok) {
      c.reactText = check.lineEn;
      c.reactTone = "bad";
      c.reactTimer = 2.4;
      if (check.revealWords?.length) {
        revealStationLabels(state, check.revealWords, 3.8);
      }
      setHeroBubble(state, check.needsTrash ? "To the Trash!" : check.lineEn, "warn", 1.6);
      setBanner(state, "warn", `${c.char.name} : "${check.lineEn}"`, check.lineFr, 4.6);
      if (check.needsTrash) {
        state.errorsCount += 1;
        state.streak = 0;
        state.isFever = false;
        state.mistakeLog.push({
          mode: "cafe",
          attempt: formatTrayLabel(tray, "cafe"),
          expected: c.order.activePrompt,
          explainFr: check.lineFr,
        });
      }
      pushEvent(state, "sfx", { kind: "serve-bad" });
      return { action: "serve-error", ...check };
    }
    return completeCustomerOrder(state, c, slotPos);
  }

  // Lab delivery
  if (!tray.potion) {
    setHeroBubble(state, (tray.verb || tray.particle) ? "Brew in Cauldron first!" : "Brew a Potion first!", "warn", 1.4);
    pushEvent(state, "sfx", { kind: "serve-bad" });
    return { action: "need-potion" };
  }
  const wantedKey = `${c.order.recipe.verb}+${c.order.recipe.particle}`;
  const heldKey = `${tray.potion.verb}+${tray.potion.particle}`;
  if (wantedKey !== heldKey) {
    c.reactText = `Not ${formatLabRecipeLabel(tray.potion)}!`;
    c.reactTone = "bad";
    c.reactTimer = 2.3;
    setHeroBubble(state, "Wrong hero for this potion!", "warn", 1.5);
    pushEvent(state, "sfx", { kind: "serve-bad" });
    return { action: "wrong-customer" };
  }
  return completeCustomerOrder(state, c, slotPos);
}

function advanceToNextStage(state) {
  state.paliersCleared += 1;
  const recoveredHeart =
    state.stageWalkouts === 0 &&
    state.paliersCleared % 2 === 0 &&
    state.lives < state.maxLives;
  if (recoveredHeart) state.lives += 1;

  state.stageIndex += 1;
  state.stageServed = 0;
  state.stageWalkouts = 0;
  state.score += 200;

  // Softly rotate kitchen stock to the next Palier (A1 -> A1+ -> A2 -> B1 -> B2+ -> ...)
  state.customers = [null, null, null];
  state.player.tray = createEmptyTray();
  state.cauldron.verb = null;
  state.cauldron.particle = null;
  state.prepSlots = [
    { itemId: null, prepId: null, preps: [], mods: {}, modTiming: {}, progress: 0, ready: false },
    { itemId: null, prepId: null, preps: [], mods: {}, modTiming: {}, progress: 0, ready: false },
  ];
  state.puddles = [];

  state.activeStage = getStageForRun(state.mode, state.stageIndex);
  state.stations = buildStationsForStage(state.mode, state.activeStage);

  spawnBurst(state, WORLD_W / 2, WORLD_H / 2, "#f6c332", 26, 220);
  addFloatingText(state, WORLD_W / 2, 185, `PALIER ${state.activeStage.runPalier} (${state.activeStage.cefr}) !`, "#f6c332", 23);
  const nextDetail = state.mode === "lab"
    ? (recoveredHeart
      ? "+200 pts + 1 Cœur Réputation récupéré ! Nouvelle table d'alchimie en place."
      : "+200 pts ! Nouvelle table d'alchimie et nouvelles formules débloquées.")
    : (recoveredHeart
      ? "+200 pts + 1 Cœur Réputation récupéré ! Nouveaux mots et verbes de cuisson en place."
      : "+200 pts ! Nouveaux ingrédients et nouveaux verbes d'anglais débloqués.");
  setBanner(
    state,
    "fever",
    `${state.activeStage.titleFr} !`,
    nextDetail,
    4.5
  );
  pushEvent(state, "sfx", { kind: "victory" });

  spawnCustomer(state, 0);
  spawnCustomer(state, 2);
}

function completeCustomerOrder(state, c, slotPos) {
  const p = state.player;
  const ratio = c.maxPatience > 0 ? c.patience / c.maxPatience : 0.5;
  const speedBonus = ratio >= 0.55 ? 60 : ratio >= 0.3 ? 30 : 0;

  state.servedCount += 1;
  state.stageServed += 1;
  if (c.isVip) state.vipServedCount += 1;

  // Record every English word actively practiced + advance Progressive Fade-Out!
  const usedKeys = [];
  if (state.mode === "cafe") {
    if (p.tray.drink) usedKeys.push(p.tray.drink);
    const donePreps = Array.isArray(p.tray.preps) && p.tray.preps.length
      ? p.tray.preps
      : (p.tray.prep ? [p.tray.prep] : []);
    for (const pKey of donePreps) usedKeys.push(pKey);
    for (const [mId, active] of Object.entries(p.tray.mods || {})) {
      if (active) usedKeys.push(mId);
    }
    if (p.tray.snack) usedKeys.push(p.tray.snack);

    for (const key of usedKeys) {
      const prev = state.wordHits[key] || 0;
      const next = prev + 1;
      state.wordHits[key] = next;
      if (prev < FADE_OUT_THRESHOLD && next >= FADE_OUT_THRESHOLD) {
        if (!state.newlyFadedWords.includes(key)) state.newlyFadedWords.push(key);
        const stObj = state.stations.find((s) => s.value === key);
        if (stObj) {
          addFloatingText(state, stObj.x, stObj.y - 24, "IMAGE SEULE !", "#f6c332", 14);
        }
        if (!state.hasShownFadeIntro) {
          state.hasShownFadeIntro = true;
          setBanner(
            state,
            "gloss",
            "Mode Mémoire activé !",
            "Les mots réussis 2 fois passent en image seule : retrouve-les sans lire l'étiquette !",
            4.6
          );
        }
      }
    }
  }

  if (c.order?.targetWords) {
    for (const w of c.order.targetWords) {
      const clean = w.toLowerCase();
      if (!state.newlyMasteredWords.includes(clean)) state.newlyMasteredWords.push(clean);
      if (!state.masteredWords.includes(clean)) state.masteredWords.push(clean);
    }
  }

  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const justFever = !state.isFever && state.streak >= 3;
  if (state.streak >= 3) state.isFever = true;

  const feverMult = state.isFever ? (state.streak >= 6 ? 2.5 : 2.0) : 1.0;
  const vipMult = c.isVip ? 2.0 : 1.0;
  const basePts = state.mode === "lab" ? 140 : 120;
  const recipeBonus = c.order?.isOrderedRecipe ? 50 : 0;
  const points = Math.round((basePts + speedBonus + recipeBonus) * feverMult * vipMult);
  state.score += points;

  p.tray = createEmptyTray();
  const happyPool = c.isVip ? CUSTOMER_VIP_LINES : CUSTOMER_HAPPY_LINES;
  c.reactText = happyPool[Math.floor(state.rng() * happyPool.length)];
  c.reactTone = "ok";
  c.reactTimer = 1.1;
  c.leaving = true;
  c.leaveTimer = 0.6;

  const heroQuips = HEROES_BY_ID[state.heroId]?.quipsOk || ["Served!"];
  setHeroBubble(state, heroQuips[Math.floor(state.rng() * heroQuips.length)], "ok", 1.2);

  spawnBurst(state, slotPos.x, slotPos.y + 22, c.isVip ? "#f6c332" : "#22c55e", c.isVip ? 24 : 16, c.isVip ? 190 : 150);
  addFloatingText(state, slotPos.x, slotPos.y + 4, `+${points}${c.isVip ? " VIP!" : ""}`, c.isVip ? "#f6c332" : "#5bd39a", 20);
  if (c.order?.isOrderedRecipe) {
    addFloatingText(state, slotPos.x, slotPos.y - 18, "RECETTE 1→2 !", "#fde047", 14);
  }
  if (state.bellBounce) state.bellBounce[c.slot] = 0.55;

  if (c.isVip) {
    p.turboTimer = 3.8;
    addFloatingText(state, p.x, p.y - 52, "TURBO VIP !", "#38bdf8", 16);
  }

  if (justFever) {
    setBanner(state, "fever", "COUP DE FEU x2 !", "3 commandes d'affilée sans erreur : points doublés !", 3.0);
    pushEvent(state, "sfx", { kind: "fever" });
  } else {
    pushEvent(state, "sfx", { kind: "serve-ok", combo: state.streak });
  }

  // Seamless Overcooked Palier Up! (A1 -> A1+ -> A2 -> A2+ -> B1 -> B1+ -> B2 -> B2+ ...)
  if (state.stageServed >= state.activeStage.ordersNeeded) {
    advanceToNextStage(state);
    return { action: "served", points, isVip: c.isVip, justFever, palierUp: true };
  }

  return { action: "served", points, isVip: c.isVip, justFever };
}

function resolveIslandCollisions(state, p) {
  if (state.mode === "lab") {
    const dx = p.x - CAULDRON_POS.x;
    const dy = p.y - CAULDRON_POS.y;
    const minD = HERO_RADIUS + CAULDRON_POS.radius;
    const dist = Math.hypot(dx, dy);
    if (dist > 0 && dist < minD) {
      p.x = CAULDRON_POS.x + (dx / dist) * minD;
      p.y = CAULDRON_POS.y + (dy / dist) * minD;
    } else if (dist === 0) {
      p.y = CAULDRON_POS.y + minD;
    }
    return;
  }

  const prepStations = state.stations.filter((s) => s.kind === "prep");
  for (const ps of prepStations) {
    const dx = p.x - ps.x;
    const dy = p.y - ps.y;
    const minD = HERO_RADIUS + (ps.radius || 32);
    const dist = Math.hypot(dx, dy);
    if (dist > 0 && dist < minD) {
      p.x = ps.x + (dx / dist) * minD;
      p.y = ps.y + (dy / dist) * minD;
    } else if (dist === 0) {
      p.y = ps.y + minD;
    }
  }
}

function spawnFloorPuddle(state) {
  if (state.puddles.length >= 2) return;
  const activePreps = state.stations.filter((s) => s.kind === "prep");
  for (let attempt = 0; attempt < 10; attempt++) {
    const px = 200 + state.rng() * 560;
    const py = 188 + state.rng() * 195;
    if (state.mode === "lab" && Math.hypot(px - CAULDRON_POS.x, py - CAULDRON_POS.y) < 105) continue;
    if (state.mode === "cafe" && activePreps.some((ps) => Math.hypot(px - ps.x, py - ps.y) < 90)) continue;
    if (Math.hypot(px - state.player.x, py - state.player.y) < 95) continue;
    if (state.puddles.some((pd) => Math.hypot(pd.x - px, pd.y - py) < 120)) continue;
    state.puddles.push({
      x: px,
      y: py,
      radius: 25,
      life: 15,
      kind: state.mode === "lab" ? "potion" : "water",
    });
    break;
  }
}

function spawnRoamer(state) {
  if (state.roamer) return;
  const fromLeft = state.rng() < 0.5;
  const lanes = [208, 376];
  const y = lanes[Math.floor(state.rng() * lanes.length)];
  const roamerCharId = state.heroId === "k7" ? "ollie" : "k7";
  state.roamer = {
    charId: roamerCharId,
    x: fromLeft ? 120 : 840,
    y,
    dir: fromLeft ? 1 : -1,
    speed: 255,
    warnTimer: 1.35,
    hitHero: false,
  };
}
function stepGame(state, rawDt, input = { moveX: 0, moveY: 0 }) {
  if (state.phase !== "playing") return;
  const dt = Math.min(0.05, Math.max(0, rawDt));
  state.elapsedSec += dt;

  const p = state.player;
  if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  if (p.turboTimer > 0) p.turboTimer = Math.max(0, p.turboTimer - dt);
  if (p.slipImmunity > 0) p.slipImmunity = Math.max(0, p.slipImmunity - dt);
  if (p.autoDropCooldown > 0) p.autoDropCooldown = Math.max(0, p.autoDropCooldown - dt);
  if (p.bubbleTimer > 0) p.bubbleTimer = Math.max(0, p.bubbleTimer - dt);
  if (state.cauldron.brewFlash > 0) state.cauldron.brewFlash = Math.max(0, state.cauldron.brewFlash - dt);
  if (state.cauldron.boomFlash > 0) state.cauldron.boomFlash = Math.max(0, state.cauldron.boomFlash - dt);
  if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  if (state.bellBounce) {
    for (let i = 0; i < state.bellBounce.length; i++) {
      if (state.bellBounce[i] > 0) state.bellBounce[i] = Math.max(0, state.bellBounce[i] - dt);
    }
  }
  if (state.banner) {
    state.banner.timer -= dt;
    if (state.banner.timer <= 0) state.banner = null;
  }
  for (const key of Object.keys(state.stationRevealTimers || {})) {
    state.stationRevealTimers[key] -= dt;
    if (state.stationRevealTimers[key] <= 0) delete state.stationRevealTimers[key];
  }

  // Advance central Cooking / Prep stations (0.55s crisp cooking!)
  if (state.mode === "cafe") {
    const activePreps = state.stations.filter((s) => s.kind === "prep");
    for (let i = 0; i < state.prepSlots.length; i++) {
      const slot = state.prepSlots[i];
      if (!slot.itemId || slot.ready) continue;
      slot.progress = Math.min(1, slot.progress + dt / 0.55);
      if (slot.progress >= 1) {
        slot.ready = true;
        const pos = activePreps[i] || PREP_SLOTS[i] || { x: 480, y: 292 };
        spawnBurst(state, pos.x, pos.y - 12, "#fde047", 10, 95);
        pushEvent(state, "sfx", { kind: "cook-done" });
        if (!p.tray.drink && Math.hypot(p.x - pos.x, p.y - pos.y) <= 92) {
          p.tray.drink = slot.itemId;
          const nextPreps = [...(slot.preps || []), slot.prepId];
          p.tray.preps = nextPreps;
          p.tray.prep = slot.prepId;
          p.tray.mods = { ...(slot.mods || {}), ...(p.tray.mods || {}) };
          p.tray.modTiming = { ...(slot.modTiming || {}), ...(p.tray.modTiming || {}) };
          slot.itemId = null;
          slot.prepId = null;
          slot.preps = [];
          slot.mods = {};
          slot.modTiming = {};
          slot.progress = 0;
          slot.ready = false;
          const stepTag = nextPreps.length >= 2 ? "Step 2: " : "";
          setHeroBubble(state, `${stepTag}${PREP_VERBS[p.tray.prep].past} ${KITCHEN_ITEMS[p.tray.drink].label}!`, "ok", 1.2);
        }
      }
    }
  }

  // Movement
  let ix = Number(input.moveX) || 0;
  let iy = Number(input.moveY) || 0;
  const inMag = Math.hypot(ix, iy);
  if (inMag > 1) {
    ix /= inMag;
    iy /= inMag;
  }
  if (inMag > 0.08) {
    p.facingX = ix / Math.max(inMag, 0.001);
    p.facingY = iy / Math.max(inMag, 0.001);
  }

  if (p.knockTimer > 0) {
    p.knockTimer = Math.max(0, p.knockTimer - dt);
    p.vx = p.knockVx;
    p.vy = p.knockVy;
    p.knockVx *= Math.pow(0.03, dt);
    p.knockVy *= Math.pow(0.03, dt);
  } else if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    const dashSpeed = 735;
    p.vx = p.dashDirX * dashSpeed;
    p.vy = p.dashDirY * dashSpeed;
    if (Math.floor((p.dashTimer + dt) * 60) !== Math.floor(p.dashTimer * 60)) {
      state.afterimages.push({ x: p.x, y: p.y, facingX: p.facingX, life: 0.18, maxLife: 0.18 });
    }
  } else if (p.slipTimer > 0) {
    p.slipTimer = Math.max(0, p.slipTimer - dt);
    p.vx *= Math.pow(0.16, dt);
    p.vy *= Math.pow(0.16, dt);
  } else {
    const maxSpeed = p.turboTimer > 0 ? 420 : 330;
    const accel = p.turboTimer > 0 ? 3300 : 2750;
    const targetVx = ix * maxSpeed;
    const targetVy = iy * maxSpeed;
    const dvx = targetVx - p.vx;
    const dvy = targetVy - p.vy;
    const dv = Math.hypot(dvx, dvy);
    const step = accel * dt;
    if (dv <= step) {
      p.vx = targetVx;
      p.vy = targetVy;
    } else if (dv > 0) {
      p.vx += (dvx / dv) * step;
      p.vy += (dvy / dv) * step;
    }
  }

  p.x += p.vx * dt;
  p.y += p.vy * dt;

  p.x = Math.max(FLOOR_MIN_X, Math.min(FLOOR_MAX_X, p.x));
  p.y = Math.max(FLOOR_MIN_Y, Math.min(FLOOR_MAX_Y, p.y));
  resolveIslandCollisions(state, p);

  const speed = Math.hypot(p.vx, p.vy);
  if (speed > 25 && p.slipTimer <= 0 && p.knockTimer <= 0) {
    p.walkCycle += (speed / 330) * dt * 13.5;
    p.stepDustTimer -= dt;
    if (p.stepDustTimer <= 0) {
      p.stepDustTimer = p.dashTimer > 0 ? 0.04 : (p.turboTimer > 0 || state.isFever ? 0.075 : 0.14);
      const trailColor = p.dashTimer > 0
        ? "#7dd3fc"
        : p.turboTimer > 0
          ? "#38bdf8"
          : state.isFever
            ? "#f6c332"
            : "#e2d9c8";
      state.particles.push({
        x: p.x + (state.rng() - 0.5) * 14,
        y: p.y + 12,
        vx: -p.vx * 0.08 + (state.rng() - 0.5) * 20,
        vy: -12 - state.rng() * 14,
        size: p.dashTimer > 0 || p.turboTimer > 0 ? 6 : 4,
        color: trailColor,
        life: 0.3,
        maxLife: 0.3,
      });
    }
  } else {
    p.walkCycle *= Math.pow(0.05, dt);
  }

  // Lab auto-pour on cauldron contact
  if (
    state.mode === "lab" &&
    p.autoDropCooldown <= 0 &&
    !p.tray.potion &&
    (p.tray.verb || p.tray.particle) &&
    Math.hypot(p.x - CAULDRON_POS.x, p.y - CAULDRON_POS.y) <= 78
  ) {
    pourIntoCauldron(state);
  }

  // Puddles
  state.puddleSpawnTimer -= dt;
  if (state.puddleSpawnTimer <= 0) {
    spawnFloorPuddle(state);
    state.puddleSpawnTimer = Math.max(8, 13 - state.paliersCleared * 0.5);
  }
  for (let i = state.puddles.length - 1; i >= 0; i--) {
    const pd = state.puddles[i];
    pd.life -= dt;
    if (pd.life <= 0) {
      state.puddles.splice(i, 1);
      continue;
    }
    if (
      p.dashTimer <= 0 &&
      p.slipTimer <= 0 &&
      p.slipImmunity <= 0 &&
      p.knockTimer <= 0 &&
      Math.hypot(p.x - pd.x, p.y - pd.y) < pd.radius + 8
    ) {
      p.slipTimer = 0.44;
      p.slipImmunity = 2.0;
      const quips = HEROES_BY_ID[state.heroId]?.quipsSlip || ["Whoa!"];
      setHeroBubble(state, quips[Math.floor(state.rng() * quips.length)], "warn", 1.2);
      spawnBurst(state, p.x, p.y + 8, "#38bdf8", 10, 120);
      pushEvent(state, "sfx", { kind: "slip" });
    }
  }

  // Roamer K7 / Ollie (active from A2 / Palier 5 onward)
  if (state.activeStage.enableRoamer) {
    state.roamerSpawnTimer -= dt;
    if (!state.roamer && state.roamerSpawnTimer <= 0) {
      spawnRoamer(state);
      state.roamerSpawnTimer = Math.max(9.5, 14.5 - state.paliersCleared * 0.45);
    }
  }
  if (state.roamer) {
    const r = state.roamer;
    if (r.warnTimer > 0) {
      r.warnTimer -= dt;
    } else {
      r.x += r.dir * r.speed * dt;
      if (!r.hitHero && p.dashTimer <= 0 && Math.hypot(p.x - r.x, p.y - r.y) < 38) {
        r.hitHero = true;
        p.knockTimer = 0.28;
        p.knockVx = r.dir * 260;
        p.knockVy = (p.y >= r.y ? 1 : -1) * 230;
        setHeroBubble(state, "Excuse me!", "warn", 1.2);
        spawnBurst(state, (p.x + r.x) / 2, (p.y + r.y) / 2, "#facc15", 8, 120);
        pushEvent(state, "sfx", { kind: "bump" });
      }
      if (r.x < 105 || r.x > 855) state.roamer = null;
    }
  }

  const desiredMaxCustomers =
    state.activeStage.maxCustomers >= 3 && (state.stageServed >= 2 || state.paliersCleared >= 1)
      ? 3
      : Math.min(2, state.activeStage.maxCustomers || 2);

  let activeCount = 0;
  for (let i = 0; i < state.customers.length; i++) {
    const c = state.customers[i];
    if (!c) continue;
    c.ageSec += dt;
    c.enterAnim = Math.min(1, c.enterAnim + dt * 4);
    if (c.reactTimer > 0) c.reactTimer = Math.max(0, c.reactTimer - dt);

    if (c.leaving) {
      c.leaveTimer -= dt;
      if (c.leaveTimer <= 0) state.customers[i] = null;
      continue;
    }

    activeCount += 1;

    if (
      state.mode === "cafe" &&
      c.order.twistPrompt &&
      !c.order.hasTwisted &&
      c.ageSec >= (c.order.twistDelay || 4.4)
    ) {
      applyCafeTwist(c.order);
      c.reactText = "UPDATED!";
      c.reactTone = "warn";
      c.reactTimer = 2.2;
      setBanner(state, "twist", `${c.char.name} change d'avis !`, `"${c.order.activePrompt}"`, 3.4);
      pushEvent(state, "sfx", { kind: "order-twist" });
    }

    c.patience -= dt;
    if (c.patience <= 0) {
      c.leaving = true;
      c.leaveTimer = 0.65;
      c.reactText = "Too slow!";
      c.reactTone = "bad";
      c.reactTimer = 0.7;
      state.streak = 0;
      state.isFever = false;
      state.walkoutsCount += 1;
      state.stageWalkouts += 1;
      state.lives = Math.max(0, state.lives - 1);
      const slotPos = CUSTOMER_SLOTS[i];
      addFloatingText(state, slotPos.x, slotPos.y + 16, "-1 COEUR !", "#ff6b6b", 19);
      setBanner(
        state,
        "boom",
        `${c.char.name} est parti sans sa commande !`,
        state.lives > 0 ? `Réputation restante : ${state.lives} / ${state.maxLives} cœurs.` : "Cuisine débordée !",
        3.5
      );
      pushEvent(state, "sfx", { kind: "timeout" });

      if (state.lives <= 0) {
        state.phase = "ended";
        state.outcome = "failed";
        pushEvent(state, "ended", { reason: "overwhelmed" });
        return;
      }
    }
  }

  state.nextSpawnTimer -= dt;
  if (activeCount === 0 && state.nextSpawnTimer > 0.45) {
    state.nextSpawnTimer = 0.45;
  }
  if (activeCount < desiredMaxCustomers && state.nextSpawnTimer <= 0) {
    const openSlots = [0, 1, 2].filter((idx) => state.customers[idx] === null);
    if (openSlots.length > 0) {
      const chosen = openSlots[Math.floor(state.rng() * openSlots.length)];
      spawnCustomer(state, chosen);
      state.nextSpawnTimer = activeCount === 0 ? 0.45 : Math.max(1.2, 2.2 - state.paliersCleared * 0.12);
    }
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.afterimages.length - 1; i >= 0; i--) {
    state.afterimages[i].life -= dt;
    if (state.afterimages[i].life <= 0) state.afterimages.splice(i, 1);
  }
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.life -= dt;
    ft.y -= 28 * dt;
    if (ft.life <= 0) state.floatingTexts.splice(i, 1);
  }
}
function getShiftGrade(state) {
  if (state.paliersCleared >= 4 || state.score >= 2800) return { grade: "S", label: "Légende de la Cuisine" };
  if (state.paliersCleared >= 2 || state.score >= 1400) return { grade: "A", label: "Chef Confirmé" };
  if (state.servedCount >= 4 || state.score >= 550) return { grade: "B", label: "Commis Prometteur" };
  return { grade: "C", label: "Échauffement" };
}


/* === replay.mjs === */
const BREWMASTER_TICK = 1 / 60;
const BREWMASTER_INPUT_SCALE = 16;
const BREWMASTER_MAX_EVENTS = 30000;
const BREWMASTER_MAX_TICKS = 60 * 60 * 60 * 2;
const BREWMASTER_COMMAND = { move: 0, act: 1, dash: 2, station: 3, serve: 4 };
function brewmasterSessionSeed(id) {
  return Number.parseInt(id.slice(0, 8), 16) || 1;
}
function brewmasterDuration(ticks) {
  return Math.round(ticks * BREWMASTER_TICK * 1000);
}
function applyBrewmasterCommand(state, type, value) {
  if (state.phase !== "playing") return null;
  const { player } = state;
  switch (type) {
    case BREWMASTER_COMMAND.act: return interactAtTarget(state);
    case BREWMASTER_COMMAND.dash: return triggerDash(state);
    case BREWMASTER_COMMAND.station: {
      const station = getStationsForState(state).find(({ id }) => id === value);
      return station && Math.hypot(player.x - station.ax, player.y - station.ay) <= 130
        ? interactByStationId(state, station.id) : null;
    }
    case BREWMASTER_COMMAND.serve: {
      const slot = CUSTOMER_SLOTS[value];
      return slot && Math.hypot(player.x - slot.ax, player.y - slot.ay) <= 130
        ? serveCustomerSlot(state, slot.slot) : null;
    }
    default: return null;
  }
}

/** Rebuild a ranked run from its session seed and the controls used at each tick. */
function replayBrewmaster(input) {
  if (!input || typeof input.sessionId !== "string" ||
      !["cafe", "lab"].includes(input.mode) ||
      !CEFR_OPTIONS.some(({ id }) => id === input.cefr) ||
      typeof input.heroId !== "string" || !Object.hasOwn(HEROES_BY_ID, input.heroId) ||
      !Number.isSafeInteger(input.ticks) || input.ticks < 0 || input.ticks > BREWMASTER_MAX_TICKS ||
      !Number.isSafeInteger(input.ms) || input.ms !== brewmasterDuration(input.ticks) ||
      !Number.isSafeInteger(input.score) || input.score < 0 ||
      !Array.isArray(input.events) || input.events.length > BREWMASTER_MAX_EVENTS) return null;

  const state = createGameState({
    mode: input.mode, cefr: input.cefr, heroId: input.heroId, seed: brewmasterSessionSeed(input.sessionId),
  });
  let tick = 0;
  const movement = { moveX: 0, moveY: 0 };
  function advance(until) {
    while (tick < until && state.phase === "playing") {
      stepGame(state, BREWMASTER_TICK, movement);
      state.events.length = 0;
      tick++;
    }
    return tick === until;
  }

  for (const event of input.events) {
    if (!Array.isArray(event) || event.length < 2 || event.length > 4) return null;
    const [at, type, a, b] = event;
    if (!Number.isSafeInteger(at) || at < tick || at > input.ticks || !advance(at) ||
        state.phase !== "playing") return null;
    if (type === BREWMASTER_COMMAND.move) {
      if (event.length !== 4 || !Number.isInteger(a) || !Number.isInteger(b) ||
          Math.max(Math.abs(a), Math.abs(b)) > BREWMASTER_INPUT_SCALE) return null;
      movement.moveX = a / BREWMASTER_INPUT_SCALE;
      movement.moveY = b / BREWMASTER_INPUT_SCALE;
    } else {
      const bare = event.length === 2 && (type === BREWMASTER_COMMAND.act || type === BREWMASTER_COMMAND.dash);
      const station = event.length === 3 && type === BREWMASTER_COMMAND.station &&
        typeof a === "string" && a.length <= 70;
      const serve = event.length === 3 && type === BREWMASTER_COMMAND.serve &&
        Number.isInteger(a) && a >= 0 && a < CUSTOMER_SLOTS.length;
      if (!bare && !station && !serve) return null;
      applyBrewmasterCommand(state, type, a);
      state.events.length = 0;
    }
  }

  if (!advance(input.ticks) || state.score !== input.score) return null;
  const { servedCount, errorsCount, walkoutsCount, paliersCleared } = state;
  const effort = Math.min(1, servedCount / 4);
  const accuracy = servedCount / Math.max(1, servedCount + errorsCount + walkoutsCount);
  return {
    score: state.score, served: servedCount, recordEligible: servedCount > 0,
    performance: Math.min(1.5, effort * (0.7 + 0.3 * accuracy) + Math.min(0.5, paliersCleared * 0.18)),
  };
}


/* === renderer.mjs === */
/**
 * 60 FPS Canvas 2D 3/4 top-down renderer for Brewmaster: The Quest Kitchen & Lab.
 * Renders real central Overcooked Cooking/Prep islands (board, stove, pot, oven, blender),
 * 65+ food/seasoning comic icons, 4 Alchemy tables, and real English Quest heroes.
 */




const INK = "#172033";
const SHARED_IMAGES = new Map();

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapLines(ctx, text, maxW, maxLines = 2) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width <= maxW) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (lines.length === maxLines && words.length > 0) {
    const joined = lines.join(" ");
    if (joined.length < text.length && lines[maxLines - 1].length > 3) {
      lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + "...";
    }
  }
  return lines;
}
function createBrewRenderer(canvas, artMap) {
  const ctx = canvas.getContext("2d");
  const images = SHARED_IMAGES;
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let lastFacingSign = 1;
  let cameraX = WORLD_W / 2;
  let cameraY = WORLD_H / 2;
  let preloadedStage = -1;

  function getImg(key) {
    if (!key) return null;
    if (images.has(key)) return images.get(key);
    const src = artMap?.[key];
    if (!src) {
      images.set(key, null);
      return null;
    }
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    const entry = {
      img,
      ready: false,
      loaded: img.decode().then(() => { entry.ready = true; }, () => {}),
    };
    images.set(key, entry);
    return entry;
  }

  function getStride(id) {
    if (reduceMotion || HEROES_BY_ID[id]?.noCycle) return null;
    return getImg(`motion-${id}`);
  }

  function drawCharacter(sprite, stride, height, cycle) {
    if (stride?.ready) {
      const { columns, rows, side, ground } = HERO_STRIDE;
      const count = columns * rows;
      const frame = Math.floor(cycle * count) % count;
      const x = (frame % columns) * side;
      const y = Math.floor(frame / columns) * side;
      ctx.drawImage(stride.img, x, y, side, side, -height / 2, -height * ground, height, height);
      return true;
    }

    if (!sprite?.ready) return false;
    const width = height * (sprite.img.naturalWidth / sprite.img.naturalHeight);
    ctx.drawImage(sprite.img, -width / 2, -height, width, height);
    return true;
  }

  function kitchenArt(stage) {
    return [
      ...[...stage.mains, ...stage.mods, ...stage.sides].flatMap((id) => [`item-${id}`, `station-${id}`]),
      ...stage.preps.flatMap((id) => [`action-${id}`, `prep-${PREP_VERBS[id].kind}`]),
    ];
  }

  function preload(state) {
    const isLab = state.mode === "lab";
    const keys = [
      `hero-${state.heroId}`,
      ...state.customers.flatMap((customer) => customer ? [`face-${customer.char.id}`] : []),
      `floor-${state.mode}`, `counter-${state.mode}-top`, `counter-${state.mode}-front`,
      "station-trash", "prop-bell", "prop-tray",
      ...(isLab
        ? ["bg-lab", "station-cauldron", "item-verb-flask", "item-particle-crystal", "item-potion-ready", "prop-potion-puddle"]
        : ["bg-quays", "prop-cloche", "item-togo", "prop-puddle", ...kitchenArt(state.activeStage)]),
    ];
    return Promise.all([...keys.map((key) => getImg(key)?.loaded), getStride(state.heroId)?.loaded]);
  }

  function drawSprite(key, cx, cy, width, height = width) {
    const entry = getImg(key);
    if (!entry?.ready) return false;
    const { naturalWidth, naturalHeight } = entry.img;
    const scale = Math.min(width / naturalWidth, height / naturalHeight);
    const w = naturalWidth * scale;
    const h = naturalHeight * scale;
    ctx.drawImage(entry.img, cx - w / 2, cy - h / 2, w, h);
    return true;
  }

  function drawCoverImage(entry, x, y, width, height) {
    const { naturalWidth, naturalHeight } = entry.img;
    const scale = Math.max(width / naturalWidth, height / naturalHeight);
    const cropW = width / scale;
    const cropH = height / scale;
    ctx.drawImage(entry.img, (naturalWidth - cropW) / 2, (naturalHeight - cropH) / 2, cropW, cropH, x, y, width, height);
  }

  function fillSurface(key, x, y, width, height, radius, color) {
    const entry = getImg(key);
    roundRect(ctx, x, y, width, height, radius);
    if (!entry?.ready) {
      ctx.fillStyle = color;
      ctx.fill();
      return;
    }
    ctx.save();
    ctx.clip();
    drawCoverImage(entry, x, y, width, height);
    ctx.restore();
  }

  function computeCamera(cssW, cssH, state) {
    const isNarrow = cssW < 620;
    const baseScale = Math.min(cssW / WORLD_W, cssH / WORLD_H);
    const zoom = isNarrow ? 1.5 : 1.0;
    const scale = baseScale * zoom;
    const visibleW = cssW / scale;
    const visibleH = cssH / scale;

    if (!isNarrow) {
      cameraX = WORLD_W / 2;
      cameraY = WORLD_H / 2;
    } else {
      const targetX = state.player.x;
      const targetY = state.player.y - 34;
      cameraX += (targetX - cameraX) * 0.16;
      cameraY += (targetY - cameraY) * 0.16;

      const halfW = visibleW / 2;
      const halfH = visibleH / 2;
      cameraX = visibleW < WORLD_W ? Math.max(halfW, Math.min(WORLD_W - halfW, cameraX)) : WORLD_W / 2;
      cameraY = visibleH < WORLD_H ? Math.max(halfH, Math.min(WORLD_H - halfH, cameraY)) : WORLD_H / 2;
    }

    const offsetX = cssW / 2 - cameraX * scale;
    const offsetY = cssH / 2 - cameraY * scale;
    return { scale, offsetX, offsetY, isNarrow, visibleW, visibleH };
  }

  function screenToWorld(clientX, clientY, state) {
    const rect = canvas.getBoundingClientRect();
    const cssX = clientX - rect.left;
    const cssY = clientY - rect.top;
    const cam = computeCamera(rect.width, rect.height, state);
    return {
      x: (cssX - cam.offsetX) / cam.scale,
      y: (cssY - cam.offsetY) / cam.scale,
    };
  }

  function drawCounterBlock(mode, x, y, w, h, topCol, apronCol) {
    fillSurface(`counter-${mode}-front`, x, y + 6, w, h - 6, 8, apronCol);
    fillSurface(`counter-${mode}-top`, x, y, w, h - 14, 8, topCol);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRect(ctx, x, y, w, h - 4, 8);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 216, 145, .38)";
    ctx.lineWidth = 1.5;
    roundRect(ctx, x + 3, y + 3, w - 6, h - 20, 5);
    ctx.stroke();
  }

  function drawArenaFloor(state, dark) {
    const isLab = state.mode === "lab";
    const floorImg = getImg(isLab ? "floor-lab" : "floor-cafe");

    ctx.fillStyle = isLab ? (dark ? "#13182b" : "#222944") : (dark ? "#1b1614" : "#3a2920");
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Back windows overlooking London Quays / Royal Archives
    const bgEntry = getImg(isLab ? "bg-lab" : "bg-quays");
    const winXs = [13, 332, 651];
    winXs.forEach((wx, index) => {
      const winW = 296;
      ctx.save();
      roundRect(ctx, wx, 5, winW, 58, 7);
      ctx.clip();
      if (bgEntry?.ready) {
        const { naturalWidth, naturalHeight } = bgEntry.img;
        const span = naturalWidth / winXs.length;
        const viewH = Math.min(naturalHeight, span * 58 / winW);
        ctx.drawImage(bgEntry.img, span * index, (naturalHeight - viewH) / 2, span, viewH, wx, 5, winW, 58);
        ctx.fillStyle = dark ? "rgba(10, 16, 34, .18)" : "rgba(255, 248, 225, .04)";
        ctx.fillRect(wx, 5, winW, 58);
      } else {
        ctx.fillStyle = isLab ? "#1d2b4f" : "#38bdf8";
        ctx.fillRect(wx, 5, winW, 58);
      }
      ctx.restore();
      ctx.strokeStyle = isLab ? "#7c633f" : "#785131";
      ctx.lineWidth = 2;
      roundRect(ctx, wx, 5, winW, 58, 7);
      ctx.stroke();
    });

    // Playable floor
    if (floorImg?.ready) {
      ctx.save();
      roundRect(ctx, 118, 124, 724, 326, 12);
      ctx.clip();
      drawCoverImage(floorImg, 118, 124, 724, 326);
      if (dark) {
        ctx.fillStyle = "rgba(12, 21, 37, .22)";
        ctx.fillRect(118, 124, 724, 326);
      }
      ctx.restore();
    } else {
      ctx.save();
      roundRect(ctx, 118, 124, 724, 326, 12);
      ctx.clip();
      if (isLab) {
        const tileSize = 44;
        for (let y = 124; y < 450; y += tileSize) {
          for (let x = 118; x < 842; x += tileSize) {
            const alt = ((Math.floor((x - 118) / tileSize) + Math.floor((y - 124) / tileSize)) % 2) === 0;
            ctx.fillStyle = dark ? (alt ? "#1a2238" : "#151c30") : (alt ? "#e4e8f3" : "#d3daec");
            ctx.fillRect(x, y, tileSize, tileSize);
          }
        }
        ctx.strokeStyle = dark ? "rgba(246, 195, 50, 0.25)" : "rgba(180, 123, 4, 0.24)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(CAULDRON_POS.x, CAULDRON_POS.y + 4, 92, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const plankH = 34;
        const stageMod = state.stageIndex % 4;
        for (let y = 124; y < 450; y += plankH) {
          const row = Math.floor((y - 124) / plankH);
          const c1 = dark
            ? (stageMod === 1 ? "#1f2a22" : stageMod === 2 ? "#28211b" : "#241d18")
            : (stageMod === 1 ? "#eef5e7" : stageMod === 2 ? "#f6e7cb" : "#f3dec0");
          const c2 = dark
            ? (stageMod === 1 ? "#1a241d" : stageMod === 2 ? "#221c16" : "#1f1814")
            : (stageMod === 1 ? "#e2ecd9" : stageMod === 2 ? "#edd9b5" : "#ebd1ad");
          ctx.fillStyle = row % 2 === 0 ? c1 : c2;
          ctx.fillRect(118, y, 724, plankH);
          ctx.strokeStyle = dark ? "rgba(0,0,0,0.28)" : "rgba(115, 84, 56, 0.18)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(118, y);
          ctx.lineTo(842, y);
          ctx.stroke();
        }
        // Subtle kitchen runner mat under the central cooking islands
        ctx.fillStyle = dark ? "rgba(246, 195, 50, 0.08)" : "rgba(180, 123, 4, 0.09)";
        roundRect(ctx, 290, 232, 380, 118, 16);
        ctx.fill();
        ctx.strokeStyle = dark ? "rgba(246, 195, 50, 0.28)" : "rgba(180, 123, 4, 0.25)";
        ctx.lineWidth = 2;
        roundRect(ctx, 290, 232, 380, 118, 16);
        ctx.stroke();
      }
      ctx.restore();
    }

    const topSurf = isLab ? (dark ? "#263252" : "#64748b") : (dark ? "#593d28" : "#c79660");
    const frontApron = isLab ? (dark ? "#171f36" : "#475569") : (dark ? "#3b2719" : "#8c6138");

    drawCounterBlock(state.mode, 0, 56, WORLD_W, 74, topSurf, frontApron);
    drawCounterBlock(state.mode, 0, 152, 124, 388, topSurf, frontApron);
    drawCounterBlock(state.mode, 836, 152, 124, 388, topSurf, frontApron);
    drawCounterBlock(state.mode, 114, 442, 732, 98, topSurf, frontApron);

    if (!isLab) {
      drawSprite("prop-cloche", 68, 87, 60, 35);
      drawSprite("item-togo", 894, 87, 34, 36);
    }

    if (state.isFever) {
      const pulse = 0.45 + 0.35 * Math.sin(state.elapsedSec * 9);
      ctx.save();
      ctx.strokeStyle = `rgba(246, 195, 50, ${pulse})`;
      ctx.lineWidth = 5;
      roundRect(ctx, 122, 128, 716, 316, 10);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawFoodShape(cx, cy, itemMeta, scale = 1) {
    if (!itemMeta) return;
    if (drawSprite(`item-${itemMeta.id}`, cx, cy, 40 * scale)) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    const ic = itemMeta.icon || itemMeta.id;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // --- DRINKS ---
    if (ic === "tea" || ic === "coffee" || ic === "cocoa") {
      ctx.fillStyle = ic === "tea" ? "#ecfdf5" : "#fff8e7";
      roundRect(ctx, -12, -9, 21, 19, 5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(9, 0, 5, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath();
      ctx.ellipse(-1.5, -6, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (ic === "tea") {
        ctx.strokeStyle = "#16a34a";
        ctx.beginPath(); ctx.moveTo(-2, -6); ctx.lineTo(3, 5); ctx.stroke();
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(1, 3, 5, 5);
      } else if (ic === "cocoa") {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(-4, -6, 2.6, 0, Math.PI * 2); ctx.arc(2, -6, 2.3, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = "#cbd5e1";
        ctx.beginPath(); ctx.moveTo(-4, -12); ctx.quadraticCurveTo(-2, -16, -4, -18); ctx.moveTo(2, -12); ctx.quadraticCurveTo(4, -16, 2, -18); ctx.stroke();
      }
    } else if (ic === "lemonade" || ic === "juice" || ic === "water" || ic === "smoothie") {
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath();
      ctx.moveTo(-10, -11); ctx.lineTo(10, -11); ctx.lineTo(8, 12); ctx.lineTo(-8, 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
      if (ic === "smoothie" || ic === "lemonade" || ic === "juice") {
        ctx.strokeStyle = ic === "smoothie" ? "#ffffff" : "#ef4444";
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(2, -11); ctx.lineTo(7, -18); ctx.stroke();
      }
      if (ic === "lemonade") {
        ctx.fillStyle = "#fef08a";
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(-8, -11, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      if (ic === "water") {
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.beginPath(); ctx.ellipse(-3, -2, 2.5, 6, 0, 0, Math.PI * 2); ctx.fill();
      }
    // --- BAKERY ---
    } else if (ic === "bread" || ic === "dough") {
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath(); ctx.ellipse(0, 1, 15, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (ic === "bread") {
        ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(-2, 4); ctx.moveTo(1, -7); ctx.lineTo(5, 4); ctx.moveTo(7, -5); ctx.lineTo(10, 2); ctx.stroke();
      } else {
        ctx.strokeStyle = "#d97706";
        ctx.beginPath(); ctx.arc(0, 1, 6, 0.2, Math.PI * 1.4); ctx.stroke();
      }
    } else if (ic === "toast") {
      ctx.fillStyle = "#b45309";
      roundRect(ctx, -12, -11, 24, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fde68a";
      roundRect(ctx, -9, -8, 18, 16, 4); ctx.fill();
    } else if (ic === "croissant") {
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(0, 6, 15, Math.PI * 1.1, Math.PI * 1.9);
      ctx.quadraticCurveTo(0, -1, -14, 1);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(-4, 0); ctx.moveTo(5, -8); ctx.lineTo(4, 0); ctx.stroke();
    } else if (ic === "brownie") {
      ctx.fillStyle = "#5c260d";
      roundRect(ctx, -12, -9, 24, 18, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(-6, -4, 4, 4); ctx.fillRect(2, 1, 4, 4);
    } else if (ic === "pancake") {
      ctx.fillStyle = "#d97706";
      ctx.beginPath(); ctx.ellipse(0, 6, 14, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath(); ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(-4, -5, 8, 5); ctx.strokeRect(-4, -5, 8, 5);
    } else if (ic === "waffle") {
      ctx.fillStyle = "#eab308";
      roundRect(ctx, -13, -10, 26, 20, 5); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#92400e"; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-5, -10); ctx.lineTo(-5, 10); ctx.moveTo(5, -10); ctx.lineTo(5, 10);
      ctx.moveTo(-13, -3); ctx.lineTo(13, -3); ctx.moveTo(-13, 4); ctx.lineTo(13, 4);
      ctx.stroke();
    } else if (ic === "cake") {
      ctx.fillStyle = "#fde68a";
      ctx.beginPath(); ctx.moveTo(-13, 10); ctx.lineTo(13, 10); ctx.lineTo(13, -4); ctx.lineTo(-13, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f472b6";
      ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(13, -4); ctx.lineTo(10, -10); ctx.lineTo(-10, -6); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#dc2626";
      ctx.beginPath(); ctx.arc(2, -10, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (ic === "pie") {
      ctx.fillStyle = "#d97706";
      ctx.beginPath(); ctx.ellipse(0, 2, 15, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#fef3c7"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-9, -3); ctx.lineTo(9, 7); ctx.moveTo(9, -3); ctx.lineTo(-9, 7); ctx.stroke();
    } else if (ic === "cookie") {
      ctx.fillStyle = "#d97706";
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#451a03";
      [[-5, -4], [4, -5], [-3, 5], [5, 3], [0, 0]].forEach(([dx, dy]) => {
        ctx.beginPath(); ctx.arc(dx, dy, 2, 0, Math.PI * 2); ctx.fill();
      });
    } else if (ic === "sandwich") {
      ctx.fillStyle = "#fde68a";
      ctx.beginPath(); ctx.moveTo(-14, 9); ctx.lineTo(14, 9); ctx.lineTo(0, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-10, 4); ctx.lineTo(10, 4); ctx.stroke();
      ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.stroke();
    // --- PROTEINS & MAINS ---
    } else if (ic === "egg") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(0, 1, 14, 11, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath(); ctx.arc(-1, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath(); ctx.arc(-3, -2, 2, 0, Math.PI * 2); ctx.fill();
    } else if (ic === "omelette") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.arc(0, 6, 15, Math.PI, 0, false); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(-5, -2, 3, 3); ctx.fillRect(3, 0, 3, 3);
    } else if (ic === "cheese") {
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath(); ctx.moveTo(-14, 9); ctx.lineTo(14, 9); ctx.lineTo(14, -7); ctx.lineTo(-14, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#d97706";
      ctx.beginPath(); ctx.arc(-3, 5, 2.5, 0, Math.PI * 2); ctx.arc(7, 3, 3, 0, Math.PI * 2); ctx.arc(4, -2, 1.8, 0, Math.PI * 2); ctx.fill();
    } else if (ic === "sausage") {
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath(); ctx.ellipse(0, 1, 15, 6.5, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#fca5a5";
      ctx.beginPath(); ctx.moveTo(-6, -1); ctx.lineTo(-2, 3); ctx.moveTo(2, -3); ctx.lineTo(6, 1); ctx.stroke();
    } else if (ic === "chicken") {
      ctx.fillStyle = "#f8fafc";
      roundRect(ctx, 4, -2, 12, 5, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#c2410c";
      ctx.beginPath(); ctx.ellipse(-4, 0, 11, 8, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (ic === "steak") {
      ctx.fillStyle = "#991b1b";
      ctx.beginPath(); ctx.ellipse(0, 1, 15, 10, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#fecaca"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-7, -2); ctx.lineTo(4, 3); ctx.moveTo(0, -5); ctx.lineTo(8, 1); ctx.stroke();
    } else if (ic === "fish" || ic === "salmon") {
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath();
      ctx.ellipse(-2, 0, 12, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(16, -7); ctx.lineTo(16, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(-8, -2, 1.8, 0, Math.PI * 2); ctx.fill();
      if (ic === "salmon") {
        ctx.strokeStyle = "#fff1f2"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-3, -5); ctx.lineTo(-1, 5); ctx.moveTo(3, -5); ctx.lineTo(5, 5); ctx.stroke();
      }
    } else if (ic === "shrimp") {
      ctx.strokeStyle = "#fb923c"; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(0, 1, 8, -0.3, Math.PI * 1.45); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 1, 11, -0.3, Math.PI * 1.45); ctx.stroke();
    } else if (ic === "soup" || ic === "porridge" || ic === "pasta" || ic === "rice" || ic === "salad" || ic === "sauce") {
      ctx.fillStyle = "#fff8e7";
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI, false); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath(); ctx.ellipse(0, 0, 13, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (ic === "rice") {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, 0, false); ctx.fill(); ctx.stroke();
      } else if (ic === "salad") {
        ctx.fillStyle = "#ef4444";
        ctx.beginPath(); ctx.arc(-5, -1, 2.5, 0, Math.PI * 2); ctx.arc(5, 0, 2.5, 0, Math.PI * 2); ctx.fill();
      } else if (ic === "pasta") {
        ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(-3, -1, 5, 0, Math.PI); ctx.arc(3, -1, 5, 0, Math.PI); ctx.stroke();
      }
    } else if (ic === "pizza") {
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(13, 10); ctx.lineTo(-13, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#b45309";
      roundRect(ctx, -13, 7, 26, 4, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#dc2626";
      ctx.beginPath(); ctx.arc(0, -3, 2.8, 0, Math.PI * 2); ctx.arc(-4, 4, 2.4, 0, Math.PI * 2); ctx.arc(5, 3, 2.4, 0, Math.PI * 2); ctx.fill();
    // --- VEGETABLES ---
    } else if (ic === "carrot") {
      ctx.fillStyle = "#f97316";
      ctx.beginPath(); ctx.moveTo(-13, 8); ctx.lineTo(6, -10); ctx.lineTo(11, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(8, -7); ctx.lineTo(14, -13); ctx.moveTo(9, -7); ctx.lineTo(14, -6); ctx.stroke();
    } else if (ic === "potato") {
      ctx.fillStyle = "#b45309";
      ctx.beginPath(); ctx.ellipse(0, 1, 14, 9.5, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-6, -2, 2.5, 2.5); ctx.fillRect(4, 2, 2.5, 2.5); ctx.fillRect(1, -4, 2, 2);
    } else if (ic === "tomato") {
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.arc(0, 2, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#16a34a";
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(-6, -6); ctx.lineTo(6, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (ic === "onion" || ic === "beetroot" || ic === "radish") {
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath(); ctx.arc(0, 3, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (ic === "radish") {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(0, 8, 5, 0, Math.PI, false); ctx.fill();
      }
      ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(-4, -14); ctx.moveTo(0, -7); ctx.lineTo(4, -14); ctx.stroke();
    } else if (ic === "mushroom") {
      ctx.fillStyle = "#fef3c7";
      roundRect(ctx, -5, 0, 10, 11, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#92400e";
      ctx.beginPath(); ctx.arc(0, 1, 13, Math.PI, 0, false); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath(); ctx.arc(-5, -5, 2, 0, Math.PI * 2); ctx.arc(4, -6, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (ic === "cucumber" || ic === "leek") {
      ctx.fillStyle = ic === "leek" ? "#f8fafc" : "#15803d";
      roundRect(ctx, -14, -5, 28, 10, 5); ctx.fill(); ctx.stroke();
      if (ic === "leek") {
        ctx.fillStyle = "#22c55e";
        roundRect(ctx, 2, -6, 13, 12, 4); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = "#bbf7d0";
        ctx.beginPath(); ctx.arc(-11, 0, 4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (ic === "lettuce" || ic === "cabbage" || ic === "spinach") {
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath();
      ctx.arc(-5, 1, 8, 0, Math.PI * 2); ctx.arc(5, 1, 8, 0, Math.PI * 2); ctx.arc(0, -4, 8, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#dcfce7"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, 6, 0.3, Math.PI * 1.2); ctx.stroke();
    } else if (ic === "corn") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.ellipse(0, -1, 7, 13, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#16a34a";
      ctx.beginPath(); ctx.moveTo(-8, 10); ctx.lineTo(-10, -2); ctx.lineTo(-2, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, 10); ctx.lineTo(10, -2); ctx.lineTo(2, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (ic === "pea") {
      ctx.fillStyle = "#16a34a";
      ctx.beginPath(); ctx.ellipse(0, 1, 15, 7, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#86efac";
      [-7, 0, 7].forEach((dx) => { ctx.beginPath(); ctx.arc(dx, 1 - dx * 0.18, 3.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    } else if (ic === "bean") {
      ctx.fillStyle = "#78350f";
      [[-6, -3], [6, -2], [0, 6]].forEach(([dx, dy]) => {
        ctx.beginPath(); ctx.ellipse(dx, dy, 6, 4, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    } else if (ic === "avocado") {
      ctx.fillStyle = "#15803d";
      ctx.beginPath(); ctx.ellipse(0, 1, 10, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#bef264";
      ctx.beginPath(); ctx.ellipse(0, 1, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#78350f";
      ctx.beginPath(); ctx.arc(0, 4, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // --- FRUITS ---
    } else if (ic === "banana") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(-13, 5); ctx.quadraticCurveTo(0, 14, 13, -6); ctx.quadraticCurveTo(3, 3, -13, 5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (ic === "pear") {
      ctx.fillStyle = "#84cc16";
      ctx.beginPath(); ctx.arc(0, 5, 9, 0, Math.PI * 2); ctx.arc(0, -4, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(2, -14); ctx.stroke();
    } else if (ic === "lemon") {
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.ellipse(0, 0, 13, 8.5, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fef9c3";
      ctx.beginPath(); ctx.arc(-4, -3, 2, 0, Math.PI * 2); ctx.fill();
    } else if (ic === "cherry") {
      ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(0, -11); ctx.lineTo(6, 4); ctx.stroke();
      ctx.strokeStyle = INK; ctx.fillStyle = "#be123c";
      ctx.beginPath(); ctx.arc(-6, 6, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(6, 6, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (ic === "grape") {
      ctx.strokeStyle = "#16a34a";
      ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(0, -7); ctx.stroke();
      ctx.strokeStyle = INK; ctx.fillStyle = "#9333ea";
      [[-5, -4], [0, -4], [5, -4], [-3, 2], [3, 2], [0, 8]].forEach(([dx, dy]) => {
        ctx.beginPath(); ctx.arc(dx, dy, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    } else if (ic === "strawberry") {
      ctx.fillStyle = "#e11d48";
      ctx.beginPath(); ctx.moveTo(-10, -4); ctx.quadraticCurveTo(0, -11, 10, -4); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#16a34a";
      ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(6, -6); ctx.lineTo(0, -11); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(-3, -1, 1.8, 2); ctx.fillRect(2, 0, 1.8, 2); ctx.fillRect(-1, 5, 1.8, 2);
    } else if (ic === "kiwi") {
      ctx.fillStyle = "#78350f";
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#84cc16";
      ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ecfccb";
      ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK;
      for (let a = 0; a < 6; a++) {
        ctx.beginPath(); ctx.arc(Math.cos(a * 1.05) * 6, Math.sin(a * 1.05) * 6, 1.1, 0, Math.PI * 2); ctx.fill();
      }
    } else if (ic === "melon") {
      ctx.fillStyle = "#16a34a";
      ctx.beginPath(); ctx.arc(0, -2, 14, 0, Math.PI, false); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fb923c";
      ctx.beginPath(); ctx.arc(0, -2, 10.5, 0, Math.PI, false); ctx.closePath(); ctx.fill();
    // --- MODIFIERS, HERBS, SPICES ---
    } else if (ic === "milk") {
      ctx.fillStyle = "#f8fafc";
      roundRect(ctx, -9, -8, 18, 20, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(0, -14); ctx.lineTo(9, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(-8, -1, 16, 6);
    } else if (ic === "cream") {
      ctx.fillStyle = "#fef9c3";
      ctx.beginPath(); ctx.moveTo(-11, 10); ctx.quadraticCurveTo(-12, -2, 0, -12); ctx.quadraticCurveTo(12, -2, 11, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (ic === "honey" || ic === "jam") {
      ctx.fillStyle = ic === "honey" ? "#f59e0b" : "#e11d48";
      roundRect(ctx, -10, -7, 20, 19, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ic === "honey" ? "#fef08a" : "#fda4af";
      roundRect(ctx, -11, -12, 22, 6, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-6, 0, 12, 6);
    } else if (ic === "sugar") {
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, -11, -3, 11, 11, 2); ctx.fill(); ctx.stroke();
      roundRect(ctx, 1, -1, 11, 11, 2); ctx.fill(); ctx.stroke();
      roundRect(ctx, -5, -12, 11, 11, 2); ctx.fill(); ctx.stroke();
    } else if (ic === "ice") {
      ctx.fillStyle = "#7dd3fc"; ctx.strokeStyle = "#0369a1";
      roundRect(ctx, -12, -10, 12, 12, 2); ctx.fill(); ctx.stroke();
      roundRect(ctx, 0, -4, 12, 12, 2); ctx.fill(); ctx.stroke();
    } else if (ic === "butter") {
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath(); ctx.ellipse(0, 7, 15, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fde047";
      roundRect(ctx, -11, -5, 22, 11, 2); ctx.fill(); ctx.stroke();
    } else if (ic === "salt" || ic === "pepper") {
      ctx.fillStyle = ic === "salt" ? "#f8fafc" : "#334155";
      roundRect(ctx, -8, -5, 16, 17, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#94a3b8";
      ctx.beginPath(); ctx.arc(0, -6, 7, Math.PI, 0, false); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (ic === "garlic") {
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.moveTo(0, -13); ctx.quadraticCurveTo(13, -3, 10, 9); ctx.quadraticCurveTo(0, 13, -10, 9); ctx.quadraticCurveTo(-13, -3, 0, -13); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#cbd5e1";
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(-4, 0, -3, 10); ctx.moveTo(0, -11); ctx.quadraticCurveTo(4, 0, 3, 10); ctx.stroke();
    } else if (ic === "oil" || ic === "vinegar" || ic === "bottle") {
      ctx.fillStyle = itemMeta.color;
      roundRect(ctx, -8, -4, 16, 16, 5); ctx.fill(); ctx.stroke();
      roundRect(ctx, -3.5, -13, 7, 10, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#b45309";
      ctx.fillRect(-3.5, -15, 7, 3);
    } else if (ic === "olive") {
      ctx.fillStyle = "#65a30d";
      ctx.beginPath(); ctx.ellipse(0, 0, 12, 8.5, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#dc2626";
      ctx.beginPath(); ctx.arc(-6, -2, 3, 0, Math.PI * 2); ctx.fill();
    } else if (ic === "flour") {
      ctx.fillStyle = "#fef3c7";
      roundRect(ctx, -10, -7, 20, 19, 5); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-7, -7); ctx.lineTo(-9, -13); ctx.lineTo(9, -13); ctx.lineTo(7, -7); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (ic === "chili") {
      ctx.fillStyle = "#dc2626";
      ctx.beginPath(); ctx.moveTo(-10, -8); ctx.quadraticCurveTo(2, -6, 11, 10); ctx.quadraticCurveTo(-5, 10, -10, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(-13, -13); ctx.stroke();
    } else if (ic === "ginger") {
      ctx.fillStyle = "#ca8a04";
      ctx.beginPath(); ctx.ellipse(-4, 2, 8, 6, 0.2, 0, Math.PI * 2); ctx.ellipse(5, -2, 7, 5, -0.4, 0, Math.PI * 2); ctx.ellipse(4, 6, 6, 4, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (ic === "mint" || ic === "basil") {
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath(); ctx.ellipse(-5, 1, 7, 10, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(6, 1, 7, 10, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (ic === "cinnamon") {
      ctx.fillStyle = "#92400e";
      ctx.save(); ctx.rotate(-0.35); roundRect(ctx, -13, -5, 26, 5, 2); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.rotate(0.2); roundRect(ctx, -13, 1, 26, 5, 2); ctx.fill(); ctx.stroke(); ctx.restore();
    } else if (ic === "mustard") {
      ctx.fillStyle = "#eab308";
      roundRect(ctx, -7, -5, 14, 17, 4); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(0, -14); ctx.lineTo(5, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (ic === "nut") {
      ctx.fillStyle = "#92400e";
      ctx.beginPath(); ctx.ellipse(-5, 2, 7, 5, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(6, -2, 7, 5, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // --- CONTAINERS (HOUSE & HOME) ---
    } else if (ic === "teacup") {
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.ellipse(0, 9, 14, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#e0f2fe";
      roundRect(ctx, -10, -7, 19, 15, 5); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(9, 0, 4.5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    } else if (ic === "glass") {
      ctx.fillStyle = "#bae6fd";
      ctx.beginPath(); ctx.moveTo(-9, -12); ctx.lineTo(9, -12); ctx.lineTo(7, 12); ctx.lineTo(-7, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.fillRect(-4, -8, 3, 16);
    } else if (ic === "bowl_item") {
      ctx.fillStyle = "#fb923c";
      ctx.beginPath(); ctx.arc(0, -2, 14, 0, Math.PI, false); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffedd5";
      ctx.beginPath(); ctx.ellipse(0, -2, 14, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (ic === "plate_item") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
    } else if (ic === "jug_item") {
      ctx.fillStyle = "#2563eb";
      roundRect(ctx, -9, -8, 17, 20, 6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(-14, -11); ctx.lineTo(-8, -3); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(8, 1, 5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    } else {
      // Apple / peach / plum / apricot round fruit fallback
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath(); ctx.arc(0, 1, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#22c55e";
      ctx.beginPath(); ctx.ellipse(4, -10, 5, 3, -0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawStationIcon(st, hidden) {
    const cx = st.x;
    const cy = hidden ? st.y + 2 : st.y - 8;

    if (st.kind === "trash") {
      if (drawSprite("station-trash", cx, cy - 3, 43, 42)) return;
      ctx.fillStyle = "#64748b";
      roundRect(ctx, cx - 18, cy - 16, 36, 30, 6);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      roundRect(ctx, cx - 18, cy - 16, 36, 30, 6);
      ctx.stroke();
      ctx.fillStyle = "#ef4444";
      roundRect(ctx, cx - 21, cy - 21, 42, 8, 4);
      ctx.fill();
      ctx.stroke();
      return;
    }

    if (st.kind === "verb") {
      if (drawSprite("item-verb-flask", cx, cy - 4, 51, 42)) return;
      ctx.fillStyle = "#94a3b8";
      roundRect(ctx, cx - 10, cy - 27, 20, 10, 3);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundRect(ctx, cx - 10, cy - 27, 20, 10, 3);
      ctx.stroke();
      ctx.fillStyle = "#b45309";
      roundRect(ctx, cx - 7, cy - 31, 14, 5, 2);
      ctx.fill();
      ctx.fillStyle = st.color || "#1d4ed8";
      roundRect(ctx, cx - 32, cy - 18, 64, 34, 12);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      roundRect(ctx, cx - 32, cy - 18, 64, 34, 12);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.32)";
      roundRect(ctx, cx - 25, cy - 13, 50, 8, 4);
      ctx.fill();
      return;
    }

    if (st.kind === "particle") {
      if (drawSprite("item-particle-crystal", cx, cy - 4, 50, 42)) return;
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.moveTo(cx, cy - 29);
      ctx.lineTo(cx + 12, cy - 18);
      ctx.lineTo(cx - 12, cy - 18);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = st.color || "#a21caf";
      roundRect(ctx, cx - 32, cy - 18, 64, 34, 8);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      roundRect(ctx, cx - 32, cy - 18, 64, 34, 8);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.32)";
      roundRect(ctx, cx - 25, cy - 13, 50, 8, 4);
      ctx.fill();
      return;
    }

    // Kitchen stations (drink, snack, mod) — bigger clean tile when Image-Only mastery is active!
    const tileW = hidden ? 64 : 56;
    const tileH = hidden ? 54 : 42;
    const tileY = hidden ? st.y - 26 : cy - 23;
    ctx.fillStyle = hidden ? "#fffdf5" : "#fff8e7";
    roundRect(ctx, cx - tileW / 2, tileY, tileW, tileH, 11);
    ctx.fill();
    ctx.strokeStyle = hidden ? "#d97706" : INK;
    ctx.lineWidth = hidden ? 3 : 2.5;
    roundRect(ctx, cx - tileW / 2, tileY, tileW, tileH, 11);
    ctx.stroke();
    const centerY = tileY + tileH / 2;
    if (hidden || !drawSprite(`station-${st.value}`, cx, centerY, 51, 37)) {
      drawFoodShape(cx, centerY, KITCHEN_ITEMS[st.value], hidden ? 1.21 : 0.94);
    }
  }

  function drawPrepApparatus(st, active) {
    const { x, y, prepKind: kind, color } = st;
    if (drawSprite(`action-${st.value}`, x, y - 6, 62, 46) ||
        drawSprite(`prep-${kind}`, x, y - 6, 62, 46)) return;
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    if (kind === "board" || kind === "knife" || kind === "peeler") {
      ctx.fillStyle = "#fef3c7";
      roundRect(ctx, x - 24, y - 16, 48, 22, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath(); ctx.moveTo(x - 14, y - 2); ctx.lineTo(x + 12, y - 12); ctx.lineTo(x + 15, y - 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (kind === "peeler") {
        ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x - 8, y - 8, 5, 0, Math.PI * 1.3); ctx.stroke();
      }
    } else if (kind === "oven" || kind === "toaster") {
      ctx.fillStyle = kind === "toaster" ? "#cbd5e1" : "#f97316";
      roundRect(ctx, x - 22, y - 15, 44, 20, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = kind === "toaster" ? "#d97706" : "#fde047";
      roundRect(ctx, x - 14, y - 11, 28, 11, 3); ctx.fill(); ctx.stroke();
    } else if (kind === "kettle" || kind === "jug") {
      ctx.fillStyle = kind === "kettle" ? "#ef4444" : "#0284c7";
      roundRect(ctx, x - 15, y - 16, 28, 22, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 13, y - 5, 6, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 15, y - 13); ctx.lineTo(x - 22, y - 17); ctx.lineTo(x - 15, y - 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (kind === "blender" || kind === "jar") {
      ctx.fillStyle = "#e0f2fe";
      roundRect(ctx, x - 12, y - 20, 24, 24, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      roundRect(ctx, x - 10, y - 10, 20, 12, 3); ctx.fill();
    } else if (kind === "colander" || kind === "sieve" || kind === "grater") {
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath(); ctx.arc(x, y - 5, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      for (let gx = -8; gx <= 8; gx += 8) {
        for (let gy = -9; gy <= 1; gy += 6) {
          ctx.beginPath(); ctx.arc(x + gx, y + gy, 1.8, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (kind === "shaker" || kind === "brush" || kind === "roller" || kind === "whisk" || kind === "mortar") {
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.arc(x, y - 5, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      roundRect(ctx, x - 11, y - 10, 22, 10, 4); ctx.fill(); ctx.stroke();
    } else {
      // pot / pan / steamer / bowl / plate
      ctx.fillStyle = kind === "pan" ? "#1e293b" : "#f59e0b";
      ctx.beginPath(); ctx.arc(x, y - 6, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (kind === "pan") {
        ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x + 15, y - 6); ctx.lineTo(x + 28, y - 11); ctx.stroke();
      }
      ctx.fillStyle = active ? "#f97316" : color;
      ctx.beginPath(); ctx.arc(x, y - 6, 11, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawPrepStation(st, state, nearest) {
    const slot = state.prepSlots[st.prepIdx];
    const isHighlighted = nearest?.kind === "station" && nearest.station.id === st.id;
    const hidden = isStationLabelHidden(state, st);
    const revealed = isStationTemporarilyRevealed(state, st);
    const { x, y } = st;

    // Ground shadow
    ctx.fillStyle = "rgba(15, 23, 42, 0.32)";
    ctx.beginPath();
    ctx.ellipse(x, y + 24, 38, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isHighlighted || revealed) {
      ctx.strokeStyle = revealed ? "#38bdf8" : "#f6c332";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(x, y + 4, 44, 30, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    fillSurface("counter-cafe-front", x - 34, y - 16, 68, 40, 10, "#895e3e");
    fillSurface("counter-cafe-top", x - 34, y - 22, 68, 34, 10, "#e9c496");
    ctx.strokeStyle = hidden ? "#f59e0b" : INK;
    ctx.lineWidth = 3;
    roundRect(ctx, x - 34, y - 22, 68, 46, 10);
    ctx.stroke();

    drawPrepApparatus(st, Boolean(slot?.itemId));

    // Active food cooking / ready on the island!
    if (slot?.itemId) {
      drawFoodShape(x, y - 10, KITCHEN_ITEMS[slot.itemId], 0.85);
      if (!slot.ready) {
        ctx.fillStyle = "#0f172a";
        roundRect(ctx, x - 28, y - 38, 56, 9, 4);
        ctx.fill();
        ctx.fillStyle = "#f6c332";
        roundRect(ctx, x - 26, y - 36, 52 * slot.progress, 5, 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#22c55e";
        roundRect(ctx, x - 28, y - 42, 56, 16, 6);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        roundRect(ctx, x - 28, y - 42, 56, 16, 6);
        ctx.stroke();
        ctx.font = "800 9.5px QuestDisplay, system-ui, sans-serif";
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("READY!", x, y - 34);
      }
    }

    // Progressive Fade-Out: hide text pill once mastered (wordHits >= 2)!
    if (!hidden) {
      ctx.save();
      ctx.font = "900 11px QuestDisplay, system-ui, sans-serif";
      const tw = Math.max(66, ctx.measureText(st.label).width + 16);
      ctx.fillStyle = revealed ? "#bdeaff" : (isHighlighted ? "#f6c332" : "#fff3d4");
      roundRect(ctx, x - tw / 2, y + 13, tw, 20, 7);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundRect(ctx, x - tw / 2, y + 13, tw, 20, 7);
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(st.label, x, y + 23.5);
      ctx.restore();
    }
  }

  function drawStations(state, nearest) {
    const stations = getStationsForState(state);
    for (const st of stations) {
      if (st.id === "cauldron" || st.kind === "prep") continue;
      const isHighlighted = nearest?.kind === "station" && nearest.station.id === st.id;
      const hidden = isStationLabelHidden(state, st);
      const revealed = isStationTemporarilyRevealed(state, st);

      if (isHighlighted || revealed) {
        ctx.save();
        ctx.strokeStyle = revealed ? "#38bdf8" : "#f6c332";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(st.x, st.y, 35 + Math.sin(state.elapsedSec * 10) * 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      drawStationIcon(st, hidden);

      if (!hidden) {
        ctx.save();
        const label = st.label;
        const fontSize = label.length > 9 ? 9.5 : label.length > 7 ? 10.5 : 11.5;
        ctx.font = `800 ${fontSize}px QuestDisplay, system-ui, sans-serif`;
        const textW = Math.min(102, Math.max(58, ctx.measureText(label).width + 14));
        ctx.fillStyle = revealed ? "#0284c7" : (isHighlighted ? "#f6c332" : "#172033");
        roundRect(ctx, st.x - textW / 2, st.y + 10, textW, 19, 6);
        ctx.fill();
        ctx.strokeStyle = isHighlighted ? INK : (revealed ? "#bae6fd" : "#475569");
        ctx.lineWidth = 1.5;
        roundRect(ctx, st.x - textW / 2, st.y + 10, textW, 19, 6);
        ctx.stroke();
        ctx.fillStyle = isHighlighted && !revealed ? INK : "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, st.x, st.y + 19.5, textW - 8);
        ctx.restore();
      }
    }
  }

  function drawCauldron(state, nearest) {
    if (state.mode !== "lab") return;
    const { x, y } = CAULDRON_POS;
    const isHighlighted = nearest?.kind === "station" && nearest.station.id === "cauldron";

    ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
    ctx.beginPath();
    ctx.ellipse(x, y + 26, 44, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isHighlighted || state.cauldron.boomFlash > 0 || state.cauldron.brewFlash > 0) {
      ctx.strokeStyle = state.cauldron.boomFlash > 0 ? "#ee5e4d" : state.cauldron.brewFlash > 0 ? "#f6c332" : "#5bd39a";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(x, y + 6, 52, 34, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (!drawSprite("station-cauldron", x, y, 100, 92)) {
      ctx.fillStyle = state.cauldron.boomFlash > 0 ? "#dc2626" : "#1e293b";
      ctx.beginPath();
      ctx.ellipse(x, y + 6, 38, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.ellipse(x, y - 10, 35, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const liquidColor = state.cauldron.boomFlash > 0
        ? "#ef4444"
        : state.cauldron.brewFlash > 0
          ? "#fde047"
          : (state.cauldron.verb || state.cauldron.particle)
            ? "#34d399"
            : "#10b981";
      ctx.fillStyle = liquidColor;
      ctx.beginPath();
      ctx.ellipse(x, y - 10, 28, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let b = 0; b < 3; b++) {
        const phase = (state.elapsedSec * 2 + b * 0.33) % 1;
        const bx = x - 14 + b * 14 + Math.sin(state.elapsedSec * 4 + b) * 4;
        const by = y - 14 - phase * 24;
        ctx.fillStyle = `rgba(167, 243, 208, ${0.8 - phase * 0.7})`;
        ctx.beginPath();
        ctx.arc(bx, by, 4.5 - phase * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.save();
    const vTxt = state.cauldron.verb || "?";
    const pTxt = state.cauldron.particle || "?";
    const pillW = 172;
    const py = y - 48;
    ctx.fillStyle = "rgba(19, 28, 48, 0.94)";
    roundRect(ctx, x - pillW / 2, py, pillW, 24, 8);
    ctx.fill();
    ctx.strokeStyle = state.cauldron.verb || state.cauldron.particle ? "#5bd39a" : "#475569";
    ctx.lineWidth = 2;
    roundRect(ctx, x - pillW / 2, py, pillW, 24, 8);
    ctx.stroke();
    ctx.font = "800 10.5px QuestDisplay, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = state.cauldron.verb ? "#60a5fa" : "#94a3b8";
    ctx.fillText(vTxt, x - 46, py + 12.5, 68);
    ctx.fillStyle = "#f6c332";
    ctx.fillText("+", x, py + 12.5);
    ctx.fillStyle = state.cauldron.particle ? "#f0abfc" : "#94a3b8";
    ctx.fillText(pTxt, x + 46, py + 12.5, 68);
    ctx.restore();
  }

  function drawPuddles(state) {
    for (const pd of state.puddles) {
      const alpha = Math.min(1, pd.life / 2);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (drawSprite(pd.kind === "potion" ? "prop-potion-puddle" : "prop-puddle", pd.x, pd.y, pd.radius * 2.2, pd.radius * 1.38)) {
        ctx.restore();
        continue;
      }
      ctx.fillStyle = pd.kind === "potion" ? "#a855f7" : "#38bdf8";
      ctx.beginPath();
      ctx.ellipse(pd.x, pd.y, pd.radius + 3, pd.radius * 0.62, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath();
      ctx.ellipse(pd.x - 6, pd.y - 4, 9, 4, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(pd.x, pd.y, pd.radius + 3, pd.radius * 0.62, 0.15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = "800 9px QuestDisplay, system-ui, sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText("SLIP!", pd.x, pd.y + 3);
      ctx.restore();
    }
  }

  function drawRoamer(state) {
    const r = state.roamer;
    if (!r) return;
    const stride = getStride(r.charId);
    if (r.warnTimer > 0) {
      const blink = Math.sin(state.elapsedSec * 16) > 0;
      ctx.save();
      ctx.strokeStyle = blink ? "#f6c332" : "#ef4444";
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(138, r.y);
      ctx.lineTo(822, r.y);
      ctx.stroke();
      ctx.setLineDash([]);
      const badgeX = r.dir > 0 ? 168 : 792;
      ctx.fillStyle = "#f6c332";
      roundRect(ctx, badgeX - 44, r.y - 12, 88, 24, 7);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundRect(ctx, badgeX - 44, r.y - 12, 88, 24, 7);
      ctx.stroke();
      ctx.font = "800 10px QuestDisplay, system-ui, sans-serif";
      ctx.fillStyle = INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(r.dir > 0 ? `${r.charId.toUpperCase()} >>` : `<< ${r.charId.toUpperCase()}`, badgeX, r.y + 0.5);
      ctx.restore();
      return;
    }

    const entry = getImg(`hero-${r.charId}`);
    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.3)";
    ctx.beginPath();
    ctx.ellipse(r.x, r.y + 18, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    const bob = reduceMotion || stride?.ready ? 0 : Math.abs(Math.sin(state.elapsedSec * 14)) * 4;
    const height = HEROES_BY_ID[r.charId]?.isQuadruped ? 48 : 80;
    const cycle = state.elapsedSec * r.speed * 13.5 / (330 * Math.PI * 2);
    ctx.translate(r.x, r.y + 16 - bob);
    ctx.scale(r.dir, 1);
    drawCharacter(entry, stride, height, cycle);
    ctx.restore();
  }

  function drawCustomers(state, nearest, dark) {
    for (const slot of CUSTOMER_SLOTS) {
      const c = state.customers[slot.slot];
      const isTargeted = nearest?.kind === "customer" && nearest.slot === slot.slot;
      ctx.save();
      ctx.fillStyle = isTargeted ? "#f6c332" : (dark ? "#2e3c59" : "#fff8e7");
      roundRect(ctx, slot.x - 30, 114, 60, 12, 5);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundRect(ctx, slot.x - 30, 114, 60, 12, 5);
      ctx.stroke();
      ctx.restore();
      const bellLift = state.bellBounce?.[slot.slot] > 0
        ? Math.sin((state.bellBounce[slot.slot] / 0.55) * Math.PI) * 9
        : 0;
      const bellScale = state.bellBounce?.[slot.slot] > 0 ? 1.2 : 1.0;
      drawSprite("prop-bell", slot.x + 44, 104 - bellLift, 22 * bellScale, 19 * bellScale);
      if (c?.isVip) {
        drawSprite("prop-cloche", slot.x - 46, 103, 28, 17);
      }

      if (!c) continue;
      const slideIn = c.leaving ? 1 - (1 - c.leaveTimer / 0.65) : c.enterAnim;
      const bob = Math.sin(state.elapsedSec * 4 + slot.slot) * 2;
      const cx = slot.x;
      const cy = 88 + (1 - slideIn) * -18 + bob;

      ctx.save();
      ctx.globalAlpha = c.leaving ? Math.max(0.15, slideIn) : Math.min(1, 0.65 + slideIn * 0.35);

      const faceImg = getImg(`face-${c.char.id}`);
      const rad = 24;
      ctx.fillStyle = c.isVip ? "#fef08a" : "#ffffff";
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();

      if (faceImg?.ready) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, rad - 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(faceImg.img, cx - (rad - 2), cy - (rad - 2), (rad - 2) * 2, (rad - 2) * 2);
        ctx.restore();
      }
      ctx.strokeStyle = c.isVip ? "#f6c332" : (isTargeted ? "#3ec6e8" : INK);
      ctx.lineWidth = c.isVip || isTargeted ? 4 : 3;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = c.isVip ? "#f6c332" : "#172033";
      roundRect(ctx, cx - 34, cy + 16, 68, 16, 5);
      ctx.fill();
      ctx.font = "800 10px QuestDisplay, system-ui, sans-serif";
      ctx.fillStyle = c.isVip ? INK : "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(c.isVip ? `VIP ${c.char.name}` : c.char.name, cx, cy + 24.5);

      const ratio = Math.max(0, Math.min(1, c.patience / c.maxPatience));
      const barW = 72;
      ctx.fillStyle = "#1e293b";
      roundRect(ctx, cx - barW / 2, cy + 35, barW, 7, 3);
      ctx.fill();
      ctx.fillStyle = ratio > 0.5 ? "#22c55e" : ratio > 0.25 ? "#f59e0b" : "#ef4444";
      if (ratio > 0.02) {
        roundRect(ctx, cx - barW / 2 + 1, cy + 36, (barW - 2) * ratio, 5, 2);
        ctx.fill();
      }

      const displayMsg = c.reactTimer > 0 && c.reactText ? c.reactText : c.order.activePrompt;
      const bubbleW = 244;
      const isLongMsg = displayMsg.length > 34;
      ctx.font = isLongMsg ? "800 10px QuestText, system-ui, sans-serif" : "800 11px QuestText, system-ui, sans-serif";
      const lineH = isLongMsg ? 12 : 14;
      const lines = wrapLines(ctx, displayMsg, bubbleW - 16, 3);
      const bubbleH = 12 + lines.length * lineH;
      const bx = cx - bubbleW / 2;
      const by = Math.max(4, cy - rad - bubbleH - 4);

      ctx.fillStyle =
        c.reactTimer > 0 && c.reactTone === "bad"
          ? "#fef2f2"
          : c.reactTimer > 0 && c.reactTone === "ok"
            ? "#ecfdf5"
            : c.order.hasTwisted
              ? "#fef9c3"
              : c.order.isOrderedRecipe && !c.isVip
                ? "#eff6ff"
                : "#ffffff";
      roundRect(ctx, bx, by, bubbleW, bubbleH, 9);
      ctx.fill();
      ctx.strokeStyle =
        c.reactTimer > 0 && c.reactTone === "bad"
          ? "#dc2626"
          : c.isVip
            ? "#d97706"
            : c.order.isOrderedRecipe
              ? "#2563eb"
              : INK;
      ctx.lineWidth = 2.5;
      roundRect(ctx, bx, by, bubbleW, bubbleH, 9);
      ctx.stroke();

      ctx.fillStyle = INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      lines.forEach((ln, idx) => {
        ctx.fillText(ln, cx, by + 6 + idx * lineH);
      });

      ctx.restore();
    }
  }

  function drawHeldItem(state, hx, hy, facingSign) {
    const tray = state.player.tray;
    const hasAnything =
      state.mode === "lab"
        ? Boolean(tray.verb || tray.particle || tray.potion)
        : Boolean(tray.drink || tray.snack);
    if (!hasAnything) return;

    const tx = hx + facingSign * 26;
    const ty = hy - 14;

    ctx.save();
    if (!drawSprite("prop-tray", tx, ty + 7, 48, 23)) {
      ctx.fillStyle = state.mode === "lab" ? "#1e293b" : "#987145";
      ctx.beginPath();
      ctx.ellipse(tx, ty + 8, 23, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (state.mode === "cafe") {
      if (tray.drink) {
        drawFoodShape(tray.snack ? tx - 7 : tx, ty - 4, KITCHEN_ITEMS[tray.drink], 0.72);
        if (tray.prep || (tray.preps && tray.preps.length)) {
          const stepsDone = tray.preps?.length || 1;
          const ringX = tray.snack ? tx - 7 : tx;
          const ringY = ty - 4;
          // Golden sparkle ring (double emerald+gold halo when 2 sequential recipe steps are completed!)
          if (stepsDone >= 2) {
            ctx.strokeStyle = "#22c55e";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(ringX, ringY, 14.5, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ringX, ringY, 11.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      if (tray.snack) {
        drawFoodShape(tray.drink ? tx + 11 : tx, ty - 3, KITCHEN_ITEMS[tray.snack], 0.62);
      }
      const mods = Object.keys(tray.mods).filter((id) => tray.mods[id]);
      mods.slice(0, 3).forEach((id, i) => {
        drawFoodShape(tx + 14 - 14 * i, ty + 6, KITCHEN_ITEMS[id], 0.39);
      });
    } else if (tray.potion) {
      if (!drawSprite("item-potion-ready", tx, ty - 5, 28)) {
        ctx.fillStyle = tray.potion.color;
        ctx.beginPath();
        ctx.arc(tx, ty - 6, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    } else {
      if (tray.verb && !drawSprite("item-verb-flask", tray.particle ? tx - 9 : tx, ty - 5, 22)) {
        ctx.fillStyle = "#2563eb";
        roundRect(ctx, tx - 14, ty - 14, 14, 18, 4);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      if (tray.particle && !drawSprite("item-particle-crystal", tray.verb ? tx + 9 : tx, ty - 5, 22)) {
        ctx.fillStyle = "#c026d3";
        roundRect(ctx, tx + 1, ty - 14, 14, 18, 4);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    const tag = formatTrayLabel(tray, state.mode);
    ctx.font = "800 10px QuestDisplay, system-ui, sans-serif";
    const tw = Math.min(190, ctx.measureText(tag).width + 12);
    ctx.fillStyle = "#172033";
    roundRect(ctx, tx - tw / 2, ty + 14, tw, 16, 5);
    ctx.fill();
    ctx.fillStyle = "#f6c332";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tag, tx, ty + 22.5, tw - 6);
    ctx.restore();
  }

  function drawHero(state) {
    const p = state.player;
    const heroMeta = HEROES_BY_ID[state.heroId] || { ring: "#f6c332" };
    const sprite = getImg(`hero-${state.heroId}`);
    const stride = getStride(state.heroId);
    const targetH = heroMeta.noCycle ? 52 : 92;

    if (p.facingX > 0.18) lastFacingSign = 1;
    else if (p.facingX < -0.18) lastFacingSign = -1;

    const speed = Math.hypot(p.vx, p.vy);
    const moving = speed > 25 && p.slipTimer <= 0 && p.knockTimer <= 0;
    const cycle = moving ? p.walkCycle / (Math.PI * 2) : 0;
    const bounce = !stride?.ready && moving && !reduceMotion ? Math.abs(Math.sin(p.walkCycle)) * 4 : 0;
    let lean = 0;
    if (!reduceMotion) {
      if (p.slipTimer > 0) lean = Math.sin(state.elapsedSec * 28) * 0.45;
      else if (p.dashTimer > 0) lean = lastFacingSign * 0.19;
      else lean = Math.max(-0.14, Math.min(0.14, (p.vx / 340) * 0.11));
    }

    if (!reduceMotion) {
      for (const imgGhost of state.afterimages) {
        ctx.save();
        ctx.globalAlpha = 0.25 * (imgGhost.life / imgGhost.maxLife);
        ctx.translate(imgGhost.x, imgGhost.y + 18);
        ctx.scale(imgGhost.facingX < -0.1 ? -1 : 1, 1);
        drawCharacter(sprite, stride, targetH, cycle);
        ctx.restore();
      }
    }

    const shadowScale = 1 - Math.min(0.18, bounce * 0.02);
    ctx.save();
    ctx.strokeStyle = p.dashTimer > 0 || p.turboTimer > 0 ? "#3ec6e8" : (state.isFever ? "#f6c332" : heroMeta.ring);
    ctx.lineWidth = p.turboTimer > 0 || state.isFever ? 4 : 3;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 18, 25 + (p.turboTimer > 0 ? Math.sin(state.elapsedSec * 16) * 3 : 0), 11, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(15, 23, 42, 0.34)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 18, 20 * shadowScale, 8.5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(p.x, p.y + 18 - bounce);
    ctx.rotate(lean);
    ctx.scale(lastFacingSign, 1);

    if (!drawCharacter(sprite, stride, targetH, cycle)) {
      ctx.fillStyle = heroMeta.accent || "#e11d48";
      ctx.beginPath();
      ctx.arc(0, -34, 24, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    drawHeldItem(state, p.x, p.y - bounce, lastFacingSign);

    if (p.bubbleTimer > 0 && p.bubbleText) {
      ctx.save();
      ctx.font = "800 11px QuestDisplay, system-ui, sans-serif";
      const bw = Math.max(74, ctx.measureText(p.bubbleText).width + 18);
      const bx = Math.max(12, Math.min(WORLD_W - bw - 12, p.x - bw / 2));
      const by = Math.max(128, p.y - 96);
      ctx.fillStyle = p.bubbleTone === "bad" ? "#fee2e2" : p.bubbleTone === "warn" ? "#fef3c7" : "#ecfdf5";
      roundRect(ctx, bx, by, bw, 22, 8);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundRect(ctx, bx, by, bw, 22, 8);
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.bubbleText, bx + bw / 2, by + 11.5);
      ctx.restore();
    }
  }

  function drawNearestPrompt(state, nearest) {
    if (!nearest) return;
    let label = "";
    if (nearest.kind === "station") {
      const st = nearest.station;
      const hidden = isStationLabelHidden(state, st);
      if (st.id === "cauldron") {
        label = (state.player.tray.verb || state.player.tray.particle) ? "[E] Verser" : "Chaudron";
      } else if (st.kind === "prep") {
        const slot = state.prepSlots[st.prepIdx];
        if (slot?.ready) label = "[E] Prendre";
        else if (slot?.itemId) label = hidden ? "..." : `${st.label}...`;
        else label = hidden ? "[E]" : `[E] ${st.label}`;
      } else if (st.kind === "trash") {
        label = "[E] Poubelle";
      } else {
        label = hidden ? "[E]" : `[E] ${st.label}`;
      }
    } else if (nearest.kind === "customer") {
      label = `[E] Servir ${nearest.customer.char.name}`;
    }
    if (!label) return;

    ctx.save();
    ctx.font = "800 11px QuestDisplay, system-ui, sans-serif";
    const pw = ctx.measureText(label).width + 16;
    const px = Math.max(16, Math.min(WORLD_W - pw - 16, nearest.x - pw / 2));
    const py = Math.max(126, nearest.y - 44);
    ctx.fillStyle = "#f6c332";
    roundRect(ctx, px, py, pw, 22, 7);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    roundRect(ctx, px, py, pw, 22, 7);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, px + pw / 2, py + 11.5);
    ctx.restore();
  }

  function drawParticlesAndText(state) {
    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (const ft of state.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, (ft.life / ft.maxLife) * 1.4));
      ctx.font = `800 ${ft.size}px QuestDisplay, system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function draw(state, theme = "light") {
    if (preloadedStage < 0) {
      for (const id of Object.keys(HEROES_BY_ID)) {
        getImg(`hero-${id}`);
        getImg(`face-${id}`);
      }
    }
    if (state.mode === "cafe" && preloadedStage !== state.stageIndex) {
      const next = getStageForRun(state.mode, state.stageIndex + 1);
      for (const key of kitchenArt(next)) getImg(key);
    }
    preloadedStage = state.stageIndex;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(240, rect.width || canvas.clientWidth || 640);
    const cssH = Math.max(180, rect.height || canvas.clientHeight || 360);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const dark = theme === "dark";
    const cam = computeCamera(cssW, cssH, state);
    const nearest = getNearestInteractTarget(state, 78);

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = dark ? "#080d18" : "#3a2920";
    ctx.fillRect(0, 0, cssW, cssH);

    let sx = 0;
    let sy = 0;
    if (state.shakeTimer > 0) {
      const amp = state.shakeStrength * (state.shakeTimer / 0.35);
      sx = (Math.random() - 0.5) * 2 * amp;
      sy = (Math.random() - 0.5) * 2 * amp;
    }

    ctx.translate(cam.offsetX + sx, cam.offsetY + sy);
    ctx.scale(cam.scale, cam.scale);

    drawArenaFloor(state, dark);
    drawPuddles(state);
    drawStations(state, nearest);

    const depthDrawables = [];
    if (state.mode === "lab") {
      depthDrawables.push({ y: CAULDRON_POS.y, draw: () => drawCauldron(state, nearest) });
    } else {
      for (const st of state.stations) {
        if (st.kind === "prep") {
          depthDrawables.push({ y: st.y, draw: () => drawPrepStation(st, state, nearest) });
        }
      }
    }
    if (state.roamer) {
      depthDrawables.push({ y: state.roamer.y, draw: () => drawRoamer(state) });
    }
    depthDrawables.push({ y: state.player.y, draw: () => drawHero(state) });
    depthDrawables.sort((a, b) => a.y - b.y);
    for (const d of depthDrawables) d.draw();

    drawCustomers(state, nearest, dark);
    drawNearestPrompt(state, nearest);
    drawParticlesAndText(state);

    ctx.restore();

    // Keep the bottom row of station labels visible when the mobile camera is zoomed in.
    if (!cam.isNarrow && state.activeStage?.titleFr) {
      ctx.save();
      ctx.scale(dpr, dpr);
      const badgeText = state.activeStage.titleFr;
      ctx.font = "800 10px QuestDisplay, system-ui, sans-serif";
      const bw = Math.min(cssW - 16, ctx.measureText(badgeText).width + 16);
      ctx.fillStyle = "rgba(23, 32, 51, 0.88)";
      roundRect(ctx, 8, cssH - 26, bw, 20, 6);
      ctx.fill();
      ctx.fillStyle = "#f6c332";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeText, 16, cssH - 15.5, bw - 14);
      ctx.restore();
    }

    // Off-screen customer arrows on narrow mobile
    if (cam.isNarrow) {
      const viewLeft = cameraX - cam.visibleW / 2;
      const viewRight = cameraX + cam.visibleW / 2;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.font = "800 10px QuestDisplay, system-ui, sans-serif";
      for (const slot of CUSTOMER_SLOTS) {
        const c = state.customers[slot.slot];
        if (!c || c.leaving) continue;
        if (slot.x < viewLeft + 24) {
          ctx.fillStyle = c.isVip ? "#f6c332" : "#172033";
          roundRect(ctx, 6, 10 + slot.slot * 24, 68, 20, 6);
          ctx.fill();
          ctx.fillStyle = c.isVip ? INK : "#ffffff";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(`< ${c.char.name}`, 12, 20.5 + slot.slot * 24);
        } else if (slot.x > viewRight - 24) {
          ctx.fillStyle = c.isVip ? "#f6c332" : "#172033";
          roundRect(ctx, cssW - 74, 10 + slot.slot * 24, 68, 20, 6);
          ctx.fill();
          ctx.fillStyle = c.isVip ? INK : "#ffffff";
          ctx.textAlign = "right";
          ctx.textBaseline = "middle";
          ctx.fillText(`${c.char.name} >`, cssW - 12, 20.5 + slot.slot * 24);
        }
      }
      ctx.restore();
    }

    return { cam, nearest };
  }

  return { draw, preload, screenToWorld };
}


/* === main.mjs === */
/**
 * Main UI controller & 60 FPS loop for Brewmaster: The Quest Kitchen & Lab.
 * - Single continuous A1 -> B2+ Overcooked progression (no 12-level clutter, zero global timer)
 * - Strict zero-layout-shift play layout (fixed-height order bar + floating in-canvas banners)
 * - Coherent French UI / 100% English in-game commands + clickable instant French word glosses
 */
const PROFILE_KEY = "eq-brewmaster-profile-v4";
const BREWMASTER_SITE_CHANNEL = "englishquest-brewmaster-v1";
const TOTAL_KITCHEN_WORDS = getLexiconCount();

const GLOSS_KEYS = Object.keys(CLICKABLE_GLOSSARY).sort((a, b) => b.length - a.length);
const GLOSS_REGEX = new RegExp(
  `\\b(${GLOSS_KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`,
  "gi"
);

function loadProfile(storageKey) {
  const fallback = {
    theme: "light",
    heroId: "maya",
    mode: "cafe",
    cefr: "A1",
    bestScoreByMode: {},
    bestPalierByMode: {},
    masteredWords: [],
    wordHits: {},
    discoveredPotions: [],
    missedRecipes: [],
    touchPadForced: null,
  };
  if (!storageKey) return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      ...parsed,
      bestScoreByMode: parsed.bestScoreByMode && typeof parsed.bestScoreByMode === "object" ? parsed.bestScoreByMode : {},
      bestPalierByMode: parsed.bestPalierByMode && typeof parsed.bestPalierByMode === "object" ? parsed.bestPalierByMode : {},
      masteredWords: Array.isArray(parsed.masteredWords) ? parsed.masteredWords : [],
      wordHits: parsed.wordHits && typeof parsed.wordHits === "object" ? parsed.wordHits : {},
      discoveredPotions: Array.isArray(parsed.discoveredPotions) ? parsed.discoveredPotions : [],
      missedRecipes: Array.isArray(parsed.missedRecipes) ? parsed.missedRecipes : [],
    };
  } catch {
    return fallback;
  }
}

function saveProfile(profile, storageKey) {
  if (!storageKey) return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(profile));
  } catch {}
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderGlossableText(text) {
  const s = String(text ?? "");
  let out = "";
  let last = 0;
  GLOSS_REGEX.lastIndex = 0;
  let m;
  while ((m = GLOSS_REGEX.exec(s)) !== null) {
    if (m.index > last) out += esc(s.slice(last, m.index));
    const matched = m[0];
    const def = CLICKABLE_GLOSSARY[matched.toLowerCase()];
    if (def) {
      out += `<button type="button" class="bm-gloss-word" data-gword="${esc(matched)}" data-gdef="${esc(def)}">${esc(matched)}</button>`;
    } else {
      out += esc(matched);
    }
    last = m.index + matched.length;
  }
  if (last < s.length) out += esc(s.slice(last));
  return out;
}

function artUrl(key) {
  const map = window.__BREWMASTER_ART__ || {};
  return map[key] || "";
}

function lexiconArt(key) {
  const src = artUrl(key);
  return src ? `<img class="bm-recipe-art" src="${esc(src)}" alt="" width="45" height="45" loading="lazy" decoding="async" />` : "";
}

function svgIcon(kind, filled = false) {
  switch (kind) {
    case "heart":
      return `<svg viewBox="0 0 24 24" width="16" height="16" fill="${filled ? "#e11d48" : "none"}" stroke="${filled ? "#9f1239" : "currentColor"}" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-4.35-9.33-8.36C.7 9.25 2.4 5 6.3 5c2.1 0 3.6 1.15 4.7 2.5C12.1 6.15 13.6 5 15.7 5c3.9 0 5.6 4.25 3.63 7.64C19 16.65 12 21 12 21z"/></svg>`;
    case "sun":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`;
    case "moon":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    case "sound-on":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
    case "sound-off":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
    case "pause":
      return `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
    case "play":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
    case "gamepad":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="4"/></svg>`;
    default:
      return "";
  }
}

function renderHeartsInline(lives, max = 3) {
  let out = "";
  for (let i = 1; i <= max; i++) out += svgIcon("heart", i <= lives);
  return `<span class="bm-heart-row" aria-label="${lives} cœurs sur ${max}">${out}</span>`;
}

function mountApp(rootEl) {
  const embedded = window.parent !== window && new URLSearchParams(location.search).get("embed") === "1";
  let profileKey = embedded ? null : PROFILE_KEY;
  let profile = loadProfile(profileKey);
  let site = null;
  let opening = null;
  let liveRun = null;
  let receipt = null;
  let launchError = "";
  let ticks = 0;
  let controls = { x: 0, y: 0 };
  let screen = "lobby"; // lobby | play | summary
  let state = null;
  let renderer = null;
  let artworkLoading = false;
  let rafId = 0;
  let lastTs = 0;
  let grimoireOpen = false;
  let grimoireTab = "cooking";

  const keysDown = new Set();
  const joy = { active: false, pointerId: null, dx: 0, dy: 0, baseX: 0, baseY: 0 };

  function applyTheme() {
    if (embedded) {
      profile.theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      return;
    }
    document.documentElement.setAttribute("data-theme", profile.theme === "dark" ? "dark" : "light");
  }
  applyTheme();

  function postGame(type, fields = {}) {
    if (embedded) window.parent.postMessage({ channel: BREWMASTER_SITE_CHANNEL, type, ...fields }, location.origin);
  }

  function playableHeroes() {
    const ids = embedded ? site?.heroIds ?? [] : BREWMASTER_STARTERS;
    return HEROES.filter(({ id }) => ids.includes(id));
  }

  function selectedHero(heroes = playableHeroes()) {
    return heroes.find(({ id }) => id === profile.heroId) ?? heroes[0];
  }

  function launchStatus() {
    const pending = embedded && (!site || opening);
    return pending ? "Ouverture de l’atelier…" : launchError;
  }

  function syncLaunchStatus() {
    const status = rootEl.querySelector("#bm-site-status");
    const text = launchStatus();
    if (status) {
      status.textContent = text;
      status.hidden = !text;
    }
    const canStart = Boolean(selectedHero()) && !opening;
    for (const button of rootEl.querySelectorAll("[data-start]")) button.disabled = !canStart;
  }

  function leaveSiteRun() {
    if (opening) {
      window.clearTimeout(opening.timer);
      postGame("abandon", { runId: opening.id });
      opening = null;
    }
    if (liveRun && screen === "play") postGame("abandon", { runId: liveRun.id });
    liveRun = null;
    launchError = "";
  }

  function returnToSetup() {
    playSfx("click");
    stopLoop();
    leaveSiteRun();
    screen = "lobby";
    renderLobby();
    rootEl.querySelector("[data-start]")?.focus();
  }

  function isTouchEnvironment() {
    if (profile.touchPadForced !== null) return profile.touchPadForced;
    const coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    return window.innerWidth <= 860 || coarse;
  }

  function renderHeader(inPlay = false) {
    const dark = profile.theme === "dark";
    const muted = isMuted();
    const pauseLabel = state?.phase === "paused" ? "Reprendre" : "Pause";
    return `
      <header class="bm-mast">
        <div class="bm-brand">
          <button type="button" class="bm-logo-btn" id="btn-home" title="Retour au menu">
            <span class="bm-badge-mark">EQ</span>
            <span class="bm-brand-text">
              <strong class="bm-wordmark">${screen === "lobby" ? "English Quest" : "Brewmaster"}</strong>
              ${screen === "lobby" ? "" : '<span class="bm-edition">The Quest Café &amp; Lab</span>'}
            </span>
          </button>
        </div>
        <nav class="bm-nav" aria-label="Outils du jeu">
          ${inPlay ? `
            <button type="button" class="bm-chip-btn" id="btn-toggle-pad" title="Afficher ou masquer le pad tactile">
              ${svgIcon("gamepad")}
              <span class="bm-hide-xs">Pad</span>
            </button>
            <button type="button" class="bm-chip-btn" id="btn-pause" aria-label="${pauseLabel}" aria-controls="bm-pause-overlay">
              ${svgIcon("pause")}
              <span class="bm-hide-xs">${pauseLabel}</span>
            </button>
          ` : ""}
          <button type="button" class="bm-chip-btn" id="btn-grimoire" aria-label="Lexique et grimoire">
            <img class="bm-nav-art" src="${esc(artUrl("prop-book"))}" alt="" width="22" height="18" />
            <span>Lexique</span>
          </button>
          ${embedded ? "" : `<button type="button" class="bm-chip-btn" id="btn-theme" aria-label="Changer de thème">
            ${svgIcon(dark ? "sun" : "moon")}
            <span class="bm-hide-xs">${dark ? "Clair" : "Sombre"}</span>
          </button>`}
          <button type="button" class="bm-chip-btn" id="btn-mute" aria-label="Activer ou couper le son">
            ${svgIcon(muted ? "sound-off" : "sound-on")}
            <span class="bm-hide-xs">${muted ? "Muet" : "Son"}</span>
          </button>
        </nav>
      </header>
    `;
  }

  function renderLobby() {
    const heroList = playableHeroes();
    const activeHero = selectedHero(heroList);
    const activeLevel = CEFR_OPTIONS.find((level) => level.id === profile.cefr) || CEFR_OPTIONS[0];
    const alchemy = profile.mode === "lab";
    const chefRank = getChefRank(profile.masteredWords.length);
    const bestScore = profile.bestScoreByMode[profile.mode] || 0;
    const bestPalier = profile.bestPalierByMode[profile.mode] || 0;
    const memorizedCount = Object.values(profile.wordHits).filter((n) => n >= FADE_OUT_THRESHOLD).length;
    const rulesOpen = rootEl.querySelector(".bm-rules")?.open;
    const goal = "Déchiffre les commandes en anglais, cours d’un poste à l’autre et sers tes clients.";
    const rulesContent = `
        <p>${alchemy
          ? "Lis l’indice en anglais, prends les bons éléments et mélange-les au chaudron. Apporte la potion au client."
          : "Lis le ticket, récupère les ingrédients et prépare le plat demandé. Clique sur un mot du ticket pour le traduire. Après deux réussites, l’image seule te sert d’indice au poste."}</p>
        <div class="bm-controls-pills">
          <span><strong>ZQSD / Flèches</strong> se déplacer</span>
          <span><strong>Espace / Maj</strong> accélérer</span>
          <span><strong>E / Entrée / Clic</strong> prendre, préparer, servir</span>
          <span><strong>Tactile</strong> joystick et boutons à l’écran</span>
        </div>`;
    const rules = embedded ? `
      <dialog id="bm-launch-rules" class="launch-dialog" aria-labelledby="bm-launch-rules-title">
        <header class="launch-dialog-head">
          <h2 id="bm-launch-rules-title">Règles du jeu</h2>
          <form method="dialog"><button type="submit" class="launch-action" autofocus>Fermer</button></form>
        </header>
        <div class="launch-dialog-body">${rulesContent}</div>
      </dialog>` : `
      <details class="bm-rules" ${rulesOpen ? "open" : ""}>
        <summary>Comment jouer</summary>
        ${rulesContent}
      </details>`;
    const launchStatus = `<p class="bm-site-status" id="bm-site-status" role="status" hidden></p>`;

    const workshops = `
      <div class="bm-pillar-row" role="group" aria-labelledby="bm-workshop-title">
        <button type="button" class="bm-mode-btn ${!alchemy ? "is-active" : ""}" data-mode="cafe" aria-pressed="${!alchemy}">
          <img class="bm-mode-art" src="${esc(artUrl("bg-quays"))}" alt="" />
          <span class="bm-mode-body">
            ${embedded ? "" : `<img src="${esc(artUrl("item-tea"))}" alt="" />`}
            <span><strong>Cuisine des héros</strong><small>Prépare les commandes</small></span>
          </span>
        </button>
        <button type="button" class="bm-mode-btn ${alchemy ? "is-active" : ""}" data-mode="lab" aria-pressed="${alchemy}">
          <img class="bm-mode-art" src="${esc(artUrl("bg-lab"))}" alt="" />
          <span class="bm-mode-body">
            ${embedded ? "" : `<img src="${esc(artUrl("item-potion-ready"))}" alt="" />`}
            <span><strong>Alambic des potions</strong><small>Assemble les formules</small></span>
          </span>
        </button>
      </div>`;
    const levelPicker = `
      <div class="bm-start-level">
        ${embedded ? `<div class="launch-level-heading">
          <h3 id="bm-level-title">Choisis ton niveau d’anglais</h3>
          <span class="launch-selection">Palier ${getStartStageIdxForCefr(profile.mode, activeLevel.id) + 1}</span>
        </div>` : `<h3 id="bm-level-title">Niveau de départ</h3>`}
        <div class="bm-pill-group" role="group" aria-labelledby="bm-level-title">
          ${CEFR_OPTIONS.map((c) => `
            <button type="button" class="bm-pill ${activeLevel.id === c.id ? "is-active" : ""}" data-cefr="${esc(c.id)}" title="Démarrer au palier ${getStartStageIdxForCefr(profile.mode, c.id) + 1}" aria-pressed="${activeLevel.id === c.id}">
              ${esc(c.label)}
            </button>
          `).join("")}
        </div>
      </div>`;
    const workshopDescription = `
      <p class="bm-level-desc">
        ${alchemy
          ? "Combine des mots, des verbes et des affixes pour préparer tes potions."
          : "Seize paliers, du café du QG à la haute cuisine. À chaque palier, de nouveaux mots et gestes."}
      </p>`;
    const cast = `
      <section class="bm-card" aria-labelledby="bm-cast-title">
        <div class="bm-card-head"><h2 id="bm-cast-title">Personnage</h2></div>
        ${activeHero ? `<div class="bm-cast">
          <figure class="bm-hero-spotlight">
            <div class="bm-hero-plinth">
              <img class="bm-hero-preview" src="${esc(artUrl("hero-" + activeHero.id))}" alt="" />
            </div>
            <figcaption class="bm-spotlight-tag">
              <strong>${esc(activeHero.name)}</strong><small>${esc(activeHero.roleFr)}</small>
            </figcaption>
          </figure>
          <div id="bm-hero-grid" class="bm-hero-grid" role="group" aria-labelledby="bm-cast-title">
            ${heroList.map((h) => `
              <button type="button" class="bm-hero-tile ${activeHero.id === h.id ? "is-active" : ""}" data-hero="${esc(h.id)}" aria-pressed="${activeHero.id === h.id}" title="${esc(h.roleFr)}">
                <img src="${esc(artUrl("hero-" + h.id))}" alt="" />
                <strong>${esc(h.name)}</strong>
              </button>
            `).join("")}
          </div>
        </div>` : `<p role="status">${!site ? "Chargement de ta collection…" : "Aucun personnage disponible."}</p>`}
      </section>`;

    rootEl.innerHTML = `
      <div class="bm-shell bm-shell-lobby">
        ${renderHeader(false)}
        <main class="bm-lobby">
          ${embedded ? `<section class="launch-panel launch-layout" id="bm-setup" aria-labelledby="bm-goal">
            <div class="launch-brief">
              <div class="launch-intro"><h2 id="bm-goal">But du jeu</h2><p>${goal}</p></div>
              <section class="launch-settings" aria-labelledby="bm-workshop-title">
                <h3 id="bm-workshop-title" class="launch-label">Choisis ton atelier</h3>
                ${workshops}
                ${workshopDescription}
              </section>
              <div class="launch-tools">
                <button type="button" class="launch-action" id="bm-rules-open" aria-haspopup="dialog" aria-controls="bm-launch-rules">Règles du jeu</button>
              </div>
            </div>
            <section class="launch-ready" aria-label="Ta partie">
              <h2>Ta partie</h2>
              ${levelPicker}
              ${cast}
              <button type="button" class="launch-play" id="btn-start" data-start>Jouer</button>
              ${launchStatus}
            </section>
            ${rules}
          </section>` : `<section class="bm-hero-panel" aria-labelledby="bm-title">
            <div class="bm-hero-copy">
              <p class="bm-hero-subtitle">The Quest Café &amp; Lab</p>
              <h1 id="bm-title">Brewmaster</h1>
              <p class="bm-lead">${goal}</p>
              <div class="bm-hero-actions">
                <button type="button" class="bm-primary-btn" id="btn-start" data-start>
                  ${svgIcon("play")} <span>Jouer · ${esc(activeLevel.label)}</span>
                </button>
              </div>
              ${launchStatus}
            </div>
            <div class="bm-hero-art-card">
              <img class="bm-cover-bg" src="${esc(artUrl("cover"))}" alt="Maya, Sam et Ollie au comptoir du café du port" fetchpriority="high" />
            </div>
          </section>
          <div class="bm-config-grid" id="bm-setup">
            <section class="bm-card" aria-labelledby="bm-workshop-title">
              <h2 id="bm-workshop-title">Atelier</h2>
              ${workshops}
              <div class="bm-sub-row">${levelPicker}${workshopDescription}</div>
            </section>
            ${cast}
          </div>
          <div class="bm-lobby-bottom">
            ${rules}
            <button type="button" class="bm-primary-btn" id="btn-start-config" data-start>
              ${svgIcon("play")} <span>Jouer avec ${esc(activeHero?.name)}</span>
            </button>
          </div>`}

          ${profile.masteredWords.length || memorizedCount || bestScore > 0 ? `
            <section class="bm-career-strip" aria-label="Progression">
              <div class="bm-career-pill"><strong>${esc(chefRank.title)}</strong></div>
              <div class="bm-career-pill"><strong>${profile.masteredWords.length} / ${TOTAL_KITCHEN_WORDS}</strong> mots pratiqués</div>
              <div class="bm-career-pill"><strong>${memorizedCount}</strong> postes en image seule</div>
              ${bestScore > 0 ? `<div class="bm-career-pill">Record <strong>${bestScore} pts</strong> · Palier ${bestPalier}</div>` : ""}
            </section>
          ` : ""}
        </main>
      </div>
      ${renderGrimoireModal()}
    `;

    bindCommonEvents();
    rootEl.querySelector("#bm-rules-open")?.addEventListener("click", () => rootEl.querySelector("#bm-launch-rules").showModal());
    syncLaunchStatus();
    for (const [attribute, property] of [["data-mode", "mode"], ["data-cefr", "cefr"], ["data-hero", "heroId"]]) {
      for (const button of rootEl.querySelectorAll(`[${attribute}]`)) {
        button.addEventListener("click", () => {
          playSfx("click");
          const value = button.getAttribute(attribute);
          profile[property] = value;
          saveProfile(profile, profileKey);
          renderLobby();
          rootEl.querySelector(`[${attribute}="${value}"]`)?.focus({ preventScroll: true });
        });
      }
    }
    for (const button of rootEl.querySelectorAll("[data-start]")) {
      button.addEventListener("click", () => {
        playSfx("click");
        startShift();
      });
    }
  }

  function startShift(overrideOpts = null) {
    if (embedded && (!site || opening)) return;
    if (overrideOpts) {
      Object.assign(profile, overrideOpts);
    }
    const hero = selectedHero();
    if (!hero) return;
    profile.heroId = hero.id;
    saveProfile(profile, profileKey);
    const selection = {
      mode: profile.mode === "lab" ? "lab" : "cafe",
      cefr: CEFR_OPTIONS.find(({ id }) => id === profile.cefr)?.id ?? "A1",
      heroId: hero.id,
    };
    if (!embedded) {
      openShift(selection, Date.now());
      return;
    }

    leaveSiteRun();
    const id = crypto.randomUUID();
    opening = { id, selection, timer: window.setTimeout(() => {
      if (opening?.id !== id) return;
      postGame("abandon", { runId: id });
      opening = null;
      launchError = "L’atelier tarde à s’ouvrir. Tu peux réessayer.";
      syncLaunchStatus();
    }, 16000) };
    postGame("begin", { runId: id, ...selection });
    syncLaunchStatus();
  }

  function openShift(selection, seed) {
    stopLoop();
    ticks = 0;
    controls = { x: 0, y: 0 };
    receipt = null;
    state = createGameState({
      ...selection,
      masteredWords: profile.masteredWords,
      wordHits: profile.wordHits,
      discoveredPotions: profile.discoveredPotions,
      missedRecipes: site?.mode === "account" ? [] : profile.missedRecipes,
      seed,
    });
    screen = "play";
    artworkLoading = true;
    joy.active = false;
    joy.dx = 0;
    joy.dy = 0;
    keysDown.clear();
    lastOrderSignature = "";
    lastBannerSignature = "";
    lastLivesSignature = "";
    renderPlayShell();
    window.scrollTo(0, 0);
    showShiftWhenReady(state, renderer);
  }

  async function showShiftWhenReady(shift, shiftRenderer) {
    let timer;
    await Promise.race([
      shiftRenderer.preload(shift),
      new Promise((resolve) => { timer = window.setTimeout(resolve, 2200); }),
    ]);
    window.clearTimeout(timer);
    if (screen !== "play" || state !== shift || renderer !== shiftRenderer) return;
    artworkLoading = false;
    rootEl.querySelector("#bm-art-loading").hidden = true;
    startLoop();
  }

  function renderPlayShell() {
    const showPad = isTouchEnvironment();
    const title = state.mode === "lab" ? "L'Alambic des Potions" : "Le Comptoir des Héros";

    rootEl.innerHTML = `
      <div class="bm-shell bm-shell-play">
        ${renderHeader(true)}
        <section class="bm-hud" aria-label="Tableau de bord">
          <div class="bm-hud-item">
            <span class="bm-hud-lbl">Palier / Objectif</span>
            <strong class="bm-hud-val" id="hud-goal">P1 · 0/4</strong>
          </div>
          <div class="bm-hud-item">
            <span class="bm-hud-lbl">Réputation</span>
            <strong class="bm-hud-val" id="hud-lives"></strong>
          </div>
          <div class="bm-hud-item">
            <span class="bm-hud-lbl">Score &amp; Série</span>
            <strong class="bm-hud-val" id="hud-score">0</strong>
          </div>
          <div class="bm-hud-item bm-hud-held">
            <span class="bm-hud-lbl">En main</span>
            <strong class="bm-hud-val" id="hud-held">Plateau vide</strong>
          </div>
        </section>

        <!-- STRICT FIXED-HEIGHT ORDER STRIP (Zero vertical canvas bounce!) -->
        <section class="bm-orders-strip" id="bm-orders-strip" aria-live="polite"></section>

        <section class="bm-stage-wrap">
          <div class="bm-canvas-frame">
            <canvas id="game-canvas" aria-label="${esc(title)}"></canvas>
            <div class="bm-art-loading" id="bm-art-loading" role="status">Ouverture de l’atelier…</div>
            <!-- Floating overlay banner INSIDE canvas frame -> ZERO layout shift! -->
            <div class="bm-canvas-toast" id="bm-banner" hidden></div>
            <div class="bm-pause-overlay" id="bm-pause-overlay" hidden>
              <div class="bm-pause-card">
                <h2>Partie en pause</h2>
                <p>${esc(state.activeStage?.titleFr || title)}</p>
                <div class="bm-pause-actions">
                  <button type="button" class="bm-primary-btn" id="btn-resume">Reprendre</button>
                  <button type="button" class="bm-chip-btn" id="btn-restart">Recommencer</button>
                  <button type="button" class="bm-chip-btn" id="btn-end-now">Terminer &amp; voir le bilan</button>
                  <button type="button" class="bm-chip-btn" id="btn-quit">Quitter au menu</button>
                </div>
                <p class="bm-site-status" id="bm-site-status" role="status" hidden></p>
              </div>
            </div>
          </div>

          <div class="bm-touch-pad" id="bm-touch-pad" ${showPad ? "" : "hidden"}>
            <div class="bm-joy-zone" id="bm-joy-zone" aria-label="Joystick virtuel">
              <div class="bm-joy-ring">
                <div class="bm-joy-knob" id="bm-joy-knob"></div>
              </div>
              <span class="bm-joy-hint">BOUGER</span>
            </div>
            <div class="bm-touch-actions">
              <button type="button" class="bm-touch-btn bm-touch-act" id="btn-touch-act">AGIR</button>
              <button type="button" class="bm-touch-btn bm-touch-dash" id="btn-touch-dash">DASH</button>
            </div>
          </div>
        </section>
      </div>
      ${renderGrimoireModal()}
    `;

    const canvas = rootEl.querySelector("#game-canvas");
    renderer = createBrewRenderer(canvas, window.__BREWMASTER_ART__ || {});

    bindCommonEvents();
    bindPlayEvents(canvas);
    syncPlayDom();
  }

  function bindPlayEvents(canvas) {
    rootEl.querySelector("#btn-pause")?.addEventListener("click", () => togglePause());
    rootEl.querySelector("#btn-resume")?.addEventListener("click", () => togglePause(false));
    rootEl.querySelector("#btn-restart")?.addEventListener("click", () => {
      playSfx("click");
      startShift();
    });
    rootEl.querySelector("#btn-end-now")?.addEventListener("click", () => {
      playSfx("click");
      if (state) {
        state.phase = "ended";
        state.outcome = "finished";
        finishShift();
      }
    });
    rootEl.querySelector("#btn-quit")?.addEventListener("click", returnToSetup);
    rootEl.querySelector("#btn-toggle-pad")?.addEventListener("click", () => {
      playSfx("click");
      const current = isTouchEnvironment();
      profile.touchPadForced = !current;
      saveProfile(profile, profileKey);
      const pad = rootEl.querySelector("#bm-touch-pad");
      if (pad) pad.hidden = !profile.touchPadForced;
    });

    // Clickable instant French glossary (with matching ChatGPT illustration!)
    rootEl.querySelector("#bm-orders-strip")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".bm-gloss-word");
      if (!btn || !state) return;
      playSfx("click");
      const low = String(btn.dataset.gword || "").toLowerCase();
      const itemMatch = Object.values(KITCHEN_ITEMS).find((it) => it.id === low || it.label.toLowerCase() === low || it.short.toLowerCase() === low);
      const prepMatch = Object.values(PREP_VERBS).find((pv) => pv.id === low || pv.label.toLowerCase() === low || pv.past.toLowerCase() === low);
      const tasteMatch = TASTE_CONCEPTS[low];
      const iconKey = tasteMatch
        ? `taste-${tasteMatch.id}`
        : itemMatch
          ? `item-${itemMatch.id}`
          : prepMatch
            ? (artUrl(`action-${prepMatch.id}`) ? `action-${prepMatch.id}` : `prep-${prepMatch.kind}`)
            : "";
      state.banner = {
        tone: "gloss",
        iconKey,
        title: `Traduction : « ${btn.dataset.gword} »`,
        detail: btn.dataset.gdef,
        timer: 3.4,
      };
      syncPlayDom();
    });

    canvas.addEventListener("pointerdown", (e) => {
      if (artworkLoading || !state || state.phase !== "playing" || !renderer) return;
      const world = renderer.screenToWorld(e.clientX, e.clientY, state);

      for (const slot of CUSTOMER_SLOTS) {
        const c = state.customers[slot.slot];
        if (!c || c.leaving) continue;
        if (Math.hypot(world.x - slot.x, world.y - slot.y) <= 58 || Math.hypot(world.x - slot.ax, world.y - slot.ay) <= 50) {
          if (Math.hypot(state.player.x - slot.ax, state.player.y - slot.ay) <= 130) {
            playCommand(BREWMASTER_COMMAND.serve, slot.slot);
            syncPlayDom();
            return;
          }
        }
      }

      for (const st of getStationsForState(state)) {
        if (Math.hypot(world.x - st.x, world.y - st.y) <= 48) {
          if (Math.hypot(state.player.x - st.ax, state.player.y - st.ay) <= 130) {
            playCommand(BREWMASTER_COMMAND.station, st.id);
            syncPlayDom();
            return;
          }
        }
      }

      playCommand(BREWMASTER_COMMAND.act);
      syncPlayDom();
    });

    const joyZone = rootEl.querySelector("#bm-joy-zone");
    const joyKnob = rootEl.querySelector("#bm-joy-knob");
    const maxR = 40;

    function updateJoy(clientX, clientY) {
      let dx = clientX - joy.baseX;
      let dy = clientY - joy.baseY;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      joy.dx = Math.abs(dx) < 6 ? 0 : dx / maxR;
      joy.dy = Math.abs(dy) < 6 ? 0 : dy / maxR;
      if (joyKnob) joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    }

    function resetJoy() {
      joy.active = false;
      joy.pointerId = null;
      joy.dx = 0;
      joy.dy = 0;
      if (joyKnob) joyKnob.style.transform = "translate(0px, 0px)";
    }

    if (joyZone) {
      joyZone.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const rect = joyZone.getBoundingClientRect();
        joy.active = true;
        joy.pointerId = e.pointerId;
        joy.baseX = rect.left + rect.width / 2;
        joy.baseY = rect.top + rect.height / 2;
        joyZone.setPointerCapture?.(e.pointerId);
        updateJoy(e.clientX, e.clientY);
      });
      joyZone.addEventListener("pointermove", (e) => {
        if (!joy.active || e.pointerId !== joy.pointerId) return;
        updateJoy(e.clientX, e.clientY);
      });
      joyZone.addEventListener("pointerup", resetJoy);
      joyZone.addEventListener("pointercancel", resetJoy);
    }

    rootEl.querySelector("#btn-touch-act")?.addEventListener("click", () => {
      playCommand(BREWMASTER_COMMAND.act);
      syncPlayDom();
    });

    rootEl.querySelector("#btn-touch-dash")?.addEventListener("click", () => {
      playCommand(BREWMASTER_COMMAND.dash);
    });
  }

  function rememberControl(type, ...values) {
    if (!liveRun || site?.mode !== "account") return;
    if (liveRun.events.length >= BREWMASTER_MAX_EVENTS) {
      liveRun.overflow = true;
      return;
    }
    liveRun.events.push([ticks, type, ...values]);
  }

  function playCommand(type, value) {
    if (artworkLoading || state?.phase !== "playing") return;
    const result = applyBrewmasterCommand(state, type, value);
    if (result) rememberControl(type, ...(value === undefined ? [] : [value]));
    if (result && liveRun && site?.mode === "classroom") {
      if (result.action === "served") postGame("answer", { runId: liveRun.id, correct: true });
      else if (result.action === "boom" || result.action === "wrong-customer" ||
          (result.action === "serve-error" && result.needsTrash)) {
        postGame("answer", { runId: liveRun.id, correct: false });
      }
    }
  }

  function togglePause(forcePaused = null) {
    if (!state || screen !== "play" || state.phase === "ended") return;
    const nextPaused = forcePaused !== null ? forcePaused : state.phase === "playing";
    state.phase = nextPaused ? "paused" : "playing";
    const overlay = rootEl.querySelector("#bm-pause-overlay");
    if (overlay) overlay.hidden = state.phase !== "paused";
    const button = rootEl.querySelector("#btn-pause");
    const label = nextPaused ? "Reprendre" : "Pause";
    button.setAttribute("aria-label", label);
    button.querySelector("span").textContent = label;
  }

  function readMoveInput() {
    let mx = joy.active ? joy.dx : 0;
    let my = joy.active ? joy.dy : 0;
    if (keysDown.has("up")) my -= 1;
    if (keysDown.has("down")) my += 1;
    if (keysDown.has("left")) mx -= 1;
    if (keysDown.has("right")) mx += 1;
    const mag = Math.hypot(mx, my);
    if (mag > 1) {
      mx /= mag;
      my /= mag;
    }
    return { moveX: mx, moveY: my };
  }

  let lastOrderSignature = "";
  let lastBannerSignature = "";
  let lastLivesSignature = "";

  function syncPlayDom() {
    if (!state || screen !== "play") return;

    const goalEl = rootEl.querySelector("#hud-goal");
    const livesEl = rootEl.querySelector("#hud-lives");
    const scoreEl = rootEl.querySelector("#hud-score");
    const heldEl = rootEl.querySelector("#hud-held");

    if (goalEl) {
      goalEl.textContent = window.innerWidth <= 480
        ? `P${state.activeStage.runPalier} · ${state.stageServed}/${state.activeStage.ordersNeeded}`
        : `P${state.activeStage.runPalier} (${state.activeStage.cefr}) · ${state.stageServed}/${state.activeStage.ordersNeeded}`;
    }
    const livesSig = `${state.lives}/${state.maxLives}`;
    if (livesEl && livesSig !== lastLivesSignature) {
      lastLivesSignature = livesSig;
      livesEl.innerHTML = renderHeartsInline(state.lives, state.maxLives);
    }
    if (scoreEl) {
      scoreEl.textContent = state.isFever ? `${state.score} · FEU x2` : `${state.score} (x${state.streak})`;
      scoreEl.classList.toggle("is-fever", state.isFever);
    }
    if (heldEl) {
      heldEl.textContent = formatTrayLabel(state.player.tray, state.mode);
    }

    const actBtn = rootEl.querySelector("#btn-touch-act");
    const dashBtn = rootEl.querySelector("#btn-touch-dash");
    if (actBtn) {
      const nearest = getNearestInteractTarget(state, 78);
      if (nearest?.kind === "customer") {
        actBtn.textContent = `SERVIR ${nearest.customer.char.name.toUpperCase()}`;
      } else if (nearest?.kind === "station") {
        const st = nearest.station;
        const hidden = isStationLabelHidden(state, st);
        if (st.id === "cauldron") actBtn.textContent = "VERSER";
        else if (st.kind === "trash") actBtn.textContent = "POUBELLE";
        else if (hidden) actBtn.textContent = st.kind === "prep" ? "PRÉPARER" : "PRENDRE";
        else actBtn.textContent = st.label;
      } else {
        actBtn.textContent = "AGIR";
      }
    }
    if (dashBtn) {
      dashBtn.classList.toggle("is-cooling", state.player.dashCooldown > 0);
    }

    const orders = state.customers.filter((c) => c && !c.leaving);
    const sig = orders
      .map((c) => `${c.uid}:${c.order.activePrompt}:${Math.round(c.patience * 2)}:${c.order.hasTwisted ? 1 : 0}`)
      .join("|");
    if (sig !== lastOrderSignature) {
      lastOrderSignature = sig;
      const strip = rootEl.querySelector("#bm-orders-strip");
      if (strip) {
        strip.innerHTML = orders.length
          ? orders.map((c) => {
              const pct = c.maxPatience > 0 ? Math.max(0, Math.min(100, Math.round((c.patience / c.maxPatience) * 100))) : 100;
              return `
                <div class="bm-order-pill ${c.isVip ? "is-vip" : ""} ${c.order.hasTwisted ? "is-twisted" : ""} ${c.order.isOrderedRecipe ? "is-ordered" : ""}">
                  <img src="${esc(artUrl("face-" + c.char.id))}" alt="${esc(c.char.name)}" />
                  <div class="bm-order-txt">
                    <div class="bm-order-top">
                      <strong>${esc(c.char.name)}</strong>
                      <span class="bm-cefr-tag">${esc(c.order.level)}${c.isVip ? " · VIP x2" : ""}${c.order.recipeBadge ? " · " + esc(c.order.recipeBadge) : ""}${c.order.hasTwisted ? " · MODIFIÉ" : ""}</span>
                    </div>
                    <p>${state.mode === "cafe" ? renderGlossableText(c.order.activePrompt) : esc(c.order.activePrompt)}</p>
                    <div class="bm-mini-bar"><span style="width:${pct}%;background:${pct > 45 ? "var(--mint)" : pct > 22 ? "var(--gold)" : "var(--crimson)"}"></span></div>
                  </div>
                </div>
              `;
            }).join("")
          : `<div class="bm-order-empty">Nouveaux héros en approche...</div>`;
      }
    }

    const bannerEl = rootEl.querySelector("#bm-banner");
    const bSig = state.banner ? `${state.banner.tone}:${state.banner.iconKey || ""}:${state.banner.title}:${state.banner.detail}` : "";
    if (bannerEl && bSig !== lastBannerSignature) {
      lastBannerSignature = bSig;
      if (!state.banner) {
        bannerEl.hidden = true;
      } else {
        bannerEl.hidden = false;
        bannerEl.className = `bm-canvas-toast is-${state.banner.tone}`;
        const iconSrc = state.banner.iconKey ? artUrl(state.banner.iconKey) : "";
        const iconHtml = iconSrc ? `<img class="bm-toast-ico" src="${esc(iconSrc)}" alt="" width="24" height="24" />` : "";
        bannerEl.innerHTML = `${iconHtml}<span class="bm-toast-body"><strong>${esc(state.banner.title)}</strong> <span>${esc(state.banner.detail)}</span></span>`;
      }
    }
  }

  function flushEvents() {
    if (!state || !state.events.length) return;
    for (const ev of state.events) {
      if (ev.type === "sfx") playSfx(ev.kind, state.streak);
      else if (ev.type === "vip") playSfx("order-twist");
      else if (ev.type === "ended") finishShift();
    }
    state.events.length = 0;
  }

  function finishShift() {
    if (screen !== "play") return;
    stopLoop();
    profile.bestScoreByMode[state.mode] = Math.max(profile.bestScoreByMode[state.mode] || 0, state.score);
    profile.bestPalierByMode[state.mode] = Math.max(profile.bestPalierByMode[state.mode] || 0, state.activeStage.runPalier);

    const masteredSet = new Set([...profile.masteredWords, ...state.newlyMasteredWords]);
    profile.masteredWords = [...masteredSet];
    profile.wordHits = { ...(profile.wordHits || {}), ...(state.wordHits || {}) };

    const potionsSet = new Set([...profile.discoveredPotions, ...state.discoveredPotions]);
    const missedRecSet = new Set([...profile.missedRecipes, ...state.newlyMissedRecipes]);
    for (const r of state.discoveredPotions) missedRecSet.delete(r);
    profile.discoveredPotions = [...potionsSet];
    profile.missedRecipes = [...missedRecSet];

    saveProfile(profile, profileKey);
    screen = "summary";
    renderSummary();
    if (liveRun) postGame("finish", {
      runId: liveRun.id, score: state.score, ticks, ms: brewmasterDuration(ticks),
      events: liveRun.events, overflow: liveRun.overflow || ticks > BREWMASTER_MAX_TICKS,
    });
  }

  function renderScoreReceipt() {
    if (site?.mode !== "account") return "";
    if (!receipt) return '<p class="bm-site-status" role="status">Enregistrement du service…</p>';
    if (receipt.state === "error") return `
      <p class="bm-site-status" role="status">${esc(receipt.error)}</p>
      ${receipt.retryable ? '<button type="button" class="bm-chip-btn" id="btn-retry-score">Renvoyer le score</button>' : ""}
    `;
    if (!receipt.recordEligible) return '<p class="bm-site-status" role="status">Sers au moins une commande pour entrer au classement.</p>';
    const rewards = receipt.rewards;
    return `<p class="bm-site-status" role="status">${receipt.isNewPersonalBest ? "Nouveau record. " : "Score enregistré. "}
      +${esc(rewards.xpEarned)} XP · +${esc(rewards.goldEarned)} or</p>`;
  }

  function renderSummary() {
    const rank = getShiftGrade(state);
    const hero = HEROES_BY_ID[state.heroId] || HEROES[0];
    const isLab = state.mode === "lab";
    const best = site?.mode === "account" ? receipt?.personalBest : profile.bestScoreByMode[state.mode] || state.score;

    rootEl.innerHTML = `
      <div class="bm-shell">
        ${renderHeader(false)}
        <main class="bm-summary">
          <div class="bm-summary-card">
            <div class="bm-summary-top">
              <div class="bm-rank-badge">${esc(rank.grade)}</div>
              <div>
                <div class="bm-kicker">${esc(state.activeStage.titleFr)} · ${esc(rank.label)}</div>
                <h1>Bilan de service avec ${esc(hero.name)} !</h1>
              </div>
            </div>

            <div class="bm-stats-row">
              <div class="bm-stat-box"><span>Score</span><strong>${state.score}</strong></div>
              <div class="bm-stat-box"><span>Record</span><strong>${esc(best ?? "—")}</strong></div>
              <div class="bm-stat-box"><span>Palier atteint</span><strong>P${state.activeStage.runPalier} (${esc(state.activeStage.cefr)})</strong></div>
              <div class="bm-stat-box"><span>Commandes</span><strong>${state.servedCount}</strong></div>
              <div class="bm-stat-box"><span>Série max</span><strong>${state.bestStreak}</strong></div>
            </div>

            ${state.newlyMasteredWords.length > 0 ? `
              <div class="bm-perfect-note">
                Mots anglais pratiqués sur cette partie (${state.newlyMasteredWords.length}) : ${esc(state.newlyMasteredWords.slice(0, 14).join(", "))}${state.newlyMasteredWords.length > 14 ? "..." : ""}
              </div>
            ` : ""}

            ${state.mistakeLog.length > 0 ? `
              <div class="bm-review-box">
                <h2>Carnet d'apprentissage (${state.mistakeLog.length} point${state.mistakeLog.length > 1 ? "s" : ""} revu${state.mistakeLog.length > 1 ? "s" : ""})</h2>
                <div class="bm-review-list">
                  ${state.mistakeLog.slice(0, 5).map((m) => `
                    <div class="bm-review-item">
                      <div><strong>Essai :</strong> ${esc(m.attempt)} · <strong>Cible :</strong> ${esc(m.expected)}</div>
                      <p>${esc(m.explainFr)}</p>
                    </div>
                  `).join("")}
                </div>
              </div>
            ` : `
              <div class="bm-perfect-note">${state.servedCount > 0
                ? "Zéro erreur linguistique sur cette partie."
                : "Aucune commande servie. Tu peux reprendre l’entraînement dans cet atelier."}</div>
            `}

            ${renderScoreReceipt()}
            <p class="bm-site-status" id="bm-site-status" role="status" hidden></p>
            <div class="bm-summary-actions">
              <button type="button" class="bm-primary-btn" id="btn-replay" data-start>
                ${svgIcon("play")}
                <span>Rejouer</span>
              </button>
              <button type="button" class="bm-chip-btn" id="btn-switch-mode" data-start>
                Essayer ${isLab ? "Le Comptoir des Héros" : "L'Alambic des Potions"}
              </button>
              ${liveRun?.rankingUrl ? `<a class="bm-chip-btn bm-rank-link" href="${esc(liveRun.rankingUrl)}" target="_parent">Voir le classement</a>` : ""}
              <button type="button" class="bm-chip-btn" id="btn-back-lobby">Menu principal</button>
            </div>
          </div>
        </main>
      </div>
      ${renderGrimoireModal()}
    `;

    bindCommonEvents();
    syncLaunchStatus();
    rootEl.querySelector("#btn-retry-score")?.addEventListener("click", () => {
      if (liveRun) postGame("retry", { runId: liveRun.id });
    });
    rootEl.querySelector("#btn-replay")?.addEventListener("click", () => {
      playSfx("click");
      startShift();
    });
    rootEl.querySelector("#btn-switch-mode")?.addEventListener("click", () => {
      playSfx("click");
      startShift({ mode: isLab ? "cafe" : "lab" });
    });
    rootEl.querySelector("#btn-back-lobby")?.addEventListener("click", () => {
      playSfx("click");
      leaveSiteRun();
      screen = "lobby";
      renderLobby();
    });
  }

  function renderGrimoireModal() {
    if (!grimoireOpen) return "";
    const discovered = new Set(profile.discoveredPotions);
    const mastered = new Set(profile.masteredWords);
    const hits = state?.wordHits || profile.wordHits || {};
    const activeTable = ALCHEMY_TABLES[grimoireTab];

    return `
      <div class="bm-modal-backdrop" id="bm-grimoire-backdrop" role="dialog" aria-modal="true" aria-label="Lexique et Grimoire">
        <div class="bm-modal">
          <div class="bm-modal-head">
            <div>
              <h2>Lexique Cuisine (${TOTAL_KITCHEN_WORDS} mots) &amp; Grimoire</h2>
              <p>${mastered.size} / ${TOTAL_KITCHEN_WORDS} mots pratiqués · ${Object.values(hits).filter((n) => n >= FADE_OUT_THRESHOLD).length} en mode Image seule</p>
            </div>
            <div class="bm-filter-row">
              <button type="button" class="bm-chip-btn" id="btn-reset-fade" title="Réafficher tous les textes sur les postes">Réafficher textes</button>
              <button type="button" class="bm-chip-btn" id="btn-close-grimoire">Fermer</button>
            </div>
          </div>

          <div class="bm-modal-tabs">
            <button type="button" class="bm-pill ${grimoireTab === "cooking" ? "is-active" : ""}" data-gtab="cooking">Actions (${Object.keys(PREP_VERBS).length})</button>
            <button type="button" class="bm-pill ${grimoireTab === "foods" ? "is-active" : ""}" data-gtab="foods">Aliments (${Object.keys(KITCHEN_ITEMS).length})</button>
            <button type="button" class="bm-pill ${grimoireTab === "tastes" ? "is-active" : ""}" data-gtab="tastes">Goûts (${Object.keys(TASTE_CONCEPTS).length})</button>
            <button type="button" class="bm-pill ${grimoireTab === "daily-actions" ? "is-active" : ""}" data-gtab="daily-actions">A1 Actions</button>
            <button type="button" class="bm-pill ${grimoireTab === "compounds" ? "is-active" : ""}" data-gtab="compounds">A1+ Composés</button>
            <button type="button" class="bm-pill ${grimoireTab === "be-have-do" ? "is-active" : ""}" data-gtab="be-have-do">A2 Accords</button>
            <button type="button" class="bm-pill ${grimoireTab === "questions" ? "is-active" : ""}" data-gtab="questions">A2+ Questions</button>
            <button type="button" class="bm-pill ${grimoireTab === "collocations" ? "is-active" : ""}" data-gtab="collocations">B1 Collocations</button>
            <button type="button" class="bm-pill ${grimoireTab === "phrasals-1" ? "is-active" : ""}" data-gtab="phrasals-1">B1 Phrasals I</button>
            <button type="button" class="bm-pill ${grimoireTab === "phrasals-2" ? "is-active" : ""}" data-gtab="phrasals-2">B1+ Phrasals II</button>
            <button type="button" class="bm-pill ${grimoireTab === "word-alchemy" ? "is-active" : ""}" data-gtab="word-alchemy">B2 Affixes</button>
          </div>

          <div class="bm-modal-body">
            ${grimoireTab === "cooking" ? `
              <div class="bm-recipe-grid">
                ${Object.values(PREP_VERBS).map((v) => {
                  const faded = (hits[v.id] || 0) >= FADE_OUT_THRESHOLD;
                  return `
                    <article class="bm-recipe-card ${faded || mastered.has(v.id) ? "is-unlocked" : ""}">
                      <div class="bm-recipe-visual">
                        ${lexiconArt(artUrl(`action-${v.id}`) ? `action-${v.id}` : `prep-${v.kind}`)}
                        <div>
                          <div class="bm-recipe-top">
                            <span class="bm-formula" style="border-color:${esc(v.color)}">${esc(v.label)} (${esc(v.past)})</span>
                            <span class="bm-cefr-tag">${faded ? "IMAGE SEULE" : mastered.has(v.id) ? "EN COURS" : "ACTION"}</span>
                          </div>
                          <strong>${esc(v.fr)}</strong>
                        </div>
                      </div>
                    </article>
                  `;
                }).join("")}
              </div>
            ` : grimoireTab === "foods" ? `
              <div class="bm-recipe-grid">
                ${Object.values(KITCHEN_ITEMS).map((it) => {
                  const faded = (hits[it.id] || 0) >= FADE_OUT_THRESHOLD;
                  return `
                    <article class="bm-recipe-card ${faded || mastered.has(it.label.toLowerCase()) ? "is-unlocked" : ""}">
                      <div class="bm-recipe-visual">
                        ${lexiconArt(`item-${it.id}`)}
                        <div>
                          <div class="bm-recipe-top">
                            <span class="bm-formula" style="border-color:${esc(it.color)}">${esc(it.label)}</span>
                            <span class="bm-cefr-tag">${faded ? "IMAGE SEULE" : it.container ? "CONTENANT" : "MOT"}</span>
                          </div>
                          <strong>${esc(it.fr)}</strong>
                        </div>
                      </div>
                    </article>
                  `;
                }).join("")}
              </div>
            ` : grimoireTab === "tastes" ? `
              <div class="bm-recipe-grid">
                ${Object.values(TASTE_CONCEPTS).map((tc) => `
                  <article class="bm-recipe-card ${mastered.has(tc.id) ? "is-unlocked" : ""}">
                    <div class="bm-recipe-visual">
                      ${lexiconArt(`taste-${tc.id}`)}
                      <div>
                        <div class="bm-recipe-top">
                          <span class="bm-formula" style="border-color:var(--primary)">${esc(tc.label)}</span>
                          <span class="bm-cefr-tag">${mastered.has(tc.id) ? "VU EN JEU" : "CONCEPT"}</span>
                        </div>
                        <strong>${esc(tc.fr)}</strong>
                      </div>
                    </div>
                  </article>
                `).join("")}
              </div>
            ` : activeTable ? `
              <div class="bm-recipe-grid">
                ${activeTable.recipes.map((r) => {
                  const unlocked = discovered.has(r.id);
                  return `
                    <article class="bm-recipe-card ${unlocked ? "is-unlocked" : ""}">
                      <div class="bm-recipe-top">
                        <span class="bm-formula" style="border-color:${esc(r.color)}">${esc(formatLabFormula(r))}</span>
                        <span class="bm-cefr-tag">${esc(r.level)}${unlocked ? " · OK" : ""}</span>
                      </div>
                      <strong>${esc(r.meaningFr)}</strong>
                      <small>${esc(r.exampleEn)}</small>
                    </article>
                  `;
                }).join("")}
              </div>
            ` : ""}
          </div>
        </div>
      </div>
    `;
  }

  function refreshGrimoireDom() {
    const existing = rootEl.querySelector("#bm-grimoire-backdrop");
    if (existing) existing.remove();
    if (grimoireOpen) {
      rootEl.insertAdjacentHTML("beforeend", renderGrimoireModal());
      bindGrimoireEvents();
    }
  }

  function bindGrimoireEvents() {
    rootEl.querySelector("#btn-reset-fade")?.addEventListener("click", () => {
      playSfx("click");
      profile.wordHits = {};
      if (state) state.wordHits = {};
      saveProfile(profile, profileKey);
      refreshGrimoireDom();
    });
    rootEl.querySelector("#btn-close-grimoire")?.addEventListener("click", () => {
      playSfx("click");
      grimoireOpen = false;
      if (state && screen === "play" && state.phase === "paused") togglePause(false);
      refreshGrimoireDom();
    });
    rootEl.querySelector("#bm-grimoire-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "bm-grimoire-backdrop") {
        grimoireOpen = false;
        if (state && screen === "play" && state.phase === "paused") togglePause(false);
        refreshGrimoireDom();
      }
    });
    rootEl.querySelectorAll("[data-gtab]").forEach((el) => {
      el.addEventListener("click", () => {
        playSfx("click");
        grimoireTab = el.dataset.gtab;
        refreshGrimoireDom();
      });
    });
  }

  function selectDefaultGrimoireTab() {
    if (screen === "play" && state?.mode === "lab" && state.activeStage?.tableId && ALCHEMY_TABLES[state.activeStage.tableId]) {
      grimoireTab = state.activeStage.tableId;
    } else if (screen === "lobby" && profile.mode === "lab") {
      const startStage = LAB_STAGES[getStartStageIdxForCefr("lab", profile.cefr)];
      if (startStage?.tableId && ALCHEMY_TABLES[startStage.tableId]) grimoireTab = startStage.tableId;
    }
  }

  function bindCommonEvents() {
    rootEl.querySelector("#btn-home")?.addEventListener("click", returnToSetup);
    rootEl.querySelector("#btn-theme")?.addEventListener("click", () => {
      playSfx("click");
      profile.theme = profile.theme === "dark" ? "light" : "dark";
      saveProfile(profile, profileKey);
      applyTheme();
      if (screen === "lobby") renderLobby();
      else if (screen === "summary") renderSummary();
      else if (screen === "play") {
        const btn = rootEl.querySelector("#btn-theme");
        if (btn) btn.innerHTML = `${svgIcon(profile.theme === "dark" ? "sun" : "moon")}<span class="bm-hide-xs">${profile.theme === "dark" ? "Clair" : "Sombre"}</span>`;
      }
    });
    rootEl.querySelector("#btn-mute")?.addEventListener("click", () => {
      const next = setMuted(!isMuted());
      if (!next) playSfx("click");
      const btn = rootEl.querySelector("#btn-mute");
      if (btn) btn.innerHTML = `${svgIcon(next ? "sound-off" : "sound-on")}<span class="bm-hide-xs">${next ? "Muet" : "Son"}</span>`;
    });
    rootEl.querySelector("#btn-grimoire")?.addEventListener("click", () => {
      playSfx("click");
      selectDefaultGrimoireTab();
      grimoireOpen = true;
      if (state && screen === "play" && state.phase === "playing") togglePause(true);
      refreshGrimoireDom();
    });
    bindGrimoireEvents();
  }

  function startLoop() {
    stopLoop();
    lastTs = performance.now();
    let remaining = 0;
    const tick = (now) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      if (screen === "play" && state) {
        if (state.phase === "playing") {
          const input = readMoveInput();
          if (embedded) {
            remaining += Math.min(Math.max(0, dt), 0.1);
            if (remaining >= BREWMASTER_TICK) {
              const x = Math.round(input.moveX * BREWMASTER_INPUT_SCALE);
              const y = Math.round(input.moveY * BREWMASTER_INPUT_SCALE);
              if (x !== controls.x || y !== controls.y) {
                controls = { x, y };
                rememberControl(BREWMASTER_COMMAND.move, x, y);
              }
              const movement = { moveX: x / BREWMASTER_INPUT_SCALE, moveY: y / BREWMASTER_INPUT_SCALE };
              while (remaining >= BREWMASTER_TICK && state.phase === "playing") {
                remaining -= BREWMASTER_TICK;
                stepGame(state, BREWMASTER_TICK, movement);
                ticks++;
              }
            }
          } else {
            stepGame(state, dt, input);
          }
          flushEvents();
        } else remaining = 0;
        if (screen === "play") {
          syncPlayDom();
          renderer?.draw(state, profile.theme);
          rafId = requestAnimationFrame(tick);
        }
      }
    };
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function mapKeyDirection(e) {
    const code = e.code || "";
    const k = (e.key || "").toLowerCase();
    if (code === "ArrowUp" || code === "KeyW" || k === "z" || k === "w") return "up";
    if (code === "ArrowDown" || code === "KeyS" || k === "s") return "down";
    if (code === "ArrowLeft" || code === "KeyA" || k === "q" || k === "a") return "left";
    if (code === "ArrowRight" || code === "KeyD" || k === "d") return "right";
    return null;
  }

  window.addEventListener("keydown", (e) => {
    if (screen !== "play" || !state || artworkLoading) return;
    if ((e.code === "Space" || e.code === "Enter") && e.target instanceof Element &&
        e.target.closest("button, a, input, select, summary")) return;

    const dir = mapKeyDirection(e);
    if (dir) {
      e.preventDefault();
      keysDown.add(dir);
      return;
    }
    if (e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight") {
      e.preventDefault();
      playCommand(BREWMASTER_COMMAND.dash);
      return;
    }
    if (e.code === "KeyE" || e.code === "Enter" || e.code === "KeyF") {
      e.preventDefault();
      playCommand(BREWMASTER_COMMAND.act);
      syncPlayDom();
      return;
    }
    if (e.code === "KeyG") {
      e.preventDefault();
      grimoireOpen = !grimoireOpen;
      if (grimoireOpen) selectDefaultGrimoireTab();
      if (grimoireOpen && state.phase === "playing") togglePause(true);
      else if (!grimoireOpen && state.phase === "paused") togglePause(false);
      refreshGrimoireDom();
      return;
    }
    if (e.code === "Escape") {
      if (grimoireOpen) {
        grimoireOpen = false;
        refreshGrimoireDom();
      }
      togglePause();
    }
  });

  window.addEventListener("keyup", (e) => {
    const dir = mapKeyDirection(e);
    if (dir) keysDown.delete(dir);
  });

  window.addEventListener("blur", () => keysDown.clear());

  if (!embedded) window.__BREWMASTER_DEBUG__ = {
    getProfile: () => profile,
    getState: () => state,
    getScreen: () => screen,
    startShift: (opts = {}) => {
      startShift(opts);
      return state;
    },
    step: (dt, input) => {
      if (!state) return null;
      stepGame(state, dt, input);
      flushEvents();
      if (screen === "play") {
        syncPlayDom();
        renderer?.draw(state, profile.theme);
      }
      return state;
    },
    interact: () => {
      if (!state) return null;
      const res = interactAtTarget(state);
      flushEvents();
      if (screen === "play") syncPlayDom();
      return res;
    },
    interactStation: (id) => {
      if (!state) return null;
      const res = interactByStationId(state, id);
      flushEvents();
      if (screen === "play") syncPlayDom();
      return res;
    },
    serveSlot: (slot) => {
      if (!state) return null;
      const res = serveCustomerSlot(state, slot);
      flushEvents();
      if (screen === "play") syncPlayDom();
      return res;
    },
    dash: () => (state ? triggerDash(state) : false),
  };

  renderLobby();
  if (embedded) {
    document.documentElement.classList.add("bm-embedded");
    let lastLayout = "";
    const reportLayout = () => {
      const height = Math.ceil(rootEl.getBoundingClientRect().height);
      const signature = `${screen}:${height}`;
      if (signature === lastLayout) return;
      lastLayout = signature;
      postGame("layout", { screen, height });
    };
    new ResizeObserver(reportLayout).observe(rootEl);
    new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    window.addEventListener("message", (event) => {
      const message = event.data;
      if (event.origin !== location.origin || event.source !== window.parent || message?.channel !== BREWMASTER_SITE_CHANNEL) return;
      if (message.type === "configure" && ["guest", "account", "classroom"].includes(message.mode)) {
        const firstConfiguration = !site;
        const heroIds = message.mode === "account"
          ? (Array.isArray(message.heroIds) ? message.heroIds.filter(id => typeof id === "string" && Object.hasOwn(HEROES_BY_ID, id)) : [])
          : BREWMASTER_STARTERS;
        const rosterChanged = site?.heroIds.join() !== heroIds.join();
        site = { mode: message.mode, heroIds };
        if (firstConfiguration) {
          if (message.mode !== "classroom" && /^[a-z0-9-]{1,70}$/i.test(message.storageScope || "")) {
            profileKey = `${PROFILE_KEY}:${message.storageScope}`;
            profile = loadProfile(profileKey);
          }
          applyTheme();
        }
        if (screen === "lobby" && (firstConfiguration || rosterChanged)) renderLobby();
        if (firstConfiguration && site.mode === "classroom") startShift();
        postGame("configured");
        reportLayout();
        return;
      }
      if (message.type === "return-to-setup" && site?.mode !== "classroom" && screen === "play") {
        returnToSetup();
        reportLayout();
        return;
      }
      if (opening && message.runId === opening.id && (message.type === "started" || message.type === "start-failed")) {
        const request = opening;
        window.clearTimeout(request.timer);
        opening = null;
        if (message.type === "start-failed" || !Number.isSafeInteger(message.seed)) {
          launchError = typeof message.error === "string" ? message.error : "L’atelier ne s’est pas ouvert. Tu peux réessayer.";
          syncLaunchStatus();
          return;
        }
        liveRun = {
          id: request.id, events: [], overflow: false,
          rankingUrl: typeof message.rankingUrl === "string" && message.rankingUrl.startsWith("/leaderboard?") ? message.rankingUrl : null,
        };
        const seed = site.mode === "account" ? brewmasterSessionSeed(message.sessionId) : message.seed;
        openShift(request.selection, seed);
        reportLayout();
        return;
      }
      if (message.type === "receipt" && liveRun && screen === "summary" && message.runId === liveRun.id) {
        receipt = message;
        renderSummary();
        reportLayout();
      }
    });
    postGame("ready");
  }
}

const rootEl = document.getElementById("brewmaster-root");
if (rootEl) mountApp(rootEl);


})();
