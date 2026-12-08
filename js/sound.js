// The intro's sound: "K-Girl", a free K-pop track (see README), with camera shutters and whooshes
// layered on the cuts, and its bass read live to drive the lights.
// The clip starts at 1:20.500 of the song, at a steady 132 BPM. Intro beat 0 is 1.352 s into it (the downbeat at
// 1:21.85, in the song's breakdown); the music cuts out on beat 24 and the chorus drops on beat 28 (1:34.58).
export const SONG_URL = "media/k-girl.mp3";
export const BEAT = 60 / 132;
export const BEAT0 = 1.352;
const LEAD_IN = 2; // beats of the breakdown heard before the show starts

let songBuffer = null, loading = null;
let sharedCtx = null;

// iPhones only let sound start from a tap, so the context is made (or resumed) inside the tap.
function audioContext() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!sharedCtx || sharedCtx.state === "closed") sharedCtx = new AC();
  return sharedCtx;
}

// Fetch the clip ahead of the tap; decoding needs a context, which the first call creates (suspended).
export function preloadSong() {
  if (loading) return loading;
  const ctx = audioContext();
  if (!ctx) return Promise.resolve(null);
  loading = fetch(SONG_URL)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
    .then((buf) => new Promise((res, rej) => ctx.decodeAudioData(buf, res, rej)))
    .then((b) => (songBuffer = b))
    .catch(() => null);
  return loading;
}

export function createShow() {
  const ctx = audioContext();
  if (!ctx) return null;
  ctx.resume();
  const master = ctx.createGain();
  master.connect(ctx.destination);
  const songGain = ctx.createGain();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.5;
  analyser.minDecibels = -90;
  analyser.maxDecibels = -5;
  songGain.connect(analyser);
  songGain.connect(master);
  const fx = ctx.createGain();
  fx.gain.value = 0.55;
  fx.connect(master);

  const noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const noise = (t, dur) => { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.start(t, Math.random() * 0.5); s.stop(t + dur); return s; };

  let src = null, t0 = 0, lo = 255, hi = 0;
  const bins = new Uint8Array(analyser.frequencyBinCount);

  const show = {
    ctx,
    hasSong: !!songBuffer,
    // Start the clip so that intro beat 0 falls `delay` seconds from now; returns that moment's context time.
    start(delay = 0.1) {
      const now = ctx.currentTime + delay;
      const from = Math.max(0, BEAT0 - LEAD_IN * BEAT);
      t0 = now + (BEAT0 - from);
      if (songBuffer) {
        src = ctx.createBufferSource();
        src.buffer = songBuffer;
        src.connect(songGain);
        songGain.gain.setValueAtTime(0.0001, now);
        songGain.gain.exponentialRampToValueAtTime(1, now + 0.35);
        src.start(now, from);
      }
      return t0;
    },
    // The beat being heard now: the context clock less the device's output delay (Bluetooth, iOS buffers).
    beat() { return (ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0) - t0) / BEAT; },
    // How hard the bass is hitting right now, 0..1, for the lights: measured against the song's own
    // recent quietest and loudest, so kicks flash and the gaps between them go dark on any device.
    bass() {
      analyser.getByteFrequencyData(bins);
      let s = 0;
      for (let i = 1; i < 6; i++) s += bins[i];
      const x = s / 5;
      hi = Math.max(x, hi - 0.4);
      lo = Math.min(x, lo + 0.4);
      return hi - lo < 8 ? 0.5 : ((x - lo) / (hi - lo)) ** 1.6;
    },
    shutter(b, v = 0.25) {
      const t = t0 + b * BEAT;
      [0, 0.045].forEach((o) => {
        const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 2500;
        const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t + o); g.gain.exponentialRampToValueAtTime(v, t + o + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + o + 0.035);
        noise(t + o, 0.05).connect(f).connect(g).connect(fx);
      });
    },
    whoosh(b, beats = 0.5, v = 0.3) {
      const t = t0 + b * BEAT, dur = beats * BEAT;
      const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 2;
      f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(4500, t + dur * 0.7); f.frequency.exponentialRampToValueAtTime(700, t + dur);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur * 0.65); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
      noise(t, dur + 0.1).connect(f).connect(g).connect(fx);
    },
    // A low thump and a bright air burst under the title, pitchless so it sits on any key.
    boom(b) {
      const t = t0 + b * BEAT;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(220, t); lp.frequency.exponentialRampToValueAtTime(60, t + 0.8);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      noise(t, 1.2).connect(lp).connect(g).connect(fx);
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 6000;
      const g2 = ctx.createGain(); g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(0.18, t + 0.01); g2.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      noise(t, 1.5).connect(hp).connect(g2).connect(fx);
    },
    mute(on) { master.gain.setTargetAtTime(on ? 0.0001 : 1, ctx.currentTime, 0.05); },
    stop(sec = 0.8) {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(0.0001, t + sec);
      if (src) src.stop(t + sec + 0.05);
      setTimeout(() => master.disconnect(), sec * 1000 + 100);
    },
  };
  return show;
}
