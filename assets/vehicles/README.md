# Assets de véhicules — COTONOU LiVe

Les modèles GLB présents dans ce dossier et dans `assets/characters/` sont raccordés au trafic et au véhicule du joueur via `assets/vehicles/manifest.json`.

## Modèles et usages

| Modèle | Usage dans le jeu |
|---|---|
| `motorcycle.glb` | Motos stationnées / génériques |
| `moto_zemidjan.glb` | Moto du joueur |
| `street-motorcycle.glb` | Motos de circulation |
| `police-motorcycle.glb` | Motos de patrouille |
| `sedan.glb` | Berlines |
| `suv.glb` | SUV |
| `véhicule_mod1.glb`, `véhicule_mod2.glb` | Variantes de fourgons |
| `city-bus.glb` | Bus urbain |
| `double-decker-bus.glb` | Bus à étage |
| `electric-bus.glb` | Bus électrique |
| `open-top-tour-bus.glb` | Bus touristique ouvert |
| `touring-coach-bus.glb` | Autocar |

Les cinq variantes de bus sont sélectionnées dans le trafic. Les motos de rue et de police sont également utilisées dans la circulation ; la moto du joueur utilise sa variante dédiée.

## Intégration technique

- Le manifeste est la source des chemins GLB et des axes avant.
- Les modèles sont normalisés à partir des dimensions de gameplay.
- Les pivots de roues nommés sont détectés et raccordés à la rotation du véhicule.
- Si un GLB ne fournit pas de pivots exploitables, sa carrosserie peut quand même être affichée ; les roues procédurales restent le secours lorsque la structure le permet.
- Les modèles procéduraux restent disponibles si le chargement GLB échoue.
- Les collisions et les vitesses restent gérées par le système de circulation, indépendamment du rendu GLB.

## Contrôles encore nécessaires

La présence et le raccordement au code ne prouvent pas le rendu correct. Il reste à vérifier visuellement l'orientation, les dimensions, les roues, les collisions, les lumières, les performances Android et les licences/provenances exactes des fichiers GLB. Aucun modèle ne doit être déclaré visuellement validé avant ces essais.
