// Draws the PDP-11 theme's artwork as SVG: the front panel, its lamp glows, the cabinet below
// and the yellow paper texture. Run `node tools/make-pdp-art.mjs` after changing anything here.
// All artwork is original (no photos), so there is nothing to license or credit.
import { writeFileSync, mkdirSync } from "node:fs";

const OUT = new URL("../src/img/pdp/", import.meta.url);
mkdirSync(OUT, { recursive: true });

// Seeded random numbers, so the dust and blink timings come out the same every run.
let seed = 11070;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const r2 = (n) => Math.round(n * 100) / 100;

export const W = 1600, H = 520, EAR = 44;
const MAG = "#a3265d", PUR = "#56286f";
const SANS = "Helvetica Neue, Helvetica, Arial, sans-serif";

// Lamp and switch columns. Bit 21 is on the left, bit 0 on the right, 40 units apart.
const bitX = (b) => 190 + (21 - b) * 40;
const ROW_A = 176, ROW_D = 262;
const groupColor = (b) => (Math.floor(b / 3) % 2 ? PUR : MAG);
const STATUS = ["PAR|HIGH", "PAR|LOW", "ADRS|ERR", "RUN", "PAUSE", "MASTER", "USER", "SUPER", "KERNEL", "DATA"];
const statusX = (k) => 1110 + k * 42;
const MODE = ["16", "18", "22"];
const modeX = (k) => 1110 + k * 42;
export const NAV_X = [1110, 1170, 1230, 1290]; // four empty switch slots: the blog's nav goes here
const CTRL = [[1380, "ENABLE", "HALT"], [1440, "S INST", "S BUS"], [1500, "START", ""]];

function screw(x, y, r = 7) {
  const a = rnd() * 180;
  return `<g transform="translate(${x} ${y}) rotate(${r2(a)})">
<circle r="${r + 1.5}" fill="#000" opacity=".45" transform="translate(1 1.5)"/>
<circle r="${r}" fill="url(#screw)"/>
<rect x="${-r + 1.5}" y="-1.1" width="${2 * r - 3}" height="2.2" fill="#2b2c2f"/>
<rect x="-1.1" y="${-r + 1.5}" width="2.2" height="${2 * r - 3}" fill="#2b2c2f"/>
<circle r="${r}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width=".8"/></g>`;
}

function offLamp(x, y) {
  return `<g transform="translate(${x} ${y})"><circle r="9.5" fill="#050304"/><circle r="7" fill="url(#lampOff)"/>
<ellipse cx="-2.2" cy="-2.6" rx="2.2" ry="1.3" fill="#fff" opacity=".13"/></g>`;
}

// A paddle toggle switch. up = paddle tipped up (lit top face), otherwise down.
function paddle(x, y, color, up) {
  const w = 30, h = 60;
  const top = up ? y - 6 : y + 8;
  const jx = r2((rnd() - 0.5) * 1.6), rot = r2((rnd() - 0.5) * 1.4), tone = r2(rnd() * 0.1);
  return `<g transform="translate(${x - w / 2 + jx} 0) rotate(${rot} ${w / 2} ${y + 30})">
<rect x="-3" y="${y - 10}" width="${w + 6}" height="${h + 24}" rx="3" fill="#060405"/>
<rect x="1" y="${top + h - 2}" width="${w - 2}" height="12" rx="2" fill="#000" opacity=".55" filter="url(#soft)"/>
<rect x="0" y="${top}" width="${w}" height="${h}" rx="3.5" fill="${color}"/>
<rect x="0" y="${top}" width="${w}" height="${h}" rx="3.5" fill="url(${up ? "#padUp" : "#padDown"})"/>
<rect x="2" y="${top + (up ? 2 : h - 7)}" width="${w - 4}" height="3" rx="1.5" fill="#fff" opacity="${up ? 0.28 : 0.12}"/>
<rect x="0" y="${top}" width="${w}" height="${h}" rx="3.5" fill="${rnd() < 0.5 ? "#000" : "#fff"}" opacity="${tone}"/>
<rect x="${w * 0.62}" y="${top + 3}" width="3" height="${h - 6}" rx="1.5" fill="#fff" opacity=".07"/>
<rect x="0" y="${top}" width="${w}" height="${h}" rx="3.5" fill="none" stroke="#000" stroke-opacity=".6"/></g>`;
}

function label(x, y, text, size = 10, anchor = "middle", extra = "") {
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" ${extra}>${text}</text>`;
}

function knob(cx, cy, name, stops) {
  let s = "";
  stops.forEach((t, i) => {
    const a = (-150 + (300 / (stops.length - 1)) * i) * Math.PI / 180;
    const tx = cx + Math.sin(a) * 52, ty = cy - Math.cos(a) * 48 + 3;
    const lx1 = cx + Math.sin(a) * 38, ly1 = cy - Math.cos(a) * 38, lx2 = cx + Math.sin(a) * 43, ly2 = cy - Math.cos(a) * 43;
    s += `<line x1="${r2(lx1)}" y1="${r2(ly1)}" x2="${r2(lx2)}" y2="${r2(ly2)}" stroke="#e9e4ea" stroke-width="1.2"/>`;
    s += label(r2(tx), r2(ty), t, 7.5, Math.abs(Math.sin(a)) < 0.3 ? "middle" : Math.sin(a) > 0 ? "start" : "end");
  });
  const ang = -150 + (300 / (stops.length - 1)) * 2;
  return `<g>${s}
<circle cx="${cx}" cy="${cy + 4}" r="31" fill="#000" opacity=".6" filter="url(#soft)"/>
<circle cx="${cx}" cy="${cy}" r="30" fill="url(#knobSkirt)"/>
<circle cx="${cx}" cy="${cy}" r="21" fill="url(#knobCap)"/>
<g transform="rotate(${ang} ${cx} ${cy})"><rect x="${cx - 3}" y="${cy - 29}" width="6" height="24" rx="2" fill="#ece8e0"/></g>
<ellipse cx="${cx - 8}" cy="${cy - 10}" rx="9" ry="5" fill="#fff" opacity=".12"/>
${label(cx, cy + 64, name, 9.5, "middle", 'font-weight="700" letter-spacing="1"')}</g>`;
}

function dust(n, x0, y0, x1, y1, op = 0.18) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
    s += `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(0.35 + rnd() * 1.1)}" opacity="${r2(0.04 + rnd() * op)}"/>`;
  }
  return `<g fill="#fff">${s}</g>`;
}

function scratches(n, x0, y0, x1, y1) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
    const len = 20 + rnd() * 120, a = (rnd() - 0.5) * 0.6;
    s += `<path d="M${r2(x)} ${r2(y)} q${r2(len / 2)} ${r2(len * a * 0.3)} ${r2(len)} ${r2(len * a)}" opacity="${r2(0.03 + rnd() * 0.07)}"/>`;
  }
  return `<g fill="none" stroke="#fff" stroke-width=".6">${s}</g>`;
}

const defs = `
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 -1.6 1.15"/></filter>
<filter id="brushed" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".004 .9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 -.3"/></filter>
<filter id="lens" x="0" y="0" width="100%" height="100%"><feGaussianBlur stdDeviation=".5"/></filter>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="softer" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
<linearGradient id="steel" x1="0" x2="1"><stop offset="0" stop-color="#6d7075"/><stop offset=".35" stop-color="#b9bcc1"/><stop offset=".6" stop-color="#9a9da2"/><stop offset="1" stop-color="#55585c"/></linearGradient>
<radialGradient id="screw" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e7e8ea"/><stop offset=".6" stop-color="#8b8e93"/><stop offset="1" stop-color="#3d3f42"/></radialGradient>
<linearGradient id="face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1619"/><stop offset=".5" stop-color="#151013"/><stop offset="1" stop-color="#0c0809"/></linearGradient>
<linearGradient id="band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".15" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1012"/><stop offset="1" stop-color="#070405"/></linearGradient>
<linearGradient id="sheen" x1="0" y1="0" x2="1" y2=".55"><stop offset=".18" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".07"/><stop offset=".36" stop-color="#fff" stop-opacity=".02"/><stop offset=".44" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset=".74" stop-color="#fff" stop-opacity=".035"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="light" cx=".3" cy=".05" r="1.05"><stop offset="0" stop-color="#fff" stop-opacity=".09"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient>
<radialGradient id="lampOff" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#4a2119"/><stop offset=".7" stop-color="#2a110d"/><stop offset="1" stop-color="#120605"/></radialGradient>
<linearGradient id="padUp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".45" stop-color="#fff" stop-opacity=".05"/><stop offset=".55" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>
<linearGradient id="padDown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".45" stop-color="#000" stop-opacity=".2"/><stop offset=".55" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity=".22"/></linearGradient>
<radialGradient id="knobSkirt" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#4a4548"/><stop offset=".8" stop-color="#1b181a"/><stop offset="1" stop-color="#0a090a"/></radialGradient>
<radialGradient id="knobCap" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#5c5659"/><stop offset="1" stop-color="#201d1f"/></radialGradient>
<radialGradient id="chrome" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f4f5f6"/><stop offset=".5" stop-color="#9ea1a6"/><stop offset=".8" stop-color="#4b4d51"/><stop offset="1" stop-color="#d0d2d5"/></radialGradient>`;

function panel() {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>${defs}</defs>
<rect width="${W}" height="${H}" fill="#0a0809"/>
<g filter="url(#lens)">
<rect x="${EAR}" y="0" width="${W - 2 * EAR}" height="${H}" fill="url(#face)"/>`;

  // Logo band: magenta with the purple block, DEC logo and model name.
  s += `<rect x="64" y="18" width="1472" height="80" rx="3" fill="${MAG}"/>
<rect x="64" y="18" width="300" height="80" rx="3" fill="${PUR}"/>
<rect x="64" y="18" width="1472" height="80" rx="3" fill="url(#band)"/>
<g font-family="${SANS}" fill="#fff">`;
  "digital".split("").forEach((c, i) => {
    s += `<rect x="${88 + i * 34}" y="38" width="31" height="40" fill="#fff" opacity=".94"/><text x="${88 + i * 34 + 15.5}" y="69" font-size="30" font-weight="700" text-anchor="middle" fill="${PUR}">${c}</text>`;
  });
  s += `<text x="392" y="76" font-size="50" font-weight="300" letter-spacing="1">pdp<tspan font-weight="700">11</tspan><tspan font-weight="300">/70</tspan></text></g>`;

  // Lamp window: smoked acrylic with printed label bands.
  s += `<rect x="62" y="112" width="1476" height="230" rx="5" fill="#000"/>
<rect x="66" y="116" width="1468" height="222" rx="4" fill="url(#glass)"/>
<g font-family="${SANS}" fill="#efe9ee">`;
  for (let b = 21; b >= 0; b--) {
    const x = bitX(b);
    s += `<rect x="${x - 20}" y="124" width="40" height="26" fill="${groupColor(b)}"/>`;
    if (b <= 15) s += `<rect x="${x - 20}" y="210" width="40" height="24" fill="${groupColor(b)}"/>`;
  }
  for (let b = 21; b >= 0; b--) {
    s += label(bitX(b), 142, b, 10.5, "middle", 'font-weight="600"');
    if (b <= 15) s += label(bitX(b), 227, b, 10.5, "middle", 'font-weight="600"');
  }
  // group dividers in the bands
  for (let g = 0; g < 8; g++) s += `<rect x="${bitX(g * 3) + 20}" y="124" width="1" height="26" fill="#000" opacity=".5"/>`;
  s += label(96, 142, "ADDRESS", 11, "start", 'font-weight="700" letter-spacing="1.5"');
  s += label(96, 227, "DATA", 11, "start", 'font-weight="700" letter-spacing="1.5"');
  s += `<rect x="1088" y="124" width="424" height="26" fill="${PUR}"/>`;
  STATUS.forEach((t, k) => {
    const [a, b] = t.split("|");
    if (b) { s += label(statusX(k), 135, a, 8, "middle", 'font-weight="600"'); s += label(statusX(k), 146, b, 8, "middle", 'font-weight="600"'); }
    else s += label(statusX(k), 141, a, t.length > 5 ? 7.5 : 8.5, "middle", 'font-weight="600"');
  });
  s += `<rect x="1088" y="210" width="128" height="24" fill="${MAG}"/>`;
  s += label(1152, 206, "ADDRESSING", 8, "middle", 'font-weight="700" letter-spacing="1"');
  MODE.forEach((t, k) => (s += label(modeX(k), 226, t, 10.5, "middle", 'font-weight="600"')));
  s += `</g>`;

  // Lamps (all drawn dark here; lights.svg lights them).
  for (let b = 21; b >= 0; b--) { s += offLamp(bitX(b), ROW_A); if (b <= 15) s += offLamp(bitX(b), ROW_D); }
  STATUS.forEach((_, k) => (s += offLamp(statusX(k), ROW_A)));
  MODE.forEach((_, k) => (s += offLamp(modeX(k), ROW_D)));

  // Rotary display selectors.
  s += `<g font-family="${SANS}" fill="#efe9ee">`;
  s += knob(1300, 272, "ADDRESS", ["USER D", "SUPER D", "KERNEL D", "CONS PHY", "PROG PHY", "KERNEL I"]);
  s += knob(1450, 272, "DATA", ["DATA PATHS", "BUS REG", "µADRS FPP", "DISPLAY"]);
  s += `</g>`;

  // Acrylic reflections, dust and scratches over the window.
  s += `<rect x="66" y="116" width="1468" height="222" rx="4" fill="url(#sheen)"/>
<rect x="66" y="116" width="1468" height="3" fill="#fff" opacity=".07"/>
<rect x="66" y="335" width="1468" height="3" fill="#000" opacity=".5"/>`;
  s += `<ellipse cx="1010" cy="150" rx="260" ry="26" fill="#fff" opacity=".05" filter="url(#softer)"/>
<ellipse cx="300" cy="300" rx="90" ry="30" fill="#fff" opacity=".025" filter="url(#softer)" transform="rotate(-12 300 300)"/>`;
  for (let i = 0; i < 7; i++) s += `<ellipse cx="${r2(120 + rnd() * 1380)}" cy="${r2(150 + rnd() * 160)}" rx="${r2(10 + rnd() * 14)}" ry="${r2(7 + rnd() * 9)}" fill="#fff" opacity="${r2(0.015 + rnd() * 0.025)}" filter="url(#soft)"/>`;
  s += dust(260, 70, 120, 1530, 334);
  s += scratches(18, 80, 120, 1500, 330);

  // Switch area: label band, switch register, control switches, key switch.
  s += `<g font-family="${SANS}" fill="#efe9ee">`;
  for (let b = 21; b >= 0; b--) s += `<rect x="${bitX(b) - 20}" y="354" width="40" height="22" fill="${groupColor(b)}"/>`;
  for (let b = 21; b >= 0; b--) s += label(bitX(b), 369.5, b, 10, "middle", 'font-weight="600"');
  s += `<rect x="1082" y="354" width="448" height="22" fill="${MAG}"/>
<rect x="1082" y="354" width="236" height="22" fill="${PUR}"/>`;
  CTRL.forEach(([x, a, b]) => {
    s += label(x, b ? 363.5 : 368.5, a, 7.5, "middle", 'font-weight="700"');
    if (b) s += label(x, 373, b, 7.5, "middle", 'font-weight="700"');
  });
  s += label(96, 369.5, "KEY", 9, "start", 'font-weight="700" letter-spacing="1"');
  s += `</g>`;
  const ups = [];
  for (let b = 21; b >= 0; b--) { const up = rnd() < 0.35; ups.push(up); s += paddle(bitX(b), 396, groupColor(b), up); }
  // empty slots for the nav switches (HTML draws those paddles)
  NAV_X.forEach((x) => (s += `<rect x="${x - 18}" y="386" width="36" height="84" rx="3" fill="#060405"/><rect x="${x - 18}" y="386" width="36" height="84" rx="3" fill="none" stroke="#000"/>`));
  CTRL.forEach(([x], i) => (s += paddle(x, 396, i === 0 ? "#8c8a86" : "#c9c5bd", i === 0)));
  // key switch
  s += `<g transform="translate(140 430)"><circle r="31" fill="#000" opacity=".6" filter="url(#soft)" transform="translate(2 4)"/>
<circle r="28" fill="url(#chrome)"/><circle r="21" fill="#2a2b2e"/><circle r="19" fill="url(#chrome)" opacity=".7"/>
<g transform="rotate(35)"><rect x="-3" y="-15" width="6" height="30" rx="1" fill="#111"/><rect x="-11" y="-3" width="22" height="6" rx="1" fill="#777a7f" opacity=".5"/></g></g>
<g font-family="${SANS}" fill="#efe9ee" font-size="8.5" font-weight="700">
<text x="96" y="420" text-anchor="end">OFF</text><text x="140" y="392" text-anchor="middle">POWER</text><text x="186" y="420">LOCK</text></g>`;
  s += dust(140, 64, 350, 1536, 500, 0.12);

  // Rack ears with screws, then overall lighting, grain and vignette like a photo.
  for (const x of [0, W - EAR]) {
    s += `<rect x="${x}" y="0" width="${EAR}" height="${H}" fill="url(#steel)"/>
<rect x="${x}" y="0" width="${EAR}" height="${H}" filter="url(#brushed)" opacity=".35"/>`;
    for (const y of [40, 260, 480]) s += `<rect x="${x + 16}" y="${y - 24}" width="12" height="12" rx="1" fill="#1a1a1c"/>` + screw(x + 22, y + 10);
  }
  s += `<rect x="${EAR}" y="0" width="8" height="${H}" fill="#000" opacity=".5"/><rect x="${W - EAR - 8}" y="0" width="8" height="${H}" fill="#000" opacity=".5"/>
<rect x="${EAR}" y="${H - 14}" width="${W - 2 * EAR}" height="14" fill="#060405"/>
<rect x="${EAR}" y="${H - 14}" width="${W - 2 * EAR}" height="1.5" fill="#fff" opacity=".06"/>
</g>
<rect width="${W}" height="${H}" fill="#4a3210" opacity=".07"/>
<rect width="${W}" height="${H}" fill="url(#light)"/>
<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".2"/>
</svg>`;
  return s;
}

// Lamp glows on exactly the same grid, animated like a busy machine: address lamps flicker,
// data lamps run a rotating idle pattern, RUN/MASTER/KERNEL/DATA/22 sit mostly on.
function lights() {
  const css = [];
  let g = "";
  const lamp = (id, x, y, cls, anim) => {
    g += `<g class="l ${cls}" id="${id}" transform="translate(${x} ${y})"><circle r="26" fill="url(#halo)"/><circle r="7" fill="url(#core)"/><circle r="3" fill="#fff6dc"/></g>`;
    if (anim) css.push(`#${id}{animation:${anim}}`);
  };
  // address: quick random flicker, each with its own period and phase
  for (let b = 21; b >= 0; b--) {
    const busy = b < 16 ? 1 : 0.5;
    const dur = r2(0.25 + rnd() * (busy ? 1.2 : 3)), del = r2(-rnd() * 3);
    lamp(`a${b}`, bitX(b), ROW_A, "", `${rnd() < 0.5 ? "f1" : "f2"} ${dur}s ${del}s infinite steps(1,end)`);
  }
  // data: the familiar idle-loop sweep, three lamps lit in a moving window
  for (let b = 15; b >= 0; b--) {
    const T = 2.4;
    lamp(`d${b}`, bitX(b), ROW_D, "", `sw ${T}s ${r2(-(((15 - b) / 16) * T))}s infinite linear`);
  }
  const statusAnim = { RUN: "on2 7s infinite", MASTER: "f1 1.9s -.4s infinite steps(1,end)", KERNEL: "on2 5s -2s infinite", USER: "f2 2.7s -1s infinite steps(1,end)", DATA: "f2 .9s infinite steps(1,end)" };
  STATUS.forEach((t, k) => {
    const name = t.replace("|", " ");
    const a = statusAnim[name];
    if (a) lamp(`s${k}`, statusX(k), ROW_A, "", a);
  });
  lamp("m22", modeX(2), ROW_D, "", "");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
<radialGradient id="halo"><stop offset="0" stop-color="#ff7a2e" stop-opacity=".55"/><stop offset=".3" stop-color="#ff5a1a" stop-opacity=".22"/><stop offset="1" stop-color="#ff3a00" stop-opacity="0"/></radialGradient>
<radialGradient id="core" cx=".45" cy=".42" r=".6"><stop offset="0" stop-color="#ffe9b8"/><stop offset=".5" stop-color="#ffab4d"/><stop offset="1" stop-color="#e5561a"/></radialGradient>
</defs>
<style>
.l{transition:opacity .04s}
@keyframes f1{0%{opacity:1}23%{opacity:.15}41%{opacity:1}58%{opacity:0}77%{opacity:.9}}
@keyframes f2{0%{opacity:0}31%{opacity:1}49%{opacity:.2}66%{opacity:1}88%{opacity:0}}
@keyframes sw{0%{opacity:1}14%{opacity:1}20%{opacity:.08}93%{opacity:.08}100%{opacity:1}}
@keyframes on2{0%,92%{opacity:1}94%{opacity:.35}96%,100%{opacity:1}}
${css.join("\n")}
@media (prefers-reduced-motion:reduce){.l{animation:none!important}}
</style>
${g}
</svg>`;
}

// Cabinet below the panel: painted steel blank panel between the rack rails, one tile per panel.
function cabinet() {
  const TH = 480;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${TH}" width="${W}" height="${TH}">
<defs>${defs}
<linearGradient id="paint" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#242124"/><stop offset="1" stop-color="#171517"/></linearGradient>
<linearGradient id="rail" x1="0" x2="1"><stop offset="0" stop-color="#3a3a3d"/><stop offset=".5" stop-color="#58585c"/><stop offset="1" stop-color="#2a2a2c"/></linearGradient></defs>
<rect width="${W}" height="${TH}" fill="url(#paint)"/>
<rect width="${W}" height="${TH}" filter="url(#grain)" opacity=".09"/>`;
  for (const x of [0, W - EAR]) {
    s += `<rect x="${x}" y="0" width="${EAR}" height="${TH}" fill="url(#rail)"/>`;
    for (let y = 12; y < TH; y += 32) s += `<rect x="${x + 16}" y="${y}" width="12" height="12" rx="1" fill="#0c0c0d"/>`;
  }
  s += `<rect x="${EAR}" y="0" width="${W - 2 * EAR}" height="2" fill="#fff" opacity=".07"/>
<rect x="${EAR}" y="${TH - 4}" width="${W - 2 * EAR}" height="4" fill="#050405"/>
<rect x="${EAR}" y="0" width="6" height="${TH}" fill="#000" opacity=".4"/><rect x="${W - EAR - 6}" y="0" width="6" height="${TH}" fill="#000" opacity=".4"/>`;
  for (const [x, y] of [[80, 30], [W - 80, 30], [80, TH - 30], [W - 80, TH - 30]]) s += screw(x, y, 6);
  s += dust(120, 50, 0, W - 50, TH, 0.08) + scratches(10, 80, 20, W - 200, TH - 20);
  s += `</svg>`;
  return s;
}

// Paper fibre and speckle, tiled over the yellow sheet.
function paper() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
<filter id="p" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9 .35" numOctaves="3" seed="4" stitchTiles="stitch"/>
<feColorMatrix values="0 0 0 0 .45  0 0 0 0 .32  0 0 0 0 .05  0 0 0 -1.9 1.08"/></filter>
<filter id="q" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="9" stitchTiles="stitch"/>
<feColorMatrix values="0 0 0 0 .55  0 0 0 0 .38  0 0 0 0 .02  0 0 0 -1.2 .7"/></filter>
<rect width="300" height="300" filter="url(#q)" opacity=".35"/>
<rect width="300" height="300" filter="url(#p)" opacity=".5"/>
</svg>`;
}

writeFileSync(new URL("panel.svg", OUT), panel());
writeFileSync(new URL("lights.svg", OUT), lights());
writeFileSync(new URL("cabinet.svg", OUT), cabinet());
writeFileSync(new URL("paper.svg", OUT), paper());
console.log("wrote panel.svg, lights.svg, cabinet.svg, paper.svg");
