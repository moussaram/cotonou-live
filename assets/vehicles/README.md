# Assets de véhicules — COTONOU LiVe

Les fichiers de ce dossier contiennent le manifeste et les règles d'intégration des véhicules 3D.

- [VEHICLE_SPEC.md](./VEHICLE_SPEC.md) : apparence, dimensions, pièces mobiles et critères de validation.
- [manifest.json](./manifest.json) : emplacements des futurs modèles GLB et dimensions de référence.

## Modèles attendus

| Clé du manifeste | Modèle |
| --- | --- |
| `motorcycle` | Moto-taxi locale, conducteur et passager gérés séparément |
| `car_sedan` | Berline |
| `car_hatch` | Petite citadine |
| `car_suv` | SUV |
| `car_van` | Minibus / van |
| `truck` | Camion |
| `tricycle` | Tricycle motorisé |

## Convention de nommage

Les modèles doivent être exportés en GLB, avec l'avant vers +Z, le haut vers +Y, et les roues séparées dans la hiérarchie. Utiliser de préférence les noms `wheel_front`, `wheel_rear`, `wheel_fl`, `wheel_fr`, `wheel_rl` et `wheel_rr`.

Chaque fichier devra être accompagné d'une provenance et d'une licence vérifiables. Les textures doivent être intégrées au GLB ou référencées par des chemins relatifs inclus dans le dépôt.

## État actuel

Le manifeste contient volontairement des valeurs `null`. Aucun véhicule GLB n'est encore intégré. Le jeu continue d'utiliser ses modèles procéduraux existants jusqu'à ce qu'un modèle réel, correctement orienté, dimensionné, licencié et testé soit disponible.
