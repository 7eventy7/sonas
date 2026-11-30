# Fursonas

A static gallery of original characters, published with GitHub Pages from this repository.

The site is served at [https://7eventy7.github.io/sonas/](https://7eventy7.github.io/sonas/). The repository name supplies the `/sonas/` part of that address. Character pages live under `chars/`:

- `index.html` is the main page
- `chars/<slug>/` holds everything for one character: `index.html`, `data.json` and `images/`
- `css/`, `js/`, `data/site.json`, `images/icons/` and `images/og.jpg` are shared
- The editor preview serves `chars/<slug>/` at `/sonas/<slug>/`; the old `/sonas/chars/<slug>/` redirects there. GitHub Pages cannot rewrite URLs, so publishing at `/sonas/<slug>/` needs the character folders copied or built to the site root.

Addresses:

- https://7eventy7.github.io/sonas/
- https://7eventy7.github.io/sonas/garnett/

Links inside the pages are relative, so the same files work under the `/sonas/` prefix. Do not hand-edit `index.html` or `chars/<slug>/index.html`. They start with a generated-file comment and are replaced the next time the editor saves.
