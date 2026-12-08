# Kombini Manifestle ✦

A tiny closet app with the look of an idol comeback: chrome type, holographic photocards and a dark stage
where you dress a figure in your clothes. It runs in the phone's browser and can be added to the home screen,
where it opens full screen like an app and keeps working offline.

- **Welcome**: a big clock and "welcome to your closet, (name)".
- **Today**: today's look as a photocard, a week of what you wore, and closet stats.
- **Closet / Wishlist**: every piece by category, with search. Add pieces in any colour, or with a photo.
- **Studio**: pick a top, bottom, dress, jacket, shoes, bag and accessory, and see them on the figure. Shuffle, then save the look.
- **Looks**: saved outfits kept as photocards in a binder. Wear one today, or open it in the studio again.

Everything is saved on the phone (localStorage); there is no server.

## The opening show
On the first visit of each browser session the app opens with a ~10 second fashion-show intro
(`js/intro.js`, `css/intro.css`) cut to "Kombin Ateşi", an original 126 BPM Turkish-pop track in A Hicaz made
for it (`media/kombin-atesi.mp3`). The breakdown plays in the dark, the chorus drops on the first outfit and the
Kombini Manifestle title lands on the biggest hit 16 beats later. `js/sound.js` plays it in sync and drives the
lights from its bass. It can be skipped, replayed from the title or from Today, and shows only once per session.

The song is written in code: change `tools/song/compose.js`, then `node tools/song/render.js` (needs Playwright
and ffmpeg) to write a new `media/kombin-atesi.mp3`. Keep the beat grid in step with `js/sound.js`.
