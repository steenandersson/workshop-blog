// Builds src/css/themes/irix.css from irix.src.css, inlining the desktop icon SVGs.
import { readFileSync, writeFileSync } from "node:fs";
const [src, out] = process.argv.slice(2);
const S = 'stroke="#16161f" stroke-width="1" stroke-linejoin="round"';
const wrap = (b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${b}</svg>`;
const icons = {
  // isometric hard drive
  DISK: wrap(`<path d="M6 18 24 9l18 9-18 9z" fill="#d3d6e2" ${S}/><path d="M6 18l18 9v12L6 30z" fill="#8d91a8" ${S}/><path d="M24 27l18-9v12l-18 9z" fill="#aeb2c6" ${S}/><path d="M9 24.5l9 4.5M9 27l9 4.5" stroke="#4a4d60" stroke-width="1"/><path d="M27 31.5 39 25.5" stroke="#6e7288" stroke-width="2"/><circle cx="20.5" cy="33" r="1.4" fill="#3de06a" stroke="#0a4a1c" stroke-width=".6"/><path d="M14 17.5 24 12.5l10 5" fill="none" stroke="#f4f5fa" stroke-width="1"/>`),
  // home directory: folder with a small house on it
  HOME: wrap(`<path d="M7 13h12l3 3h19v23H7z" fill="#5f79c0" ${S}/><path d="M5 20h38l-3 19H8z" fill="#93a9e8" ${S}/><path d="M17 31l7-6 7 6v7H17z" fill="#f6e59a" ${S}/><path d="M15 31.5l9-8 9 8" fill="none" stroke="#c23a2b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 38v-4h4v4" fill="#7a4a2a" ${S}/>`),
  // CD-ROM drive with a disc
  CD: wrap(`<path d="M5 24 24 14.5 43 24 24 33.5z" fill="#c9ccd9" ${S}/><path d="M5 24l19 9.5V39L5 29.5z" fill="#858aa0" ${S}/><path d="M24 33.5 43 24v5.5L24 39z" fill="#a6aabe" ${S}/><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#f0c6ff"/><stop offset=".35" stop-color="#bfe9ff"/><stop offset=".65" stop-color="#d9ffc4"/><stop offset="1" stop-color="#ffe0b0"/></linearGradient></defs><ellipse cx="24" cy="21.5" rx="13" ry="6.5" fill="url(#g)" ${S}/><ellipse cx="24" cy="21.5" rx="2.6" ry="1.3" fill="#c9ccd9" ${S}/><path d="M28 35.2l10-5" stroke="#5c6076" stroke-width="1.6"/>`),
  // dumpster
  BIN: wrap(`<path d="M9 21h30l-3 17H12z" fill="#2f8a44" ${S}/><path d="M9 21l6-5h24l-6 5z" fill="#1f6a31" ${S}/><path d="M7 20.5 33 15l6 1-26 6z" fill="#58c06e" ${S}/><path d="M15 25v9M20 25v9M25 25v9M30 25v9" stroke="#1d5e2c" stroke-width="1.2"/><circle cx="15" cy="40" r="2" fill="#2a2a33" ${S}/><circle cx="33" cy="40" r="2" fill="#2a2a33" ${S}/>`),
};
const enc = (s) => "url(\"data:image/svg+xml," + s.replace(/"/g, "'").replace(/#/g, "%23").replace(/</g, "%3C").replace(/>/g, "%3E") + "\")";
let css = readFileSync(src, "utf8");
for (const [k, v] of Object.entries(icons)) css = css.replaceAll(`ICON_${k}`, enc(v));
writeFileSync(out, css);
console.log("wrote", out, css.length, "bytes");
