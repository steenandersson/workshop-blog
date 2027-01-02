// Builds src/css/themes/mac.css from tools/mac.src.css.
// Icons are drawn here as 1-bit pixel grids (X = black, . = white, space = clear)
// and inlined as SVG data URIs, so every Mac pixel lands on exactly 2 CSS pixels.
// Run: node tools/mac-icons.mjs tools/mac.src.css src/css/themes/mac.css
import { readFileSync, writeFileSync } from "node:fs";
const [src, out] = process.argv.slice(2);

const grid = (s) => s.replace(/^\n|\n\s*$/g, "").split("\n").map((r) => r.replace(/^\s*\|/, "").replace(/\|\s*$/, ""));
const flipV = (g) => [...g].reverse();
const flipH = (g) => g.map((r) => [...r].reverse().join(""));
const transpose = (g) => [...g[0]].map((_, x) => g.map((r) => r[x]).join(""));

// One <path> per colour, one rect per horizontal run: small and crisp.
function svg(g) {
  const w = g[0].length, h = g.length, runs = { X: "", ".": "" };
  g.forEach((row, y) => {
    let x = 0;
    while (x < w) {
      const c = row[x];
      let e = x;
      while (e < w && row[e] === c) e++;
      if (runs[c] !== undefined) runs[c] += `M${x} ${y}h${e - x}v1h-${e - x}z`;
      x = e;
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">` +
    (runs["."] ? `<path fill="#fff" d="${runs["."]}"/>` : "") +
    (runs.X ? `<path d="${runs.X}"/>` : "") + `</svg>`;
}

// Scroll arrow: line on the left (bar edge) and bottom (edge to the track).
const UP = grid(`
|X...............|
|X...............|
|X.......X.......|
|X......X.X......|
|X.....X...X.....|
|X....X.....X....|
|X...X.......X...|
|X..X.........X..|
|X.XXXX.....XXXX.|
|X....X.....X....|
|X....X.....X....|
|X....X.....X....|
|X....XXXXXXX....|
|X...............|
|X...............|
|XXXXXXXXXXXXXXXX|`);
const DOWN = flipV(UP);
const LEFT = transpose(UP); // line on top and right
const RIGHT = flipH(LEFT);  // line on top and left

// Scroll box: edges on left, top and bottom.
const THUMB = ["X".repeat(16), ...Array(14).fill("X" + ".".repeat(15)), "X".repeat(16)];

// Size box: two overlapping squares.
const GROW = (() => {
  const g = Array.from({ length: 16 }, () => Array(16).fill("."));
  const box = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = (x === x0 || x === x1 || y === y0 || y === y1) ? "X" : "."; };
  box(5, 5, 13, 13); box(2, 2, 9, 9);
  for (let i = 0; i < 16; i++) { g[0][i] = "X"; g[i][0] = "X"; }
  return g.map((r) => r.join(""));
})();

// Rounded screen corner (top left).
const CORNER = grid(`
|XXXXX|
|XXX  |
|XX   |
|X    |
|X    |`);

// Menu check mark.
const CHECK = grid(`
|      XX|
|      XX|
|     XX |
|X   XX  |
|XX XX   |
|XXXX    |
| XX     |
| X      |`);

// Desktop icons, 32 x 32.
const FLOPPY = grid(`
|                                |
|  XXXXXXXXXXXXXXXXXXXXXXXXXXX   |
|  X.....XXXXXXXXXXXXXX.....X.X  |
|  X.....XXXXXXXXX...XX.....X..X |
|  X.....XXXXXXXXX...XX.....X..X |
|  X.....XXXXXXXXX...XX.....X..X |
|  X.....XXXXXXXXX...XX.....X..X |
|  X.....XXXXXXXXX...XX.....X..X |
|  X.....XXXXXXXXX...XX.....X..X |
|  X.....XXXXXXXXX...XX.....X..X |
|  X.....XXXXXXXXXXXXXX.....X..X |
|  X......XXXXXXXXXXXX.........X |
|  X...........................X |
|  X...........................X |
|  X...XXXXXXXXXXXXXXXXXXXXX...X |
|  X...X...................X...X |
|  X...X...................X...X |
|  X...X..XXXXXXXXXXXXXXX..X...X |
|  X...X...................X...X |
|  X...X..XXXXXXXXXXXXXXX..X...X |
|  X...X...................X...X |
|  X...X..XXXXXXXXXXXXXXX..X...X |
|  X...X...................X...X |
|  X...X...................X...X |
|  X...X...................X...X |
|  X...X...................X...X |
|  X...X...................X...X |
|  X.XXX...................X...X |
|  X.XXX...................X...X |
|  X...X...................X...X |
|  XXXXXXXXXXXXXXXXXXXXXXXXXXXXX |
|                                |`);

const DOC = grid(`
|                                |
|      XXXXXXXXXXXXXX            |
|      X............XX           |
|      X............X.X          |
|      X............X..X         |
|      X............X...X        |
|      X............X....X       |
|      X............XXXXXXX      |
|      X..................X      |
|      X..................X      |
|      X..X.X.X.X.X.X.X...X      |
|      X..................X      |
|      X..................X      |
|      X..X.X.X.X.X.X.X...X      |
|      X..................X      |
|      X..................X      |
|      X..X.X.X.X.X.X.X...X      |
|      X..................X      |
|      X..................X      |
|      X..X.X.X.X.X.X.X...X      |
|      X..................X      |
|      X..................X      |
|      X..X.X.X.X.X.......X      |
|      X..................X      |
|      X..................X      |
|      X..................X      |
|      X..................X      |
|      X..................X      |
|      X..................X      |
|      X..................X      |
|      XXXXXXXXXXXXXXXXXXXX      |
|                                |`);

// Hard disk, shown opened (filled with grey) because its window is open.
const HD = (() => {
  const g = Array.from({ length: 32 }, () => Array(32).fill(" "));
  for (let y = 6; y <= 24; y++) for (let x = 2; x <= 29; x++) {
    const edge = y === 6 || y === 24 || x === 2 || x === 29;
    g[y][x] = edge ? "X" : ((x + y) % 2 ? "X" : ".");
  }
  for (let x = 3; x <= 30; x++) g[25][x] = "X"; // shadow
  for (let y = 7; y <= 25; y++) g[y][30] = "X";
  for (let x = 5; x <= 26; x++) { g[18][x] = "X"; g[19][x] = "."; g[20][x] = "X"; } // drive slot
  g[19][5] = "X"; g[19][26] = "X";
  for (let x = 5; x <= 7; x++) { g[22][x] = "X"; } // light
  return g.map((r) => r.join(""));
})();

const TRASH = grid(`
|                                |
|                                |
|             XXXXXX             |
|             X....X             |
|     XXXXXXXXXXXXXXXXXXXXXX     |
|     X....................X     |
|     XXXXXXXXXXXXXXXXXXXXXX     |
|      X..................X      |
|      X..................X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X...X...X...X...X..X      |
|      X..................X      |
|      X..................X      |
|       XXXXXXXXXXXXXXXXXX       |
|                                |
|                                |
|                                |`);

const icons = { UP, DOWN, LEFT, RIGHT, THUMB, GROW, CORNER, CHECK, FLOPPY, DOC, HD, TRASH };
for (const [k, g] of Object.entries(icons)) {
  const w = g[0].length;
  if (!g.every((r) => r.length === w)) throw new Error(`${k}: ragged rows ${g.map((r) => r.length)}`);
}
const enc = (s) => "url(\"data:image/svg+xml," + s.replace(/"/g, "'").replace(/#/g, "%23").replace(/</g, "%3C").replace(/>/g, "%3E") + "\")";
let css = readFileSync(src, "utf8");
for (const [k, g] of Object.entries(icons)) css = css.replaceAll(`ICON_${k}`, enc(svg(g)));
if (/ICON_[A-Z]/.test(css)) throw new Error("unknown icon: " + css.match(/ICON_[A-Z]+/)[0]);
writeFileSync(out, css);
console.log("wrote", out, css.length, "bytes");
