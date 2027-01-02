# Ville verticale

Un jeu de survie en 3D dans le navigateur. Tu te réveilles seul dans une grande ville abandonnée, reprise par la végétation. Tu grimpes, tu fouilles, tu construis un abri, tu répares ce que tu trouves, et tu évites ce qui marche la nuit.

Le but : sortir de la ville. Il y a un mur tout autour, et personne pour dire pourquoi. La mission en haut à droite dit quoi faire et pourquoi, et les mots posés à côté des bougies racontent le reste.

En haut, on est à peu près tranquille. Dans la rue, les zombies courent plus vite que toi : le jour, avance accroupi, avec ta corde tout près. La nuit, n'y va pas.

Rien à installer, rien à compiler : ce sont des fichiers statiques.

## Jouer

Avec GitHub Pages : **Settings > Pages > Branch : main, dossier / (root) > Save**. Le jeu arrive une ou deux minutes plus tard sur `https://paul00b.github.io/SkyScrapper/`.

En local, il faut un petit serveur (les modules JavaScript ne marchent pas en ouvrant le fichier directement) :

```
python3 -m http.server 8000
```

puis `http://localhost:8000`.

Si ça rame, appuie sur F3 : le compteur donne les images par seconde, puis dit si c'est le processeur ou la carte graphique qui traîne. En qualité « Auto », le jeu s'adapte tout seul.

Il faut un ordinateur avec une carte graphique, un clavier et une souris, ou une manette. Le jeu n'est pas prévu pour téléphone. Un casque aide : on entend d'où ça vient.

## Commandes

| Touche | Action |
| --- | --- |
| Z Q S D | Marcher |
| Maj | Courir, ou grimper à la corde |
| Espace | Sauter, grimper devant un rebord, du lierre ou une échelle. En courant : passer par-dessus un muret ou une voiture |
| C | S'accroupir, et se relever. En courant : glisser |
| E | Fouiller, lire, dormir, réparer un pont, rallumer un feu, monter dans une barque, descendre en rappel au bord d'un toit |
| Clic gauche | Crochet ou grappin |
| Clic droit | Frapper, tendre l'arc. X frappe aussi |
| V | Passer à la première personne, et revenir |
| A | Jumelles, une fois trouvées. Molette : grossir. E : poser un repère |
| 1 à 6 | Objets de la barre. Une bouteille se lance là où tu regardes |
| Tab / J | Inventaire / journal (missions et notes) |
| Souris | Dans un meuble ou un coffre : clic pour prendre ou ranger, glisser pour échanger, glisser hors du panneau pour poser au sol |
| B | Construire |
| F | Lampe |
| T | Baladeur |
| H | Se soigner |
| F3 | Compteur d'images par seconde : simple, détaillé, masqué |
| ² ou F2 | Menu de triche |
| Échap | Pause |

La partie est gardée dans le navigateur (`localStorage`). Elle ne suit pas d'un site à l'autre.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `js/jeu.js` | Boucle, commandes, caméra, réglages, sauvegarde |
| `js/monde.js`, `quartiers.js`, `magasins.js`, `murs.js` | La ville, générée au chargement, et les collisions |
| `js/toits.js` | Les campements sur les toits, les ponts et les câbles à réparer |
| `js/usines.js` | La ligne électrique, la poulie, les tapis roulants et les machines du quartier des usines |
| `js/canaux.js` | Le quartier inondé : le village sur pilotis, la péniche, les barques et la gaffe |
| `js/dessous.js` | Les caves, les galeries et le métro |
| `js/portes.js` | Les portes des chambres, qu'on pousse en marchant |
| `js/rendu.js`, `flore.js`, `ciel.js`, `pluie.js`, `feux.js`, `lueurs.js` | Image, plantes et matières, lumière, météo, feux, bougies, feuilles et lucioles |
| `js/autos.js`, `parc.js`, `verre.js`, `meubles.js`, `mobilier.js` | Voitures, vitres et bouteilles, meubles |
| `js/fluide.js`, `serre.js` | Compteur, qualité automatique, tri de ce qui se dessine, et lecture des modèles compacts |
| `js/joueur.js`, `perso.js`, `crochet.js`, `voiles.js`, `armes.js` | Déplacements, corps, crochet et rappel, parachutes, armes |
| `js/infectes.js`, `traque.js`, `animaux.js`, `etrange.js` | Zombies, poursuites et meute de nuit, animaux et chasse, présences |
| `js/objets.js`, `usage.js`, `sac.js`, `barre.js`, `base.js`, `relais.js`, `lancer.js`, `jumelles.js` | Objets, menus, construction, choses à trouver, bouteilles à lancer, jumelles |
| `js/chapitres.js`, `mots.js`, `histoire.js`, `sortie.js` | Missions, notes, cassettes et suite de l'histoire (attention, ça raconte tout) |
| `js/journal.js`, `guide.js`, `perdu.js` | Suivi des missions, premiers pas, et coup de pouce quand on tourne en rond |
| `js/triche.js` | Menu de triche |
| `js/bruitage.js`, `matiere.js`, `niveaux.js` | Bruitages en couches, matière touchée (sol, mur, objet), force de chaque son |
| `js/lointains.js` | Animaux, bruits lointains, usines, radio, cœur, vent, piano |
| `js/son.js`, `musique.js` | Murmures et voix de cassettes fabriqués par le code, et morceaux du baladeur |
| `modeles/` | Personnage, zombies, animaux, plantes, matières, voix, bruitages et ambiances, en fichiers compacts |

## Crédits

- [three.js](https://threejs.org) 0.170, licence MIT (`js/lib/three-LICENSE.txt`).
- Mannequin et animations : Universal Animation Library 1 et 2 de [Quaternius](https://quaternius.com), CC0.
- Arbres, plantes, rochers, bois mort, meubles, caisses, bidons et matières (béton, brique, bitume, enduit, bois, rouille, feuilles mortes) : [Poly Haven](https://polyhaven.com), CC0, allégés pour le jeu.
- Cerf, biche, renard et chiens : Quaternius, CC0. Le chat est un renard remodelé.
- Voix des zombies : « Zombies Sound Pack » d'artisticdude et bruits d'impact, CC0, via C-Dogs SDL.
- Bruitages, CC0 : « Impact Sounds » et « RPG Audio » de [Kenney](https://kenney.nl) ; pas dans le gravier d'Ali_6868 ; worthahep88, lolamadeus, Sheyvan, mypantsfelldown et Yuval, via [Minetest Game](https://github.com/luanti-org/minetest_game) ; j1987, MentalSanityOff, daboy291 et borq1, via [C-Dogs SDL](https://github.com/cxong/cdogs-sdl).
- Ambiances, CC0, sur [Freesound](https://freesound.org) : vent, oiseaux et grillons de felix.blume, vent dans les arbres de dbspin, pluie de Simon Spiers et RutgerMuller, feu de forfie, tonnerre de Sheyvan, clapotis de Yuval.
- Animaux, tous en CC0 ou domaine public : chiens d'ipears1, esperri, felix.blume, Jace, davidmenke, UnderlinedDesigns, rickyjezz et Heigh-hoo ; chats de tuberatanka, philsapphire, temawas et Zabuhailo ; rats d'egomassive et Alexepoch_YT ; chouette de Breviceps ; corbeaux et battements d'ailes de Joseph Sardin ([BigSoundBank](https://bigsoundbank.com)) ; renards et cerfs d'observations [iNaturalist](https://www.inaturalist.org) (406389768, 189459584, 331198435, 330551719) ; pigeons de Jens Kraglund et mary905.
- Radio, CC0 : statique de LukaCafuka et SEF7, réglage sur ondes courtes de craigsmith, voix captées par klankbeeld et Bryce835, silencieux de JovianSounds, bouton de greatsoundstube.
- Lointain, usines et feu, CC0 ou domaine public : cloches de JarredGibb et Ohrwurm ; métal de Nox_Sound, Julien Matthey, UncleSigmund et BMacZero ; sirène et klaxon de guitarguy1985 ; train de stephan ; gouttes de hybu, Elfman-Rox et Adam_N ; respiration de nickrave ; vapeur de bart ; sifflet d'usine d'azzfam ; salle des machines, mélange du projet [LeTrain](https://github.com/antoniovazquezaraujo/LeTrain) ; avions d'UncleSigmund et conleec ; feu de laribum, Adam_N, SoundCollectah, sagetyrtle et gregoryweir ; vent de klangfabrik ; cœur de 8bitmyketison ; magnétophones de kyles et bruno.auzet.
- Piano droit et violoncelle : [VCSL](https://github.com/sgossner/VCSL) et [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE) de Versilian Studios, CC0.
- Le reste (ville, objets, murmures, voix des cassettes) est fabriqué par le code.
