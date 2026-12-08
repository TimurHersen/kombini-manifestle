// Every clothing piece is drawn in the doll's own coordinate space (viewBox 0 0 200 400),
// so the same drawing works both on the doll and, cropped to its bounding box, as a closet thumbnail.
// {c} is the main colour and {d} a darker accent, so a new piece can reuse a drawing in any colour.

export const CATS = [
  { id: "tops", label: "Üstler" },
  { id: "dresses", label: "Elbiseler" },
  { id: "bottoms", label: "Altlar" },
  { id: "outer", label: "Ceketler" },
  { id: "shoes", label: "Ayakkabılar" },
  { id: "bags", label: "Çantalar" },
  { id: "acc", label: "Aksesuarlar" },
];

export const SWATCHES = [
  "#ff6fb5", "#ffb3d9", "#c7a6ff", "#9fd8ff", "#d7ff3a",
  "#ffffff", "#c9ccd6", "#1b1722", "#e63a5a", "#ffe08a",
];

export const TEMPLATES = {
  babytee: `<path d="M72 102 Q100 95 128 102 L139 121 L128 128 L124 119 L122 172 Q100 177 78 172 L76 119 L72 128 L61 121 Z" fill="{c}"/>
    <path d="M90 100 Q100 111 110 100" fill="#f3d2c1"/>
    <path d="M100 128 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1 Z" fill="#fff"/>
    <path d="M78 166 Q100 171 122 166" stroke="{d}" stroke-width="2" fill="none" opacity=".5"/>`,
  corset: `<path d="M84 107 L87 98 M116 107 L113 98" stroke="{d}" stroke-width="2.5"/>
    <path d="M78 107 Q89 114 100 108 Q111 114 122 107 L121 181 Q100 188 79 181 Z" fill="{c}"/>
    <path d="M95 116 L105 124 M105 116 L95 124 M95 132 L105 140 M105 132 L95 140 M95 148 L105 156 M105 148 L95 156 M95 164 L105 172 M105 164 L95 172" stroke="#fff" stroke-width="1.6"/>
    <path d="M86 112 L88 180 M114 112 L112 180" stroke="{d}" stroke-width="1.2" opacity=".6"/>
    <path d="M79 112 Q100 118 121 112" stroke="#fff" stroke-width="2" fill="none" stroke-dasharray="2 2"/>`,
  sailor: `<path d="M72 102 Q100 95 128 102 L136 160 L126 163 L124 121 L122 182 Q100 187 78 182 L76 121 L74 163 L64 160 Z" fill="{c}"/>
    <path d="M73 103 L88 99 L100 126 L112 99 L127 103 L113 120 L100 134 L87 120 Z" fill="{d}"/>
    <path d="M78 109 L89 105 L100 127 M122 109 L111 105 L100 127" stroke="#fff" stroke-width="1.5" fill="none"/>
    <path d="M100 132 L88 124 L89 140 Z M100 132 L112 124 L111 140 Z M100 132 L94 150 M100 132 L106 150" fill="#e63a5a" stroke="#e63a5a" stroke-width="3" stroke-linejoin="round"/>
    <path d="M64 156 L74 159 M126 159 L136 156" stroke="{d}" stroke-width="3"/>`,
  offshoulder: `<path d="M68 113 Q100 122 132 113 L138 135 L126 139 L122 176 Q100 181 78 176 L74 139 L62 135 Z" fill="{c}"/>
    <path d="M68 113 Q100 122 132 113" stroke="#fff" stroke-width="2" fill="none" opacity=".5"/>
    <circle cx="100" cy="148" r="2" fill="#fff" opacity=".6"/>`,
  slip: `<path d="M86 108 L88 96 M114 108 L112 96" stroke="{d}" stroke-width="1.5"/>
    <path d="M80 108 Q90 115 100 109 Q110 115 120 108 L121 180 Q133 238 136 292 Q100 300 64 292 Q67 238 79 180 Z" fill="{c}"/>
    <path d="M90 120 Q86 200 76 284 M112 124 Q118 200 124 286" stroke="#fff" stroke-width="3" fill="none" opacity=".35"/>
    <path d="M64 292 Q100 300 136 292" stroke="{d}" stroke-width="2" fill="none" stroke-dasharray="3 2"/>`,
  stagedress: `<path d="M74 104 Q100 97 126 104 L124 176 Q138 220 143 264 Q100 274 57 264 Q62 220 76 176 Z" fill="{c}"/>
    <path d="M76 176 Q100 182 124 176" stroke="url(#chrome)" stroke-width="4" fill="none"/>
    <path d="M86 140 l2 5 5 0 -4 3 1.5 5 -4.5 -3 -4.5 3 1.5 -5 -4 -3 5 0 Z M114 214 l2 5 5 0 -4 3 1.5 5 -4.5 -3 -4.5 3 1.5 -5 -4 -3 5 0 Z M80 236 l1.5 4 4 0 -3 2.5 1 4 -3.5 -2.5 -3.5 2.5 1 -4 -3 -2.5 4 0 Z M108 124 l1.5 4 4 0 -3 2.5 1 4 -3.5 -2.5 -3.5 2.5 1 -4 -3 -2.5 4 0 Z" fill="url(#chrome)"/>`,
  gown: `<path d="M78 108 Q89 101 100 110 Q111 101 122 108 L120 180 Q125 232 120 298 L125 364 Q100 370 75 364 L80 298 Q75 232 80 180 Z" fill="{c}"/>
    <path d="M78 108 Q89 101 100 110 Q111 101 122 108 L120 180 Q125 232 120 298 L125 364 Q100 370 75 364 L80 298 Q75 232 80 180 Z" fill="url(#sheen)"/>
    <path d="M106 262 L117 365 L104 366 Z" fill="#f6d5c6"/>
    <path d="M80 180 Q100 186 120 180" stroke="{d}" stroke-width="2" fill="none"/>
    <path d="M78 108 Q89 101 100 110 Q111 101 122 108" stroke="{d}" stroke-width="1.5" fill="none"/>`,
  pleated: `<path d="M80 182 L120 182 L131 239 Q100 246 69 239 Z" fill="{c}"/>
    <path d="M80 182 L120 182 L131 239 Q100 246 69 239 Z" fill="url(#plaid)"/>
    <path d="M90 186 L84 242 M100 186 L100 245 M110 186 L116 242 M85 186 L76 240 M115 186 L124 240" stroke="{d}" stroke-width="1.2" opacity=".55"/>
    <rect x="80" y="181" width="40" height="5" fill="{d}"/>`,
  cargo: `<path d="M79 182 L121 182 L127 240 L129 357 L104 359 L101 232 L99 232 L96 359 L71 357 L73 240 Z" fill="{c}"/>
    <rect x="72" y="262" width="13" height="18" rx="2" fill="{d}" opacity=".55"/>
    <rect x="115" y="262" width="13" height="18" rx="2" fill="{d}" opacity=".55"/>
    <path d="M100 186 L100 230" stroke="{d}" stroke-width="1.5"/>
    <rect x="79" y="181" width="42" height="6" fill="{d}"/>
    <path d="M86 240 L84 350 M114 240 L116 350" stroke="#fff" stroke-width="1.5" opacity=".3"/>`,
  denimmini: `<path d="M80 182 L120 182 L125 227 Q100 232 75 227 Z" fill="{c}"/>
    <path d="M100 189 L100 229" stroke="#fff" stroke-width="1" stroke-dasharray="2 2" opacity=".7"/>
    <path d="M75 224 Q100 229 125 224" stroke="#fff" stroke-width="1" fill="none" stroke-dasharray="2 2" opacity=".7"/>
    <rect x="79" y="180" width="42" height="8" fill="#1b1722"/>
    <rect x="95" y="179" width="10" height="10" rx="2" fill="none" stroke="url(#chrome)" stroke-width="2.5"/>`,
  shorts: `<path d="M79 182 L121 182 L125 231 L102 233 L100 214 L98 233 L75 231 Z" fill="{c}"/>
    <path d="M86 190 L84 230 M114 190 L116 230" stroke="#fff" stroke-width="1.5" opacity=".25"/>
    <rect x="79" y="181" width="42" height="5" fill="{d}"/>`,
  varsity: `<path d="M69 104 Q62 109 60 133 L54 207 L67 209 L75 142 Z M131 104 Q138 109 140 133 L146 207 L133 209 L125 142 Z" fill="{d}"/>
    <path d="M54 201 L67 203 L67 209 L54 207 Z M146 201 L133 203 L133 209 L146 207 Z" fill="{c}" opacity=".8"/>
    <path d="M69 102 Q84 97 93 99 L90 179 L72 179 Z M131 102 Q116 97 107 99 L110 179 L128 179 Z" fill="{c}"/>
    <path d="M72 172 L90 172 L90 179 L72 179 Z M110 172 L128 172 L128 179 L110 179 Z" fill="{d}"/>
    <text x="80" y="134" font-family="Unbounded, sans-serif" font-weight="900" font-size="15" fill="{d}" text-anchor="middle">D</text>
    <circle cx="91" cy="120" r="1.5" fill="{d}"/><circle cx="91" cy="140" r="1.5" fill="{d}"/><circle cx="91" cy="160" r="1.5" fill="{d}"/>`,
  moto: `<path d="M69 104 Q62 109 60 133 L54 207 L67 209 L75 142 Z M131 104 Q138 109 140 133 L146 207 L133 209 L125 142 Z" fill="{c}"/>
    <path d="M69 102 Q84 97 95 100 L93 172 L72 174 Z M131 102 Q116 97 105 100 L107 172 L128 174 Z" fill="{c}"/>
    <path d="M77 103 L93 132 L86 104 M123 103 L107 132 L114 104" fill="{d}" stroke="{d}" stroke-width="1"/>
    <path d="M93 104 L91 172 M80 140 L90 150" stroke="url(#chrome)" stroke-width="2"/>
    <path d="M72 168 L93 167 M107 167 L128 168" stroke="url(#chrome)" stroke-width="2.5"/>
    <path d="M58 150 L70 152 M142 150 L130 152" stroke="url(#chrome)" stroke-width="1.5"/>`,
  boots: `<path d="M83 280 L98 280 L97 360 L101 370 L101 383 L79 383 L80 370 L84 360 Z M117 280 L102 280 L103 360 L99 370 L99 383 L121 383 L120 370 L116 360 Z" fill="{c}"/>
    <path d="M79 376 L101 376 L101 384 L79 384 Z M121 376 L99 376 L99 384 L121 384 Z" fill="{d}"/>
    <path d="M83 280 L98 280 M117 280 L102 280" stroke="{d}" stroke-width="3"/>
    <path d="M88 288 L88 356 M112 288 L112 356" stroke="#fff" stroke-width="2" opacity=".5"/>`,
  maryjane: `<path d="M86 326 L97 326 L97 362 L87 362 Z M114 326 L103 326 L103 362 L113 362 Z" fill="#fff"/>
    <path d="M86 326 L97 326 M114 326 L103 326" stroke="#e8e3ee" stroke-width="4"/>
    <path d="M80 360 Q80 356 86 357 L99 358 L99 372 L80 374 Q77 368 80 360 Z M120 360 Q120 356 114 357 L101 358 L101 372 L120 374 Q123 368 120 360 Z" fill="{c}"/>
    <path d="M86 360 L98 362 M114 360 L102 362" stroke="{d}" stroke-width="2.5"/>
    <circle cx="96" cy="362" r="1.6" fill="url(#chrome)"/><circle cx="104" cy="362" r="1.6" fill="url(#chrome)"/>`,
  sneakers: `<path d="M84 352 L98 352 L101 366 L102 374 L77 375 Q76 362 84 352 Z M116 352 L102 352 L99 366 L98 374 L123 375 Q124 362 116 352 Z" fill="{c}"/>
    <path d="M76 372 L103 372 L103 381 L76 381 Z M124 372 L97 372 L97 381 L124 381 Z" fill="#fff" stroke="{d}" stroke-width="1"/>
    <path d="M86 358 L97 362 M88 355 L98 358 M114 358 L103 362 M112 355 L102 358" stroke="{d}" stroke-width="1.5"/>`,
  heartbag: `<path class="strap" d="M131 216 Q140 196 149 216" stroke="url(#chrome)" stroke-width="2.5" fill="none" stroke-dasharray="3 1.5"/>
    <path d="M140 250 C118 236 122 216 133 216 C137 216 140 219 140 222 C140 219 143 216 147 216 C158 216 162 236 140 250 Z" fill="{c}"/>
    <path d="M128 224 Q130 220 134 220" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>`,
  shoulderbag: `<path class="strap" d="M77 103 L124 196" stroke="{d}" stroke-width="2.5"/>
    <rect x="114" y="192" width="30" height="20" rx="7" fill="{c}"/>
    <path d="M114 200 Q129 207 144 200" stroke="{d}" stroke-width="1.5" fill="none"/>
    <circle cx="129" cy="204" r="2.5" fill="{d}"/>`,
  bow: `<path d="M118 34 C108 22 102 32 106 38 C109 42 115 38 118 34 Z M118 34 C126 20 136 28 131 35 C128 40 122 38 118 34 Z" fill="{c}" stroke="{d}" stroke-width="1"/>
    <path d="M118 34 L112 50 M118 34 L124 49" stroke="{c}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="118" cy="34" r="3" fill="{d}"/>`,
  hearts: `<path d="M92 64 C82 57 84 50 89 50 C91 50 92 51.5 92 53 C92 51.5 93 50 95 50 C100 50 102 57 92 64 Z M108 64 C98 57 100 50 105 50 C107 50 108 51.5 108 53 C108 51.5 109 50 111 50 C116 50 118 57 108 64 Z" fill="{c}" opacity=".92" stroke="{d}" stroke-width="1.2"/>
    <path d="M97 54 L103 54" stroke="{d}" stroke-width="1.5"/>`,
  choker: `<path d="M91 88 Q100 93 109 88" stroke="{c}" stroke-width="3.5" fill="none"/>
    <path d="M100 93 l2 5 5 0 -4 3 1.5 5 -4.5 -3 -4.5 3 1.5 -5 -4 -3 5 0 Z" fill="url(#chrome)"/>`,
  lace: `<path d="M74 104 Q64 108 62 130 L57 200 L66 202 L75 140 Z M126 104 Q136 108 138 130 L143 200 L134 202 L125 140 Z" fill="{c}" opacity=".55"/>
    <path d="M74 104 Q64 108 62 130 L57 200 L66 202 L75 140 Z M126 104 Q136 108 138 130 L143 200 L134 202 L125 140 Z" fill="url(#lace)"/>
    <path d="M74 103 Q100 97 126 103 L123 176 Q100 181 77 176 Z" fill="{c}"/>
    <path d="M74 103 Q100 97 126 103 L123 176 Q100 181 77 176 Z" fill="url(#lace)"/>
    <path d="M89 100 L100 117 L111 100 Z" fill="#f6d5c6"/>
    <path d="M80 177 a3 3 0 0 0 6 0 a3 3 0 0 0 6 0 a3 3 0 0 0 6 0 a3 3 0 0 0 6 0 a3 3 0 0 0 6 0 a3 3 0 0 0 6 0 a3 3 0 0 0 6 0" fill="{c}" stroke="{c}" stroke-width="1"/>`,
  fur: `<path d="M69 104 Q60 110 59 134 L56 166 L70 168 L74 140 Z M131 104 Q140 110 141 134 L144 166 L130 168 L126 140 Z" fill="{c}"/>
    <path d="M68 102 Q84 96 94 100 L92 138 Q80 145 70 140 Z M132 102 Q116 96 106 100 L108 138 Q120 145 130 140 Z" fill="{c}"/>
    <path d="M94 100 L92 138 Q80 145 70 140 M106 100 L108 138 Q120 145 130 140 M56 166 L70 168 M144 166 L130 168 M68 102 Q84 96 94 100 M132 102 Q116 96 106 100" stroke="{c}" stroke-width="8" stroke-linecap="round" stroke-dasharray="0.1 5.5" fill="none"/>
    <path d="M74 112 Q78 124 76 134 M126 112 Q122 124 124 134 M64 130 L62 156 M136 130 L138 156" stroke="#fff" stroke-width="2" opacity=".35" fill="none" stroke-linecap="round"/>`,
  kilim: `<path d="M80 182 L120 182 L128 237 Q100 243 72 237 Z" fill="{c}"/>
    <path d="M78 194 L122 194 M77 205 L123 205 M74 222 L126 222" stroke="#fff5e6" stroke-width="1.5"/>
    <path d="M84 196 l4 4.5 -4 4.5 -4 -4.5 Z M94 196 l4 4.5 -4 4.5 -4 -4.5 Z M104 196 l4 4.5 -4 4.5 -4 -4.5 Z M114 196 l4 4.5 -4 4.5 -4 -4.5 Z" fill="{d}"/>
    <path d="M80 209 l5 6 -5 6 -5 -6 Z M92 209 l5 6 -5 6 -5 -6 Z M108 209 l5 6 -5 6 -5 -6 Z M120 209 l5 6 -5 6 -5 -6 Z M100 210 l4 5 -4 5 -4 -5 Z" fill="#fff5e6"/>
    <path d="M73 238 Q100 244 127 238" stroke="{d}" stroke-width="4" stroke-dasharray="1.5 2" fill="none"/>
    <rect x="80" y="181" width="40" height="5" fill="{d}"/>`,
  chainskirt: `<path d="M80 182 L120 182 L125 229 Q100 234 75 229 Z" fill="{c}"/>
    <path d="M86 190 L83 228 M114 190 L117 228" stroke="#fff" stroke-width="1.5" opacity=".2"/>
    <path d="M77 194 Q100 202 123 194" stroke="url(#chrome)" stroke-width="3" fill="none" stroke-dasharray="4 2"/>
    <path d="M88 198 Q100 216 112 198" stroke="url(#chrome)" stroke-width="2.5" fill="none" stroke-dasharray="3 2"/>
    <rect x="80" y="181" width="40" height="5" fill="{d}"/>`,
  nazar: `<path d="M90 86 Q100 97 110 86" stroke="#1b1722" stroke-width="1.5" fill="none"/>
    <circle cx="100" cy="100" r="6.5" fill="{c}" stroke="{d}" stroke-width="1"/><circle cx="100" cy="100" r="4.3" fill="#fff"/>
    <circle cx="100" cy="100" r="2.8" fill="#7fd0ff"/><circle cx="100" cy="100" r="1.4" fill="#111"/>`,
};

// The starter closet: a few pieces in each category, some of them only on the wishlist.
// Stage pieces (black lace, fur, chains, platform boots) follow the Turkish girl-group look; kilim and nazar add local touches.
export const SEED_ITEMS = [
  { id: "i1", name: "Yıldızlı baby tee", brand: "Kadıköy vintage", cat: "tops", t: "babytee", c: "#ff8cc6", d: "#d6438c" },
  { id: "i2", name: "Lila bağcıklı korse", brand: "El yapımı", cat: "tops", t: "corset", c: "#c7a6ff", d: "#7d5bd6" },
  { id: "i3", name: "Denizci yakalı bluz", brand: "İkinci el", cat: "tops", t: "sailor", c: "#ffffff", d: "#22264a" },
  { id: "i4", name: "Omzu açık siyah triko", brand: "Moda sokak", cat: "tops", t: "offshoulder", c: "#1b1722", d: "#000" },
  { id: "i21", name: "Siyah dantel bluz", brand: "Sahne gardırobu", cat: "tops", t: "lace", c: "#1b1722", d: "#000" },
  { id: "i5", name: "Bebek mavisi saten elbise", brand: "İkinci el", cat: "dresses", t: "slip", c: "#9fd8ff", d: "#5aa7d8" },
  { id: "i6", name: "Yıldızlı sahne elbisesi", brand: "Sahne gardırobu", cat: "dresses", t: "stagedress", c: "#1b1722", d: "#000", wish: true },
  { id: "i27", name: "Şampanya saten gece elbisesi", brand: "Nişantaşı", cat: "dresses", t: "gown", c: "#e9c98b", d: "#a77d3c", wish: true },
  { id: "i7", name: "Pembe ekose pileli etek", brand: "Okul günleri", cat: "bottoms", t: "pleated", c: "#ff8cc6", d: "#c23a7e" },
  { id: "i22", name: "Zincirli deri mini etek", brand: "Sahne gardırobu", cat: "bottoms", t: "chainskirt", c: "#1b1722", d: "#000" },
  { id: "i23", name: "Kilim desenli mini etek", brand: "Kapalıçarşı", cat: "bottoms", t: "kilim", c: "#d8344f", d: "#1b1722", wish: true },
  { id: "i8", name: "Gümüş bol kargo", brand: "Bağdat Cd.", cat: "bottoms", t: "cargo", c: "#c9ccd6", d: "#7b7f8e" },
  { id: "i9", name: "Kemerli kot mini", brand: "İkinci el", cat: "bottoms", t: "denimmini", c: "#7ea6e0", d: "#3d6bb3" },
  { id: "i10", name: "Deri şort", brand: "Moda sokak", cat: "bottoms", t: "shorts", c: "#1b1722", d: "#000" },
  { id: "i24", name: "Toz pembe kürk bolero", brand: "Nişantaşı", cat: "outer", t: "fur", c: "#ffc2df", d: "#e58ab8" },
  { id: "i11", name: "Pembe kolej ceketi", brand: "Fan kulübü", cat: "outer", t: "varsity", c: "#ffb3d9", d: "#fff5e6" },
  { id: "i12", name: "Kısa deri ceket", brand: "İkinci el", cat: "outer", t: "moto", c: "#1b1722", d: "#2e2838", wish: true },
  { id: "i25", name: "Siyah platform çizme", brand: "Sahne gardırobu", cat: "shoes", t: "boots", c: "#1b1722", d: "#000" },
  { id: "i13", name: "Beyaz platform çizme", brand: "Sahne gardırobu", cat: "shoes", t: "boots", c: "#fbf7ff", d: "#c9ccd6" },
  { id: "i14", name: "Babet + çorap", brand: "Okul günleri", cat: "shoes", t: "maryjane", c: "#1b1722", d: "#000" },
  { id: "i15", name: "Krom kalın taban spor", brand: "Bağdat Cd.", cat: "shoes", t: "sneakers", c: "#c9ccd6", d: "#7b7f8e" },
  { id: "i16", name: "Zincirli kalp çanta", brand: "El yapımı", cat: "bags", t: "heartbag", c: "#ff3d9a", d: "#b8126a" },
  { id: "i17", name: "Mini omuz çantası", brand: "İkinci el", cat: "bags", t: "shoulderbag", c: "#c7a6ff", d: "#5b3fb0" },
  { id: "i18", name: "Saten saç fiyonku", brand: "El yapımı", cat: "acc", t: "bow", c: "#ff8cc6", d: "#d6438c" },
  { id: "i26", name: "Nazar boncuğu kolye", brand: "Kapalıçarşı", cat: "acc", t: "nazar", c: "#1f5fd6", d: "#123a8a" },
  { id: "i19", name: "Kalp gözlük", brand: "Fan kulübü", cat: "acc", t: "hearts", c: "#ff3d9a", d: "#8a0f4c" },
  { id: "i20", name: "Yıldız choker", brand: "Kapalıçarşı", cat: "acc", t: "choker", c: "#1b1722", d: "#000" },
];

export const SEED_LOOKS = [
  { id: "l1", name: "Toz Pembe Dönem", items: { tops: "i1", bottoms: "i7", outer: "i24", shoes: "i14", bags: "i16", acc: "i18" } },
  { id: "l2", name: "Stadyum Gecesi", items: { tops: "i21", bottoms: "i22", shoes: "i25", acc: "i20" } },
  { id: "l3", name: "Havalimanı Stili", items: { tops: "i4", bottoms: "i8", outer: "i11", shoes: "i15", acc: "i19" } },
];

export const CONCEPTS = [
  "Toz Pembe Dönem", "Comeback Sahnesi", "Stadyum Gecesi", "Havalimanı Stili", "Fan Buluşması", "Klip Çekimi",
  "Prova Odası", "Çıkış Günü", "Bis!", "Photocard Çekimi", "Boğaz'da Gün Batımı", "Kadıköy Kafe", "Mahalle Pazarı", "Albüm Teaser",
];

export function itemSVG(item) {
  const tpl = TEMPLATES[item.t] || "";
  return tpl.replaceAll("{c}", item.c).replaceAll("{d}", item.d || darken(item.c));
}

// A darker shade of a colour, for the accent of a piece someone adds in a new colour.
export function darken(hex, k = 0.55) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (s) => Math.round(((n >> s) & 255) * k);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}
