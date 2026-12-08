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
On the first visit of each browser session the app opens with a ~20 second fashion-show intro
(`js/intro.js`, `css/intro.css`) cut to "K-Girl" (`media/k-girl.mp3`, a 50 s clip from 1:20.5 of the song).
The song runs at 132 BPM: its breakdown plays in the dark under the credits, a silhouette teases the looks as it
builds, the music cuts out for "IŞIKLAR · KAMERA · ŞOV!", the chorus drops on the first outfit, and the
Kombini Manifestle title lands sixteen beats later. `js/sound.js` plays it in sync and drives the lights from its
bass. It can be skipped, replayed from the title or from Today, and shows only once per session.

Music: "K-Girl", a free track from Pixabay's music library, used under the Pixabay Content License.
