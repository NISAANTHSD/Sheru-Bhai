# Sheru Bhai · World's No. 1

> *"Tadban tadban… arban kharban, trillion trillion dollar!"*

The over-the-top portfolio of **Sheru Bhai**, the World's No. 1 Trillionaire: a white lion in a white suit, drawn in thousands of glowing dots that follow your every move.

![Sheru Bhai, World's No. 1](public/og-image.jpg)

**Live site: [sheru-bhai-two.vercel.app](https://sheru-bhai-two.vercel.app)** · Instagram: [@sheruuubhaaai](https://www.instagram.com/sheruuubhaaai)

## Highlights

- **Dot portrait that comes alive.** The dots burst out of the loading ring and assemble into Sheru Bhai. His head turns to follow your cursor (or your finger on a phone), his paw waves, and the dots scatter when you sweep through them.
- **Reveal.** One click wipes the dots away to show the real photo.
- **Gold everything.** The chain, rings and watch sparkle, and light glints across the sunglasses.
- **Sunglasses peek.** Hover over (or tap) his face and he lowers his shades to look right at you.
- **The famous dialogue.** It types itself out, and gold coins rain down on *"trillion trillion dollar!"* Click it to make it rain again.
- **Live stock ticker** of the Sheru empire across the top.
- **"How rich is Sheru Bhai?"** Enter your monthly salary and find out how fast he earns it.
- **Trophy cabinet** of 3D cards that tilt under the mouse.
- **A secret.** Type `tadban` anywhere on the page.

## Run it locally

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

To build the production version into `dist/`:

```bash
npm run build
```

## Make it your own

Almost everything lives in [`src/config.js`](src/config.js): the name, the big headline word, the dialogue, net worth, companies, milestones, trophies, ticker and social links.

- **Portrait:** replace `public/sheru.png`. A cut-out PNG with a transparent background works best. If you change it, update `head`, `paw` and `lenses` in the config so the head turn, wave and glint line up.
- **Share preview (WhatsApp, Instagram…):** set `VITE_SITE_URL` in [`.env`](.env) to the live address of the site, then rebuild.
- **Tab icon and share image:** `public/favicon-*.png`, `public/apple-touch-icon.png` and `public/og-image.jpg`.

## Built with

React 18 and Vite, with every animation drawn by hand on an HTML canvas. There are no animation libraries.

---

All characters, companies, awards and numbers are fictional and just for fun.
