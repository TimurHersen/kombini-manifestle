import { CATS, SWATCHES, SEED_ITEMS, SEED_LOOKS, CONCEPTS, darken } from "./items.js";
import { dollSVG, itemThumb, fitThumbs } from "./doll.js";
import { playIntro } from "./intro.js";

// ---------- state, kept on the phone ----------
const KEY = "clothing-app-v2";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const S = load() || {
  name: "",
  items: SEED_ITEMS.map((i) => ({ ...i, worn: 0 })),
  looks: SEED_LOOKS.map((l) => ({ ...l, created: Date.now() })),
  worn: {},
  draft: { ...SEED_LOOKS[0].items },
};
const save = () => localStorage.setItem(KEY, JSON.stringify(S));

const ui = { tab: "today", closetView: "closet", cat: "all", q: "" };
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const item = (id) => S.items.find((i) => i.id === id);
const look = (id) => S.looks.find((l) => l.id === id);
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const dayKey = (d = new Date()) => d.toISOString().slice(0, 10);
const buzz = () => navigator.vibrate && navigator.vibrate(8);

function greeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return ["GÜNAYDIN", "sahne seni bekliyor"];
  if (h >= 12 && h < 18) return ["İYİ GÜNLER", "bugün parlama günü"];
  if (h >= 18 && h < 23) return ["İYİ AKŞAMLAR", "gece konseri var"];
  return ["İYİ GECELER", "yarının kombini hazır mı?"];
}
// Turkish possessive for a name: Elif → Elif'in, Ayşe → Ayşe'nin, Duru → Duru'nun.
function possessive(name) {
  const v = [...name.toLowerCase()].reverse().find((ch) => "aıoueiöü".includes(ch)) || "e";
  const suf = { a: "ın", ı: "ın", o: "un", u: "un", e: "in", i: "in", ö: "ün", ü: "ün" }[v];
  return name + "'" + ("aıoueiöü".includes(name.slice(-1).toLowerCase()) ? "n" : "") + suf;
}
const longDate = (d = new Date()) => d.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" });
const clock = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });

// ---------- shared pieces ----------
function photocard(l, n, cls = "") {
  return `<div class="pc ${cls}" data-look="${l.id}">
    <div class="pc-holo"></div>
    <div class="pc-stage">${dollSVG(l.items, S.items)}</div>
    <div class="pc-top"><span>KOMBİNİ MANİFESTLE</span><span>No.${String(n).padStart(2, "0")}</span></div>
    <div class="pc-meta"><span class="pc-name">${esc(l.name)}</span><span class="pc-bar"></span></div>
  </div>`;
}

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(toast.h);
  toast.h = setTimeout(() => t.classList.remove("on"), 1800);
}

function openSheet(html, cls = "") {
  const w = $("#sheet-wrap");
  const s = $(".sheet", w);
  s.className = "sheet " + cls;
  s.innerHTML = `<div class="grab"></div>` + html;
  w.hidden = false;
  requestAnimationFrame(() => w.classList.add("open"));
  fitThumbs(s);
  return s;
}
function closeSheet() {
  const w = $("#sheet-wrap");
  w.classList.remove("open");
  setTimeout(() => (w.hidden = true), 260);
}
$("#sheet-wrap .sheet-bg").onclick = closeSheet;

// ---------- Today ----------
function today() {
  const [tr, en] = greeting();
  const todays = look(S.worn[dayKey()]);
  // With no saved looks yet, today's card shows the current studio outfit as a starting point.
  const pick = todays || S.looks[Math.floor((Date.now() / 864e5) % S.looks.length)] || { id: "", name: "İlk kombinin", items: S.draft };
  const monday = new Date(); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const days = [...Array(7)].map((_, i) => { const d = new Date(monday); d.setDate(d.getDate() + i); return d; });
  const owned = S.items.filter((i) => !i.wish);
  const fav = [...owned].sort((a, b) => b.worn - a.worn)[0];
  return `
  <header class="hero">
    <div class="tag chrome-tag">${tr} ✦ ${en}</div>
    <h1 class="title"><span class="who">${esc(S.name ? possessive(S.name) : "senin")}</span><span class="chrome-text big">dolabı</span></h1>
    <div class="hero-clock">${clock()}<small>${longDate()}</small></div>
    <span class="spark h1">✦</span><span class="spark h2">✧</span>
  </header>
  <div class="marquee" aria-hidden="true"><div>${"YENİ DÖNEM ✦ COMEBACK SEZONU ✦ GÜNÜN KOMBİNİ ✦ SAHNEYE HAZIR ✦ TOZ PEMBE ✦ ".repeat(4)}</div></div>
  <section class="block">
    <div class="block-head"><h2>${todays ? "Bugünün konsepti" : "Bugünün önerisi"}</h2><span class="pill ${todays ? "pill-hot" : ""}">${todays ? "giyildi ✓" : "öneri"}</span></div>
    <div class="today-row">
      ${photocard(pick, S.looks.indexOf(pick) + 1, "pc-big tilt")}
      <div class="today-side">
        <p class="kicker">${todays ? "bugün giydiğin" : "buna ne dersin?"}</p>
        <p class="today-name">${esc(pick.name)}</p>
        <ul class="mini-list">${Object.values(pick.items).map((id) => item(id)).filter(Boolean).map((i) => `<li>${esc(i.name)}</li>`).join("")}</ul>
        ${todays ? `<button class="btn btn-ghost" data-act="change-today">değiştir</button>` : !pick.id ? `<button class="btn btn-hot" data-act="go-studio">stüdyoda oluştur ✦</button>` : `<button class="btn btn-hot" data-act="wear" data-id="${pick.id}">bugün giy ✦</button><button class="btn btn-ghost" data-act="change-today">başka seç</button>`}
      </div>
    </div>
  </section>
  <section class="block">
    <div class="block-head"><h2>Bu hafta</h2><span class="sub">bir güne dokun</span></div>
    <div class="week">${days.map((d) => {
      const k = dayKey(d), l = look(S.worn[k]), isT = k === dayKey();
      return `<button class="day ${isT ? "is-today" : ""} ${l ? "has" : ""}" data-act="day" data-day="${k}">
        <span class="dn">${d.toLocaleDateString("tr-TR", { weekday: "short" }).slice(0, 3)}</span>
        <span class="dd">${d.getDate()}</span>
        <span class="dl">${l ? dollSVG(l.items, S.items) : isT ? "+" : "·"}</span></button>`;
    }).join("")}</div>
  </section>
  <section class="stats">
    <div class="stat"><b>${owned.length}</b><span>parça</span></div>
    <div class="stat"><b>${S.looks.length}</b><span>kombin</span></div>
    <div class="stat"><b>${S.items.length - owned.length}</b><span>istek listesi</span></div>
  </section>
  ${fav && fav.worn ? `<p class="fav">✦ en çok giyilen: <b>${esc(fav.name)}</b> · ${fav.worn} kez</p>` : `<p class="fav">✦ kombin günlüğün ilk giydiğin kombinle başlar</p>`}
  <button class="replay" data-act="intro">▶ açılış şovunu tekrar izle</button>
  <button class="rename" data-act="rename">${esc(S.name || "sen")} değil misin? adını değiştir</button>`;
}

// ---------- Closet ----------
function closet() {
  const list = S.items.filter((i) => (ui.closetView === "wish" ? i.wish : !i.wish))
    .filter((i) => ui.cat === "all" || i.cat === ui.cat)
    .filter((i) => !ui.q || (i.name + " " + i.brand).toLowerCase().includes(ui.q.toLowerCase()));
  return `
  <header class="page-head">
    <div class="seg">
      <button class="${ui.closetView === "closet" ? "on" : ""}" data-act="view" data-v="closet">Dolap</button>
      <button class="${ui.closetView === "wish" ? "on" : ""}" data-act="view" data-v="wish">İstek listesi ♡</button>
    </div>
    <h1 class="page-title">${ui.closetView === "wish" ? "İstek <span class='chrome-text'>listem</span>" : "Dolab<span class='chrome-text'>ım</span>"}</h1>
    <label class="search"><span>⌕</span><input id="q" placeholder="parça ya da marka ara" value="${esc(ui.q)}"></label>
  </header>
  <div class="chips">
    <button class="chip ${ui.cat === "all" ? "on" : ""}" data-act="cat" data-c="all">Tümü</button>
    ${CATS.map((c) => `<button class="chip ${ui.cat === c.id ? "on" : ""}" data-act="cat" data-c="${c.id}">${c.label}</button>`).join("")}
  </div>
  <div class="grid">
    ${list.map((i, n) => `<button class="card" style="--i:${n}" data-act="item" data-id="${i.id}">
        <span class="card-img">${itemThumb(i)}</span>
        ${i.wish ? `<span class="card-heart">♡</span>` : i.worn ? `<span class="card-worn">${i.worn}×</span>` : ""}
        <span class="card-brand">${esc(i.brand)}</span><span class="card-name">${esc(i.name)}</span></button>`).join("")}
    ${list.length ? "" : `<p class="empty">burada henüz bir şey yok ✧</p>`}
  </div>
  <button class="fab" data-act="add" aria-label="Parça ekle">+</button>`;
}

// ---------- Studio (outfit builder) ----------
function studio() {
  const rows = CATS.map((c) => {
    const pieces = S.items.filter((i) => i.cat === c.id && !i.photo);
    return `<div class="row">
      <div class="row-head"><span>${c.label}</span><span class="row-n">${pieces.length}</span></div>
      <div class="rail">
        <button class="tile none ${!S.draft[c.id] ? "on" : ""}" data-act="pick" data-c="${c.id}" data-id="">∅</button>
        ${pieces.map((i) => `<button class="tile ${S.draft[c.id] === i.id ? "on" : ""}" data-act="pick" data-c="${c.id}" data-id="${i.id}" aria-label="${esc(i.name)}">${itemThumb(i)}${i.wish ? `<em>♡</em>` : ""}</button>`).join("")}
      </div></div>`;
  }).join("");
  return `
  <header class="studio-head">
    <div><p class="tag dark-tag">✦ STÜDYO</p><h1 class="page-title light">Sahneyi <span class="holo-text">giydir</span></h1></div>
    <button class="btn btn-chrome" data-act="save-look">kombini kaydet</button>
  </header>
  <div class="stage">
    <div class="beam b1"></div><div class="beam b2"></div><div class="beam b3"></div>
    <div class="floor"></div>
    <span class="spark st1">✦</span><span class="spark st2">✧</span><span class="spark st3">✦</span>
    <div class="doll-wrap" id="doll">${dollSVG(S.draft, S.items, { dark: true })}</div>
    <div class="stage-tools">
      <button class="round" data-act="shuffle" aria-label="Karıştır">⤮</button>
      <button class="round" data-act="clear" aria-label="Temizle">↺</button>
    </div>
  </div>
  <div class="rows">${rows}</div>`;
}

function refreshDoll() {
  const d = $("#doll");
  d.innerHTML = dollSVG(S.draft, S.items, { dark: true });
  d.classList.remove("pop"); void d.offsetWidth; d.classList.add("pop");
}

function pick(cat, id) {
  if (id) {
    S.draft[cat] = id;
    if (cat === "dresses") { delete S.draft.tops; delete S.draft.bottoms; }
    if (cat === "tops" || cat === "bottoms") delete S.draft.dresses;
  } else delete S.draft[cat];
  save();
}

function shuffle() {
  const any = (c) => { const p = S.items.filter((i) => i.cat === c && !i.photo); return p.length ? p[Math.floor(Math.random() * p.length)].id : undefined; };
  const d = {};
  if (Math.random() < 0.3 && any("dresses")) d.dresses = any("dresses");
  else { d.tops = any("tops"); d.bottoms = any("bottoms"); }
  d.shoes = any("shoes");
  if (Math.random() < 0.5) d.outer = any("outer");
  if (Math.random() < 0.6) d.bags = any("bags");
  if (Math.random() < 0.7) d.acc = any("acc");
  Object.keys(d).forEach((k) => d[k] === undefined && delete d[k]);
  S.draft = d; save();
}

// ---------- Looks ----------
function looks() {
  return `
  <header class="page-head">
    <p class="tag chrome-tag">✦ PHOTOCARD ALBÜMÜ</p>
    <h1 class="page-title">Kombin<span class="chrome-text">lerim</span></h1>
    <p class="sub">${S.looks.length} konsept toplandı</p>
  </header>
  <div class="binder">
    ${S.looks.map((l, n) => `<button class="binder-slot" style="--i:${n}" data-act="look" data-id="${l.id}">${photocard(l, n + 1)}</button>`).join("")}
    <button class="binder-slot new" data-act="go-studio"><span>✦</span>yeni kombin</button>
  </div>`;
}

// ---------- sheets ----------
function itemSheet(id) {
  const i = item(id);
  const s = openSheet(`
    <div class="sheet-hero"><div class="sheet-thumb">${itemThumb(i)}</div></div>
    <p class="card-brand">${esc(i.brand)} · ${CATS.find((c) => c.id === i.cat).label}</p>
    <h2 class="sheet-title">${esc(i.name)}</h2>
    <p class="sub">${i.wish ? "istek listende ♡" : i.worn ? `${i.worn} kez giyildi` : "henüz giyilmedi"}</p>
    <div class="btns">
      ${i.photo ? "" : `<button class="btn btn-hot" data-s="try">üstünde dene ✦</button>`}
      ${i.wish ? `<button class="btn btn-chrome" data-s="got">aldım! ✦</button>` : `<button class="btn btn-ghost" data-s="wish">istek listesine taşı</button>`}
      <button class="btn btn-text" data-s="del">parçayı sil</button>
    </div>`);
  s.onclick = (e) => {
    const a = e.target.closest("[data-s]")?.dataset.s;
    if (a === "try") { pick(i.cat, i.id); closeSheet(); go("studio"); }
    if (a === "got") { i.wish = false; save(); closeSheet(); toast("dolabına eklendi ✦"); render(); }
    if (a === "wish") { i.wish = true; save(); closeSheet(); toast("istek listesine taşındı ♡"); render(); }
    if (a === "del") {
      S.items = S.items.filter((x) => x !== i);
      S.looks.forEach((l) => Object.keys(l.items).forEach((k) => l.items[k] === i.id && delete l.items[k]));
      Object.keys(S.draft).forEach((k) => S.draft[k] === i.id && delete S.draft[k]);
      save(); closeSheet(); toast("silindi"); render();
    }
  };
}

function lookSheet(id) {
  const l = look(id);
  const s = openSheet(`
    <div class="sheet-card">${photocard(l, S.looks.indexOf(l) + 1, "pc-big")}</div>
    <h2 class="sheet-title center">${esc(l.name)}</h2>
    <div class="btns">
      <button class="btn btn-hot" data-s="wear">bugün bunu giy ✦</button>
      <button class="btn btn-ghost" data-s="edit">stüdyoda aç</button>
      <button class="btn btn-text" data-s="del">kombini sil</button>
    </div>`, "sheet-look");
  s.onclick = (e) => {
    const a = e.target.closest("[data-s]")?.dataset.s;
    if (a === "wear") { wear(l.id); closeSheet(); go("today"); }
    if (a === "edit") { S.draft = { ...l.items }; save(); closeSheet(); go("studio"); }
    if (a === "del") { S.looks = S.looks.filter((x) => x !== l); save(); closeSheet(); toast("kombin silindi"); render(); }
  };
}

function wear(lookId, day = dayKey()) {
  const prev = look(S.worn[day]);
  if (prev) Object.values(prev.items).forEach((id) => item(id) && (item(id).worn = Math.max(0, item(id).worn - 1)));
  S.worn[day] = lookId;
  Object.values(look(lookId).items).forEach((id) => item(id) && item(id).worn++);
  save(); toast("günlüğe eklendi ✦ sahne senin");
}

function chooseLookSheet(day) {
  if (!S.looks.length) return toast("önce stüdyoda bir kombin kaydet ✧");
  const s = openSheet(`
    <h2 class="sheet-title">Ne giydin?</h2>
    <p class="sub">${longDate(new Date(day + "T12:00"))}</p>
    <div class="choose">${S.looks.map((l, n) => `<button data-s="${l.id}">${photocard(l, n + 1)}</button>`).join("")}</div>`);
  s.onclick = (e) => {
    const id = e.target.closest("[data-s]")?.dataset.s;
    if (id) { wear(id, day); closeSheet(); render(); }
  };
}

function saveLookSheet() {
  if (!Object.keys(S.draft).length) return toast("önce sahneyi giydir ✧");
  const sug = CONCEPTS[Math.floor(Math.random() * CONCEPTS.length)];
  const s = openSheet(`
    <h2 class="sheet-title">Konseptine bir isim ver</h2>
    <div class="sheet-card small">${photocard({ id: "", name: sug, items: S.draft }, S.looks.length + 1, "pc-big")}</div>
    <input class="field" id="look-name" value="${esc(sug)}" maxlength="28">
    <div class="chips wrap">${CONCEPTS.slice(0, 8).map((c) => `<button class="chip" data-n="${esc(c)}">${esc(c)}</button>`).join("")}</div>
    <div class="btns"><button class="btn btn-hot" data-s="ok">albüme ekle ✦</button></div>`);
  const inp = $("#look-name", s);
  inp.oninput = () => ($(".pc-name", s).textContent = inp.value);
  s.onclick = (e) => {
    const n = e.target.closest("[data-n]")?.dataset.n;
    if (n) { inp.value = n; inp.oninput(); }
    if (e.target.closest("[data-s='ok']")) {
      S.looks.unshift({ id: uid("l"), name: inp.value.trim() || sug, items: { ...S.draft }, created: Date.now() });
      save(); closeSheet(); toast("yeni photocard toplandı ✦"); go("looks");
    }
  };
}

function addSheet() {
  const st = { cat: "tops", t: "babytee", c: SWATCHES[0], photo: null };
  const tplFor = (cat) => [...new Set(SEED_ITEMS.filter((i) => i.cat === cat).map((i) => i.t))];
  const draw = () => {
    const prev = { id: "x", t: st.t, c: st.c, d: darken(st.c), cat: st.cat, photo: st.photo };
    s.querySelector(".add-prev").innerHTML = itemThumb(prev);
    s.querySelector(".styles").innerHTML = tplFor(st.cat).map((t) => `<button class="tile ${t === st.t ? "on" : ""}" data-t="${t}">${itemThumb({ t, c: st.c, d: darken(st.c) })}</button>`).join("");
    s.querySelectorAll(".sw").forEach((b) => b.classList.toggle("on", b.dataset.c === st.c));
    s.querySelectorAll("[data-cat]").forEach((b) => b.classList.toggle("on", b.dataset.cat === st.cat));
    fitThumbs(s);
  };
  const s = openSheet(`
    <h2 class="sheet-title">Parça ekle</h2>
    <div class="add-top"><div class="add-prev"></div>
      <label class="photo-btn">📷 fotoğraf ekle<input type="file" accept="image/*" id="photo" hidden></label></div>
    <input class="field" id="add-name" placeholder="isim (ör. kiraz desenli bluz)" maxlength="30">
    <input class="field" id="add-brand" placeholder="marka ya da nereden aldığın" maxlength="24">
    <p class="label">kategori</p>
    <div class="chips wrap">${CATS.map((c) => `<button class="chip" data-cat="${c.id}">${c.label}</button>`).join("")}</div>
    <p class="label">model</p><div class="styles rail"></div>
    <p class="label">renk</p>
    <div class="swatches">${SWATCHES.map((c) => `<button class="sw" data-c="${c}" style="--c:${c}"></button>`).join("")}</div>
    <label class="check"><input type="checkbox" id="add-wish"> istek listeme ekle</label>
    <div class="btns"><button class="btn btn-hot" data-s="ok">dolaba ekle ✦</button></div>`);
  draw();
  $("#photo", s).onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => {
      const k = 360 / Math.max(img.width, img.height), cv = document.createElement("canvas");
      cv.width = img.width * k; cv.height = img.height * k;
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      st.photo = cv.toDataURL("image/jpeg", 0.8); draw();
    };
    img.src = URL.createObjectURL(f);
  };
  s.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.cat) { st.cat = b.dataset.cat; st.t = tplFor(st.cat)[0]; draw(); }
    if (b.dataset.t) { st.t = b.dataset.t; draw(); }
    if (b.dataset.c) { st.c = b.dataset.c; draw(); }
    if (b.dataset.s === "ok") {
      const name = $("#add-name", s).value.trim() || "Yeni parça";
      const wish = $("#add-wish", s).checked;
      S.items.unshift({ id: uid("i"), name, brand: $("#add-brand", s).value.trim() || "Dolabımdan", cat: st.cat, t: st.t, c: st.c, d: darken(st.c), photo: st.photo, worn: 0, wish });
      save(); closeSheet(); ui.closetView = wish ? "wish" : "closet"; ui.cat = "all"; toast("yeni parça eklendi ✦"); render();
    }
  };
}

// ---------- routing ----------
const SCREENS = { today, closet, studio, looks };
function render() {
  const el = $("#screen");
  el.className = "screen-" + ui.tab;
  el.innerHTML = SCREENS[ui.tab]();
  document.body.classList.toggle("dark", ui.tab === "studio");
  document.querySelector('meta[name="theme-color"]').content = ui.tab === "studio" ? "#0c0912" : "#fff0f8";
  document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === ui.tab));
  fitThumbs(el);
  const q = $("#q");
  if (q) q.oninput = () => { ui.q = q.value; const pos = q.selectionStart; render(); const n = $("#q"); n.focus(); n.setSelectionRange(pos, pos); };
}
function go(tab) { ui.tab = tab; window.scrollTo(0, 0); render(); }

document.querySelectorAll("#tabs button").forEach((b) => (b.onclick = () => { buzz(); go(b.dataset.tab); }));

$("#screen").addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const d = b.dataset; buzz();
  switch (d.act) {
    case "view": ui.closetView = d.v; render(); break;
    case "cat": ui.cat = d.c; render(); break;
    case "item": itemSheet(d.id); break;
    case "add": addSheet(); break;
    case "pick": {
      pick(d.c, d.id);
      b.parentElement.querySelectorAll(".tile").forEach((t) => t.classList.toggle("on", t === b));
      if (d.c === "dresses" && d.id) document.querySelectorAll('[data-c="tops"].tile,[data-c="bottoms"].tile').forEach((t) => t.classList.toggle("on", !t.dataset.id));
      if ((d.c === "tops" || d.c === "bottoms") && d.id) document.querySelectorAll('[data-c="dresses"].tile').forEach((t) => t.classList.toggle("on", !t.dataset.id));
      refreshDoll(); break;
    }
    case "shuffle": shuffle(); render(); $("#doll").classList.add("pop"); break;
    case "clear": S.draft = {}; save(); render(); break;
    case "save-look": saveLookSheet(); break;
    case "look": lookSheet(d.id); break;
    case "go-studio": go("studio"); break;
    case "wear": wear(d.id); render(); break;
    case "change-today": chooseLookSheet(dayKey()); break;
    case "day": S.worn[d.day] ? lookSheet(S.worn[d.day]) : chooseLookSheet(d.day); break;
    case "rename": showSplash(true); break;
    case "intro": openIntro(); break;
  }
});

// ---------- splash: the clock and welcome, as in the closet on the wall ----------
function showSplash(askName) {
  const sp = $("#splash");
  sp.classList.remove("gone");
  const tick = () => {
    $("#splash-clock").textContent = clock();
    $("#splash-date").textContent = longDate();
  };
  tick(); clearInterval(showSplash.t); showSplash.t = setInterval(tick, 1000);
  const form = $("#name-form");
  const enter = () => { sp.classList.add("gone"); clearInterval(showSplash.t); render(); };
  if (!S.name || askName) {
    $("#splash-hello").innerHTML = "dolabına<br>hoş geldin";
    form.hidden = false; $("#splash-tap").hidden = true;
    $("#name-in").value = S.name;
    form.onsubmit = (e) => { e.preventDefault(); S.name = $("#name-in").value.trim() || "yıldız"; save(); enter(); };
    sp.onclick = null;
  } else {
    $("#splash-hello").innerHTML = `dolabına hoş geldin,<br>${esc(S.name)}`;
    form.hidden = true; $("#splash-tap").hidden = false;
    sp.onclick = enter;
    setTimeout(() => !sp.classList.contains("gone") && enter(), 3200);
  }
}

// The opening show plays on the first visit of each browser session (or on request from Today).
// After it, a first-time visitor still gets the name screen; everyone else goes straight in.
function openIntro() {
  playIntro({
    name: S.name,
    onEnter: () => {
      sessionStorage.setItem("introSeen", "1");
      const app = $("#app");
      app.classList.remove("reveal"); void app.offsetWidth; app.classList.add("reveal");
      if (!S.name) showSplash(true);
    },
  });
}

render();
if (sessionStorage.getItem("introSeen")) showSplash(false);
else { $("#splash").classList.add("gone"); openIntro(); }
setInterval(() => ui.tab === "today" && !$("#sheet-wrap").classList.contains("open") && $(".hero-clock") && ($(".hero-clock").firstChild.textContent = clock()), 15000);

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
