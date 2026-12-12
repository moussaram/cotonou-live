# Recherche de modèles 3D — véhicules

Cette liste conserve les pistes vérifiées avant intégration. Un modèle ne doit pas être placé dans le manifeste tant que son fichier GLB, sa hiérarchie, son orientation, ses dimensions et ses pièces mobiles n'ont pas été contrôlés.

## Moto-taxi

- [Motorcycle Taxi With Rider — Mint](https://mint.gg/free-3d-models/motorcycle-taxi-with-rider)
  - GLB annoncé : 1,9 MB ; 19 174 triangles ; 3 textures intégrées.
  - Licence annoncée : CC0 1.0, usage commercial autorisé.
  - Limite vérifiée : modèle statique composé d'un seul mesh, sans squelette, sans animations et sans roues séparées. Il ne peut donc pas remplacer directement la moto jouable ni satisfaire l'animation des roues.
  - Décision : piste de référence visuelle uniquement ; ne pas activer dans le jeu en l'état.

## Voitures

- [Beige Sedan Car — Mint](https://mint.gg/free-3d-models/beige-sedan-car)
  - GLB annoncé : 1,9 MB ; 19 594 triangles ; 3 textures intégrées.
  - Licence annoncée : CC0 1.0, usage commercial autorisé.
  - Limite vérifiée : modèle statique composé d'un seul mesh, sans squelette, sans animations et sans roues séparées. Les roues ne peuvent pas tourner indépendamment dans la version fournie.
  - Décision : piste de référence visuelle uniquement ; ne pas activer dans le trafic en l'état.

## Collections à examiner

- [Collection de motos réalistes — Mint](https://mint.gg/free-3d-models/collection/motorcycles-bikes-scooters/realistic)
- [Collection de voitures modernes réalistes — Mint](https://mint.gg/free-3d-models/collection/modern-cars/realistic)

Ces collections annoncent des modèles GLB sous licence CC0. Chaque modèle doit toutefois être contrôlé individuellement : la mention « réaliste » et la licence CC0 ne garantissent ni des roues indépendantes, ni une animation, ni une compatibilité directe avec le gameplay.

## Modèles CC0 complémentaires repérés

- [Road motorcycle — Innerscene](https://www.innerscene.com/tools/library/3d-parts/road-motorcycle-f2519759)
  - GLB annoncé : 627 KB ; dimensions 0,8 × 2,1 × 1,4 m.
  - Licence annoncée : domaine public CC0.
  - Description : cadre, moteur extérieur, fourche, bras oscillant, amortisseurs, commandes et feux.
  - Limite : la page la décrit comme un modèle de visualisation statique ; il faut vérifier les noms et pivots des roues avant l'animation dans Three.js.
  - Téléchargement direct repéré : `/api/library/road-motorcycle-f2519759/download`, mais l'accès au binaire a échoué depuis l'environnement de développement. Non intégré.

- [Sedan car — Innerscene](https://www.innerscene.com/tools/library/3d-parts/sedan-car-42109739)
  - GLB annoncé : 627 KB ; dimensions nominales 2,3 × 4,7 × 1,5 m.
  - Licence annoncée : domaine public CC0.
  - La fiche décrit une carrosserie, vitrages, feux, roues et garnitures éditables séparément.
  - Téléchargement direct repéré : `/api/library/sedan-car-42109739/download`. Binaire non récupéré, donc non intégré.

- [SUV — Innerscene](https://www.innerscene.com/tools/library/3d-parts/suv-dc972cab)
  - GLB annoncé : 623 KB ; dimensions nominales 2,4 × 4,9 × 1,7 m.
  - Licence annoncée : domaine public CC0.
  - La fiche décrit des roues et éléments de carrosserie séparément éditables.
  - Téléchargement direct repéré : `/api/library/suv-dc972cab/download`. Binaire non récupéré, donc non intégré.

**Important :** une pièce décrite comme « séparément éditable » n'est pas nécessairement un nœud GLB nommé et animé comme attendu par le jeu. Il faut inspecter le fichier lui-même et renseigner les noms de roues exacts dans le manifeste. Aucun de ces trois modèles n'est déclaré intégré à ce stade.

## Règle de sélection

La priorité va aux GLB dont les roues, la direction et les éléments mobiles sont des nœuds séparés et nommés. Un modèle statique monobloc ne sera pas utilisé comme véhicule principal tant qu'une version techniquement adaptée n'aura pas été préparée et testée.
