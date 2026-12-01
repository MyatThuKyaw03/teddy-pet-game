# Ko Ko Bear's Cozy Room 🧸

A mobile-first pastel virtual teddy bear web app and installable iOS Progressive Web App (PWA) built with **Vite**, **React**, and **Tailwind CSS**, deployable as a static-only app on **Cloudflare Workers Static Assets**.

## Features

- **Cozy Illustrated Pet Room**: Pastel bedroom scene with day/night lamp toggle, subtle idle breathing animations, soft floor shadow, and touch-friendly tap/rub petting with floating heart particles.
- **Pet Care & Offline Persistence**: Tracks **Hunger**, **Happiness**, **Energy**, and **Honey Coins** in `localStorage` with realistic elapsed-time decay (floored at 15 so your bear never dies—just looks sleepy or asks for a snack).
- **Snack Tray**: Feed Ko Ko Bear Strawberry Cake, Boba Tea, Honey Toast, or Ice Cream with bounce/chomp reactions.
- **Wardrobe & Custom DIY Shirt Studio**:
  - 4 percentage-anchored SVG accessory layers (**Head**, **Eyewear**, **Neck/Chest**, **Outfit/Shirt**) that stay aligned across screen sizes and animations.
  - Built-in touch-friendly HTML5 Canvas **DIY Shirt Designer** with pastel tee colors, brush, eraser, vector stamp stickers, and text stamps—save up to 5 custom PNG tees in `localStorage`.
- **Bear-Uno (1v1 Card Game)**: Standard 2-player Uno-style game directly against your outfitted bear with 0.8s AI thinking turns, animated bear reactions, Wild color picker, floating `UNO!` button + 2-card penalty, and Honey Coin rewards.
- **Installable iOS PWA & Cozy Audio**: Standalone portrait manifest, Dynamic Island & home indicator safe-area padding, double-tap zoom prevention, and zero-asset Web Audio API sound effects with a mute toggle.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL shown by Vite (for mobile preview in DevTools, use `390×844`).

## Customization

- **Names, Snacks & Speech Bubbles**: Edit `src/data/messages.js` (`PET_CONFIG`, `SNACKS`, and `MESSAGES`).
- **Wardrobe Items & Prices**: Edit `src/data/wardrobe.js` and `src/components/WardrobeSVGs.jsx`.
- **Regenerate Sprite & Icons**: Place a raw source image named `bear-raw.jpg` in the project root and run:
  ```bash
  npm run prep-images
  ```
  Requires Python 3 with Pillow (`pip install pillow`). Outputs `public/assets/bear.png`, `public/icons/icon-512.png`, and `public/icons/apple-touch-icon.png`.

## Build & Deploy (Cloudflare Workers Static Assets)

```bash
npm run build
npm run deploy
```

> Make sure you are signed in to Cloudflare Wrangler (`npx wrangler login`) before deploying.

## Install on iPhone (iOS PWA)

1. Open your deployed HTTPS URL in **Safari** on iPhone.
2. Tap **Share** → **Add to Home Screen** → **Add**.
3. Launch directly from the Home Screen in full-screen standalone mode.
