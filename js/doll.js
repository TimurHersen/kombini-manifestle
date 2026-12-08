import { itemSVG } from "./items.js";

// The idol figure every outfit is tried on. Drawn in a 200 x 400 box.
const SKIN = "#f6d5c6";
const HAIR = "#1d1426";

const BODY = `
  <path d="M70 50 Q68 14 100 13 Q132 14 130 50 L137 152 Q120 163 100 158 Q80 163 63 152 Z" fill="${HAIR}"/>
  <rect x="92" y="76" width="16" height="28" rx="6" fill="${SKIN}"/>
  <path d="M74 104 Q64 108 62 130 L56 205 Q56 214 60 216 Q66 214 66 205 L75 140 Z M126 104 Q136 108 138 130 L144 205 Q144 214 140 216 Q134 214 134 205 L125 140 Z" fill="${SKIN}"/>
  <circle cx="60" cy="214" r="6" fill="${SKIN}"/><circle cx="140" cy="214" r="6" fill="${SKIN}"/>
  <path d="M74 102 Q100 96 126 102 Q129 140 120 185 Q124 200 124 215 L76 215 Q76 200 80 185 Q71 140 74 102 Z" fill="${SKIN}"/>
  <path d="M77 210 L100 210 L98 290 L96 362 L87 362 L84 290 Q78 250 77 210 Z M123 210 L100 210 L102 290 L104 362 L113 362 L116 290 Q122 250 123 210 Z" fill="${SKIN}"/>
  <ellipse cx="90" cy="366" rx="8" ry="5" fill="${SKIN}"/><ellipse cx="110" cy="366" rx="8" ry="5" fill="${SKIN}"/>
  <path d="M80 108 Q100 103 120 108 L122 185 L78 185 Z" fill="#efe6f3"/>
  <path d="M77 183 L123 183 L124 222 L101 224 L100 214 L99 224 L76 222 Z" fill="#efe6f3"/>`;

const HEAD = `
  <ellipse cx="100" cy="55" rx="21" ry="25" fill="${SKIN}"/>
  <path d="M88 57 Q92 54 96 57 M104 57 Q108 54 112 57" stroke="${HAIR}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M86 52 L89 51 M114 52 L111 51" stroke="${HAIR}" stroke-width="1" opacity=".6"/>
  <circle cx="88" cy="65" r="4.5" fill="#ff8cb4" opacity=".45"/><circle cx="112" cy="65" r="4.5" fill="#ff8cb4" opacity=".45"/>
  <path d="M96 70 Q100 73.5 104 70 Q100 71.5 96 70 Z" fill="#e64f86" stroke="#e64f86" stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M78 54 Q78 25 100 25 Q123 25 122 54 Q117 40 107 42 Q101 35 95 42 Q85 40 78 54 Z" fill="${HAIR}"/>
  <path d="M79 48 Q72 92 76 134 L84 132 Q80 92 84 52 Z M121 48 Q128 92 124 134 L116 132 Q120 92 116 52 Z" fill="${HAIR}"/>
  <path d="M90 30 Q100 26 110 30" stroke="#fff" stroke-width="2" fill="none" opacity=".25" stroke-linecap="round"/>`;

// Layers from the body outwards; the head goes over the top layers so hair falls over the shoulders.
const ORDER = ["bottoms", "tops", "dresses", "shoes", "outer", "HEAD", "acc", "bags"];

export function dollSVG(outfit, items, opts = {}) {
  const byId = (id) => items.find((i) => i.id === id);
  let layers = "";
  for (const cat of ORDER) {
    if (cat === "HEAD") { layers += HEAD; continue; }
    const it = outfit && outfit[cat] && byId(outfit[cat]);
    if (it && !it.photo) layers += `<g class="layer layer-${cat}">${itemSVG(it)}</g>`;
  }
  const shadow = `<ellipse cx="100" cy="386" rx="44" ry="7" fill="#000" opacity="${opts.dark ? 0.45 : 0.12}"/>`;
  return `<svg class="doll ${opts.cls || ""}" viewBox="0 0 200 400" xmlns="http://www.w3.org/2000/svg" aria-label="Outfit on the idol figure">${shadow}${BODY}${layers}</svg>`;
}

// A closet thumbnail: the piece alone, cropped to its own bounds once it is in the page.
export function itemThumb(item) {
  if (item.photo) return `<img class="thumb-photo" src="${item.photo}" alt="">`;
  return `<svg class="thumb" data-fit viewBox="0 0 200 400" xmlns="http://www.w3.org/2000/svg">${itemSVG(item)}</svg>`;
}

export function fitThumbs(root = document) {
  root.querySelectorAll("svg[data-fit]").forEach((svg) => {
    try {
      const b = svg.getBBox();
      if (!b.width) return;
      const pad = Math.max(b.width, b.height) * 0.12;
      const s = Math.max(b.width, b.height) + pad * 2;
      const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
      svg.setAttribute("viewBox", `${cx - s / 2} ${cy - s / 2} ${s} ${s}`);
      svg.removeAttribute("data-fit");
    } catch (e) { /* not rendered yet */ }
  });
}
