# Personnages 3D — ressources à intégrer

Ce dossier reçoit les modèles humains du jeu au format GLB/GLTF.

## Configuration

Le fichier `manifest.json` associe chaque type de personnage à son modèle :

- `civilian` : modèle générique de secours.
- `man` : apparence masculine civile.
- `woman` : apparence féminine civile.
- `boubou` : personnage portant un boubou.
- `police` : agent de police.

Les valeurs sont volontairement à `null` tant qu'aucun fichier dont la provenance et la licence ont été vérifiées n'a été ajouté. Ne pas renseigner un chemin vers un modèle inexistant.

## Exigences minimales pour un modèle

- Format GLB recommandé (glTF 2.0).
- Personnage humanoïde complet, orienté vers l'axe +Z et debout sur l'axe +Y.
- Maillage propre, matériaux intégrés et textures incluses dans le GLB si possible.
- Rig humanoïde compatible avec les animations glTF.
- Au minimum une animation dont le nom contient `walk`, `walking`, `locomotion` ou `run`.
- Une animation d'attente dont le nom contient `idle`, `stand`, `standing` ou `breath` est recommandée.
- Échelle réelle raisonnable ; le chargeur normalise la hauteur à 1,72 m par défaut.
- Modèle optimisé pour mobile : maillage raisonnable, textures compressées et peu de matériaux.

## Licence et provenance

Avant d'intégrer un modèle, noter son auteur, son URL source, sa licence exacte, les conditions de redistribution et les éventuelles restrictions d'utilisation commerciale dans `CREDITS.md`. Ne pas intégrer un modèle dont les droits de redistribution ne sont pas clairs.

## Fonctionnement de secours

Les modèles externes sont chargés de façon asynchrone. Tant qu'un modèle n'est pas configuré ou si son chargement échoue, le personnage procédural actuel reste affiché. L'intégration d'un GLB ne doit pas empêcher le jeu de démarrer.


## Direction artistique de COTONOU LiVe

Consulter [CHARACTER_SPEC.md](./CHARACTER_SPEC.md) pour les silhouettes, visages, vêtements, animations attendues, contraintes Android et critères d'acceptation propres au jeu. Les modèles doivent représenter une population urbaine béninoise contemporaine avec diversité et naturel. Ne pas remplir le manifeste avec des mannequins génériques en prétendant qu'ils sont des modèles locaux.
