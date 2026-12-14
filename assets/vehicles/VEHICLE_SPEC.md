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

## État d'intégration — 2026-12-14

### Modèles enregistrés dans les manifestes

**Motos**
- `motorcycle.glb` : moto générique.
- `moto_zemidjan.glb` : moto du joueur, sélectionnée par `motorcycle_zemidjan`.
- `street-motorcycle.glb` et `police-motorcycle.glb` : variantes de circulation.

**Bus**
- `city-bus.glb`
- `double-decker-bus.glb`
- `electric-bus.glb`
- `open-top-tour-bus.glb`
- `touring-coach-bus.glb`

**Fourgonnettes**
- `véhicule_mod1.glb` et `véhicule_mod2.glb`, affectés à deux variantes de fourgons de circulation.

### Contrôles structurels des GLB

Les neuf fichiers examinés (cinq bus, trois motos et un fourgon par variante) ont une signature GLB valide, version glTF 2.0, et leurs blocs JSON ont pu être lus.

Les noms de roues réellement présents dans ces fichiers utilisent notamment `Wheel_Front_L`, `Wheel_Front_R`, `Wheel_Rear_L`, `Wheel_Rear_R`, `Wheel_Drive_L/R`, `Wheel_Tag_L/R`, ou `Wheel_Front` et `Wheel_Rear`. Le chargeur normalise désormais ces noms en pivots compatibles avec les fonctions de rotation du jeu. Les modèles de bus à essieux supplémentaires conservent leurs pivots additionnels.

Le chargeur humain reconnaît également les clips français `Marche` et `Repos` du modèle policier. Le modèle `zemidjan.glb` contient `Idle`, `Walk` et `Run`, mais pas de clip `ride` ; la pose procédurale du conducteur reste donc utilisée pendant la conduite. La moto du joueur utilise maintenant `moto_zemidjan.glb`.

### Corrections poussées

- Normalisation des pivots de roues GLB, y compris les roues avant/arrière gauche/droite et les essieux drive/tag.
- Reconnaissance des animations françaises du policier.
- Sélection des cinq modèles de bus dans le trafic.
- Sélection des motos zémidjan, de circulation et de police.
- Affectation des deux modèles de fourgons à la circulation.
- Synchronisation de `index.html` avec les fragments sources.

### Limite de validation

Les contrôles réalisés ici portent sur la présence des fichiers, leur structure GLB, leurs noms de nœuds, leurs clips d'animation et leur raccordement au code. Ils ne constituent pas une validation visuelle dans le navigateur : le rendu réel, les axes de rotation à l'écran, les dimensions apparentes, les collisions, les lumières, les performances et le test Android restent à effectuer. Ne pas déclarer les modèles visuellement validés avant ces essais.
