# Pelagos — Interactive 3D Ocean Exploration & Marine Research Platform

Pelagos (working codename `OCEANX`) is an interactive, scientifically grounded 3D ocean exploration platform built with **React 19, TypeScript, Vite, Tailwind CSS v4, Three.js, GSAP, Recharts, Zod, and Vitest**.

It brings together a global 3D ocean navigation globe, five physically informed 3D underwater ecosystems, procedural marine wildlife with species-specific kinematics, marine biodiversity lookup via live public scientific APIs (**OBIS**, **GBIF**, **Open-Meteo Marine**), verified expedition timelines, bathymetric visualizations, and clean service boundaries ready for **Supabase** or **Firebase** and **Cloudflare R2** when you are ready to connect hosted infrastructure.

---

## Key Features

1. **Interactive 3D Global Ocean Globe (`src/scene/globe/GlobeEngine.ts`)**
   - Procedural bathymetric & continental globe with Fresnel atmosphere rim lighting, damped orbital camera fly-to, ocean current arcs (Gulf Stream, Kuroshio, Humboldt, Antarctic Circumpolar), and clickable marine location pins.
   - Filter by ocean basin (`Pacific`, `Atlantic`, `Indian`, `Southern`, `Arctic`), inspect depth/temperature metrics, and descend directly into the corresponding 3D underwater biome.
2. **Five Physically Informed 3D Underwater Ecosystems (`src/scene/underwater/UnderwaterEngine.ts`)**
   - `coral-reef` (Epipelagic), `kelp-forest` (Temperate Shelf), `open-ocean` (Pelagic Blue Water), `polar-ocean` (Sub-ice Polar Waters), and `deep-sea` (Bathypelagic & Hydrothermal Vents).
   - Beer-Lambert differential RGB light attenuation (`src/scene/core/depthPhysics.ts`), depth-calibrated exponential fog, GLSL sunlight caustics, volumetric light shafts, suspended marine snow particles, hydrothermal vent plumes, and terrain-aware floor clamping (`groundHeightAt`).
   - Free-explore navigation using `W/A/S/D` or Arrow keys, `Space`/`Shift` vertical buoyancy, mouse drag orbit, mobile touch D-pad, depth scrubber, scientific POI inspection, collapsible bottom dock (`H`), and explicit-opt-in Web Audio hydrophone synthesis (`src/utils/audioEngine.ts`).
3. **Procedural 3D Marine Animals & Species Discovery (`src/scene/animals/animalFactory.ts`, `src/features/marine-life/SpeciesView.tsx`)**
   - 17 marine taxa with full scientific taxonomy, IUCN Red List status, depth envelopes, biomechanics notes, interactive 3D locomotion turntable (`SpeciesViewerEngine.ts`), and on-demand live occurrence & taxonomic verification against **OBIS** (`api.obis.org`) and **GBIF** (`api.gbif.org`).
4. **Scientific Expeditions, Discovery Center & Conservation (`src/features/research/ResearchHubView.tsx`)**
   - Verified expedition timelines (Challenger 1872–1876, Trieste 1960, Galápagos Rift Vent Discovery 1977, MBARI Monterey Canyon, Tara Oceans, Nautilus Pacific Mapping), SVG locator map, GSAP chapter transitions (respecting `prefers-reduced-motion` and instant skip), and authoritative agency references.
5. **Ocean Data & Bathymetry Center (`src/features/ocean-data/OceanDataView.tsx`)**
   - Interactive 0–10,935 m cross-section profile, Recharts temperature/pressure/light charts, live keyless **Open-Meteo Marine** sea-surface condition queries (`marine-api.open-meteo.com`), and strict provenance labels separating live API data, reference datasets, and illustrative demonstration series.
6. **Backend-Ready Service Architecture & Local-First Researcher Vault**
   - Clean interfaces (`IAuthService`, `IDatabaseService`, `IStorageService`, `ISearchService`) backed by a working local-first browser implementation (`localStorage`) with honest security notices.
   - Includes production-ready schemas and security policies in `docs/supabase-schema.sql` and `docs/firestore.rules`, plus MIME/extension/size validation (`validateMediaUpload`) in `src/services/storage/storageService.ts`.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Frontend & UI | React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React |
| 3D Graphics | Three.js (`WebGLRenderer`, `RoomEnvironment`, custom GLSL `onBeforeCompile` shaders, `InstancedMesh`) |
| Motion & Charts | GSAP, Recharts |
| Validation & Testing | Zod, Vitest, jsdom |
| Live Keyless APIs | OBIS v3 (`api.obis.org`), GBIF v1 (`api.gbif.org`), Open-Meteo Marine (`marine-api.open-meteo.com`) |
| Future Backend Targets | Supabase (Postgres + RLS + Auth + Storage) or Firebase (Firestore + Auth + Storage), Cloudflare R2 |

---

## Project Structure

```text
├── docs/
│   ├── firestore.rules            # Production Firestore security rules (RBAC + owner scoping)
│   └── supabase-schema.sql        # PostgreSQL tables, RLS policies, and Storage bucket setup
├── public/
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── app/
│   │   ├── config/brand.config.ts # Centralized branding ("Pelagos") & 3D quality presets
│   │   └── providers/PlatformContext.tsx
│   ├── components/
│   │   ├── feedback/ErrorBoundary.tsx
│   │   ├── layout/                # TopNavbar (3-zone header), Footer
│   │   ├── overlays/SearchModal.tsx
│   │   └── ui/SpeciesIllustration.tsx
│   ├── data/                      # Compiled scientific datasets & provenance metadata
│   ├── features/
│   │   ├── about/AboutArchitectureView.tsx
│   │   ├── exploration/UnderwaterExploreView.tsx
│   │   ├── globe/GlobalExploreView.tsx
│   │   ├── marine-life/SpeciesView.tsx
│   │   ├── ocean-data/OceanDataView.tsx
│   │   ├── profile/ResearcherVaultView.tsx
│   │   └── research/ResearchHubView.tsx
│   ├── scene/
│   │   ├── animals/animalFactory.ts
│   │   ├── core/                  # rendererFactory, depthPhysics, proceduralTextures
│   │   ├── globe/GlobeEngine.ts
│   │   ├── species/SpeciesViewerEngine.ts
│   │   └── underwater/UnderwaterEngine.ts
│   ├── services/
│   │   ├── api/scientificApis.ts  # Zod-validated OBIS, GBIF, Open-Meteo Marine clients
│   │   ├── auth/authService.ts
│   │   ├── database/databaseService.ts
│   │   ├── search/searchService.ts
│   │   └── storage/storageService.ts
│   ├── types/ocean.ts
│   ├── utils/audioEngine.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── tests/                         # Vitest unit & integration suites
├── .env.example
├── .prettierrc
├── LICENSE
├── netlify.toml
├── package.json
├── vercel.json
└── vitest.config.ts
```

---

## Local Setup (Windows / macOS / Linux & VS Code)

### Prerequisites
- **Node.js 20+** and **npm 10+** (verified in PowerShell or bash via `node -v` and `npm -v`)
- **Visual Studio Code** (recommended extensions: ESLint, Prettier, Tailwind CSS IntelliSense)
- A modern browser with **WebGL2** enabled

### Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Optional environment configuration:**
   Copy `.env.example` to `.env.local` if you plan to wire optional backend adapters:
   ```powershell
   # Windows PowerShell
   Copy-Item .env.example .env.local
   ```
   ```bash
   # macOS / Linux
   cp .env.example .env.local
   ```
   > Without `.env.local`, Pelagos runs immediately in **Local-First Mode** with full 3D exploration and live keyless OBIS/GBIF/Open-Meteo Marine queries.
3. **Start the development server on port 3000:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.
4. **Run TypeScript checks, unit tests, and production build:**
   ```bash
   npm run lint
   npm test
   npm run build
   ```

---

## Connecting Real Backend Services (Optional)

By default, authentication, bookmarks, dive logs, and media staging operate locally in `localStorage` and are explicitly labeled as local demonstration persistence (not production security).

- **Supabase (PostgreSQL + Auth + Storage):**
  1. Create a Supabase project and run `docs/supabase-schema.sql` in the SQL Editor.
  2. Set `VITE_BACKEND_PROVIDER=supabase`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY` in `.env.local`.
  3. Implement Supabase adapters fulfilling `IAuthService`, `IDatabaseService`, and `IStorageService`.
- **Firebase (Auth + Firestore + Storage):**
  1. Create a Firebase project and deploy `docs/firestore.rules`.
  2. Populate the `VITE_FIREBASE_*` keys from `.env.example` in `.env.local`.
- **Private / Server-Only Credentials:**
  Keep `SUPABASE_SERVICE_ROLE_KEY`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and `GEMINI_API_KEY` strictly on a server or edge function—never expose them with a `VITE_` prefix.

---

## Deployment

Pelagos builds to a static SPA bundle in `dist/`:

- **Vercel:** Includes `vercel.json` with SPA rewrites, immutable asset caching, and security headers (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`). Connect the repository in Vercel and deploy with `npm run build` (`dist`).
- **Netlify:** Includes `netlify.toml` with matching SPA redirects and headers. Connect the repository in Netlify with build command `npm run build` and publish directory `dist`.

---

## Honest Scope, Scientific Attributions & Known Limitations

- **Procedural 3D Specimens & Globe:** Marine animals (`animalFactory.ts`) and Earth's topography (`proceduralTextures.ts`) are generated procedurally in Three.js for fast startup without multi-megabyte external binary downloads. They are scientific educational models rather than high-polygon laser/CT photogrammetric scans.
- **Data Provenance:** Live queries use **OBIS** (`api.obis.org`), **GBIF** (`api.gbif.org`), and **Open-Meteo Marine** (`marine-api.open-meteo.com`). Compiled ocean metrics and expedition milestones are sourced from NOAA, NASA Earth Observatory, MBARI, Schmidt Ocean Institute, IUCN Red List, and Census of Marine Life. Illustrative curves (such as the long-term anomaly chart) are explicitly badged as demonstration series.
- **No Unwired Paid APIs:** No server-side LLM calls or paid external telemetry services are executed unless explicitly configured by the operator.

---

## License

Released under the [MIT License](./LICENSE).
