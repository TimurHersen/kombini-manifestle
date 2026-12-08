import { CATS, SWATCHES, SEED_ITEMS, SEED_LOOKS, CONCEPTS, darken } from "./items.js";
import { dollSVG, itemThumb, fitThumbs } from "./doll.js";

// ---------- state, kept on the phone ----------
const KEY = "dolap-v1";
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
  if (h >= 5 && h < 12) return ["GÜNAYDIN", "good morning"];
  if (h >= 12 && h < 18) return ["İYİ GÜNLER", "good afternoon"];
  if (h >= 18 && h < 23) return ["İYİ AKŞAMLAR", "good evening"];
  return ["İYİ GECELER", "good night"];
}
const clock = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });

// ---------- shared pieces ----------
function photocard(l, n, cls = "") {
  return `<div class="pc ${cls}" data-look="${l.id}">
    <div class="pc-holo"></div>
    <div class="pc-stage">${dollSVG(l.items, S.items)}</div>
    <div class="pc-top"><span>DOLAP</span><span>No.${String(n).padStart(2, "0")}</span></div>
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
  const pick = todays || S.looks[Math.floor((Date.now() / 864e5) % S.looks.length)];
  const monday = new Date(); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const days = [...Array(7)].map((_, i) => { const d = new Date(monday); d.setDate(d.getDate() + i); return d; });
  const owned = S.items.filter((i) => !i.wish);
  const fav = [...owned].sort((a, b) => b.worn - a.worn)[0];
  return `
  <header class="hero">
    <div class="tag chrome-tag">${tr} ✦ ${en}</div>
    <h1 class="title"><span class="who">${esc(S.name || "your")}'s</span><span class="chrome-text big">closet</span></h1>
    <div class="hero-clock">${clock()}<small>${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</small></div>
    <span class="spark h1">✦</span><span class="spark h2">✧</span>
  </header>
  <div class="marquee" aria-hidden="true"><div>${"NEW ERA ✦ COMEBACK SEASON ✦ OUTFIT OF THE DAY ✦ STAGE READY ✦ ".repeat(4)}</div></div>
  <section class="block">
    <div class="block-head"><h2>${todays ? "Today's concept" : "Today's pick"}</h2><span class="pill ${todays ? "pill-hot" : ""}">${todays ? "wearing ✓" : "suggested"}</span></div>
    <div class="today-row">
      ${photocard(pick, S.looks.indexOf(pick) + 1, "pc-big tilt")}
      <div class="today-side">
        <p class="kicker">${todays ? "you're wearing" : "how about"}</p>
        <p class="today-name">${esc(pick.name)}</p>
        <ul class="mini-list">${Object.values(pick.items).map((id) => item(id)).filter(Boolean).map((i) => `<li>${esc(i.name)}</li>`).join("")}</ul>
        ${todays ? `<button class="btn btn-ghost" data-act="change-today">change</button>` : `<button class="btn btn-hot" data-act="wear" data-id="${pick.id}">wear today ✦</button><button class="btn btn-ghost" data-act="change-today">pick another</button>`}
      </div>
    </div>
  </section>
  <section class="block">
    <div class="block-head"><h2>This week</h2><span class="sub">tap a day</span></div>
    <div class="week">${days.map((d) => {
      const k = dayKey(d), l = look(S.worn[k]), isT = k === dayKey();
      return `<button class="day ${isT ? "is-today" : ""} ${l ? "has" : ""}" data-act="day" data-day="${k}">
        <span class="dn">${d.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 2)}</span>
        <span class="dd">${d.getDate()}</span>
        <span class="dl">${l ? dollSVG(l.items, S.items) : isT ? "+" : "·"}</span></button>`;
    }).join("")}</div>
  </section>
  <section class="stats">
    <div class="stat"><b>${owned.length}</b><span>pieces</span></div>
    <div class="stat"><b>${S.looks.length}</b><span>looks</span></div>
    <div class="stat"><b>${S.items.length - owned.length}</b><span>wishlist</span></div>
  </section>
  ${fav && fav.worn ? `<p class="fav">✦ most worn: <b>${esc(fav.name)}</b> · ${fav.worn}×</p>` : `<p class="fav">✦ wear a look to start your outfit diary</p>`}
  <button class="rename" data-act="rename">not ${esc(S.name || "you")}? change name</button>`;
}

// ---------- Closet ----------
function closet() {
  const list = S.items.filter((i) => (ui.closetView === "wish" ? i.wish : !i.wish))
    .filter((i) => ui.cat === "all" || i.cat === ui.cat)
    .filter((i) => !ui.q || (i.name + " " + i.brand).toLowerCase().includes(ui.q.toLowerCase()));
  return `
  <header class="page-head">
    <div class="seg">
      <button class="${ui.closetView === "closet" ? "on" : ""}" data-act="view" data-v="closet">Closet</button>
      <button class="${ui.closetView === "wish" ? "on" : ""}" data-act="view" data-v="wish">Wishlist ♡</button>
    </div>
    <h1 class="page-title">${ui.closetView === "wish" ? "Wish<span class='chrome-text'>list</span>" : "My <span class='chrome-text'>closet</span>"}</h1>
    <label class="search"><span>⌕</span><input id="q" placeholder="search pieces or brands" value="${esc(ui.q)}"></label>
  </header>
  <div class="chips">
    <button class="chip ${ui.cat === "all" ? "on" : ""}" data-act="cat" data-c="all">All</button>
    ${CATS.map((c) => `<button class="chip ${ui.cat === c.id ? "on" : ""}" data-act="cat" data-c="${c.id}">${c.label}</button>`).join("")}
  </div>
  <div class="grid">
    ${list.map((i, n) => `<button class="card" style="--i:${n}" data-act="item" data-id="${i.id}">
        <span class="card-img">${itemThumb(i)}</span>
        ${i.wish ? `<span class="card-heart">♡</span>` : i.worn ? `<span class="card-worn">${i.worn}×</span>` : ""}
        <span class="card-brand">${esc(i.brand)}</span><span class="card-name">${esc(i.name)}</span></button>`).join("")}
    ${list.length ? "" : `<p class="empty">nothing here yet ✧</p>`}
  </div>
  <button class="fab" data-act="add" aria-label="Add a piece">+</button>`;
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
    <div><p class="tag dark-tag">✦ STUDIO</p><h1 class="page-title light">Dress the <span class="holo-text">stage</span></h1></div>
    <button class="btn btn-chrome" data-act="save-look">save look</button>
  </header>
  <div class="stage">
    <div class="beam b1"></div><div class="beam b2"></div><div class="beam b3"></div>
    <div class="floor"></div>
    <span class="spark st1">✦</span><span class="spark st2">✧</span><span class="spark st3">✦</span>
    <div class="doll-wrap" id="doll">${dollSVG(S.draft, S.items, { dark: true })}</div>
    <div class="stage-tools">
      <button class="round" data-act="shuffle" aria-label="Shuffle">⤮</button>
      <button class="round" data-act="clear" aria-label="Clear">↺</button>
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
    <p class="tag chrome-tag">✦ PHOTOCARD BINDER</p>
    <h1 class="page-title">My <span class="chrome-text">looks</span></h1>
    <p class="sub">${S.looks.length} concepts collected</p>
  </header>
  <div class="binder">
    ${S.looks.map((l, n) => `<button class="binder-slot" style="--i:${n}" data-act="look" data-id="${l.id}">${photocard(l, n + 1)}</button>`).join("")}
    <button class="binder-slot new" data-act="go-studio"><span>✦</span>new look</button>
  </div>`;
}

// ---------- sheets ----------
function itemSheet(id) {
  const i = item(id);
  const s = openSheet(`
    <div class="sheet-hero"><div class="sheet-thumb">${itemThumb(i)}</div></div>
    <p class="card-brand">${esc(i.brand)} · ${CATS.find((c) => c.id === i.cat).label}</p>
    <h2 class="sheet-title">${esc(i.name)}</h2>
    <p class="sub">${i.wish ? "on your wishlist ♡" : `worn ${i.worn} time${i.worn === 1 ? "" : "s"}`}</p>
    <div class="btns">
      ${i.photo ? "" : `<button class="btn btn-hot" data-s="try">try it on ✦</button>`}
      ${i.wish ? `<button class="btn btn-chrome" data-s="got">I got it!</button>` : `<button class="btn btn-ghost" data-s="wish">move to wishlist</button>`}
      <button class="btn btn-text" data-s="del">remove piece</button>
    </div>`);
  s.onclick = (e) => {
    const a = e.target.closest("[data-s]")?.dataset.s;
    if (a === "try") { pick(i.cat, i.id); closeSheet(); go("studio"); }
    if (a === "got") { i.wish = false; save(); closeSheet(); toast("added to your closet ✦"); render(); }
    if (a === "wish") { i.wish = true; save(); closeSheet(); toast("moved to wishlist ♡"); render(); }
    if (a === "del") {
      S.items = S.items.filter((x) => x !== i);
      S.looks.forEach((l) => Object.keys(l.items).forEach((k) => l.items[k] === i.id && delete l.items[k]));
      Object.keys(S.draft).forEach((k) => S.draft[k] === i.id && delete S.draft[k]);
      save(); closeSheet(); toast("removed"); render();
    }
  };
}

function lookSheet(id) {
  const l = look(id);
  const s = openSheet(`
    <div class="sheet-card">${photocard(l, S.looks.indexOf(l) + 1, "pc-big")}</div>
    <h2 class="sheet-title center">${esc(l.name)}</h2>
    <div class="btns">
      <button class="btn btn-hot" data-s="wear">wear today ✦</button>
      <button class="btn btn-ghost" data-s="edit">open in studio</button>
      <button class="btn btn-text" data-s="del">delete look</button>
    </div>`, "sheet-look");
  s.onclick = (e) => {
    const a = e.target.closest("[data-s]")?.dataset.s;
    if (a === "wear") { wear(l.id); closeSheet(); go("today"); }
    if (a === "edit") { S.draft = { ...l.items }; save(); closeSheet(); go("studio"); }
    if (a === "del") { S.looks = S.looks.filter((x) => x !== l); save(); closeSheet(); toast("look deleted"); render(); }
  };
}

function wear(lookId, day = dayKey()) {
  const prev = look(S.worn[day]);
  if (prev) Object.values(prev.items).forEach((id) => item(id) && (item(id).worn = Math.max(0, item(id).worn - 1)));
  S.worn[day] = lookId;
  Object.values(look(lookId).items).forEach((id) => item(id) && item(id).worn++);
  save(); toast("outfit logged ✦ slay");
}

function chooseLookSheet(day) {
  const s = openSheet(`
    <h2 class="sheet-title">What did you wear?</h2>
    <p class="sub">${new Date(day + "T12:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
    <div class="choose">${S.looks.map((l, n) => `<button data-s="${l.id}">${photocard(l, n + 1)}</button>`).join("")}</div>`);
  s.onclick = (e) => {
    const id = e.target.closest("[data-s]")?.dataset.s;
    if (id) { wear(id, day); closeSheet(); render(); }
  };
}

function saveLookSheet() {
  if (!Object.keys(S.draft).length) return toast("dress the stage first ✧");
  const sug = CONCEPTS[Math.floor(Math.random() * CONCEPTS.length)];
  const s = openSheet(`
    <h2 class="sheet-title">Name this concept</h2>
    <div class="sheet-card small">${photocard({ id: "", name: sug, items: S.draft }, S.looks.length + 1, "pc-big")}</div>
    <input class="field" id="look-name" value="${esc(sug)}" maxlength="28">
    <div class="chips wrap">${CONCEPTS.slice(0, 8).map((c) => `<button class="chip" data-n="${esc(c)}">${esc(c)}</button>`).join("")}</div>
    <div class="btns"><button class="btn btn-hot" data-s="ok">add to binder ✦</button></div>`);
  const inp = $("#look-name", s);
  inp.oninput = () => ($(".pc-name", s).textContent = inp.value);
  s.onclick = (e) => {
    const n = e.target.closest("[data-n]")?.dataset.n;
    if (n) { inp.value = n; inp.oninput(); }
    if (e.target.closest("[data-s='ok']")) {
      S.looks.unshift({ id: uid("l"), name: inp.value.trim() || sug, items: { ...S.draft }, created: Date.now() });
      save(); closeSheet(); toast("new photocard collected ✦"); go("looks");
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
    <h2 class="sheet-title">Add a piece</h2>
    <div class="add-top"><div class="add-prev"></div>
      <label class="photo-btn">📷 add photo<input type="file" accept="image/*" id="photo" hidden></label></div>
    <input class="field" id="add-name" placeholder="name (e.g. cherry print top)" maxlength="30">
    <input class="field" id="add-brand" placeholder="brand or where it's from" maxlength="24">
    <p class="label">category</p>
    <div class="chips wrap">${CATS.map((c) => `<button class="chip" data-cat="${c.id}">${c.label}</button>`).join("")}</div>
    <p class="label">style</p><div class="styles rail"></div>
    <p class="label">colour</p>
    <div class="swatches">${SWATCHES.map((c) => `<button class="sw" data-c="${c}" style="--c:${c}"></button>`).join("")}</div>
    <label class="check"><input type="checkbox" id="add-wish"> it's on my wishlist</label>
    <div class="btns"><button class="btn btn-hot" data-s="ok">add to closet ✦</button></div>`);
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
      const name = $("#add-name", s).value.trim() || "New " + CATS.find((c) => c.id === st.cat).label.toLowerCase().replace(/s$/, "");
      const wish = $("#add-wish", s).checked;
      S.items.unshift({ id: uid("i"), name, brand: $("#add-brand", s).value.trim() || "My closet", cat: st.cat, t: st.t, c: st.c, d: darken(st.c), photo: st.photo, worn: 0, wish });
      save(); closeSheet(); ui.closetView = wish ? "wish" : "closet"; ui.cat = "all"; toast("new piece added ✦"); render();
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
  }
});

// ---------- splash: the clock and welcome, as in the closet on the wall ----------
function showSplash(askName) {
  const sp = $("#splash");
  sp.classList.remove("gone");
  const tick = () => {
    $("#splash-clock").textContent = clock();
    $("#splash-date").textContent = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  };
  tick(); clearInterval(showSplash.t); showSplash.t = setInterval(tick, 1000);
  const form = $("#name-form");
  const enter = () => { sp.classList.add("gone"); clearInterval(showSplash.t); render(); };
  if (!S.name || askName) {
    $("#splash-hello").innerHTML = "welcome to<br>your closet";
    form.hidden = false; $("#splash-tap").hidden = true;
    $("#name-in").value = S.name;
    form.onsubmit = (e) => { e.preventDefault(); S.name = $("#name-in").value.trim() || "superstar"; save(); enter(); };
    sp.onclick = null;
  } else {
    $("#splash-hello").innerHTML = `welcome to your<br>closet, ${esc(S.name)}`;
    form.hidden = true; $("#splash-tap").hidden = false;
    sp.onclick = enter;
    setTimeout(() => !sp.classList.contains("gone") && enter(), 3200);
  }
}

render();
showSplash(false);
setInterval(() => ui.tab === "today" && !$("#sheet-wrap").classList.contains("open") && $(".hero-clock") && ($(".hero-clock").firstChild.textContent = clock()), 15000);

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
