# MT Duty Roster Automation System

An offline-first Progressive Web App for **34 WG AF – MT Fleet, Air Traffic Services**, built to
replace the manual, paper-based daily duty roster process handled by the Shift IC every morning.

No login. No internet. No backend server. Everything is stored on-device using IndexedDB, so the
app works exactly the same with the phone in flight mode as it does online.

---

## Features

- **One-time roster import** with a **smart paste parser** — paste the roster as a WhatsApp
  forward, an Excel copy-paste, or plain typed text, in almost any date/format layout, and the
  app auto-detects each date and its 5 personnel. You get an editable preview before saving,
  so nothing is committed until you confirm it.
- **Daily duty generation** — pick the date (defaults to today), choose who is OFF, optionally
  add an MT Detail (attached crew), tap the Required Personnel count (3 / 4 / 5), and Generate.
  The app works out **Available → Detail for Duty → Standby** automatically.
- **Share / Copy / Print / Export PDF** for the generated duty order, formatted as a clean,
  professional message ready for the unit WhatsApp group or notice board.
- **History** of every generated duty, searchable by date or name.
- **Settings** for Unit Name, Section, and Shift — shown on every generated duty card.
- **Smart assist**: remembers the last OFF person and last MT Detail, suggests the next OFF by
  rotating through the roster order, and warns if the same person is OFF two days running.
- **Installable PWA** — "Add to Home Screen" on Android turns it into a standalone app icon.
  Works fully offline after first load via a service worker.

---

## Tech Stack

- React 18 + Vite
- Tailwind CSS (military ops-room theme: olive / black / gold)
- React Router (HashRouter — works with zero server config, including as a local file)
- React Hook Form
- IndexedDB (native, via a small hand-written promise wrapper — no extra runtime dependency)
- lucide-react (icons)
- jsPDF + html2canvas (PDF export)

---

## Project Structure

```
mt-duty-roster/
├── public/
│   ├── manifest.webmanifest      # PWA manifest
│   ├── sw.js                     # Service worker (offline caching)
│   └── icons/                    # App icons (192, 512, maskable)
├── src/
│   ├── db/
│   │   └── db.js                 # IndexedDB wrapper (roster / history / settings stores)
│   ├── utils/
│   │   ├── rosterParser.js       # Smart date + personnel detection from pasted text
│   │   ├── dutyLogic.js          # Available / Detail / Standby computation
│   │   ├── dateUtils.js          # Date key <-> display helpers
│   │   ├── whatsapp.js           # Message builder + native share / clipboard
│   │   └── pdfExport.js          # html2canvas -> jsPDF export
│   ├── components/
│   │   ├── Navigation.jsx        # Bottom tab bar
│   │   ├── PageHeader.jsx
│   │   ├── Card.jsx
│   │   ├── Button.jsx
│   │   └── DutyOutput.jsx        # The generated duty card (screen + print + PDF)
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Roster.jsx
│   │   ├── TodaysDuty.jsx
│   │   ├── History.jsx
│   │   └── Settings.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css                 # Tailwind + print stylesheet
├── index.html
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
└── package.json
```

---

## Installation & Running Locally

You'll need [Node.js](https://nodejs.org) 18+ installed.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (with hot reload)
npm run dev
# open the printed http://localhost:5173 URL — or the network URL on your phone
# (make sure your phone and computer are on the same Wi-Fi)

# 3. Build for production
npm run build
# outputs a static site to /dist

# 4. Preview the production build locally
npm run preview
```

### Installing on an Android phone

1. Deploy the contents of `dist/` to any static host (or run `npm run preview -- --host` and
   open the LAN URL from the phone on the same network).
2. Open the URL in Chrome on the phone.
3. Tap the browser menu → **"Add to Home screen"** (or you'll see an automatic install banner).
4. Launch it from the home screen icon — it now behaves like a native app, and works offline.

> Because everything runs and stores data entirely client-side, you can also just host the built
> `dist/` folder as a plain static file bundle (no Node.js server needed in production).

---

## Using the App

### 1. Import the Roster (one-time, repeat only when the roster changes)

Go to **Roster** → paste the roster text into the box → **Detect Dates & Personnel**. Review the
auto-generated preview (each date with its 5 personnel slots are editable text boxes — fix
anything the parser got wrong right there), then **Save Roster**.

By default, saving **merges/updates** into whatever roster is already stored (so re-pasting a
month you've already imported just overwrites those dates). Tick **"Clear existing roster before
saving"** if you want a full reset instead.

### 2. Generate Today's Duty

Go to **Today's Duty**. The date defaults to today. Pick who is **OFF**, optionally add an
**MT Detail**, tap **3 / 4 / 5** for Required Personnel, then **Generate**. Use **Share to
WhatsApp / Copy / Print / Export PDF** on the result.

### 3. History

Every generated duty is saved automatically and searchable from the **History** tab.

### 4. Settings

Update **Unit Name / Section / Shift** — these appear on every generated duty card.

---

## Notes on the Smart Roster Parser

The parser (`src/utils/rosterParser.js`) looks for a date token at the **start** of each line
(e.g. `15 Jul`, `15-Jul-26`, `15/07/2026`, `Jul 15 2026`), which is what naturally distinguishes a
real roster-date line from header/legend lines like `DUTY ROSTER: WEF 15 Jul 26` or
`1) JWO MANOJ – MNJ` (these don't *start* with a date, so they're correctly ignored and listed
under "lines not recognized" in the preview for transparency).

Once a date line is found, personnel codes are collected either from the same line (Excel-style
row paste) or from the following lines (WhatsApp/plain-text block style), up to 5 per date. If a
year is missing from the source text, the "Default year" field is used, with automatic year
roll-over detected if the roster spans December → January.

---

## Data & Privacy

All roster, duty history, and settings data is stored **only on the device**, in the browser's
IndexedDB. Nothing is sent anywhere. Uninstalling the app / clearing site data will remove it.
