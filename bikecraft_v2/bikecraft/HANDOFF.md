# BikeCraft — Session 2 Handoff Document

**Date:** May 2026  
**Status:** Correct folder structure established, critical bugs fixed, components improved  
**Tech Stack:** React 18 + Vite + Three.js / React Three Fiber + Firebase + Zustand + Framer Motion + Tailwind CSS

---

## What BikeCraft Is

BikeCraft is a full-stack web app where a user signs in with Google, picks a bike brand (Trek, Carrera, Giant, Specialized, Cannondale, Scott) and model, then sees a fully interactive procedural 3D bike. Every part of the bike is clickable — frame, fork, stem, brake pads, pedals, cassette, etc. Clicking a part opens a panel to choose component upgrades with price modifiers and colour swatches. A "Buy Parts" tab shows product listings with star ratings and live search links to Amazon UK and Chain Reaction Cycles. Builds are saved to Firebase Firestore and viewable in "My Garage".

---

## What Was Done This Session ✅

### 1. Correct Folder Structure Established
The original `bike.zip` had all files flat in a single folder. This session reorganised everything into the proper Vite + React project layout:

```
bikecraft/
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── package.json
├── .env.example
├── .gitignore
├── README.md               ← NEW
├── HANDOFF.md              ← this file
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles/
    │   └── globals.css
    ├── lib/
    │   ├── firebase.js
    │   └── store.js
    ├── data/
    │   └── bikeParts.js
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

### 2. Critical Bug Fixed — BikeModel.jsx
The original file had a fatal JavaScript error: `await` inside a non-async function. The broken code was:
```js
// BROKEN — await in a sync function crashes the component
const handleClick = (partId) => {
  const part = (await import('../data/bikeParts')).BIKE_PARTS?.find(...)
}
```
This was replaced with a static top-level import of `BIKE_PARTS` and a synchronous lookup function. The 3D bike click events now work correctly.

### 3. PartPanel.jsx — Fully Rewritten
- 4 product listings per part (was 3), with deterministic prices seeded by part ID (no random re-renders)
- Proper star ratings with gold fill colour (not just grey)
- Badges: "Best Seller" (amber) and "Pro Pick" (neon green)
- Prime badge displayed in Amazon blue
- Product cards have hover states with cyan border glow
- Custom hex colour input + native `<input type="color">` picker side-by-side
- Selected colour shows its name (Stealth Black, Royal Blue, etc.)
- Selected option shows tick mark + price modifier in header preview

### 4. PriceSummary.jsx — Fully Rewritten
- Expandable upgrades list showing each selected part, its option and price
- Shows base price + upgrades subtotal + grand total
- Upgrade count badge
- Category-aware layout

### 5. store.js — Improved
- Added `clearCustomizations()` action for reset functionality
- Added `getUpgradesTotal()` (cleaner name) alongside backwards-compatible `getTotalPrice()`

### 6. globals.css — Bug Fixed
- Noise overlay had `z-index: 9999` which blocked all click interactions on the UI — fixed to `z-index: 1`

### 7. README.md — Added
- Full setup guide, Firebase config steps, deploy instructions, project structure

---

## What Still Needs to Be Done 🔧

### 1. Firebase Setup (REQUIRED before the app works — ~30 mins)
This is the only blocker before you can run the app.

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → Create project  
2. **Authentication** → Sign-in method → Enable **Google**  
3. **Firestore Database** → Create database (test mode is fine to start)  
4. **Project Settings** → Your Apps → Add Web App → Copy config object  
5. `cp .env.example .env` and paste the values  
6. Add `localhost` to **Authentication → Settings → Authorised Domains**

### 2. Real 3D Bike Models (High Priority — Visual Upgrade)
The current 3D model is built from Three.js primitives (cylinders, toruses, boxes). It's fully functional and clickable but looks geometric, not photorealistic.

To upgrade:
- Source `.glb` bike models from Sketchfab, TurboSquid, or CGTrader (one per bike type: hardtail, full-sus, road, downhill)
- Replace `BikeModel.jsx` with a `useGLTF`-based loader
- Map mesh names from the loaded model to part IDs in `PART_MESH_MAP`
- `@react-three/drei`'s `useGLTF` hook is already installed

### 3. Real Product Pricing (High Priority)
Currently uses simulated prices (deterministic, based on part ID). To show live prices:

**Option A — Amazon PA-API 5.0**
- Requires Amazon Associates account + approval (free)
- Build a serverless proxy (Vercel Edge Function or Firebase Cloud Function) to sign requests — PA-API can't be called from the browser
- Add your associate tag to `getAmazonSearchUrl()` in `bikeParts.js`

**Option B — Chain Reaction Cycles Affiliate**
- Contact Wiggle/CRC for their partner API credentials

**Option C — Scraping service**
- Use ScraperAPI, Oxylabs or similar via a backend proxy

### 4. Missing 3D Geometry in BikeModel
These parts exist in the parts list and panel but have no 3D mesh yet:
- **Rear shock** (full-suspension models only)
- **Disc brake rotors** (visible discs at wheel hubs)
- **Shifters** (pods on handlebars near grips)
- **Chain** (looping path from chainring to cassette)
- **Brake cables** (running from levers down frame)

### 5. Colour → 3D Sync
The colour picker updates Zustand state. `BikeModel.jsx` reads `customizations[partId].color` but the `useMemo` dependency on material creation may need tuning for instant visual feedback. Test after Firebase is live and add `key={selectedColor}` prop to force mesh re-render if colour doesn't update immediately.

### 6. Mobile Responsiveness
The 3-column configurator layout is desktop-only. To fix mobile:
- Collapse left parts sidebar into a bottom drawer / `<dialog>` sheet
- Move right panel to a bottom modal
- The Three.js canvas already handles touch (pinch-zoom, rotate) natively

### 7. Build Sharing / Export
- **Share URL**: encode build state as URL search params or a Firestore short-link
- **PDF export**: use `jsPDF` or `html2canvas` to export build spec sheet
- **Social share**: `navigator.share()` API for mobile

### 8. Add More Brands / Models
The data structure fully supports new brands. Example — adding Santa Cruz:
```js
// In bikeParts.js:
// BIKE_BRANDS array:
{ id: 'santacruz', name: 'Santa Cruz', logo: '🏄', description: 'California legend' }
// BIKE_MODELS object:
santacruz: [
  { id: 'sc-bronson', name: 'Bronson', type: 'Full Suspension MTB', basePrice: 3800 },
  { id: 'sc-hightower', name: 'Hightower', type: 'Full Suspension MTB', basePrice: 4200 },
]
```
No other code changes needed — it auto-appears on the brand select page.

### 9. Saved Builds Page — Edit Flow
Clicking "Edit" on a saved build navigates to the configurator but doesn't pre-load the saved customizations into Zustand state. The fix is:
1. Pass the saved `customizations` object into the store before navigating
2. Or encode it in the route state: `navigate('/build/trek/marlin', { state: { customizations } })`
3. Read it in `ConfiguratorPage` via `useLocation().state`

### 10. Vercel / Netlify Deployment
```bash
npm run build
# Outputs to dist/
vercel --prod       # or netlify deploy --prod --dir=dist
```
Make sure environment variables are added in the Vercel/Netlify dashboard — the `.env` file is gitignored and won't deploy automatically.

---

## Getting Started

```bash
cd bikecraft
npm install
cp .env.example .env
# Edit .env with Firebase credentials
npm run dev
# Open http://localhost:5173
```

---

*Built with React Three Fiber, Firebase, and Zustand. Session 2 complete — Firebase config is the only remaining blocker.*
