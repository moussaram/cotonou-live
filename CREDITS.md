# Crédits et licences — Cotonou LiVe

Toutes les ressources externes utilisées dans ce projet sont listées ici avec leur
licence d'origine. Aucune ressource n'est utilisée sans être créditée.

## Données de ville

### OpenStreetMap — réseau routier réel de Cotonou

- **Fichier concerné** : `assets/data/roads.json`
- **Source** : OpenStreetMap, API OSM 0.6
  (`https://api.openstreetmap.org/api/0.6/map?bbox=2.415,6.355,2.446,6.378`),
  extrait le 2026-12-05.
- **Auteur** : © OpenStreetMap contributors
- **Licence** : Open Data Commons Open Database License (**ODbL 1.0**)
  <https://opendatacommons.org/licenses/odbl/1-0/>
- **Attribution obligatoire** : « © OpenStreetMap contributors, ODbL 1.0 »
- **Conséquences** : la base dérivée (le graphe routier extrait) reste sous ODbL.
  Si le jeu redistribue cette base, elle doit rester sous ODbL et l'attribution
  doit apparaître dans le jeu et ici. Le code du jeu, lui, n'est pas concerné.
- **Détail de l'extraction** : `tools/build-roads.py` (projection locale en mètres,
  découpage aux carrefours, simplification Douglas-Peucker à 0,4 m). Le fichier
  n'est pas édité à la main : il est régénéré par cet outil.

## Textures PBR

### ambientCG — textures CC0

- **Auteur** : ambientCG (Lennart Demes)
- **Licence** : Creative Commons Zero (**CC0 1.0**) — usage libre, attribution non
  obligatoire, mais créditée ici.
- **Source** : <https://ambientcg.com>
- **Fichiers intégrés** (redimensionnés pour mobile) :
  - `assets/textures/asphalt_color.jpg` (1024 px) et `asphalt_normal.jpg` (512 px)
    ← *Asphalt033*, <https://ambientcg.com/view?id=Asphalt033>
  - `assets/textures/concrete_color.jpg` et `concrete_normal.jpg`
    ← *Concrete034*, <https://ambientcg.com/view?id=Concrete034>
  - `assets/textures/pavers_color.jpg` et `pavers_normal.jpg`
    ← *PavingStones153*, <https://ambientcg.com/view?id=PavingStones153>
- Les originaux sont en 2K JPG ; les copies du projet sont réduites (couleur 1024 px,
  normale 512 px) et recompressées en JPEG pour tenir sur mobile.

## Outils

- `tools/build-roads.py`, `tools/render-roads.py`, `tools/r2-plan.py` :
  Python 3 + Pillow (licence HPND/PIL Software License).
- `tools/r2-dump.js` : Node.js (licence MIT).
- Three.js **r128** (chargé depuis cdnjs) — licence MIT,
  © three.js authors, <https://threejs.org>.
- Extensions Three.js r128 **GLTFLoader** et **SkeletonUtils** (chargées depuis jsDelivr), distribuées avec Three.js sous licence MIT.
- Tuiles de contrôle OpenStreetMap utilisées uniquement pour les captures de
  vérification (non redistribuées dans le jeu) — © OpenStreetMap contributors.

## Modèles 3D GLB présents dans le dépôt

Les fichiers suivants sont présents et raccordés au code du jeu :
- Personnages : `assets/characters/zemidjan_conduite.glb`, `zemidjan.glb`, `humain_policier.glb`.
- Motos : `assets/characters/moto_zemidjan.glb`, `street-motorcycle.glb`, `police-motorcycle.glb`, `assets/vehicles/motorcycle.glb`.
- Voitures et fourgons : `sedan.glb`, `suv.glb`, `véhicule_mod1.glb`, `véhicule_mod2.glb`.
- Bus : `city-bus.glb`, `double-decker-bus.glb`, `electric-bus.glb`, `open-top-tour-bus.glb`, `touring-coach-bus.glb`.

**Provenance et licences à compléter :** les métadonnées disponibles dans le dépôt ne permettent pas encore d'attribuer avec certitude chaque GLB à son auteur ni de confirmer sa licence. Leur présence et leur raccordement technique ne constituent donc pas une validation des droits de redistribution ou d'utilisation commerciale. Ajouter pour chaque fichier l'URL d'origine, l'auteur et la licence avant une publication commerciale.
