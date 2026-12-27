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
- `src/js/theme.js` swaps the theme stylesheet and remembers the choice
- `src/_data/site.json` blog name, URL, default theme
- Built at publish time: home, archive, tag pages, `feed.xml`

## First-time GitHub setup

1. In the repo, Settings > Pages > Source: **GitHub Actions**.
2. Set `url` in `src/_data/site.json` to the live address (used by the feed).
3. For a `<user>.github.io` repo or a custom domain, add a repository variable `PATH_PREFIX` set to `/`.
