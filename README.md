# Fursonas

A static gallery of original characters, published with GitHub Pages from this repository.

The site is served at [https://7eventy7.github.io/sonas/](https://7eventy7.github.io/sonas/). The repository name supplies the `/sonas/` part of that address, so character pages live at the root of this folder:

- `index.html` is the main page
- `<slug>/index.html` is one character, for example `garnett/index.html`
- `css/`, `js/`, `data/`, and `images/` are shared assets
- `data/sonas/<slug>.json` is the saved character

Final addresses:

- https://7eventy7.github.io/sonas/
- https://7eventy7.github.io/sonas/garnett/

Links inside the pages are relative, so the same files work under the `/sonas/` prefix. Do not hand-edit `index.html` or `<slug>/index.html`. They start with a generated-file comment and are replaced the next time the editor saves.
