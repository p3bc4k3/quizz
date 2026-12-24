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

## Fiches de révision et ceintures

Leurs illustrations sont modélisées dans `fiches.py` et rendues par Blender, sans l'ouvrir. `export.mjs` lui transmet
les figurines de `scene.js` et la carte du globe. Il faut aussi, dans le même dossier de travail, les polices
`YujiBoku-Regular.ttf` et `Nunito.ttf` (Google Fonts, licence OFL).

```bash
npm install --no-save --prefix . world-atlas topojson-client d3-geo
node export.mjs /tmp/fiches
pip install bpy pillow
python fiches.py /tmp/fiches            # tout, environ 10 minutes
python fiches.py /tmp/fiches dojo coeur # quelques images
```

`src/assets/fonts/yuji-boku.woff2` ne contient que les signes japonais de `src/data/revisionCards.ts`. Pour en ajouter,
refais le fichier avec tous les signes utilisés :

```bash
pip install fonttools brotli
pyftsubset YujiBoku-Regular.ttf --text='礼道…' --flavor=woff2 --output-file=../../src/assets/fonts/yuji-boku.woff2
```

## Nouvelles tenues

Si le site a besoin d'une nouvelle tenue, ajoute-la à `LOOKS` dans `render.mjs`. Les badges sont dans
`badges.js`, un objet par identifiant de `src/lib/progress.ts`, et un revers par métal, visible quand ils tournent. `npm test` signale les images manquantes.
