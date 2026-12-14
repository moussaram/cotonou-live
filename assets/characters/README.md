# Personnages 3D — COTONOU LiVe

Les modèles humains GLB de ce dossier sont chargés par le système de personnages de `src/p4.js` et le manifeste `manifest.json`.

## Modèles déclarés

| Clé | Fichier | Utilisation |
|---|---|---|
| `zemidjan` | `zemidjan_conduite.glb` | Conducteur principal sur la moto du joueur |
| `zemidjanLegacy` | `zemidjan.glb` | Ancienne variante conservée comme référence |
| `police` | `humain_policier.glb` | Policiers à pied et conducteur des motos de patrouille |

Les modèles `civilian`, `man`, `woman` et `boubou` ne sont pas encore configurés : les passants correspondants utilisent le personnage procédural de secours.

## Intégration et animations

- Les modèles déclarés sont chargés de façon asynchrone via GLTFLoader.
- Le chargeur normalise la hauteur selon `targetHeight` (1,72 m par défaut).
- Les clips d'attente et de marche sont détectés avec les noms anglais et français, notamment `Idle`, `Walk`, `Repos` et `Marche`.
- Le joueur demande explicitement le type `zemidjan` ; le trafic de moto de police demande explicitement le type `police`.
- Les clips de conduite, virage, accélération et freinage sont utilisés lorsqu'ils existent. L'absence d'un clip de conduite ne constitue pas une validation de la posture : elle doit être vérifiée et corrigée à partir du rig réel du GLB.

## Validation requise

Vérifier le visage, les vêtements, le casque, l'orientation, l'ancrage sur la selle, les mains sur le guidon, les pieds sur les repose-pieds, les animations et les performances Android. Le raccordement au manifeste et au code ne prouve pas à lui seul que le rendu est correct.

## Provenance et licence

L'auteur, l'URL d'origine et la licence exacte de chaque GLB doivent être ajoutés à `CREDITS.md` avant une distribution commerciale. Ne pas supposer que la présence du fichier dans le dépôt accorde des droits de redistribution.
