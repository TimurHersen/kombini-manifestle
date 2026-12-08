// Renders tools/song/compose.js in headless Chromium and writes media/kombin-atesi.mp3.
// Needs Playwright (with its Chromium) and ffmpeg. Run from the repository root: node tools/song/render.js
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

(async () => {
  const root = path.resolve(__dirname, "../..");
  const src = fs.readFileSync(path.join(__dirname, "compose.js"), "utf8");
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.addScriptTag({ content: src });
  const b64 = await page.evaluate(async () => {
    const buf = await compose(44100); // eslint-disable-line no-undef
    const L = buf.getChannelData(0), R = buf.getChannelData(1), n = L.length;
    const pcm = new Int16Array(n * 2);
    let peak = 0;
    for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    const k = 0.89 / peak; // leave headroom so the MP3 never clips
    for (let i = 0; i < n; i++) { pcm[2 * i] = L[i] * k * 32767; pcm[2 * i + 1] = R[i] * k * 32767; }
    let s = ""; const bytes = new Uint8Array(pcm.buffer);
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  });
  await browser.close();
  const data = Buffer.from(b64, "base64");
  const head = Buffer.alloc(44);
  head.write("RIFF", 0); head.writeUInt32LE(36 + data.length, 4); head.write("WAVE", 8); head.write("fmt ", 12);
  head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(2, 22); head.writeUInt32LE(44100, 24);
  head.writeUInt32LE(44100 * 4, 28); head.writeUInt16LE(4, 32); head.writeUInt16LE(16, 34); head.write("data", 36); head.writeUInt32LE(data.length, 40);
  const wav = path.join(require("os").tmpdir(), "kombin-atesi.wav");
  fs.writeFileSync(wav, Buffer.concat([head, data]));
  const mp3 = path.join(root, "media", "kombin-atesi.mp3");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", wav, "-af", "afade=t=out:st=35:d=5", "-b:a", "128k", mp3]);
  console.log("wrote", mp3);
})();
