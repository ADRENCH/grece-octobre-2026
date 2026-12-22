# Road trip Miami → Dallas · 31 juillet → 21 août 2027

Application du voyage : trajet, carte détaillée, activités et votes du groupe.

- `node usa/dev.mjs` : tout tester en local (http://localhost:8766), votes compris.
- `node usa/build.mjs` : reconstruit `site/` après une modification et signale les erreurs de contenu.
- `node --test usa/votes.test.mjs` : tests du vote.

## Où modifier quoi
- `voyage.js` : étapes et programme. `data/jours.json` : activités reliées à chaque jour.
- `data/plus-*.json` : activités ajoutées, avec sources. `data/corrections.json` : corrections, retraits et liste des incontournables.
- `app/` : l'interface. `netlify/` : la fonction de vote (stockage Netlify Blobs).
- Photos : `node usa/photos-choisir.mjs` puis `python usa/photos.py`.

## Mise en ligne (Netlify)
Nouveau site depuis ce dépôt, **Base directory : `usa`**. Le reste est lu dans `usa/netlify.toml`.
