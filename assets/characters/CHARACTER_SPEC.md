# Direction artistique — personnages de COTONOU LiVe

Ce document définit les modèles humains à produire ou à acquérir avant leur activation dans le jeu. L'objectif est de représenter la vie quotidienne de Cotonou avec naturel et diversité, sans transformer les habitants en caricatures.

## 1. Direction visuelle commune

- Personnages humains réalistes, proportions anatomiques crédibles et visages individualisés.
- Diversité naturelle des carnations, morphologies, âges adultes et coiffures.
- Peau avec détails subtils (teinte, roughness, relief léger), yeux et bouche correctement placés, oreilles, nez et mains modélisés.
- Vêtements avec coupe, plis, coutures et matières lisibles à la distance de jeu.
- Textures PBR intégrées au GLB : base color, normal et roughness si disponibles.
- Éviter les motifs folkloriques systématiques : les tenues doivent ressembler à des vêtements réellement portés dans une ville contemporaine.
- Orientation du personnage vers +Z, pieds au sol, unité en mètres et pose neutre T/A-pose.

## 2. Personnages prioritaires

### A. Zémidjan — conducteur principal
- Homme adulte béninois, silhouette et visage individualisés.
- Polo ou chemise simple, pantalon résistant, chaussures fermées.
- Gilet ou tenue de conducteur seulement si cela reste crédible pour la scène.
- Casque de moto distinct, ajusté à la tête ; prévoir une variante sans casque pour les scènes à pied.
- Prévoir des points d'attache propres pour les mains au guidon, les pieds sur repose-pieds et le bassin sur la selle.
- Priorité absolue : posture de conduite stable et naturelle.

### B. Homme civil
- Plusieurs variantes : t-shirt/chemise et pantalon, chemise légère, tenue de travail.
- Coiffures courtes variées, barbe facultative, visages non clonés.
- Chaussures ou sandales selon la tenue.

### C. Femme civile
- Plusieurs silhouettes et visages distincts.
- Variantes de tenues contemporaines : haut et jupe, robe simple, pantalon et chemisier.
- Quelques variantes de foulard ou de coiffure naturelle ; ne pas imposer un foulard à toutes les femmes.
- Sacs à main ou cabas comme accessoires optionnels.

### D. Habitants en boubou
- Boubous masculins de coupes et couleurs variées, tissus avec plis réalistes.
- Bonnet ou couvre-chef optionnel.
- Le vêtement doit être un vrai volume habillé, pas un simple cylindre rigide.

### E. Agent de police
- Uniforme contemporain cohérent et sobre, casquette, chaussures et accessoires proportionnés.
- Éviter les insignes officiels détaillés non vérifiés ; utiliser des marquages génériques si nécessaire.

### F. Passants supplémentaires
- Vendeur/vendeuse de rue, élève adulte/jeune selon le contexte, client de boutique, personne âgée.
- Les accessoires (panier, sac, téléphone) sont optionnels et doivent rester légers.

## 2 bis. Modèle prioritaire du joueur — zémidjan

Le modèle du conducteur principal doit être un GLB humanoïde réellement modélisé et riggé, et non un assemblage de primitives. Il doit représenter un homme adulte béninois contemporain, avec visage individualisé, anatomie crédible, mains et doigts, chaussures, vêtements en volume et casque correctement ajusté.

Exigences de rig et de posture :
- Armature humanoïde compatible avec Three.js AnimationMixer.
- Pose de référence debout, pieds au sol, orientation vers +Z.
- Animation nommée avec `ride`, `riding`, `drive` ou `motorcycle` pour la conduite.
- Dans cette animation, bassin stable sur la selle, genoux fléchis, pieds placés sur les repose-pieds, bras dirigés vers le guidon et mains proches des poignées.
- Prévoir également `idle` et `walk` pour les phases à pied et les transitions.
- Les points de contact doivent correspondre à la moto existante ; ajuster le modèle ou son ancrage, sans modifier les contrôles de conduite.

Le manifeste réserve la clé `models.zemidjan` au conducteur principal. Elle reste à `null` jusqu'à l'intégration d'un véritable fichier GLB vérifié.

## 3. Animations indispensables

Les noms de clips doivent être explicites, car le chargeur actuel détecte les clips par leur nom.

| Clip | Nom attendu (contient) | Utilisation |
| --- | --- | --- |
| Marche | walk / walking | Déplacement des piétons |
| Attente | idle / stand / standing / breath | Personne immobile |
| Course | run | Réaction ou déplacement rapide |
| Geste | wave / greet | Saluer ou héler un zémidjan |
| Téléphone | phone / talk | Passant qui téléphone |
| Assis | sit / sitting | Personne assise |
| Monter / descendre | mount / dismount | Interaction avec la moto |
| Conduite | ride / drive | Conducteur installé sur la moto |

Le chargeur déjà en place exige une animation de marche ou de course pour activer un GLB. Les autres clips sont à intégrer progressivement. La posture de conduite doit être validée séparément : une animation de marche ne suffit pas pour asseoir correctement un personnage sur la moto.

## 4. Règles techniques pour Android

- GLB/glTF 2.0 avec textures intégrées.
- Un rig humanoïde cohérent entre les variantes lorsque possible.
- Viser 1,55 à 1,90 m de hauteur réelle ; la hauteur est normalisée par le chargeur.
- Réduire les matériaux et les draw calls ; regrouper les textures lorsque possible.
- Prévoir LOD ou variantes simplifiées pour les passants éloignés.
- Limiter les textures à une résolution raisonnable (1K ou 2K selon importance).
- Éviter les cheveux, tissus et accessoires constitués de milliers de mèches ou pièces séparées.
- Les animations doivent boucler proprement et rester en place pour les cycles de marche.
- Tester le poids total des modèles et le nombre de personnages simultanément visibles sur Android.

## 5. Licence et provenance

Chaque fichier intégré doit être accompagné de son auteur, de son URL source, de sa licence et de ses conditions d'utilisation dans le fichier CREDITS.md.

Pistes documentées :
- Adobe Mixamo : personnages humanoïdes riggés et bibliothèque d'animations ; Adobe indique un usage sans redevance dans les jeux personnels, commerciaux et non lucratifs. Les fichiers téléchargés doivent être conservés dans le projet et ne doivent pas être redistribués comme bibliothèque d'assets autonome. Vérifier les conditions Adobe en vigueur avant la livraison : https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html
- Bibliothèque GLB de Vinish.Dev : deux mannequins humanoïdes et 36 animations annoncés sous CC BY 4.0 ; cela peut servir de référence technique ou de base de test, mais ces mannequins ne remplacent pas les modèles béninois détaillés recherchés. Crédit requis : https://vinish.dev/free-3d-models/character-animations

Ne pas activer dans le manifeste un chemin vers un fichier qui n'existe pas. Ne pas utiliser les animations Ready Player Me avec un personnage d'une autre provenance sans autorisation : leur licence publiée limite leur usage aux avatars Ready Player Me.

## 6. Critères d'acceptation

Un modèle ne peut être activé que si :
1. Le fichier GLB existe dans le dépôt et s'ouvre sans erreur.
2. La provenance et la licence sont documentées.
3. Le visage, les vêtements et les mains sont corrects à la distance de caméra habituelle.
4. Les animations requises existent et bouclent proprement.
5. Le personnage ne traverse pas le sol et ne flotte pas.
6. Le personnage ne dégrade pas excessivement les performances sur téléphone.
7. Le fallback procédural reste fonctionnel si le chargement échoue.

**État d'intégration — 2026-12-14 :** `zemidjan.glb` et `humain_policier.glb` sont présents dans le dépôt et déclarés dans le manifeste. L'inspection de leurs métadonnées GLB confirme les clips `Idle`, `Walk`, `Run` pour le zémidjan et `Repos`, `Marche`, `Salut`, `Arret` pour le policier. Le chargeur reconnaît désormais les noms français `Repos` et `Marche` en plus des noms anglais. Le zémidjan ne possède pas de clip `ride` : pendant la conduite, le système conserve donc la pose procédurale comme solution de repli. Le modèle `humain_policier.glb` peut utiliser ses animations de repos et de marche.

**Limite de validation :** l'inspection structurelle du GLB et des noms de clips a été effectuée, mais le rendu à l'écran, l'ajustement des proportions, les boucles d'animation et le comportement sur Android restent à vérifier visuellement.
