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

Il faut un ordinateur avec une carte graphique, un clavier et une souris, ou une manette. Le jeu n'est pas prévu pour téléphone.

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
| Tab / J | Sac / carnet (le but, les chapitres et les notes) |
| Souris | Dans un meuble ou un coffre : clique pour prendre ou laisser, ou glisse un objet sur un autre pour les échanger |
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
| `js/son.js`, `musique.js` | Sons, et morceaux du baladeur composés par le code |
| `modeles/` | Personnage, zombies, animaux, plantes, matières et voix, en fichiers compacts |

## Crédits

- [three.js](https://threejs.org) 0.170, licence MIT (`js/lib/three-LICENSE.txt`).
- Mannequin et animations : Universal Animation Library 1 et 2 de [Quaternius](https://quaternius.com), CC0.
- Arbres, plantes, rochers, bois mort, meubles, caisses, bidons et matières (béton, brique, bitume, enduit, bois, rouille, feuilles mortes) : [Poly Haven](https://polyhaven.com), CC0, allégés pour le jeu.
- Cerf, biche, renard et chiens : Quaternius, CC0. Le chat est un renard remodelé.
- Voix des zombies : « Zombies Sound Pack » d'artisticdude et bruits d'impact, CC0, via C-Dogs SDL.
- Le reste (ville, objets, autres sons) est fabriqué par le code.
