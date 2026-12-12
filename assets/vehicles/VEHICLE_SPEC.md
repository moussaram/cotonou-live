# COTONOU LiVe — Spécification des motos et véhicules

## Objectif

Remplacer progressivement les véhicules provisoires construits avec des primitives par des modèles 3D GLB/GLTF détaillés, tout en conservant le gameplay, les dimensions de collision et les comportements existants.

## Véhicules prioritaires

### 1. Moto-taxi (zémidjan)

Le véhicule principal doit représenter une moto courante au Bénin, avec :
- silhouette, réservoir ou carénage, selle conducteur et place passager ;
- roues avant et arrière séparées, pneus avec sculpture, jantes et moyeux ;
- fourche avant, amortisseurs arrière, bras oscillant et garde-boue ;
- guidon, poignées, leviers de frein, rétroviseurs et tableau de bord ;
- phare avant, feu arrière, clignotants et plaque ;
- matériaux réalistes : métal peint, chrome, caoutchouc, plastique et verre ;
- variantes de couleurs et accessoires sans modifier les dimensions de gameplay.

Le conducteur doit conserver une posture compatible avec la selle, les poignées et les repose-pieds. Le passager doit pouvoir s'asseoir derrière lui sans traverser la moto.

### 2. Motos de circulation

Prévoir plusieurs variantes visuelles de motos locales : couleurs, carrosseries et accessoires différents. Elles doivent garder une empreinte au sol et une longueur cohérentes avec les valeurs de collision déjà utilisées par le trafic.

### 3. Voitures

Prévoir des modèles distincts et reconnaissables :
- berline ;
- petite citadine / hatchback ;
- SUV ;
- minibus et véhicule de transport collectif ;
- camion et tricycle motorisé dans leurs systèmes dédiés.

Détails attendus : carrosserie avec panneaux cohérents, vitres transparentes, pneus et jantes, phares, feux arrière, rétroviseurs, poignées, calandre, pare-chocs et plaques. Les habitacles peuvent rester simplifiés à distance, mais les vitres ne doivent pas apparaître comme des surfaces opaques uniformes.

## Contrat technique des fichiers GLB

- Format : glTF 2.0 binaire (.glb).
- Orientation : avant du véhicule vers l'axe local +Z, haut vers +Y.
- Origine : au centre longitudinal du châssis, au niveau du sol.
- Échelle : mètres réels, sans facteur arbitraire intégré au modèle.
- Transformations appliquées et normales correctes.
- Matériaux PBR : baseColor, metallicRoughness, normal et occlusion si disponibles.
- Textures intégrées au GLB, ou chemins relatifs documentés.
- Noms de nœuds stables pour les pièces animées : `wheel_front`, `wheel_rear`, `steering`, `suspension_front`, `suspension_rear`.
- Les roues doivent être des nœuds indépendants dont le pivot correspond à leur axe.
- Géométrie optimisée pour mobile ; limiter les matériaux et les textures très lourdes.
- Licence et provenance documentées pour chaque modèle.

## Animations et comportements à préserver

### Moto
- rotation des deux roues proportionnelle à la vitesse ;
- braquage de la roue et du guidon avant ;
- compression/détente des suspensions ;
- inclinaison du châssis en virage ;
- posture du conducteur et du passager liée aux points de contact ;
- phares et feux selon l'heure et les actions.

### Voitures
- rotation de toutes les roues ;
- braquage des roues avant si le modèle le permet ;
- éclairage avant/arrière cohérent avec le cycle jour/nuit ;
- orientation et déplacement contrôlés par le système de circulation existant.

## Contraintes d'intégration

1. Ne pas casser les fonctions `buildMoto`, `updateBike`, `buildCar`, `buildTruck` et `buildTricycle`.
2. Préserver les longueurs, largeurs, points d'ancrage et volumes de collision attendus par `src/p5.js`.
3. Garder les modèles procéduraux actuels comme solution de repli tant qu'un GLB valide n'est pas chargé.
4. Ne jamais masquer le modèle de repli avant que le GLB ait été chargé, normalisé et vérifié.
5. Ne pas activer un GLB dont l'orientation, les dimensions ou les pièces mobiles ne sont pas compatibles.
6. Vérifier la scène, les collisions, la conduite et les performances sur ordinateur puis Android.
7. Ne déclarer les modèles réels intégrés qu'après présence des fichiers GLB dans le dépôt et validation en scène.

## État d'intégration — 2026-12-12

Trois modèles GLB fournis puis téléversés dans le dépôt ont été préparés et enregistrés dans `assets/vehicles/` :

- `motorcycle.glb` : moto, deux pivots de roues (`wheel_front`, `wheel_rear`).
- `sedan.glb` : berline, quatre pivots (`wheel_front_left`, `wheel_front_right`, `wheel_rear_left`, `wheel_rear_right`).
- `suv.glb` : SUV, quatre pivots avec les mêmes conventions.

Le manifeste active ces trois modèles avec l'axe avant `+Z`. Le chargeur réutilise les pivots déjà présents dans ces GLB au lieu d'en créer de nouveaux vides. Les modèles procéduraux restent le fallback si le chargement ou la validation échoue.

Une correction complémentaire a été poussée dans `src/p5.js` : les motos de circulation utilisent désormais `updateBike()` avec leur vitesse pour faire tourner les deux pivots GLB. Avant cette correction, `aiPose()` ne mettait à jour que la propriété `m.wheels`, absente sur l'objet moto.

**Vérifications réalisées :** présence des trois binaires dans GitHub ; manifeste et chemins contrôlés ; conventions de pivots cohérentes avec le chargeur ; synchronisation `index.html`/sources confirmée ; déploiement Render du commit `baa10f101907b1d21be5495dc24657c32074c48f` confirmé `live`. Le commit suivant met à jour uniquement les notes du manifeste.

**Vérifications non réalisées :** observation du rendu 3D dans un navigateur, rotation réelle des roues à l'écran, collisions/conduite et essai sur un téléphone Android. Ces points nécessitent une exécution interactive et un appareil réel ; le chantier reste donc en cours.
