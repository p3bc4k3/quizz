# Figurines en 3D

Les personnages sont modélisés dans `scene.js` avec three.js, puis transformés en images.
Le site ne charge que les images : aucun calcul 3D sur le téléphone des joueurs.

Pour les refaire après une modification, depuis ce dossier :

```bash
npm install --no-save --prefix . three@0.180 esbuild playwright
npx playwright install chromium
node render.mjs
```

Pour chaque personnage :

- `personnage-ceinture-calm.webp` : figurine entière, pour les images fixes ;
- `personnage-ceinture-body.webp` : corps seul ;
- `personnage.webp` : planche des pièces mobiles (tête, visages, bras), animées par `src/index.css`.

Si le site a besoin d'une nouvelle tenue, ajoute-la à `LOOKS` dans `render.mjs`. Les badges sont dans
`badges.js`, un objet par identifiant de `src/lib/progress.ts`, et un revers par métal, visible quand ils tournent. `npm test` signale les images manquantes.
