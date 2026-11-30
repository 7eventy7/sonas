# Sidebar

A left-edge navigation rail: icon buttons that slide out their label on hover/focus, with the current page highlighted. Plain HTML, CSS and JS. No build step, no libraries, and no dependency on the Fursonas site or its editor.

Files: `sidebar.css`, `sidebar.js`. Copy this folder into the host site.

## Use

```html
<link rel="stylesheet" href="sidebar/sidebar.css">

<nav data-sidebar></nav>
<script type="application/json" data-sidebar-config>
{
  "label": "Site",
  "sections": [
    { "items": [ { "label": "Home", "href": "https://example.com/", "icon": "img/home.png" } ] },
    { "items": [
        { "label": "Gallery", "href": "gallery/", "icon": "img/gallery.png", "current": true },
        { "label": "About", "href": "about/" }
    ] }
  ]
}
</script>
<script src="sidebar/sidebar.js"></script>
```

Or mount it from script: `Sidebar.mount(document.querySelector("nav"), config)`.

## Config

- `label`: accessible name of the nav (default `"Site"`).
- `sections`: groups of buttons; a large gap separates groups.
- Item: `label` and `href` (required), `icon` (image URL, optional; a grey placeholder is shown without it), `current` (marks the page with `aria-current="page"`).

Each site supplies its own links; design and behavior stay the same. Resolve `href` and `icon` relative to the page that carries them.

## Theming and layout

Set any of these on `:root` or `body`; without them the host's `--accent`, `--color-panel`, `--color-text-primary` and `--font-subtitle` are used, then built-in defaults:

`--sb-accent`, `--sb-panel`, `--sb-text`, `--sb-font`

The rail is `position: fixed` and about 48px wide. Give the page left padding (Fursonas uses `4.15rem`) so content is not covered. The CSS respects `prefers-reduced-motion`. All classes start with `sidebar` and do not collide with host styles.

## In the Fursonas site

The generator (`fursonas-editor/generate.py`, `edge_nav`, and `templates/partials/edge.html.j2`) builds the config for the main page and each sona page. The editor UI pages never load this component and must not.
