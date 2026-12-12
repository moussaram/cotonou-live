# Cotonou LiVe 🇧🇯

**Cotonou LiVe** est un jeu de simulation 3D jouable dans un navigateur. Le joueur incarne un conducteur de taxi-moto (zémidjan) dans un environnement urbain inspiré de Cotonou, au Bénin.

Le projet est réalisé en HTML, CSS et JavaScript avec **Three.js r128**. L'expérience est conçue pour les ordinateurs et les téléphones, avec des commandes tactiles et une interface adaptée au mode paysage.

## Feuille de route du projet

La stratégie de développement, les chantiers à réaliser, leur ordre de priorité et leurs critères de validation sont suivis dans [`ROADMAP.md`](./ROADMAP.md). Ce document est la référence de continuité pour les prochaines sessions de développement.

## Aperçu

- Univers 3D avec routes, carrefours, bâtiments, végétation, plage et mer.
- Conduite d'une moto avec accélération, freinage, direction, suspensions et collisions.
- Circulation simulée : motos-taxis, voitures, tricycles, bus et camions.
- Habitants, piétons et agents de police dans la ville.
- Feux de circulation et gestion du trafic.
- Ambiance évolutive : cycle jour/nuit, éclairage, pluie et chaussée humide.
- Caméra à plusieurs angles, zoom et vue rapprochée.
- Activité de zémidjan : recherche de clients, courses, négociation du tarif et suivi des trajets.
- Éléments de progression : portefeuille en FCFA, rang, étoiles, état de la moto et objectifs quotidiens.
- Interface de jeu avec mini-carte, compteur, mission en cours et journal des courses.
- Effets sonores et commandes tactiles sur mobile.

> Le contenu et les fonctionnalités décrits correspondent à l'inspection du code source disponible dans le dépôt. Le rendu et le bon fonctionnement de chaque fonctionnalité doivent encore être vérifiés sur les appareils et navigateurs cibles.

## Démarrer le jeu

### Méthode rapide

1. Clonez ou téléchargez ce dépôt.
2. Ouvrez le fichier `index.html` dans un navigateur récent.
3. Attendez le chargement de la scène 3D, choisissez le niveau de qualité, puis cliquez sur **Démarrer la moto**.

Une connexion Internet est nécessaire avec la version actuelle, car Three.js, les outils GLTF optionnels et les polices sont chargés depuis des CDN externes.

### Avec un serveur local

Vous pouvez également lancer un serveur HTTP depuis le dossier du projet :

```bash
python -m http.server 8000
```

Puis ouvrez :

```text
http://localhost:8000
```

Aucune étape `npm install` ou compilation n'est actuellement requise pour lancer la version monolithique `index.html`.

## Commandes

### Ordinateur

| Commande | Action |
| --- | --- |
| `W` / `↑` | Accélérer |
| `S` / `↓` | Freiner / ralentir |
| `A` / `←` | Tourner à gauche |
| `D` / `→` | Tourner à droite |
| `Espace` | Klaxon |
| `C` | Changer de caméra |
| `V` | Changer de vue / distance de caméra |
| `R` | Remettre la moto sur la route |
| `M` | Activer ou couper le son |
| `J` | Ouvrir le journal des courses |
| `1` à `4` | Répondre pendant une négociation |
| `+` / `-` | Ajuster le prix proposé pendant une négociation |
| `5` / `6` | Répondre à une demande d'appel |
| `F` / `U` | Interactions indiquées dans le jeu (repas / moto) |
| Molette, `Z` / `X` | Régler le zoom |

Les commandes contextuelles affichées à l'écran priment si elles diffèrent selon la situation de jeu.

### Téléphone et tablette

- Passez en orientation **paysage** pour profiter de l'affichage.
- Utilisez le joystick virtuel pour diriger la moto.
- Utilisez les boutons à l'écran pour accélérer, freiner, klaxonner et changer de caméra.
- Utilisez les boutons `+` et `−` pour régler le zoom.
- Le pincement à deux doigts permet également de zoomer.

## Structure du dépôt

```text
cotonou-live/
├── index.html          # Version complète et directement jouable
├── LISEZMOI.txt        # Notes de développement d'origine
└── src/
    ├── p1.html         # Structure HTML, styles et interface
    ├── p2.js           # Initialisation et moteur graphique 3D
    ├── p3.js           # Construction de la ville et de l'environnement
    ├── p4.js           # Modèles 3D : humains, motos et véhicules
    ├── p5.js           # Logique du jeu, circulation et interactions
    └── p5.v3.js        # Variante du module de jeu, non incluse dans l'assemblage standard
```

### Reconstruire `index.html` depuis les modules

La version modulaire principale est assemblée dans cet ordre :

```bash
cat src/p1.html src/p2.js src/p3.js src/p4.js src/p5.js > index.html
```

**Important :** `src/p5.v3.js` est une variante distincte. Elle n'est pas incluse dans la commande d'assemblage ci-dessus. Ne concaténez pas les deux versions de `p5` ensemble.

## Technologies

- **HTML5** — structure de la page et interface.
- **CSS3** — mise en page, HUD et adaptation aux écrans.
- **JavaScript** — simulation, commandes, interactions et logique du jeu.
- **Three.js r128** — rendu 3D dans le navigateur via WebGL.
- **GLTFLoader et SkeletonUtils (Three.js r128)** — chargement et clonage optionnels des personnages et véhicules au format GLB/GLTF ; les véhicules gardent leur modèle procédural de secours si le GLB est absent ou incompatible.
- **Web Audio API** — génération et gestion des sons.
- **Google Fonts** — typographies Bungee et Barlow Condensed.
- **CDN Cloudflare** — distribution de Three.js.

## Compatibilité

Utilisez une version récente de Chrome, Edge, Firefox ou Safari disposant de WebGL. Un appareil avec accélération graphique est recommandé.

Sur téléphone, les performances dépendent du processeur graphique et de la mémoire disponibles. Le jeu propose plusieurs niveaux de qualité pour adapter le rendu.

## Limites connues et prochaines améliorations

Les points suivants méritent une vérification ou un travail complémentaire :

- Tester le lancement, les collisions, les commandes et les sauvegardes sur plusieurs navigateurs et téléphones.
- Vérifier visuellement la cohérence entre `index.html` et les modules de `src/`.
- Clarifier le statut et l'historique de la variante `src/p5.v3.js`.
- Ajouter des tests automatisés et une procédure de validation avant publication.
- Envisager l'hébergement des dépendances localement pour réduire la dépendance aux CDN.
- Documenter les paramètres de qualité, les performances minimales et les éventuels problèmes connus à mesure que les tests sont réalisés.

## Contribution

Les contributions, retours de test et suggestions d'amélioration sont les bienvenus.

Pour proposer une modification :

1. Forkez le dépôt.
2. Créez une branche dédiée à votre modification.
3. Effectuez vos changements et testez le jeu.
4. Ouvrez une Pull Request en décrivant clairement les changements et les tests réalisés.

## Auteur et dépôt

- **Dépôt GitHub :** [moussaram/cotonou-live](https://github.com/moussaram/cotonou-live)
- **Branche principale :** `main`

---

Cotonou LiVe — une expérience de zémidjan en 3D au cœur du Bénin. 🇧🇯
