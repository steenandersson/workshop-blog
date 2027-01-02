# Workbench Log

Personal blog built with [Eleventy](https://www.11ty.dev/) and published to GitHub Pages. Readers can switch between three themes: 1-bit Mac, PDP-11 front panel and Scandinavian editorial.

## Write a post

Add a Markdown file to `src/posts/`:

```md
---
title: My post
date: 2027-01-05
tags: [Making]
lede: One-line summary shown on cards and under the title.
image: /img/my-photo.jpg   # optional
imageAlt: What the photo shows
caption: Optional caption
---

Post body in Markdown.
```

Push to `main`. The GitHub Action builds the site and publishes it.

## Run locally

```sh
npm install
npm start        # http://localhost:8080
```

## Layout

- `src/posts/` one Markdown file per post
- `src/_includes/layouts/` shared HTML (`base.njk`, `post.njk`)
- `src/css/base.css` structure shared by all themes, plus the switcher
- `src/css/themes/` one stylesheet per theme (`mac.css`, `pdp.css`, `nordic.css`)
- `src/js/theme.js` switches the active theme stylesheet and remembers the choice
- `src/_data/site.json` blog name, URL, default theme
- Built at publish time: home, archive, tag pages, `feed.xml`

## Add a theme

1. Add `src/css/themes/<id>.css`. Style the shared classes only; don't `@import` fonts in it.
2. Add an entry to `themes` in `src/_data/site.json`:
   ```json
   { "id": "irix", "label": "SGI IRIX", "fonts": ["Inter:wght@400;600"] }
   ```
   `id` must match the file name. `label` is the switcher button text. `fonts` is optional: Google Fonts `family=` values, loaded without blocking the page.

That's it. The layout adds the stylesheet and the switcher button from that list.

How switching works: every theme stylesheet is in the page from the start, but only the active one has `media="all"`; the others download quietly in the background with `media="not all"`. A small script in `base.njk` turns on the reader's saved theme before the page first paints (waiting at most 2.5 seconds, then falling back to the default). `theme.js` keeps the current theme on screen until a newly picked one has loaded, retries a failed stylesheet once, and marks the button if it still fails. CSS and JS links in the layout go through the `v` filter, which adds a content hash so a new deploy never pairs fresh HTML with a cached old file.

## First-time GitHub setup

1. In the repo, Settings > Pages > Source: **GitHub Actions**.
2. Set `url` in `src/_data/site.json` to the live address (used by the feed).
3. For a `<user>.github.io` repo or a custom domain, add a repository variable `PATH_PREFIX` set to `/`.

## Credits

The 1-bit Mac theme uses [Sysfont](https://github.com/MadeByArne/sysfont) by Arne Ekberg, a revival of Susan Kare's Chicago, under the SIL Open Font License 1.1 (`src/css/fonts/sysfont-OFL.txt`). Its icons are pixel grids in `tools/mac-icons.mjs`; edit `tools/mac.src.css` and run `node tools/mac-icons.mjs tools/mac.src.css src/css/themes/mac.css`.
