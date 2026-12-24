# Figurines en 3D

Les personnages sont modélisés dans `scene.js` avec three.js, puis transformés en images.
Le site ne charge que les images : aucun calcul 3D sur le téléphone des joueurs.

Pour les refaire après une modification, depuis ce dossier :

```bash
npm install --no-save --prefix . three@0.180 esbuild playwright
npx playwright install chromium
node render.mjs
```

Une image s'appelle `personnage-ceinture-humeur.webp`. Si le site a besoin d'une nouvelle
combinaison, ajoute-la à la liste `IDS` de `render.mjs` : `npm test` signale celles qui manquent.
