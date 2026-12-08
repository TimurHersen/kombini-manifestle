// The opening show: about twenty seconds of fashion-show intro cut to "K-Girl" from 1:21. The song's breakdown
// plays in the dark with the credits, a silhouette teases the looks as it builds, the music cuts out for
// "IŞIKLAR · KAMERA · ŞOV!", and the chorus drops on the first outfit: five looks and four close-ups on its
// beats, a walk to the camera, a pose, then the Kombini Manifestle title sixteen beats into the chorus.
// It shows once per browser session; the Today screen can replay it.
import { SEED_ITEMS } from "./items.js";
import { dollSVG } from "./doll.js";
import { BEAT, preloadSong, createShow } from "./sound.js";

const LOOKS = [
  { word: "SOKAK", tint: "#ff2e93", label: "Oversize sokak", items: { outer: "i11", bottoms: "i8", tops: "i4", shoes: "i15", acc: "i19", bags: "i17" } },
  { word: "GECE", tint: "#f1c26b", label: "Şampanya gece", items: { dresses: "i27", shoes: "i14", acc: "i20" } },
  { word: "SİYAH", tint: "#ff2442", label: "Total siyah", items: { tops: "i21", bottoms: "i22", outer: "i12", shoes: "i25", acc: "i20" } },
  { word: "SAHNE", tint: "#9b6bff", label: "Sahne ışıltısı", items: { dresses: "i6", shoes: "i13", bags: "i16", acc: "i18" } },
  { word: "FİNAL", tint: "#2f9bff", label: "Final sahnesi", items: { tops: "i4", bottoms: "i23", outer: "i24", shoes: "i25", acc: "i26", bags: "i17" } },
];
// Close-ups: a point on the figure (in its 200 x 400 drawing), how far in, and the caption.
const SHOES = { x: 100, y: 366, s: 3.2, text: "DETAY · krom sneaker" };
const FACE = { x: 100, y: 80, s: 3.4, text: "DETAY · yıldız choker & ruj" };
const BAG = { x: 140, y: 232, s: 3.4, text: "DETAY · kalp çanta" };

const HAND = `<svg viewBox="0 0 200 270" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="hg" cx=".5" cy=".55" r=".6">
  <stop offset="0" stop-color="#6b443b"/><stop offset=".7" stop-color="#2a1716"/><stop offset="1" stop-color="#0d0608"/></radialGradient></defs>
  <g fill="url(#hg)"><rect x="44" y="34" width="28" height="130" rx="14"/><rect x="74" y="12" width="28" height="150" rx="14"/>
  <rect x="104" y="16" width="28" height="150" rx="14"/><rect x="134" y="44" width="26" height="124" rx="13"/>
  <ellipse cx="34" cy="168" rx="16" ry="48" transform="rotate(-32 34 168)"/><path d="M42 130 Q38 262 102 266 Q166 262 162 132 Z"/></g></svg>`;

const DROP = 28; // the intro beat the chorus drops on
const ms = (beats) => beats * BEAT * 1000;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function playIntro({ name = "", onEnter, autostart = false }) {
  document.getElementById("intro")?.remove();
  preloadSong();
  const star = esc(name || "SEN");
  const el = document.createElement("div");
  el.id = "intro";
  el.innerHTML = `
    <div class="in-bg"></div>
    <div class="in-words" aria-hidden="true"><div></div><div></div><div></div></div>
    <div class="in-smoke"><i></i><i></i><i></i><i></i></div>
    <div class="in-spot"></div>
    <div class="in-floor"></div>
    <div class="in-cam"><div class="in-zoom"><div class="in-model"></div></div></div>
    <div class="in-streaks"></div>
    <div class="in-hand">${HAND}</div>
    <div class="in-paps"></div>
    <div class="in-title">
      <div class="ring"></div><div class="ring r2"></div>
      <p class="presents">${name ? star : "İSTANBUL"} sunar</p>
      <h1 class="big" aria-label="Kombini Manifestle"><em class="k">Kombini</em><b><span style="--d:0">M</span><span style="--d:1">A</span><span style="--d:2">N</span><span style="--d:3">İ</span><span style="--d:4">F</span><span style="--d:5">E</span><span style="--d:6">S</span><span style="--d:7">T</span><span style="--d:8">L</span><span style="--d:9">E</span></b></h1>
      <p class="tagline"><span>YOUR STYLE.</span> <span>YOUR RULES.</span></p>
      <p class="tr">tarzın senin, kuralların senin</p>
      <div class="cta"><button class="go">LET'S STYLE ✦</button><button class="again">↺ tekrar izle</button></div>
    </div>
    <div class="in-flash"></div>
    <div class="in-grain"></div>
    <div class="in-bar top"></div><div class="in-bar bot"></div>
    <div class="in-hud"><span class="rec">● CANLI</span><span class="tc">00:00:00</span></div>
    <div class="in-credits"></div>
    <div class="in-detail"></div>
    <div class="in-caption"><b></b><span></span></div>
    <div class="in-gate">
      <p class="live">● CANLI YAYIN · İSTANBUL</p>
      <p class="tonight">bu gece sahnede</p>
      <p class="star">${star}</p>
      <button class="start">▶ ŞOVU BAŞLAT</button>
      <button class="silent">sessiz izle</button>
      <p class="hint">🔊 sesi aç</p>
    </div>
    <div class="in-ctrl"><button class="sound" aria-label="Ses">♪</button><button class="skip">ATLA ›</button></div>`;
  document.body.appendChild(el);
  document.body.classList.add("intro-on");

  const q = (s) => el.querySelector(s);
  const model = q(".in-model"), zoom = q(".in-zoom"), cam = q(".in-cam"), flash = q(".in-flash");
  const words = [...el.querySelectorAll(".in-words div")];
  let show = null, p0 = 0, raf = 0, done = false, muted = false, started = false;

  const anim = (node, frames, beats, easing = "cubic-bezier(.2,.8,.2,1)", fill = "forwards") => node.animate(frames, { duration: ms(beats), easing, fill });
  const sfx = (fn, ...a) => show && !muted && show[fn](...a);
  const pop = (k = 1) => anim(flash, [{ opacity: 0.95 * k }, { opacity: 0 }], 0.5, "ease-out");
  const restart = (node, cls) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };

  const setLook = (i) => {
    const L = LOOKS[i];
    model.innerHTML = dollSVG(L.items, SEED_ITEMS, { dark: true });
    el.style.setProperty("--tint", L.tint);
    words.forEach((w, k) => (w.textContent = `${L.word} ✦ `.repeat(k === 1 ? 7 : 6)));
    restart(q(".in-words"), "swap");
    q(".in-caption b").textContent = `LOOK 0${i + 1} / 05`;
    q(".in-caption span").textContent = L.label;
    restart(q(".in-caption"), "on");
  };
  const paparazzi = (n = 3) => {
    const box = q(".in-paps");
    for (let i = 0; i < n; i++) {
      const d = document.createElement("i");
      d.style.left = 6 + Math.random() * 88 + "%"; d.style.top = 14 + Math.random() * 64 + "%";
      box.appendChild(d);
      d.animate([{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1)", offset: 0.15 }, { opacity: 0, transform: "scale(1.5)" }], { duration: 360, delay: i * 60, easing: "ease-out" }).onfinish = () => d.remove();
    }
  };
  // A close-up scales the figure and moves the chosen point to the middle of the frame.
  const closeUp = (d, b) => {
    zoom.style.transformOrigin = "50% 50%";
    const tx = (-(d.x - 100) * d.s) / 2, ty = (-(d.y - 200) * d.s) / 4;
    anim(zoom, [{ transform: "translate(0,0) scale(1)" }, { transform: `translate(${tx}%, ${ty}%) scale(${d.s})` }], 0.4, "cubic-bezier(.7,0,.2,1)");
    q(".in-detail").textContent = d.text;
    restart(q(".in-detail"), "on");
    sfx("whoosh", b, 0.4, 0.18);
  };
  const zoomOut = (b) => {
    anim(zoom, [{ transform: getComputedStyle(zoom).transform }, { transform: "translate(0,0) scale(1)" }], 0.4, "cubic-bezier(.7,0,.2,1)");
    q(".in-detail").classList.remove("on");
    sfx("whoosh", b, 0.4, 0.14);
  };
  // A look's outline in the dark, before the lights come on.
  const silhouette = (i) => { model.innerHTML = dollSVG(LOOKS[i].items, SEED_ITEMS, { dark: true }); el.style.setProperty("--tint", LOOKS[i].tint); };
  // A blink of the spotlight on the breakdown's groove.
  const blip = (k) => anim(q(".in-spot"), [{ opacity: k * 3 }, { opacity: 0 }], 0.45, "ease-out", "none");
  const credit = (html) => { q(".in-credits").innerHTML = html; restart(q(".in-credits"), "on"); };
  const shake = (beats = 0.8, k = 8) => anim(el, [0, 1, 2, 3, 4, 5, 6].map((i) => ({ transform: i === 6 ? "none" : `translate(${(i % 2 ? -1 : 1) * (k - i)}px, ${((i % 3) - 1) * (k - 2 - i)}px)` })), beats, "linear", "none");

  // Each cue sits on a beat of the song (BEAT, 132 BPM). Intro beat 0 is the downbeat at 1:21.85: 0-12 is the soft
  // breakdown, whose groove hits in pairs (1.5 and 2 of every two beats); hi-hats come in at 12; 20-24 is the build;
  // 24-28 the music cuts out but for three stabs; 28 is the chorus drop and the first look; 44 the title.
  const T = [
    [0, () => { setLook(0); el.classList.add("pre"); credit("İSTANBUL"); }],
    ...[1.5, 2, 3.5, 4, 5.5, 6, 7.5, 8, 9.5, 10].map((b, i) => [b, () => blip(0.12 + i * 0.02)]),
    [4, () => credit("SEZON 01 · FİNAL")],
    [8, () => credit(`bu gece sahnede<br><b>${star}</b>`)],
    // The hi-hats: a silhouette under a flickering spot, the camera creeping in, the five looks teased in shadow.
    [12, () => { credit(""); el.classList.remove("pre"); el.classList.add("dark"); silhouette(1); pop(0.15); sfx("shutter", 12, 0.12); anim(cam, [{ transform: "scale(1)" }, { transform: "scale(1.14)" }], 12, "linear"); }],
    [14, () => { silhouette(2); pop(0.15); sfx("shutter", 14, 0.12); }],
    [16, () => { silhouette(3); pop(0.18); sfx("shutter", 16, 0.14); }],
    [18, () => { silhouette(4); pop(0.2); sfx("shutter", 18, 0.14); }],
    // The build: back to the first look, flashes closing in, a rising whoosh.
    [20, () => { silhouette(0); pop(0.25); sfx("whoosh", 20, 4, 0.22); }],
    ...[21, 22, 22.5, 23, 23.25, 23.5, 23.75].map((b, i) => [b, () => { pop(0.2 + i * 0.05); paparazzi(1); sfx("shutter", b, 0.1 + i * 0.02); }]),
    [23.5, () => shake(0.5, 3)],
    // The cut: dark, and one word on each stab.
    [24, () => { cam.getAnimations().forEach((a) => a.cancel()); el.classList.remove("dark"); el.classList.add("pre"); credit(""); }],
    [25.5, () => { credit("<b>IŞIKLAR</b>"); pop(0.2); }],
    [26.5, () => { credit("<b>KAMERA</b>"); pop(0.3); }],
    [27, () => { credit("<b>ŞOV!</b>"); pop(0.45); }],
    // The drop: lights on, look 1 snaps in.
    [28, () => { el.classList.remove("dark", "pre"); el.classList.add("lit"); credit(""); pop(1); sfx("shutter", 28, 0.3); anim(model, [{ transform: "scale(1.16)" }, { transform: "scale(1)" }], 0.6); shake(0.5, 5); }],
    [28.5, () => { paparazzi(3); sfx("shutter", 28.5); }],
    [29, () => { paparazzi(2); sfx("shutter", 29, 0.18); }],
    [29.5, () => closeUp(SHOES, 29.5)],
    [30.5, () => zoomOut(30.5)],
    // Look 2: a whip pan out and back in.
    [31.5, () => { el.classList.add("streak"); sfx("whoosh", 31.5, 0.5, 0.35); anim(cam, [{ transform: "translateX(0)", filter: "blur(0)" }, { transform: "translateX(-130vw)", filter: "blur(16px)" }], 0.5, "cubic-bezier(.6,0,1,1)"); }],
    [32, () => { setLook(1); anim(cam, [{ transform: "translateX(130vw)", filter: "blur(16px)" }, { transform: "translateX(0)", filter: "blur(0)" }], 0.5, "cubic-bezier(0,0,.2,1)"); setTimeout(() => el.classList.remove("streak"), ms(0.5)); }],
    [33, () => closeUp(FACE, 33)],
    [33.5, () => { const s = document.createElement("i"); s.className = "glint"; zoom.appendChild(s); setTimeout(() => s.remove(), 800); }],
    [34.5, () => zoomOut(34.5)],
    // Look 3: a spin.
    [35.5, () => { sfx("whoosh", 35.5, 0.5, 0.3); anim(model, [{ transform: "rotateY(0)" }, { transform: "rotateY(90deg)" }], 0.5, "cubic-bezier(.6,0,1,1)"); }],
    [36, () => { setLook(2); pop(0.8); sfx("shutter", 36); anim(model, [{ transform: "rotateY(-90deg)" }, { transform: "rotateY(0)" }], 0.5, "cubic-bezier(0,0,.2,1)"); }],
    [36.5, () => { paparazzi(2); pop(0.4); sfx("shutter", 36.5); }],
    [36.75, () => { paparazzi(2); pop(0.35); sfx("shutter", 36.75); }],
    [37, () => { paparazzi(3); pop(0.55); sfx("shutter", 37); }],
    // Look 4: a hand over the lens.
    [37.5, () => { sfx("whoosh", 37.5, 0.5, 0.25); anim(q(".in-hand"), [{ transform: "translate(-50%, 110%) rotate(-8deg) scale(1)" }, { transform: "translate(-50%, -8%) rotate(0deg) scale(1.15)" }], 0.48, "cubic-bezier(.5,0,.6,1)"); }],
    [38, () => { setLook(3); pop(0.5); anim(q(".in-hand"), [{ transform: "translate(-50%, -8%) rotate(0deg) scale(1.15)" }, { transform: "translate(-170%, -45%) rotate(-25deg) scale(1.3)" }], 0.6, "cubic-bezier(.3,0,.2,1)"); anim(zoom, [{ transform: "scale(1.3)" }, { transform: "scale(1)" }], 0.75); el.classList.add("sparkle"); }],
    [38.75, () => closeUp(BAG, 38.75)],
    [39.5, () => { zoomOut(39.5); el.classList.remove("sparkle"); }],
    // The walk to the camera on the chorus accent; look 5 lands mid-stride.
    [40, () => { pop(0.6); sfx("shutter", 40); cam.style.transformOrigin = "50% 96%"; anim(cam, [{ transform: "scale(1)" }, { transform: "scale(1.45)" }], 2, "cubic-bezier(.35,0,.45,1)"); anim(model, [0, 1, 0, 1, 0, 1, 0, 1, 0].map((k, i) => ({ transform: `translateY(${k ? -7 : 0}px) rotate(${i % 4 === 1 ? 1.3 : i % 4 === 3 ? -1.3 : 0}deg)` })), 2, "linear", "none"); }],
    [41, () => { setLook(4); pop(0.75); sfx("shutter", 41); paparazzi(3); }],
    // The pose on the next accent, strobes, then black for a breath.
    [42, () => { anim(model, [{ transform: "none" }, { transform: "rotate(-4deg) translateX(-5px) scale(1.04)" }], 0.3, "cubic-bezier(.2,1.6,.4,1)"); el.classList.add("pose"); pop(0.6); sfx("shutter", 42, 0.3); shake(0.4, 4); }],
    ...[42.5, 42.75, 43, 43.25, 43.5].map((b) => [b, () => { pop(0.16); paparazzi(1); sfx("shutter", b, 0.12); }]),
    [43.75, () => el.classList.add("black")],
    // 44: the title, Kombini Manifestle.
    [44, () => { el.classList.remove("black", "pose", "lit"); el.classList.add("title"); pop(1); shake(0.9, 10); sfx("boom", 44); }],
    [45.5, () => el.classList.add("tag1")],
    [46, () => el.classList.add("tag2")],
    [47, () => el.classList.add("cta-on")],
    // The chorus comes round again (32 beats after the drop): a second hit on the title.
    [60, () => { pop(0.5); restart(q(".in-title"), "rehit"); }],
  ];

  let next = 0;
  const beatNow = () => (show && show.hasSong ? show.beat() : (performance.now() - p0) / 1000 / BEAT);
  function loop() {
    const b = beatNow();
    while (next < T.length && T[next][0] <= b) T[next++][1]();
    // Lights follow the song's bass when it plays; otherwise a pulse on every beat.
    const inShow = b >= DROP;
    const p = !inShow ? 0 : show && show.hasSong && !muted ? show.bass() : (1 - (((b % 1) + 1) % 1)) ** 3;
    el.style.setProperty("--pulse", p.toFixed(3));
    const s = Math.max(0, b * BEAT);
    q(".tc").textContent = `00:${String(Math.floor(s)).padStart(2, "0")}:${String(Math.floor((s % 1) * 24)).padStart(2, "0")}`;
    if (!done) raf = requestAnimationFrame(loop);
  }

  async function start(withSound) {
    if (started) return; started = true;
    if (withSound) {
      if (navigator.audioSession) try { navigator.audioSession.type = "playback"; } catch {} // play even with the iPhone's silent switch on
      show = createShow(); // inside the tap, so iOS lets the sound start
      if (show) {
        q(".start").textContent = "yükleniyor…";
        show.hasSong = !!(await preloadSong());
        if (show.hasSong) show.start(0.15); else show = null;
      }
    }
    muted = !show;
    q(".sound").classList.toggle("off", muted);
    p0 = performance.now() + 150;
    el.classList.add("playing");
    raf = requestAnimationFrame(loop);
  }

  function finish() {
    if (done) return; done = true;
    cancelAnimationFrame(raf);
    show && show.stop(0.9);
    el.classList.add("leaving");
    setTimeout(() => { el.remove(); document.body.classList.remove("intro-on"); }, 1150);
    onEnter && onEnter();
  }

  q(".start").onclick = () => start(true);
  q(".silent").onclick = () => start(false);
  q(".skip").onclick = finish;
  q(".go").onclick = finish;
  q(".again").onclick = () => {
    done = true; cancelAnimationFrame(raf); show && show.stop(0.15); el.remove();
    playIntro({ name, onEnter, autostart: true });
  };
  q(".sound").onclick = () => {
    if (!show) return;
    muted = !muted;
    show.mute(muted);
    q(".sound").classList.toggle("off", muted);
  };

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // No show for reduced motion: only the title card and the way in.
    el.classList.add("playing", "title", "tag1", "tag2", "cta-on", "still");
  } else if (autostart) start(true);
}
