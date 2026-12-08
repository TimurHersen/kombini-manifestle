// "Kombin Ateşi": the intro's original song, composed in code and rendered offline in the browser.
// 126 BPM in A Hicaz (A B♭ C♯ D E F G), a Turkish-pop groove. It is laid out on the intro's beat grid:
// intro beat b sits at 1.352 + b × 0.476215 s in the file, so the breakdown runs up to beat 4, the
// chorus drops on beat 4, accents land on 16 and 18 (the walk and the pose), a stop just before 20,
// and the biggest hit on 20 (the title). Run: node tools/song/render.js
/* eslint-disable no-unused-vars */
const BEAT = 0.476215, BEAT0 = 1.352, LEN = 40;
const at = (b) => BEAT0 + b * BEAT;

const HZ = (n) => 440 * Math.pow(2, (n - 69) / 12); // MIDI note number to Hz
// A Hicaz note names to MIDI
const M = { A2: 45, Bb2: 46, C3: 48, D2: 38, D3: 50, E3: 52, F2: 41, F3: 53, G2: 43, G3: 55, A3: 57, Bb3: 58, Cs4: 61, D4: 62, E4: 64, F4: 65, G4: 67,
  A4: 69, Bb4: 70, Cs5: 73, D5: 74, E5: 76, F5: 77, G5: 79, A5: 81 };

async function compose(sampleRate = 44100) {
  const ctx = new OfflineAudioContext(2, Math.ceil(LEN * sampleRate), sampleRate);

  // ---- mix bus: glue compressor, a gentle clipper, reverb and a ping-pong delay ----
  const out = ctx.createGain(); out.gain.value = 0.8;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3.5; comp.attack.value = 0.01; comp.release.value = 0.18;
  const clip = ctx.createWaveShaper(); { const c = new Float32Array(2048); for (let i = 0; i < 2048; i++) { const x = (i / 1023.5) - 1; c[i] = Math.tanh(1.6 * x) / Math.tanh(1.6); } clip.curve = c; }
  out.connect(comp).connect(clip).connect(ctx.destination);

  const verb = ctx.createConvolver();
  { const n = sampleRate * 2.2, ir = ctx.createBuffer(2, n, sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
    verb.buffer = ir; }
  const verbIn = ctx.createGain(); verbIn.gain.value = 0.32; verbIn.connect(verb).connect(out);

  const delayIn = ctx.createGain(); delayIn.gain.value = 0.22;
  const dl = ctx.createDelay(2), dr = ctx.createDelay(2); dl.delayTime.value = BEAT * 0.75; dr.delayTime.value = BEAT * 0.75;
  const fb = ctx.createGain(); fb.gain.value = 0.35; const dlp = ctx.createBiquadFilter(); dlp.type = "lowpass"; dlp.frequency.value = 3500;
  const merge = ctx.createChannelMerger(2);
  delayIn.connect(dl); dl.connect(dlp).connect(dr); dr.connect(fb).connect(dl);
  dl.connect(merge, 0, 0); dr.connect(merge, 0, 1); merge.connect(out);

  // Side-chain pump: pads, plucks and bass duck on every kick.
  const duck = ctx.createGain(); duck.connect(out);
  const pump = (t, depth = 0.65) => { duck.gain.setValueAtTime(1 - depth, t); duck.gain.setTargetAtTime(1, t + 0.02, 0.09); };

  // A low-pass for the breakdown that opens into the drop.
  const bdf = ctx.createBiquadFilter(); bdf.type = "lowpass"; bdf.Q.value = 1.2; bdf.connect(duck);
  bdf.frequency.setValueAtTime(500, 0); bdf.frequency.exponentialRampToValueAtTime(900, at(0)); bdf.frequency.exponentialRampToValueAtTime(9000, at(3.9)); bdf.frequency.setValueAtTime(20000, at(4));

  const nb = ctx.createBuffer(1, sampleRate * 2, sampleRate);
  { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const noise = (t, dur) => { const s = ctx.createBufferSource(); s.buffer = nb; s.loop = true; s.start(t, Math.random()); s.stop(t + dur); return s; };
  const pan = (v) => { const p = ctx.createStereoPanner(); p.pan.value = v; return p; };
  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };

  // ---- instruments ----
  const kick = (t, v = 1) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.11);
    env(g, t, 0.002, v, 0.42); o.connect(g).connect(out); o.start(t); o.stop(t + 0.5);
    const c = ctx.createBiquadFilter(); c.type = "highpass"; c.frequency.value = 3000; const cg = ctx.createGain(); env(cg, t, 0.001, v * 0.25, 0.012);
    noise(t, 0.02).connect(c).connect(cg).connect(out);
    pump(t);
  };
  const clap = (t, v = 0.5, p = 0) => {
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1500; f.Q.value = 0.8;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
    [0, 0.012, 0.024].forEach((o) => { g.gain.setValueAtTime(v, t + o); g.gain.exponentialRampToValueAtTime(v * 0.25, t + o + 0.01); });
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    const pn = pan(p); noise(t, 0.25).connect(f).connect(g).connect(pn); pn.connect(out); pn.connect(verbIn);
  };
  const snare = (t, v = 0.4) => {
    const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(150, t + 0.08);
    env(og, t, 0.001, v * 0.6, 0.1); o.connect(og).connect(out); o.start(t); o.stop(t + 0.15);
    const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 1200; const g = ctx.createGain(); env(g, t, 0.001, v, 0.16);
    noise(t, 0.2).connect(f).connect(g); g.connect(out); g.connect(verbIn);
  };
  const hat = (t, v = 0.13, open = false, p = 0.25) => {
    const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 7500;
    const g = ctx.createGain(); env(g, t, 0.001, v, open ? 0.25 : 0.04);
    noise(t, 0.3).connect(f).connect(g).connect(pan(p)).connect(out);
  };
  const shaker = (t, v = 0.05) => { const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 9000; f.Q.value = 1;
    const g = ctx.createGain(); env(g, t, 0.012, v, 0.05); noise(t, 0.1).connect(f).connect(g).connect(pan(-0.35)).connect(out); };
  // Darbuka: düm (low, round), tek (sharp rim), ka (softer rim on the other side).
  const dum = (t, v = 0.55) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(78, t + 0.15);
    env(g, t, 0.002, v, 0.3); o.connect(g).connect(pan(-0.1)).connect(out); o.start(t); o.stop(t + 0.4); };
  const tek = (t, v = 0.3, p = 0.2) => {
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 3400; f.Q.value = 3;
    const g = ctx.createGain(); env(g, t, 0.001, v, 0.06); noise(t, 0.08).connect(f).connect(g).connect(pan(p)).connect(out);
    const o = ctx.createOscillator(), g2 = ctx.createGain(); o.frequency.value = 820; env(g2, t, 0.001, v * 0.3, 0.05);
    o.connect(g2).connect(pan(p)).connect(out); o.start(t); o.stop(t + 0.08);
  };
  const crash = (t, v = 0.3, dur = 2.2) => { const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 4500;
    const g = ctx.createGain(); env(g, t, 0.003, v, dur); const s = noise(t, dur + 0.1); s.connect(f).connect(g); g.connect(out); g.connect(verbIn); };
  const reverse = (t, beats = 2, v = 0.28) => { const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 3000;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + beats * BEAT); g.gain.setValueAtTime(0.0001, t + beats * BEAT + 0.005);
    noise(t, beats * BEAT + 0.01).connect(f).connect(g).connect(out); };
  const riser = (t, beats, v = 0.22) => {
    const dur = beats * BEAT, f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.5;
    f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(8000, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur); g.gain.setValueAtTime(0.0001, t + dur + 0.005);
    noise(t, dur + 0.01).connect(f).connect(g).connect(out);
  };
  const boom = (t, v = 0.9) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.6);
    env(g, t, 0.004, v, 1.8); o.connect(g).connect(out); o.start(t); o.stop(t + 2); };

  // Bass: a sub sine under a filtered saw, plucky on the eighths.
  const bass = (t, n, dur, v = 0.36) => {
    const f = HZ(n), o = ctx.createOscillator(), s = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "sawtooth"; o.frequency.value = f; s.type = "sine"; s.frequency.value = f / 2;
    lp.type = "lowpass"; lp.Q.value = 4; lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(160, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.setValueAtTime(v * 0.85, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const sg = ctx.createGain(); sg.gain.value = 1.4; s.connect(sg).connect(lp); o.connect(lp); lp.connect(g).connect(duck);
    [o, s].forEach((x) => { x.start(t); x.stop(t + dur + 0.02); });
  };
  // Plucked chord stabs, spread left and right.
  const pluck = (t, notes, v = 0.07, dest = duck) => notes.forEach((n, i) => {
    const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = i % 2 ? "square" : "sawtooth"; o.frequency.value = HZ(n);
    o.detune.value = (i - 1) * 6; lp.type = "lowpass"; lp.frequency.setValueAtTime(5200, t); lp.frequency.exponentialRampToValueAtTime(500, t + 0.22);
    env(g, t, 0.003, v, 0.26); const p = pan(i === 0 ? -0.45 : i === 1 ? 0.45 : 0);
    o.connect(lp).connect(g).connect(p); p.connect(dest); p.connect(delayIn); o.start(t); o.stop(t + 0.32);
  });
  // A wide pad of detuned saws.
  const pad = (t, notes, beats, v = 0.035, dest = duck) => {
    const lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = "lowpass"; lp.frequency.value = 2400;
    const dur = beats * BEAT; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.25); g.gain.setValueAtTime(v, t + dur - 0.2); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    notes.forEach((n) => [-14, 0, 14].forEach((dt, k) => { const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = HZ(n); o.detune.value = dt;
      const p = pan((k - 1) * 0.6); o.connect(p).connect(lp); o.start(t); o.stop(t + dur); }));
    lp.connect(g); g.connect(dest); g.connect(verbIn);
  };
  // The lead: bright detuned saws with a late vibrato and a slide between notes, like a synth zurna.
  const lead = (t, notes, v = 0.085) => {
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 4200; lp.Q.value = 2;
    const g = ctx.createGain(); g.gain.value = 0.0001;
    const oscs = [-9, 0, 9].map((dt) => { const o = ctx.createOscillator(); o.type = "sawtooth"; o.detune.value = dt; o.connect(lp); return o; });
    const sq = ctx.createOscillator(); sq.type = "square"; const sqg = ctx.createGain(); sqg.gain.value = 0.35; sq.connect(sqg).connect(lp); oscs.push(sq);
    const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5.8; vib.connect(vg); oscs.forEach((o) => vg.connect(o.detune));
    lp.connect(g); g.connect(out); g.connect(verbIn); g.connect(delayIn);
    let end = t;
    notes.forEach(([st, n, len], i) => {
      const s = t + st * BEAT / 4, d = len * BEAT / 4, f = HZ(n);
      oscs.forEach((o) => { if (i === 0) o.frequency.setValueAtTime(f, s); else o.frequency.setTargetAtTime(f, s, 0.018); });
      g.gain.setTargetAtTime(v, s, 0.008); g.gain.setTargetAtTime(v * 0.75, s + d * 0.85, 0.02);
      vg.gain.setValueAtTime(0, s); if (len >= 3) vg.gain.linearRampToValueAtTime(28, s + d * 0.9);
      end = s + d;
    });
    g.gain.setTargetAtTime(0.0001, end, 0.05);
    [...oscs, vib].forEach((o) => { o.start(t); o.stop(end + 0.4); });
  };

  // ---- the song ----
  // Chords, a bar each: A, Dm, B♭, A (the Hicaz turn B♭ → A closes each phrase).
  const BAR = [
    { root: M.A2, chord: [M.A3, M.Cs4, M.E4] },
    { root: M.D2 + 12, chord: [M.D4, M.F4, M.A4] },
    { root: M.Bb2, chord: [M.Bb3, M.D4, M.F4] },
    { root: M.A2, chord: [M.A3, M.Cs4, M.E4] },
  ];
  // The hook (original), two-bar phrases on a sixteenth grid: [step, note, length].
  const CALL = [[0, M.A5, 2], [2, M.G5, 1], [3, M.F5, 1], [4, M.E5, 2], [6, M.F5, 1], [7, M.E5, 1], [8, M.D5, 3], [11, M.E5, 1], [12, M.Cs5, 4],
    [16, M.D5, 1], [17, M.E5, 1], [18, M.F5, 2], [20, M.E5, 2], [22, M.D5, 1], [23, M.Cs5, 1], [24, M.Bb4, 2], [26, M.Cs5, 2], [28, M.A4, 4]];
  const ANSWER = [[0, M.E5, 1], [1, M.F5, 1], [2, M.G5, 2], [4, M.F5, 1], [5, M.E5, 1], [6, M.F5, 2], [8, M.E5, 2], [10, M.D5, 2], [12, M.E5, 4],
    [16, M.A5, 2], [18, M.G5, 1], [19, M.F5, 1], [20, M.E5, 2], [22, M.F5, 1], [23, M.E5, 1], [24, M.D5, 1], [25, M.Cs5, 1], [26, M.Bb4, 2], [28, M.A4, 4]];
  const DARB = "D..T.TD.D..T.Tkk"; // a maqsum-like bar: düm, tek, ka

  // Breakdown, beats -2 to 4: filtered pad and plucks, claps on 2 and 4, light darbuka, then the build.
  for (let b = -2; b < 4; b++) {
    const bar = BAR[((Math.floor(b / 4) % 4) + 4) % 4];
    if (b % 2 !== 0) clap(at(b), 0.3);
    pluck(at(b + 0.5), bar.chord.map((n) => n + 12), 0.05, bdf);
    if (b >= 0) [...DARB.slice(0, 4)].forEach((ch, i) => { if (ch === "D") dum(at(b) + i * BEAT / 4, 0.35); if (ch === "T") tek(at(b) + i * BEAT / 4, 0.2); });
  }
  pad(at(-2), [M.A3, M.Cs4, M.E4, M.A4], 6, 0.04, bdf);
  [0, 1, 2, 3].forEach((b) => kick(at(b), 0.35 + b * 0.15));
  for (let i = 0; i < 16; i++) snare(at(2) + i * BEAT / 8, 0.06 + i * 0.018);
  riser(at(0), 4, 0.25);
  reverse(at(2), 2, 0.3);

  // The groove for one bar from beat b0.
  const groove = (b0, bar, o = {}) => {
    const B = BAR[bar % 4];
    for (let q = 0; q < 4; q++) {
      if (!(o.noKickLast && q === 3)) kick(at(b0 + q));
      hat(at(b0 + q + 0.5), 0.13, q === 3, 0.25);
      if (o.hat16) [0.25, 0.75].forEach((x) => hat(at(b0 + q + x), 0.06, false, -0.25));
      if (q % 2) clap(at(b0 + q), 0.45);
      shaker(at(b0 + q + 0.25)); shaker(at(b0 + q + 0.75));
    }
    [...DARB].forEach((ch, i) => { const t = at(b0) + i * BEAT / 4; if (ch === "D") dum(t, 0.42); if (ch === "T") tek(t, 0.26, 0.2); if (ch === "k") tek(t, 0.13, -0.3); });
    [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].forEach((x, i) => bass(at(b0 + x), B.root + (i === 3 || i === 7 ? 12 : 0), BEAT * 0.42));
    [0.5, 1.5, 2.5, 3.25].forEach((x) => pluck(at(b0 + x), B.chord.map((n) => n + 12)));
    if (o.pad !== false) pad(at(b0), B.chord, 4);
  };

  // The drop on beat 4: crash and boom, then chorus A (beats 4–20).
  crash(at(4), 0.32); boom(at(4), 0.7);
  for (let k = 0; k < 4; k++) groove(4 + k * 4, k, { noKickLast: k === 3 });
  lead(at(4), CALL); lead(at(12), ANSWER);
  // The walk and the pose: accents on 16 and 18, a stop on 19¾, a fill into the title.
  crash(at(16), 0.22, 1.2); pluck(at(16), [M.A4, M.Cs5, M.E5], 0.1, out);
  crash(at(18), 0.24, 1.2); pluck(at(18), [M.Bb4, M.D5, M.F5], 0.1, out);
  [18.5, 18.75, 19, 19.25, 19.375, 19.5, 19.625].forEach((b, i) => snare(at(b), 0.2 + i * 0.04));
  riser(at(18), 1.75, 0.3);

  // Beat 20, the title: the biggest hit, then chorus B with sixteenth hats (beats 20–36).
  crash(at(20), 0.38, 3); boom(at(20), 1); clap(at(20), 0.6);
  for (let k = 0; k < 4; k++) groove(20 + k * 4, k, { hat16: true });
  lead(at(20), CALL, 0.09); lead(at(28), ANSWER, 0.09);
  // Beat 36: the chorus comes round again (the title's second hit), and the song carries on under the app.
  crash(at(36), 0.3, 2);
  for (let k = 0; k < 11; k++) groove(36 + k * 4, k, { hat16: k % 4 >= 2 });
  lead(at(44), CALL, 0.075); lead(at(52), ANSWER, 0.075); lead(at(68), CALL, 0.07); lead(at(76), ANSWER, 0.06);
  crash(at(52), 0.2); crash(at(68), 0.24);

  return ctx.startRendering();
}
