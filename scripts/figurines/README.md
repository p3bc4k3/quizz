# Personnages en 3D

Les personnages sont modélisés dans `scene.js` avec three.js, puis transformés en images.
Le site ne charge que les images : aucun calcul 3D sur le téléphone des joueurs.

Pour les refaire après une modification, depuis ce dossier :

```bash
npm install --no-save --prefix . three@0.180 esbuild playwright
npx playwright install chromium
node render.mjs
```

Chaque personnage est découpé en calques de même taille, superposés et animés en CSS :

| Calque | Fichier |
| --- | --- |
| Corps et ceinture | `personnage-ceinture-body.webp` |
| Bras | `personnage-back.webp`, `personnage-front.webp`, `personnage-raised.webp` (levé) |
| Tête | `personnage-calm.webp`, `-happy.webp`, `-sad.webp` |
| Paupières fermées | `personnage-blink.webp` |

Le script affiche la position du cou et des épaules dans l'image. Si le modèle change de
proportions, reporte ces valeurs dans `src/index.css`, section « Personnages ».

Si le site a besoin d'une nouvelle combinaison, ajoute-la à la liste `IDS` de `render.mjs` :
`npm test` signale celles qui manquent.
