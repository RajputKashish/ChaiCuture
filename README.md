# Chai Culture — Coming Soon Landing Page

Royal-themed “Coming Soon” landing page for **Chai Culture** (premium instant chai premix).

## Design choices (2–3 sentences)

The UI uses **warm, royal tones** (deep browns, creams, and gold accents) with subtle ornament textures and a glassy card to evoke a premium “royal household” feel without looking heavy. Typography pairs a classic serif headline with clean sans-serif body text for elegance and readability. A countdown + gold CTA create clear focus while keeping the layout minimal and mobile-first.

## Features

- **Logo + tagline + brand description**
- **Launching Soon** badge + live **countdown**
- **Email signup** with validation + success state (demo stores emails in `localStorage`)
- **Social icons**
- **Mobile responsive** layout

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Swap in the real logo

Replace `src/assets/chai-culture-logo.svg` with the provided logo and keep the same filename (or update the import in `src/App.tsx`).

## Deploy (Netlify)

1. Push this repo to GitHub.
2. Create a new site on Netlify → “Import from Git”.
3. **Build command**: `npm run build`
4. **Publish directory**: `dist`

## Deploy (Vercel)

1. Push this repo to GitHub.
2. Import project in Vercel.
3. Framework preset: **Vite**
4. Build output: `dist`
