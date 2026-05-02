# BikeCraft 🚵 — 3D Bike Configurator

A full-stack web app to build and customise your dream bike in 3D, with live pricing from Amazon UK and Chain Reaction Cycles.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up Firebase (see below)
cp .env.example .env
# Fill in your Firebase credentials

# 3. Run dev server
npm run dev
# → http://localhost:5173
```

## Firebase Setup (Required)

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → Create project
2. **Authentication** → Sign-in method → Enable **Google**
3. **Firestore Database** → Create database → Start in test mode
4. **Project Settings** → Your apps → Add web app → Copy config
5. Paste config values into `.env`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

6. **Authentication** → Settings → Authorised domains → Add `localhost`

## Deploy

```bash
npm run build
# Then deploy dist/ to Vercel, Netlify or Firebase Hosting

# Vercel (easiest):
npx vercel --prod

# Firebase Hosting:
npx firebase deploy --only hosting
```

## Features

- 🔐 Google Sign-in via Firebase Auth
- 🚲 6 brands, 20+ models (Trek, Carrera, Giant, Specialized, Cannondale, Scott)
- 🎨 Procedural 3D bike model — click any part to customise
- 🛒 Amazon UK + Chain Reaction Cycles product search links
- ⭐ Star ratings and pricing on every part
- 💾 Save builds to Firebase Firestore
- 🏁 "My Garage" — view, edit and delete saved builds
- 📊 Live price total with upgrade breakdown

## Project Structure

```
bikecraft/
├── index.html
├── vite.config.js
├── tailwind.config.js
├── .env.example          ← copy to .env
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles/globals.css
    ├── lib/
    │   ├── firebase.js   ← configure this
    │   └── store.js      ← Zustand state
    ├── data/
    │   └── bikeParts.js  ← all 25 parts + brands + models
    ├── pages/
    │   ├── LandingPage.jsx
    │   ├── BrandSelectPage.jsx
    │   ├── ConfiguratorPage.jsx
    │   └── SavedBuildsPage.jsx
    └── components/
        ├── BikeModel.jsx
        ├── Navbar.jsx
        ├── PartPanel.jsx
        ├── PartsList.jsx
        ├── PriceSummary.jsx
        └── SaveBuildModal.jsx
```

## Tech Stack

| Package | Purpose |
|---------|---------|
| React 18 + Vite | App framework |
| Three.js + React Three Fiber | 3D rendering |
| @react-three/drei | OrbitControls, Html overlays |
| Firebase | Auth + Firestore |
| Zustand | Global state |
| Framer Motion | Animations |
| Tailwind CSS | Styling |
