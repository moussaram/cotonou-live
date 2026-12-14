# COTONOU LiVe — Feuille de route officielle

> Document de référence du développement. Cette feuille de route décrit la direction du projet, les chantiers à réaliser, leur ordre de priorité et les critères qui permettront de valider chaque étape. Elle doit être mise à jour au fur et à mesure du travail réel.

## 1. Vision et objectif final

Créer **COTONOU LiVe**, un jeu de simulation de vie urbaine en 3D sur Android et navigateur, dans lequel le joueur incarne un conducteur de taxi-moto (zémidjan) qui travaille et circule dans une représentation immersive de Cotonou, au Bénin.

L'objectif est de donner au joueur l'impression de parcourir une ville vivante et crédible, avec des rues, des quartiers, des habitants, des commerces, des véhicules et des ambiances inspirés de Cotonou. Le jeu doit être agréable à conduire, visuellement détaillé, stable sur téléphone et construit progressivement à partir du code existant.

### Expérience recherchée

- Jeu jouable en priorité sur Android, en orientation paysage.
- Monde urbain 3D immersif, avec une caméra de conduite et des vues alternatives.
- Conduite d'une moto-taxi avec accélération, freinage, direction, équilibre, suspensions et collisions cohérentes.
- Passagers visibles dans l'environnement, qui peuvent être repérés à proximité du joueur.
- Le joueur s'arrête près d'un passager, accepte une course, le transporte jusqu'à sa destination et reçoit son paiement en FCFA.
- Circulation crédible : motos, voitures, tricycles, bus, camions et piétons.
- Quartiers, routes, bâtiments, végétation, marchés, lieux publics, plage et bord de mer inspirés de Cotonou.
- Ambiance évolutive : matin, journée, coucher de soleil, nuit, éclairage des rues, phares et météo.
- Progression claire : argent du joueur, état de la moto, réputation, courses et objectifs.
- Qualité graphique élevée, tout en conservant des performances adaptées aux téléphones Android.

## 2. Décisions techniques validées

| Sujet | Décision |
| --- | --- |
| Projet de départ | Conserver le dépôt et le jeu existants |
| Moteur 3D | Garder Three.js |
| Technologie | HTML, CSS et JavaScript |
| Méthode de développement | Code avec ChatGPT/Codex, sans exiger l'utilisation manuelle de Blender ou Maya |
| Niveau graphique visé | Élevé, avec recherche de réalisme |
| Plateforme prioritaire | Android, orientation paysage |
| Formats d'assets 3D | GLB/GLTF lorsque des modèles externes sont nécessaires |

### Principe important sur les modèles 3D

Le code peut charger, placer, animer et optimiser des modèles 3D, mais des personnages ou véhicules très réalistes ne doivent pas être fabriqués uniquement avec des sphères, cylindres et formes primitives. Pour atteindre le niveau visuel souhaité, le projet devra intégrer des modèles GLB/GLTF et des animations de qualité, obtenus ou générés légalement. Chaque ressource devra avoir une licence vérifiée et ses crédits documentés.

La méthode retenue reste une méthode pilotée par le code : les scripts peuvent automatiser le téléchargement autorisé, le rangement, le chargement et l'intégration des ressources. Aucun logiciel de modélisation manuel n'est imposé.

## 3. État de départ et précautions

Le dépôt utilise actuellement HTML, CSS, JavaScript et Three.js r128. Le jeu possède déjà une base jouable et plusieurs systèmes : environnement urbain, conduite, circulation, personnages, activités de zémidjan, interface, ambiance et commandes tactiles.

Le code comporte une version assemblée dans `index.html` et des modules dans `src/`. La reconstruction documentée utilise `src/p1.html`, `src/p2.js`, `src/p3.js`, `src/p4.js` et `src/p5.js`. `src/p5.v3.js` est une variante séparée : elle ne doit pas être concaténée avec `src/p5.js` sans décision et vérification préalables.

Les routes OpenStreetMap déjà intégrées doivent conserver leurs attributions et respecter leur licence. Les textures et modèles externes doivent être vérifiés individuellement.

**Règle de sécurité du projet :** ne jamais supprimer ou remplacer une fonctionnalité existante sans avoir compris son rôle, sauvegardé l'état initial et vérifié l'impact. Ne pas réécrire tout le jeu d'un seul coup.

## 4. Les grands chantiers

### Chantier A — Audit, sauvegarde et base stable

- [ ] Examiner l'ensemble du dépôt et identifier les responsabilités de chaque fichier.
- [ ] Comparer la version assemblée `index.html` avec les modules sources.
- [ ] Identifier les doublons, variantes, fonctions fragiles et dépendances CDN.
- [ ] Établir une sauvegarde ou une branche de travail avant les changements importants.
- [ ] Définir une procédure reproductible pour reconstruire le jeu.
- [ ] Vérifier le démarrage, les commandes, la conduite, les collisions, les missions et l'interface.
- [ ] Établir un état de référence des performances sur téléphone.

**Validation :** le jeu de départ est compris, lançable et sauvegardé. Les fonctionnalités existantes sont répertoriées et les risques sont connus.

### Chantier B — Rendu graphique et éclairage

**Statut : En cours — première étape d'équilibrage des performances intégrée.**

- [x] Examiner le renderer, les ombres, les matériaux, les textures et les réglages de qualité existants.
- [x] Conserver les trois profils graphiques (bas, moyen, haut) et ajuster leur résolution de rendu selon la plateforme.
- [x] Ajouter une adaptation dynamique de la résolution : baisse progressive après une période de ralentissement, puis remontée graduelle lorsque la fluidité revient.
- [x] Limiter le coût des ombres du profil haut sur mobile, sans retirer les ombres des profils moyen et haut.
- [ ] Améliorer progressivement les matériaux PBR : asphalte, terre, béton, pavés, façades et végétation.
- [ ] Améliorer l'éclairage naturel et l'exposition de la scène.
- [ ] Améliorer le brouillard, la profondeur, les reflets et l'atmosphère.
- [ ] Remplacer progressivement les éléments urbains les plus simples par des assets 3D détaillés et optimisés.
- [ ] Vérifier le rendu en plein jour, au coucher du soleil et la nuit sur Android.
- [ ] Mesurer les FPS, la chauffe et la stabilité sur plusieurs téléphones avant de fixer les réglages par défaut.

**Référence visuelle :** viser la densité, les détails de matériaux, la qualité d'éclairage et la lisibilité des captures de jeux mobiles de conduite fournies par l'utilisateur, tout en gardant l'identité architecturale et urbaine de Cotonou.

**Validation :** la scène paraît nettement plus crédible et détaillée, reste lisible et conserve une fluidité stable sur les appareils Android ciblés. Aucun niveau de performance mobile n'est déclaré validé avant des mesures réelles.

### Chantier C — Personnage joueur et personnages humains

- [ ] Trouver ou produire des modèles humains 3D détaillés et légalement utilisables.
- [ ] Intégrer les personnages au format GLB/GLTF.
- [ ] Ajouter les animations nécessaires : marche, attente, course, montée et descente de moto, conduite et réactions.
- [x] Raccorder le conducteur principal à une entrée dédiée `models.zemidjan` et au chargeur GLB, sans modifier le contrôleur de la moto.
- [x] Étendre le chargeur pour reconnaître séparément les clips `walk`, `idle` et `ride` ; si le GLB ne fournit pas de clip `ride`, conserver la pose procédurale existante afin de préserver les contacts avec le guidon et les repose-pieds.
- [ ] Adapter les vêtements et silhouettes à l'environnement béninois et aux usages urbains locaux, sans caricature.
- [ ] Améliorer les proportions, les visages, les mains, les postures et les mouvements.
- [ ] Ajouter plusieurs apparences pour éviter la répétition des habitants.
- [ ] Prévoir le niveau de détail (LOD) et la désactivation des animations hors champ.

**Validation :** le conducteur et les passants ont une apparence et des mouvements crédibles à la distance normale de jeu, avec un coût graphique maîtrisé.

### Chantier D — Moto du joueur et véhicules

**Statut : En cours.**

- [ ] Intégrer une moto-taxi détaillée adaptée au contexte local.
- [ ] Améliorer les roues, pneus, guidon, selle, rétroviseurs, phares, clignotants et détails mécaniques.
- [ ] Améliorer le modèle du conducteur sur la moto et ses points de contact.
- [ ] Vérifier la sensation de poids, l'accélération, le freinage et les suspensions.
- [ ] Améliorer l'équilibre de la moto et le comportement en virage.
- [ ] Ajouter des animations et effets cohérents : roues, direction, freinage, éclairage.
- [ ] Améliorer progressivement les voitures, tricycles, bus et camions.
- [ ] Définir des collisions fiables et éviter les blocages injustifiés.

**Intégration des véhicules :** les trois fichiers GLB (moto, berline et SUV) sont présents dans `assets/vehicles/` et déclarés dans le manifeste. `src/p4.js` réutilise les pivots de roues préparés dans les modèles et conserve le modèle procédural en secours. **Corrections circulation :** `src/p5.js` écarte les véhicules du point de départ (distance minimale recherchée de 32 m), évite les regroupements sur une même voie et conserve les rotations initiales des pivots. Les références de roues des berlines/bus sont désormais dynamiques : lorsque le GLB est chargé de façon asynchrone, l'animation bascule sur ses vrais pivots au lieu de continuer à animer les roues provisoires cachées. `index.html` est resynchronisé. **Limite :** ces corrections sont poussées dans le dépôt, mais le rendu, les collisions, la conduite et la rotation effective des roues doivent encore être retestés dans le navigateur et sur Android.

**Validation :** la moto est convaincante en conduite et le joueur garde un contrôle prévisible sur téléphone.

### Chantier E — Ville de Cotonou et environnement

- [ ] Conserver et vérifier le réseau routier issu d'OpenStreetMap.
- [ ] Vérifier la cohérence des routes, intersections, sens de circulation et connexions.
- [ ] Construire des bâtiments plus détaillés et variés, avec une architecture inspirée des quartiers de Cotonou.
- [ ] Ajouter des éléments urbains reconnaissables : boutiques, enseignes, murs, clôtures, poteaux, panneaux, marchés et arrêts.
- [ ] Représenter les monuments identifiables, dont la cathédrale Notre-Dame-de-Miséricorde et sa façade rouge et blanche.
- [ ] Aligner les points de destination du gameplay avec les lieux réellement représentés dans la scène.
- [ ] Améliorer les trottoirs, bordures, sols, caniveaux et accotements.
- [ ] Améliorer les arbres, plantes, palmiers et végétation.
- [ ] Développer les zones de plage et le bord de mer.
- [ ] Organiser la ville en zones/quartiers chargés progressivement.
- [ ] Différencier visuellement Ganhi, Akpakpa, Cadjèhoun et Fidjrossè selon les types de bâtiments et l'ambiance des rues.
- [ ] Construire le chenal lagunaire, ses berges et deux traversées routières ; confirmer leur position avec une référence géographique fiable.
- [ ] Densifier le marché Dantokpa avec des rangées d'étals, parasols, vendeurs et allées accessibles.
- [ ] Ajouter des cours résidentielles clôturées, des portails et des maisons basses à toits variés.
- [ ] Renforcer la plage de Fidjrossè avec des cocotiers, paillotes, hamacs et espaces de repos.
- [ ] Éviter les répétitions trop visibles des bâtiments et accessoires.

**Validation :** les lieux et les ambiances évoquent réellement Cotonou, et les déplacements entre les zones restent cohérents.

### Chantier F — Vie urbaine et intelligence des habitants

**Statut : En cours.**

- [x] Piétons qui marchent sur les abords des îlots et marquent des pauses naturelles ; réaction au klaxon conservée.
- [x] Passants d'ambiance positionnés au bord de la chaussée, qui regardent le joueur proche et lui font signe.
- [x] Motos, voitures, tricycles, bus et camions en circulation sur le réseau existant.
- [x] Vitesse du trafic modulée selon la densité locale et les zones : ralentissement autour du marché et du centre, circulation plus fluide en périphérie.
- [x] Feux tricolores avec alternance des phases et arrêt des véhicules IA au feu rouge.
- [x] Passagers rencontrés physiquement au bord de la route ; interaction limitée à une proximité réelle.
- [x] Animation d'embarquement et de débarquement déjà présente et conservée.
- [x] Désactivation de la génération des demandes de course à distance par téléphone : les offres proviennent des clients visibles dans la rue.
- [ ] Ajouter de véritables traversées piétonnes sécurisées aux intersections.
- [ ] Enrichir les réactions des piétons aux véhicules, aux feux et aux événements de rue.
- [ ] Vérifier les trajectoires, priorités et blocages aux intersections dans le jeu.
- [ ] Tester la densité, les animations et les performances sur Android.

**Validation :** le monde paraît vivant, les déplacements restent cohérents et les passagers sont rencontrés physiquement dans l'environnement, à proximité du joueur. Les tests visuels et Android restent nécessaires.

### Chantier G — Gameplay zémidjan et économie

- [ ] Vérifier le cycle complet : repérer, approcher, s'arrêter, proposer/valider, transporter et déposer le client.
- [ ] Vérifier les destinations et le guidage jusqu'au point d'arrivée.
- [ ] Améliorer la négociation du tarif et rendre les règles compréhensibles.
- [ ] Vérifier que les paiements sont correctement ajoutés au portefeuille en FCFA.
- [ ] Améliorer le suivi des courses et le journal d'activité.
- [ ] Relier la progression à des objectifs compréhensibles.
- [ ] Vérifier l'état de la moto et les conséquences éventuelles de son usure.
- [ ] Préserver un gameplay simple, utile et agréable, sans ajouter des indicateurs inutiles.

**Indicateurs de gameplay prioritaires :** équilibre/état de la moto et solde d'argent du joueur. Les autres éléments d'interface doivent aider à jouer, pas encombrer l'écran.

**Validation :** une course complète peut être réalisée sans bug, du premier contact avec le passager jusqu'au paiement.

### Chantier H — Caméra, immersion et ambiance

**Statut : En cours.**

- [x] Fluidifier le suivi de la moto et les transitions entre les vues grâce à un amortissement progressif de la position et du point regardé.
- [x] Dynamiser la caméra de conduite selon la vitesse : anticipation du regard, recul subtil et vibration contrôlée sur chaussée irrégulière.
- [x] Ajouter une inclinaison discrète de la caméra liée à l'inclinaison de la moto, sans mouvement brusque.
- [x] Lisser les changements de champ de vision pour éviter les zooms/FOV instantanés.
- [x] Conserver les trois modes caméra et le zoom réglable au clavier, aux boutons tactiles et au pincement.
- [x] Conserver la correction de trajectoire de caméra qui évite les bâtiments et les arbres.
- [x] Conserver le reflet solaire à l'écran et les ambiances lumineuses jour/nuit existantes.
- [ ] Ajouter une profondeur de champ légère et adaptative uniquement si elle reste fluide sur les téléphones ciblés.
- [ ] Vérifier la lisibilité des effets de soleil, pluie et nuit sur écran mobile.
- [ ] Tester les transitions de caméra, les collisions de caméra et le zoom sur Android.
- [ ] Mesurer les performances et réduire les effets si nécessaire.
- [ ] Améliorer les sons de moto, circulation, klaxon et environnement.

**Validation :** le joueur ressent la vitesse et les mouvements de la moto sans secousses excessives, perte de visibilité ni baisse de performances. Les essais visuels et Android restent nécessaires.

### Chantier I — Interface et expérience Android

- [x] Première passe CSS de l'écran d'accueil et du HUD : hiérarchie visuelle, panneaux, lisibilité et adaptation responsive paysage.
- [x] Clarifier les libellés tactiles (KLAXON, VUE) et renforcer les zones de pression.
- [ ] Vérifier le joystick, accélérateur, frein, klaxon, caméra et zoom.
- [x] Conserver les informations essentielles dans le HUD : argent, état de la moto, carburant, carte, vitesse et course.
- [x] Repositionner et dimensionner les commandes tactiles et les panneaux pour limiter leur emprise.
- [x] Refonte visuelle des dialogues passagers, du carnet et des notifications ; ajout des contrôles de fermeture du carnet.
- [x] Ajouter un menu pause, reprise, réglages graphiques et son ; validation des interactions et rotations encore à effectuer.
- [ ] Vérifier la sauvegarde et la restauration de la progression si elles sont présentes.

**État :** menu pause et paramètres fonctionnels côté code ; améliorations visuelles des dialogues, carnet, notifications, missions et commandes tactiles intégrées dans `src/p1.html` et `src/p5.js`, puis synchronisées dans `index.html`. Tests de navigation, de tactile, d'orientation et d'affichage Android encore nécessaires.\n\n**Validation :** l'expérience est entièrement jouable au tactile en paysage, sans dépendre d'un clavier.

### Chantier J — Optimisation et stabilité

- [ ] Mesurer les performances avant et après chaque amélioration graphique.
- [ ] Utiliser InstancedMesh pour les objets répétés lorsque pertinent.
- [ ] Mettre en place le frustum culling et des niveaux de détail (LOD).
- [ ] Charger les quartiers et ressources progressivement.
- [ ] Réduire les appels de rendu et les matériaux coûteux.
- [ ] Compresser les textures et modèles 3D lorsque possible.
- [ ] Libérer les ressources GPU et mémoire qui ne sont plus utilisées.
- [ ] Adapter la résolution et les ombres au niveau de qualité choisi.
- [ ] Prévenir les fuites mémoire et les ralentissements au fil du temps.
- [ ] Tester sur des téléphones modestes et plus puissants.

**Objectif de performance :** viser 30 FPS stables sur les appareils Android compatibles, avec une qualité graphique adaptée à leur capacité. Ne pas promettre ce résultat avant des tests réels.

**Validation :** le jeu reste stable pendant une session prolongée et propose un niveau de qualité adapté aux appareils testés.

### Chantier K — Tests, livraison et maintenance

- [ ] Établir une liste de tests manuels pour chaque système.
- [ ] Ajouter des tests automatisés là où ils sont pertinents.
- [ ] Tester les principaux navigateurs et appareils Android.
- [ ] Tester les performances en ville dense et dans une zone plus légère.
- [ ] Vérifier les erreurs console, chargements d'assets et problèmes WebGL.
- [ ] Vérifier les licences, crédits et sources des ressources.
- [ ] Documenter les changements importants.
- [ ] Préparer une version stable et une procédure de retour arrière.
- [ ] Mettre à jour ce document à chaque chantier terminé ou réorganisé.

**Validation :** chaque version publiée dispose d'un état connu, de tests effectués et d'une liste claire des limites restantes.

## 5. Ordre d'exécution recommandé

Les chantiers sont interdépendants. L'ordre ci-dessous évite de construire toute la ville sur une base graphique ou technique instable.

| Étape | Travail principal | Résultat attendu |
| --- | --- | --- |
| 1 | Audit et sauvegarde | Base stable et connue |
| 2 | Prototype graphique limité | Une petite scène de référence convaincante |
| 3 | Personnage et moto | Duo conducteur/moto de qualité |
| 4 | Matériaux et bâtiments | Environnement de référence amélioré |
| 5 | Passants et circulation | Scène vivante |
| 6 | Passagers et course complète | Boucle de gameplay validée |
| 7 | Extension de la ville | Plus de quartiers et de diversité |
| 8 | Jour/nuit, météo, sons et caméra | Immersion renforcée |
| 9 | Optimisation Android | Performance et stabilité |
| 10 | Tests finaux et livraison | Version stable |

## 6. Première livraison visuelle : la scène pilote

Avant de transformer toute la carte, réaliser une petite scène jouable qui servira de référence pour la qualité finale.

Elle doit contenir :

- Une portion de route inspirée de Cotonou.
- Une moto-taxi détaillée.
- Un conducteur avec une posture de conduite crédible.
- Quelques bâtiments et façades locales.
- Des arbres et éléments de rue.
- Quelques passants animés.
- Un éclairage naturel convaincant.
- Une caméra de conduite fluide.
- Les commandes et le comportement de moto déjà fonctionnels.

**Critère de décision :** ne généraliser les nouveaux modèles et réglages à toute la ville qu'après validation visuelle, technique et sur Android de cette scène pilote.

## 7. Architecture cible à atteindre progressivement

Cette organisation est une cible de refactorisation, pas une obligation de déplacer immédiatement tous les fichiers. Le code existant doit continuer à fonctionner pendant la transition.

```text
COTONOU-LIVE/
├── index.html
├── style.css
├── README.md
├── ROADMAP.md
├── src/
│   ├── main.js
│   ├── engine/
│   │   ├── renderer.js
│   │   ├── lighting.js
│   │   ├── camera.js
│   │   └── performance.js
│   ├── world/
│   │   ├── roads.js
│   │   ├── buildings.js
│   │   ├── vegetation.js
│   │   └── environment.js
│   ├── characters/
│   │   ├── human-loader.js
│   │   ├── animations.js
│   │   └── pedestrians.js
│   ├── vehicles/
│   │   ├── motorcycle.js
│   │   ├── cars.js
│   │   └── traffic.js
│   ├── gameplay/
│   │   ├── player.js
│   │   ├── passengers.js
│   │   ├── missions.js
│   │   └── economy.js
│   └── systems/
│       ├── collisions.js
│       ├── weather.js
│       ├── day-night.js
│       └── audio.js
├── assets/
│   ├── characters/
│   ├── motorcycles/
│   ├── vehicles/
│   ├── buildings/
│   ├── textures/
│   ├── animations/
│   ├── sounds/
│   └── data/
└── tools/
```

## 8. Règles obligatoires pour chaque intervention de développement

1. Lire le code concerné avant de le modifier.
2. Comprendre les dépendances entre `index.html` et les modules sources.
3. Préserver les fonctionnalités existantes, sauf décision motivée et validée.
4. Faire des changements progressifs et faciles à vérifier.
5. Ne pas reconstruire le jeu de zéro.
6. Ne pas remplacer les vraies routes de Cotonou par une carte fictive.
7. Ne pas créer de passagers distants : ils doivent être présents dans le monde proche du joueur.
8. Ne pas utiliser des primitives comme solution finale pour les éléments qui doivent être réalistes.
9. Vérifier la licence de chaque modèle, texture, animation, son ou autre ressource.
10. Ne pas migrer Three.js d'une version à une autre en une seule opération risquée. Toute migration doit être justifiée, progressive et testée.
11. Tester les changements sur ordinateur puis sur Android lorsque cela est possible.
12. Mesurer les performances avant de conclure qu'une optimisation est réussie.
13. Ne jamais déclarer un chantier terminé sans avoir vérifié ses critères de validation.
14. Mettre à jour ce document après chaque étape réellement accomplie.

## 9. Suivi de progression

Les cases ci-dessous indiquent l'état réel du projet. Elles ne doivent être cochées qu'après réalisation et vérification.

| Chantier | Statut | Condition pour le marquer terminé |
| --- | --- | --- |
| A — Audit et base stable | À faire | Audit, sauvegarde et tests de référence effectués |
| B — Rendu graphique | À faire | Scène pilote validée visuellement et techniquement |
| C — Personnages | En cours | Chargeur GLB/GLTF préparé et direction artistique détaillée ; modèles locaux réels, animations et tests restent à réaliser |
| D — Moto et véhicules | En cours | Trois GLB (moto, berline, SUV) présents et déclarés dans le manifeste ; validation en scène, roues, conduite, collisions et Android encore à effectuer |
| E — Ville de Cotonou | En cours | Prototype de chenal et deux ponts, profils de quartiers, marché densifié, cours résidentielles, mobilier de rue, paillotes/hamacs et palmeraie ajoutés au code ; rendu, circulation sur les ponts et position géographique à vérifier |
| F — Vie urbaine | En cours | Piétons, circulation, pivots des véhicules et passagers proches validés en situation |
| G — Gameplay zémidjan | À faire | Course complète et paiement testés |
| H — Immersion | À faire | Caméra, météo, jour/nuit et sons testés |
| I — Interface Android | À faire | Commandes tactiles paysage validées |
| J — Optimisation | À faire | Tests de performance sur appareils réels |
| K — Livraison | À faire | Procédure de test et version stable documentées |

### Chantier 4 — Matériaux et éclairage

**Statut : En cours.**

- [ ] Routes : renforcer l'asphalte avec relief PBR subtil, usure, fissures et réparations sans répétition excessive.
- [ ] Murs : exploiter les textures béton et peinture, avec relief discret, salissures et imperfections.
- [ ] Vêtements : passer les tissus à des matériaux PBR rugueux avec texture et relief maîtrisé.
- [ ] Soleil : régler l'éclairage naturel, les couleurs et l'exposition selon l'heure.
- [ ] Nuit : vérifier les lampadaires, les phares, les halos et la portée lumineuse.
- [ ] Ombres : assurer des ombres cohérentes entre personnages, bâtiments, végétation et véhicules, avec un coût adapté à Android.
- [ ] Eau : animer les textures de surface et améliorer les reflets du chenal et de la mer.
- [ ] Préserver les textures PBR déjà présentes et améliorer leur utilisation plutôt que les remplacer.

**Déjà intégré dans le code :** asphalte, béton, toitures et textures de façades utilisent désormais des matériaux MeshStandardMaterial avec relief subtil via bumpMap. Les tissus wax des personnages utilisent également un matériau PBR rugueux avec bump discret. L'eau du chenal réutilise la texture de mer animée déjà présente.

**Validation restante :** inspection visuelle des surfaces et des reflets, vérification des ombres et éclairages au fil du cycle jour/nuit, puis mesure des performances sur navigateur et Android. Aucune validation visuelle ou mesure Android n'est déclarée à ce stade.

### Chantier 4 — Soleil, lampadaires, phares et ombres

**Statut : Intégration technique effectuée, validation visuelle nocturne en attente.**

- [x] Profil jour/nuit : ambiance nocturne assombrie et profil de minuit continu sur 24 h.
- [x] Soleil/lune : réglage de la lumière directionnelle et du cadrage des ombres.
- [x] Lampadaires : têtes de lampes émissives et éclairage local limité aux réverbères proches du joueur (2 sources sur mobile, 4 sur ordinateur, sans ombres locales).
- [x] Phare de la moto : portée et angle du projecteur augmentés, faisceau visuel élargi.
- [x] Ombres : frustum resserré, biais ajustés et résolution adaptative selon le niveau de qualité.
- [ ] Tests visuels à l'aube, en journée, au crépuscule et en pleine nuit.
- [ ] Vérifier la portée réelle des lampadaires et du phare, les artefacts d'ombres et la fluidité sur Android.
- [ ] Ajuster les intensités après observation sur appareil réel.

**Précision technique :** les lampadaires proches utilisent quelques lumières ponctuelles sans ombres afin de limiter le coût GPU. Les ombres projetées restent assurées par la lumière directionnelle principale. Les tests navigateur et Android ne sont pas encore déclarés réussis.

# COTONOU LiVe — Feuille de route officielle

> Document de référence du développement. Cette feuille de route décrit la direction du projet, les chantiers à réaliser, leur ordre de priorité et les critères qui permettront de valider chaque étape. Elle doit être mise à jour au fur et à mesure du travail réel.

## 1. Vision et objectif final

Créer **COTONOU LiVe**, un jeu de simulation de vie urbaine en 3D sur Android et navigateur, dans lequel le joueur incarne un conducteur de taxi-moto (zémidjan) qui travaille et circule dans une représentation immersive de Cotonou, au Bénin.

L'objectif est de donner au joueur l'impression de parcourir une ville vivante et crédible, avec des rues, des quartiers, des habitants, des commerces, des véhicules et des ambiances inspirés de Cotonou. Le jeu doit être agréable à conduire, visuellement détaillé, stable sur téléphone et construit progressivement à partir du code existant.

### Expérience recherchée

- Jeu jouable en priorité sur Android, en orientation paysage.
- Monde urbain 3D immersif, avec une caméra de conduite et des vues alternatives.
- Conduite d'une moto-taxi avec accélération, freinage, direction, équilibre, suspensions et collisions cohérentes.
- Passagers visibles dans l'environnement, qui peuvent être repérés à proximité du joueur.
- Le joueur s'arrête près d'un passager, accepte une course, le transporte jusqu'à sa destination et reçoit son paiement en FCFA.
- Circulation crédible : motos, voitures, tricycles, bus, camions et piétons.
- Quartiers, routes, bâtiments, végétation, marchés, lieux publics, plage et bord de mer inspirés de Cotonou.
- Ambiance évolutive : matin, journée, coucher de soleil, nuit, éclairage des rues, phares et météo.
- Progression claire : argent du joueur, état de la moto, réputation, courses et objectifs.
- Qualité graphique élevée, tout en conservant des performances adaptées aux téléphones Android.

## 2. Décisions techniques validées

| Sujet | Décision |
| --- | --- |
| Projet de départ | Conserver le dépôt et le jeu existants |
| Moteur 3D | Garder Three.js |
| Technologie | HTML, CSS et JavaScript |
| Méthode de développement | Code avec ChatGPT/Codex, sans exiger l'utilisation manuelle de Blender ou Maya |
| Niveau graphique visé | Élevé, avec recherche de réalisme |
| Plateforme prioritaire | Android, orientation paysage |
| Formats d'assets 3D | GLB/GLTF lorsque des modèles externes sont nécessaires |

### Principe important sur les modèles 3D

Le code peut charger, placer, animer et optimiser des modèles 3D, mais des personnages ou véhicules très réalistes ne doivent pas être fabriqués uniquement avec des sphères, cylindres et formes primitives. Pour atteindre le niveau visuel souhaité, le projet devra intégrer des modèles GLB/GLTF et des animations de qualité, obtenus ou générés légalement. Chaque ressource devra avoir une licence vérifiée et ses crédits documentés.

La méthode retenue reste une méthode pilotée par le code : les scripts peuvent automatiser le téléchargement autorisé, le rangement, le chargement et l'intégration des ressources. Aucun logiciel de modélisation manuel n'est imposé.

## 3. État de départ et précautions

Le dépôt utilise actuellement HTML, CSS, JavaScript et Three.js r128. Le jeu possède déjà une base jouable et plusieurs systèmes : environnement urbain, conduite, circulation, personnages, activités de zémidjan, interface, ambiance et commandes tactiles.

Le code comporte une version assemblée dans `index.html` et des modules dans `src/`. La reconstruction documentée utilise `src/p1.html`, `src/p2.js`, `src/p3.js`, `src/p4.js` et `src/p5.js`. `src/p5.v3.js` est une variante séparée : elle ne doit pas être concaténée avec `src/p5.js` sans décision et vérification préalables.

Les routes OpenStreetMap déjà intégrées doivent conserver leurs attributions et respecter leur licence. Les textures et modèles externes doivent être vérifiés individuellement.

**Règle de sécurité du projet :** ne jamais supprimer ou remplacer une fonctionnalité existante sans avoir compris son rôle, sauvegardé l'état initial et vérifié l'impact. Ne pas réécrire tout le jeu d'un seul coup.

## 4. Les grands chantiers

### Chantier A — Audit, sauvegarde et base stable

- [ ] Examiner l'ensemble du dépôt et identifier les responsabilités de chaque fichier.
- [ ] Comparer la version assemblée `index.html` avec les modules sources.
- [ ] Identifier les doublons, variantes, fonctions fragiles et dépendances CDN.
- [ ] Établir une sauvegarde ou une branche de travail avant les changements importants.
- [ ] Définir une procédure reproductible pour reconstruire le jeu.
- [ ] Vérifier le démarrage, les commandes, la conduite, les collisions, les missions et l'interface.
- [ ] Établir un état de référence des performances sur téléphone.

**Validation :** le jeu de départ est compris, lançable et sauvegardé. Les fonctionnalités existantes sont répertoriées et les risques sont connus.

### Chantier B — Rendu graphique et éclairage

**Statut : En cours — première étape d'équilibrage des performances intégrée.**

- [x] Examiner le renderer, les ombres, les matériaux, les textures et les réglages de qualité existants.
- [x] Conserver les trois profils graphiques (bas, moyen, haut) et ajuster leur résolution de rendu selon la plateforme.
- [x] Ajouter une adaptation dynamique de la résolution : baisse progressive après une période de ralentissement, puis remontée graduelle lorsque la fluidité revient.
- [x] Limiter le coût des ombres du profil haut sur mobile, sans retirer les ombres des profils moyen et haut.
- [ ] Améliorer progressivement les matériaux PBR : asphalte, terre, béton, pavés, façades et végétation.
- [ ] Améliorer l'éclairage naturel et l'exposition de la scène.
- [ ] Améliorer le brouillard, la profondeur, les reflets et l'atmosphère.
- [ ] Remplacer progressivement les éléments urbains les plus simples par des assets 3D détaillés et optimisés.
- [ ] Vérifier le rendu en plein jour, au coucher du soleil et la nuit sur Android.
- [ ] Mesurer les FPS, la chauffe et la stabilité sur plusieurs téléphones avant de fixer les réglages par défaut.

**Référence visuelle :** viser la densité, les détails de matériaux, la qualité d'éclairage et la lisibilité des captures de jeux mobiles de conduite fournies par l'utilisateur, tout en gardant l'identité architecturale et urbaine de Cotonou.

**Validation :** la scène paraît nettement plus crédible et détaillée, reste lisible et conserve une fluidité stable sur les appareils Android ciblés. Aucun niveau de performance mobile n'est déclaré validé avant des mesures réelles.

### Chantier C — Personnage joueur et personnages humains

- [ ] Trouver ou produire des modèles humains 3D détaillés et légalement utilisables.
- [ ] Intégrer les personnages au format GLB/GLTF.
- [ ] Ajouter les animations nécessaires : marche, attente, course, montée et descente de moto, conduite et réactions.
- [x] Raccorder le conducteur principal à une entrée dédiée `models.zemidjan` et au chargeur GLB, sans modifier le contrôleur de la moto.
- [x] Étendre le chargeur pour reconnaître séparément les clips `walk`, `idle` et `ride` ; si le GLB ne fournit pas de clip `ride`, conserver la pose procédurale existante afin de préserver les contacts avec le guidon et les repose-pieds.
- [ ] Adapter les vêtements et silhouettes à l'environnement béninois et aux usages urbains locaux, sans caricature.
- [ ] Améliorer les proportions, les visages, les mains, les postures et les mouvements.
- [ ] Ajouter plusieurs apparences pour éviter la répétition des habitants.
- [ ] Prévoir le niveau de détail (LOD) et la désactivation des animations hors champ.

**Validation :** le conducteur et les passants ont une apparence et des mouvements crédibles à la distance normale de jeu, avec un coût graphique maîtrisé.

### Chantier D — Moto du joueur et véhicules

**Statut : En cours.**

- [ ] Intégrer une moto-taxi détaillée adaptée au contexte local.
- [ ] Améliorer les roues, pneus, guidon, selle, rétroviseurs, phares, clignotants et détails mécaniques.
- [ ] Améliorer le modèle du conducteur sur la moto et ses points de contact.
- [ ] Vérifier la sensation de poids, l'accélération, le freinage et les suspensions.
- [ ] Améliorer l'équilibre de la moto et le comportement en virage.
- [ ] Ajouter des animations et effets cohérents : roues, direction, freinage, éclairage.
- [ ] Améliorer progressivement les voitures, tricycles, bus et camions.
- [ ] Définir des collisions fiables et éviter les blocages injustifiés.

**Intégration des véhicules :** les trois fichiers GLB (moto, berline et SUV) sont présents dans `assets/vehicles/` et déclarés dans le manifeste. `src/p4.js` réutilise les pivots de roues préparés dans les modèles et conserve le modèle procédural en secours. **Corrections circulation :** `src/p5.js` écarte les véhicules du point de départ (distance minimale recherchée de 32 m), évite les regroupements sur une même voie et conserve les rotations initiales des pivots. Les références de roues des berlines/bus sont désormais dynamiques : lorsque le GLB est chargé de façon asynchrone, l'animation bascule sur ses vrais pivots au lieu de continuer à animer les roues provisoires cachées. `index.html` est resynchronisé. **Limite :** ces corrections sont poussées dans le dépôt, mais le rendu, les collisions, la conduite et la rotation effective des roues doivent encore être retestés dans le navigateur et sur Android.

**Validation :** la moto est convaincante en conduite et le joueur garde un contrôle prévisible sur téléphone.

### Chantier E — Ville de Cotonou et environnement

- [ ] Conserver et vérifier le réseau routier issu d'OpenStreetMap.
- [ ] Vérifier la cohérence des routes, intersections, sens de circulation et connexions.
- [ ] Construire des bâtiments plus détaillés et variés, avec une architecture inspirée des quartiers de Cotonou.
- [ ] Ajouter des éléments urbains reconnaissables : boutiques, enseignes, murs, clôtures, poteaux, panneaux, marchés et arrêts.
- [ ] Représenter les monuments identifiables, dont la cathédrale Notre-Dame-de-Miséricorde et sa façade rouge et blanche.
- [ ] Aligner les points de destination du gameplay avec les lieux réellement représentés dans la scène.
- [ ] Améliorer les trottoirs, bordures, sols, caniveaux et accotements.
- [ ] Améliorer les arbres, plantes, palmiers et végétation.
- [ ] Développer les zones de plage et le bord de mer.
- [ ] Organiser la ville en zones/quartiers chargés progressivement.
- [ ] Différencier visuellement Ganhi, Akpakpa, Cadjèhoun et Fidjrossè selon les types de bâtiments et l'ambiance des rues.
- [ ] Construire le chenal lagunaire, ses berges et deux traversées routières ; confirmer leur position avec une référence géographique fiable.
- [ ] Densifier le marché Dantokpa avec des rangées d'étals, parasols, vendeurs et allées accessibles.
- [ ] Ajouter des cours résidentielles clôturées, des portails et des maisons basses à toits variés.
- [ ] Renforcer la plage de Fidjrossè avec des cocotiers, paillotes, hamacs et espaces de repos.
- [ ] Éviter les répétitions trop visibles des bâtiments et accessoires.

**Validation :** les lieux et les ambiances évoquent réellement Cotonou, et les déplacements entre les zones restent cohérents.

### Chantier F — Vie urbaine et intelligence des habitants

**Statut : En cours.**

- [x] Piétons qui marchent sur les abords des îlots et marquent des pauses naturelles ; réaction au klaxon conservée.
- [x] Passants d'ambiance positionnés au bord de la chaussée, qui regardent le joueur proche et lui font signe.
- [x] Motos, voitures, tricycles, bus et camions en circulation sur le réseau existant.
- [x] Vitesse du trafic modulée selon la densité locale et les zones : ralentissement autour du marché et du centre, circulation plus fluide en périphérie.
- [x] Feux tricolores avec alternance des phases et arrêt des véhicules IA au feu rouge.
- [x] Passagers rencontrés physiquement au bord de la route ; interaction limitée à une proximité réelle.
- [x] Animation d'embarquement et de débarquement déjà présente et conservée.
- [x] Désactivation de la génération des demandes de course à distance par téléphone : les offres proviennent des clients visibles dans la rue.
- [ ] Ajouter de véritables traversées piétonnes sécurisées aux intersections.
- [ ] Enrichir les réactions des piétons aux véhicules, aux feux et aux événements de rue.
- [ ] Vérifier les trajectoires, priorités et blocages aux intersections dans le jeu.
- [ ] Tester la densité, les animations et les performances sur Android.

**Validation :** le monde paraît vivant, les déplacements restent cohérents et les passagers sont rencontrés physiquement dans l'environnement, à proximité du joueur. Les tests visuels et Android restent nécessaires.

### Chantier G — Gameplay zémidjan et économie

- [ ] Vérifier le cycle complet : repérer, approcher, s'arrêter, proposer/valider, transporter et déposer le client.
- [ ] Vérifier les destinations et le guidage jusqu'au point d'arrivée.
- [ ] Améliorer la négociation du tarif et rendre les règles compréhensibles.
- [ ] Vérifier que les paiements sont correctement ajoutés au portefeuille en FCFA.
- [ ] Améliorer le suivi des courses et le journal d'activité.
- [ ] Relier la progression à des objectifs compréhensibles.
- [ ] Vérifier l'état de la moto et les conséquences éventuelles de son usure.
- [ ] Préserver un gameplay simple, utile et agréable, sans ajouter des indicateurs inutiles.

**Indicateurs de gameplay prioritaires :** équilibre/état de la moto et solde d'argent du joueur. Les autres éléments d'interface doivent aider à jouer, pas encombrer l'écran.

**Validation :** une course complète peut être réalisée sans bug, du premier contact avec le passager jusqu'au paiement.

### Chantier H — Caméra, immersion et ambiance

**Statut : En cours.**

- [x] Fluidifier le suivi de la moto et les transitions entre les vues grâce à un amortissement progressif de la position et du point regardé.
- [x] Dynamiser la caméra de conduite selon la vitesse : anticipation du regard, recul subtil et vibration contrôlée sur chaussée irrégulière.
- [x] Ajouter une inclinaison discrète de la caméra liée à l'inclinaison de la moto, sans mouvement brusque.
- [x] Lisser les changements de champ de vision pour éviter les zooms/FOV instantanés.
- [x] Conserver les trois modes caméra et le zoom réglable au clavier, aux boutons tactiles et au pincement.
- [x] Conserver la correction de trajectoire de caméra qui évite les bâtiments et les arbres.
- [x] Conserver le reflet solaire à l'écran et les ambiances lumineuses jour/nuit existantes.
- [ ] Ajouter une profondeur de champ légère et adaptative uniquement si elle reste fluide sur les téléphones ciblés.
- [ ] Vérifier la lisibilité des effets de soleil, pluie et nuit sur écran mobile.
- [ ] Tester les transitions de caméra, les collisions de caméra et le zoom sur Android.
- [ ] Mesurer les performances et réduire les effets si nécessaire.
- [ ] Améliorer les sons de moto, circulation, klaxon et environnement.

**Validation :** le joueur ressent la vitesse et les mouvements de la moto sans secousses excessives, perte de visibilité ni baisse de performances. Les essais visuels et Android restent nécessaires.

### Chantier I — Interface et expérience Android

- [x] Première passe CSS de l'écran d'accueil et du HUD : hiérarchie visuelle, panneaux, lisibilité et adaptation responsive paysage.
- [ ] Rendre les commandes tactiles confortables et réactives.
- [ ] Vérifier le joystick, accélérateur, frein, klaxon, caméra et zoom.
- [x] Conserver les informations essentielles dans le HUD : argent, état de la moto, carburant, carte, vitesse et course.
- [ ] Éviter les éléments qui masquent la route.
- [ ] Reprendre et tester les fenêtres de dialogue, le carnet, les retours d'interaction et les états de pause.
- [ ] Tester les changements de focus, les pauses, le retour au jeu et les rotations d'écran.
- [ ] Vérifier la sauvegarde et la restauration de la progression si elles sont présentes.

**État :** première passe visuelle intégrée dans `src/p1.html` et synchronisée dans `index.html`. Les contrôles tactiles, dialogues, tailles d'écran et orientation doivent encore être testés sur navigateurs et appareils Android.\n\n**Validation :** l'expérience est entièrement jouable au tactile en paysage, sans dépendre d'un clavier.

### Chantier J — Optimisation et stabilité

- [ ] Mesurer les performances avant et après chaque amélioration graphique.
- [ ] Utiliser InstancedMesh pour les objets répétés lorsque pertinent.
- [ ] Mettre en place le frustum culling et des niveaux de détail (LOD).
- [ ] Charger les quartiers et ressources progressivement.
- [ ] Réduire les appels de rendu et les matériaux coûteux.
- [ ] Compresser les textures et modèles 3D lorsque possible.
- [ ] Libérer les ressources GPU et mémoire qui ne sont plus utilisées.
- [ ] Adapter la résolution et les ombres au niveau de qualité choisi.
- [ ] Prévenir les fuites mémoire et les ralentissements au fil du temps.
- [ ] Tester sur des téléphones modestes et plus puissants.

**Objectif de performance :** viser 30 FPS stables sur les appareils Android compatibles, avec une qualité graphique adaptée à leur capacité. Ne pas promettre ce résultat avant des tests réels.

**Validation :** le jeu reste stable pendant une session prolongée et propose un niveau de qualité adapté aux appareils testés.

### Chantier K — Tests, livraison et maintenance

- [ ] Établir une liste de tests manuels pour chaque système.
- [ ] Ajouter des tests automatisés là où ils sont pertinents.
- [ ] Tester les principaux navigateurs et appareils Android.
- [ ] Tester les performances en ville dense et dans une zone plus légère.
- [ ] Vérifier les erreurs console, chargements d'assets et problèmes WebGL.
- [ ] Vérifier les licences, crédits et sources des ressources.
- [ ] Documenter les changements importants.
- [ ] Préparer une version stable et une procédure de retour arrière.
- [ ] Mettre à jour ce document à chaque chantier terminé ou réorganisé.

**Validation :** chaque version publiée dispose d'un état connu, de tests effectués et d'une liste claire des limites restantes.

## 5. Ordre d'exécution recommandé

Les chantiers sont interdépendants. L'ordre ci-dessous évite de construire toute la ville sur une base graphique ou technique instable.

| Étape | Travail principal | Résultat attendu |
| --- | --- | --- |
| 1 | Audit et sauvegarde | Base stable et connue |
| 2 | Prototype graphique limité | Une petite scène de référence convaincante |
| 3 | Personnage et moto | Duo conducteur/moto de qualité |
| 4 | Matériaux et bâtiments | Environnement de référence amélioré |
| 5 | Passants et circulation | Scène vivante |
| 6 | Passagers et course complète | Boucle de gameplay validée |
| 7 | Extension de la ville | Plus de quartiers et de diversité |
| 8 | Jour/nuit, météo, sons et caméra | Immersion renforcée |
| 9 | Optimisation Android | Performance et stabilité |
| 10 | Tests finaux et livraison | Version stable |

## 6. Première livraison visuelle : la scène pilote

Avant de transformer toute la carte, réaliser une petite scène jouable qui servira de référence pour la qualité finale.

Elle doit contenir :

- Une portion de route inspirée de Cotonou.
- Une moto-taxi détaillée.
- Un conducteur avec une posture de conduite crédible.
- Quelques bâtiments et façades locales.
- Des arbres et éléments de rue.
- Quelques passants animés.
- Un éclairage naturel convaincant.
- Une caméra de conduite fluide.
- Les commandes et le comportement de moto déjà fonctionnels.

**Critère de décision :** ne généraliser les nouveaux modèles et réglages à toute la ville qu'après validation visuelle, technique et sur Android de cette scène pilote.

## 7. Architecture cible à atteindre progressivement

Cette organisation est une cible de refactorisation, pas une obligation de déplacer immédiatement tous les fichiers. Le code existant doit continuer à fonctionner pendant la transition.

```text
COTONOU-LIVE/
├── index.html
├── style.css
├── README.md
├── ROADMAP.md
├── src/
│   ├── main.js
│   ├── engine/
│   │   ├── renderer.js
│   │   ├── lighting.js
│   │   ├── camera.js
│   │   └── performance.js
│   ├── world/
│   │   ├── roads.js
│   │   ├── buildings.js
│   │   ├── vegetation.js
│   │   └── environment.js
│   ├── characters/
│   │   ├── human-loader.js
│   │   ├── animations.js
│   │   └── pedestrians.js
│   ├── vehicles/
│   │   ├── motorcycle.js
│   │   ├── cars.js
│   │   └── traffic.js
│   ├── gameplay/
│   │   ├── player.js
│   │   ├── passengers.js
│   │   ├── missions.js
│   │   └── economy.js
│   └── systems/
│       ├── collisions.js
│       ├── weather.js
│       ├── day-night.js
│       └── audio.js
├── assets/
│   ├── characters/
│   ├── motorcycles/
│   ├── vehicles/
│   ├── buildings/
│   ├── textures/
│   ├── animations/
│   ├── sounds/
│   └── data/
└── tools/
```

## 8. Règles obligatoires pour chaque intervention de développement

1. Lire le code concerné avant de le modifier.
2. Comprendre les dépendances entre `index.html` et les modules sources.
3. Préserver les fonctionnalités existantes, sauf décision motivée et validée.
4. Faire des changements progressifs et faciles à vérifier.
5. Ne pas reconstruire le jeu de zéro.
6. Ne pas remplacer les vraies routes de Cotonou par une carte fictive.
7. Ne pas créer de passagers distants : ils doivent être présents dans le monde proche du joueur.
8. Ne pas utiliser des primitives comme solution finale pour les éléments qui doivent être réalistes.
9. Vérifier la licence de chaque modèle, texture, animation, son ou autre ressource.
10. Ne pas migrer Three.js d'une version à une autre en une seule opération risquée. Toute migration doit être justifiée, progressive et testée.
11. Tester les changements sur ordinateur puis sur Android lorsque cela est possible.
12. Mesurer les performances avant de conclure qu'une optimisation est réussie.
13. Ne jamais déclarer un chantier terminé sans avoir vérifié ses critères de validation.
14. Mettre à jour ce document après chaque étape réellement accomplie.

## 9. Suivi de progression

Les cases ci-dessous indiquent l'état réel du projet. Elles ne doivent être cochées qu'après réalisation et vérification.

| Chantier | Statut | Condition pour le marquer terminé |
| --- | --- | --- |
| A — Audit et base stable | À faire | Audit, sauvegarde et tests de référence effectués |
| B — Rendu graphique | À faire | Scène pilote validée visuellement et techniquement |
| C — Personnages | En cours | Chargeur GLB/GLTF préparé et direction artistique détaillée ; modèles locaux réels, animations et tests restent à réaliser |
| D — Moto et véhicules | En cours | Trois GLB (moto, berline, SUV) présents et déclarés dans le manifeste ; validation en scène, roues, conduite, collisions et Android encore à effectuer |
| E — Ville de Cotonou | En cours | Prototype de chenal et deux ponts, profils de quartiers, marché densifié, cours résidentielles, mobilier de rue, paillotes/hamacs et palmeraie ajoutés au code ; rendu, circulation sur les ponts et position géographique à vérifier |
| F — Vie urbaine | En cours | Piétons, circulation, pivots des véhicules et passagers proches validés en situation |
| G — Gameplay zémidjan | À faire | Course complète et paiement testés |
| H — Immersion | À faire | Caméra, météo, jour/nuit et sons testés |
| I — Interface Android | À faire | Commandes tactiles paysage validées |
| J — Optimisation | À faire | Tests de performance sur appareils réels |
| K — Livraison | À faire | Procédure de test et version stable documentées |

### Chantier 4 — Matériaux et éclairage

**Statut : En cours.**

- [ ] Routes : renforcer l'asphalte avec relief PBR subtil, usure, fissures et réparations sans répétition excessive.
- [ ] Murs : exploiter les textures béton et peinture, avec relief discret, salissures et imperfections.
- [ ] Vêtements : passer les tissus à des matériaux PBR rugueux avec texture et relief maîtrisé.
- [ ] Soleil : régler l'éclairage naturel, les couleurs et l'exposition selon l'heure.
- [ ] Nuit : vérifier les lampadaires, les phares, les halos et la portée lumineuse.
- [ ] Ombres : assurer des ombres cohérentes entre personnages, bâtiments, végétation et véhicules, avec un coût adapté à Android.
- [ ] Eau : animer les textures de surface et améliorer les reflets du chenal et de la mer.
- [ ] Préserver les textures PBR déjà présentes et améliorer leur utilisation plutôt que les remplacer.

**Déjà intégré dans le code :** asphalte, béton, toitures et textures de façades utilisent désormais des matériaux MeshStandardMaterial avec relief subtil via bumpMap. Les tissus wax des personnages utilisent également un matériau PBR rugueux avec bump discret. L'eau du chenal réutilise la texture de mer animée déjà présente.

**Validation restante :** inspection visuelle des surfaces et des reflets, vérification des ombres et éclairages au fil du cycle jour/nuit, puis mesure des performances sur navigateur et Android. Aucune validation visuelle ou mesure Android n'est déclarée à ce stade.

### Chantier 4 — Soleil, lampadaires, phares et ombres

**Statut : Intégration technique effectuée, validation visuelle nocturne en attente.**

- [x] Profil jour/nuit : ambiance nocturne assombrie et profil de minuit continu sur 24 h.
- [x] Soleil/lune : réglage de la lumière directionnelle et du cadrage des ombres.
- [x] Lampadaires : têtes de lampes émissives et éclairage local limité aux réverbères proches du joueur (2 sources sur mobile, 4 sur ordinateur, sans ombres locales).
- [x] Phare de la moto : portée et angle du projecteur augmentés, faisceau visuel élargi.
- [x] Ombres : frustum resserré, biais ajustés et résolution adaptative selon le niveau de qualité.
- [ ] Tests visuels à l'aube, en journée, au crépuscule et en pleine nuit.
- [ ] Vérifier la portée réelle des lampadaires et du phare, les artefacts d'ombres et la fluidité sur Android.
- [ ] Ajuster les intensités après observation sur appareil réel.

**Précision technique :** les lampadaires proches utilisent quelques lumières ponctuelles sans ombres afin de limiter le coût GPU. Les ombres projetées restent assurées par la lumière directionnelle principale. Les tests navigateur et Android ne sont pas encore déclarés réussis.

### Journal des décisions et avancées

Ajouter une entrée à chaque étape importante :

| 2026-12-14 | Chantier I — menus et HUD | Ajout du menu pause/reprise, réglages qualité et son, fermeture explicite du carnet, dialogues et commandes tactiles retravaillés | Sources poussées ; index synchronisé ; tests sur appareils Android restant à effectuer |
| Date | Chantier | Décision / modification | Vérification |
| --- | --- | --- | --- |
| 2026-12-12 | Planification | Feuille de route initiale créée | À suivre |
| 2026-12-12 | Personnages humains | Ajout du chargeur GLB/GLTF optionnel, du manifeste, du guide d'assets et de la spécification artistique Cotonou (visages, vêtements, silhouettes, animations et contraintes Android) | Documentation enregistrée ; aucun modèle GLB local réel intégré ; test navigateur/Android non effectué |
| 2026-12-12 | Véhicules GLB | Téléversement de la moto, de la berline et du SUV ; manifeste renseigné ; chargeur corrigé pour réutiliser les pivots de roues déjà présents dans les GLB | Présence GitHub, dimensions prétraitées et hiérarchies/pivots vérifiés ; tests navigateur/Android et conduite non effectués |
| 2026-12-12 | Animation véhicules | Correction de `aiPose()` : les motos de circulation appellent `updateBike()` avec la vitesse pour animer les pivots GLB ; manifeste et état de validation actualisés | Sources et `index.html` synchronisés ; déploiement Render du commit `baa10f101907b1d21be5495dc24657c32074c48f` confirmé `live` ; test visuel et Android restant à faire |
| 2026-12-12 | Circulation et roues GLB | Éloignement des véhicules au démarrage, espacement sur une même voie, conservation des rotations de base et mise à jour des références de roues après chargement asynchrone des GLB | Modifications poussées dans `src/p5.js` ; `index.html` resynchronisé ; validation visuelle et Android à refaire |
| 2026-12-12 | Ville de Cotonou — commerces | Ajout d'enseignes de boutiques en français : alimentation, pharmacie, coiffure, couture, atelier, téléphonie, maquis, quincaillerie et boutique | `src/p3.js` modifié et `index.html` resynchronisé ; rendu sur appareil à vérifier |
| 2026-12-12 | Ville de Cotonou — cathédrale | Ajout d'un premier modèle 3D dédié à la cathédrale Notre-Dame : nef, façade à bandes rouges et blanches, deux tours, rosace, parvis et clôtures ; déplacement du point de destination Dantokpa vers le bloc du marché déjà construit | `src/p3.js` modifié ; `index.html` resynchronisé ; géométrie et rendu à vérifier dans le navigateur et sur Android |
| 2026-12-12 | Ville de Cotonou — environnement urbain | Ajout d'un prototype de chenal lagunaire et de deux ponts parallèles dans l'extension orientale ; profils bâtis distincts Ganhi/Akpakpa/Cadjèhoun/Fidjrossè ; marché densifié avec 8 rangées d'étals et parasols ; cours résidentielles avec murs et portails ouverts ; hamacs sous paillotes et deuxième rideau de cocotiers à la plage | `src/p3.js` modifié et syntaxe JavaScript vérifiée ; `index.html` resynchronisé ; géographie réelle, rendu 3D, collisions, passage des véhicules et performances Android non encore testés |
| 2026-12-12 | Chantier 4 — matériaux PBR | Conversion de l'asphalte, du béton, des toitures et des façades en matériaux PBR avec relief subtil ; tissus wax passés en matériaux PBR rugueux ; eau du chenal branchée sur la texture de mer déjà animée | Modifications src/p3.js et src/p4.js poussées ; index.html resynchronisé ; rendu, éclairage nocturne, ombres et performances Android restent à vérifier |
| 2026-12-12 | Chantier 4 — éclairage et ombres | Profils nocturnes et minuit assombris ; lampadaires émissifs avec 2 à 4 éclairages locaux proches ; phare moto renforcé ; ombres directionnelles réglées et qualité adaptative | src/p2.js, src/p3.js, src/p5.js et index.html poussés ; tests visuels nocturnes et Android encore en attente |
| 2026-12-12 | Chantier 5 — vie urbaine | Passants d'attente ajoutés au bord des routes avec regard et gestes d'appel ; pauses naturelles des piétons ; circulation modulée par quartier et densité ; offres de course à distance désactivées pour conserver les rencontres physiques ; feux tricolores et embarquement/débarquement existants conservés | Syntaxe JavaScript vérifiée et index.html synchronisé ; rendu réel, traversées piétonnes, interactions complètes et performances Android à tester |
| 2026-12-12 | Chantier B — équilibrage graphique Android | Profils bas/moyen/haut ajustés selon la plateforme ; résolution dynamique qui baisse en cas de ralentissement prolongé et remonte graduellement quand la fluidité revient ; ombres hautes plafonnées sur mobile | Syntaxe JavaScript combinée vérifiée et index.html synchronisé ; mesures FPS, chauffe, autonomie et rendu réel à réaliser sur Android |
| 2026-12-12 | Chantier 6 — caméra cinématographique | Suivi caméra amorti, anticipation du regard selon la vitesse, inclinaison légère liée à la moto, vibrations contrôlées et transition progressive du champ de vision ; zoom et vues existants préservés | Syntaxe combinée vérifiée et index.html synchronisé ; tests visuels, collisions caméra et performances Android à effectuer ; profondeur de champ reportée jusqu'à validation mobile |

| 2026-12-13 | Chantier C — raccordement du conducteur principal | Le joueur reçoit une clé GLB dédiée `zemidjan`; le chargeur reconnaît désormais les clips idle/walk/ride et garde la pose procédurale de conduite si le clip ride manque ; index.html reconstruit depuis les cinq sources | Syntaxe JavaScript combinée vérifiée et sources synchronisées. Le manifeste `zemidjan` reste `null` : aucun modèle humain GLB réel n'est encore intégré ; chargement visuel, posture et Android non testés |
## 10. Comment utiliser cette feuille de route avec ChatGPT/Codex

À chaque nouvelle session de développement :

1. Lire ce fichier `ROADMAP.md` en entier ou la section du chantier en cours.
2. Examiner l'état réel du dépôt avant de proposer des changements.
3. Identifier le prochain travail non terminé dans l'ordre de priorité.
4. Définir un objectif limité et vérifiable pour cette intervention.
5. Modifier uniquement les fichiers nécessaires.
6. Exécuter les vérifications disponibles et signaler clairement celles qui n'ont pas pu être faites.
7. Mettre à jour les cases et le journal uniquement après vérification.
8. Ne pas passer au chantier suivant si le résultat précédent n'est pas suffisamment stable.

**Instruction de continuité :** cette feuille de route est la référence commune du projet COTONOU LiVe. En cas de divergence entre une ancienne idée et une décision validée plus récente, appliquer la décision la plus récente confirmée par le propriétaire du projet.

---

**Objectif final :** faire de COTONOU LiVe une simulation de zémidjan immersive, réaliste, vivante et agréable à jouer, qui représente Cotonou avec soin et fonctionne correctement sur Android.\n| 2026-12-14 | Chantier I — interface | Refonte CSS initiale de l'écran d'accueil et du HUD : panneau d'accueil responsive, raccourcis regroupés, boutons de qualité plus lisibles, HUD compact, tailles adaptées au mobile et zones de dialogue mieux contenues | `src/p1.html` et `index.html` poussés ; synchronisation exacte vérifiée ; tests visuels et Android restant à effectuer |
