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

## Règle de sélection

La priorité va aux GLB dont les roues, la direction et les éléments mobiles sont des nœuds séparés et nommés. Un modèle statique monobloc ne sera pas utilisé comme véhicule principal tant qu'une version techniquement adaptée n'aura pas été préparée et testée.
