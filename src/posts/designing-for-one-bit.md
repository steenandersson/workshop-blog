---
title: Designing for one bit
date: 2026-12-18
tags: [Design, Retro computing]
topic: technology
lede: A screen with only black and white forces every decision into the open. Here is what I learned redrawing this blog for a 512 × 342 display.
---

The first computer I really loved had no colour at all. Every pixel was either on or off, and somehow that was enough for windows, menus, fonts and even photographs. Grey was a trick: a fine pattern of dots that your eye agreed to blend.

## Grey is a pattern, not a colour

Dithering is the whole game. A 50% grey is a checkerboard, a 25% grey is one dot in four. Put them side by side and you get shading, depth and texture from just two values.

```css
.desktop {
  background-image: conic-gradient(
    #000 25%, #fff 0 50%, #000 0 75%, #fff 0);
  background-size: 4px 4px;
}
```

> Constraints don’t make a design smaller. They make every choice visible.

The same rule carries over to type. A bitmap font has no smoothing to hide behind, so each letter has to be drawn for the grid.

## What carries over

Even in the colour themes I want the same discipline: a small palette, a grid you can feel, and nothing on the page that isn’t doing a job.
