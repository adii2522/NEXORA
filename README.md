# NEXORA — Adaptive Next-Gen Digital Experience Studio

> **Take Off With GenXCode — Day 2 Hackathon (PS1: Next-Gen Digital Experiences)**
> Built as a production-ready, zero-dependency-key, WCAG 2.1 AA/AAA compliant Next.js App Router application.
>
> - **Live Production App:** https://nexorabyaditya.netlify.app
> - **GitHub Repository:** https://github.com/adii2522/NEXORA

## 1. Overview & 5-Second Value Proposition

Static websites force diverse users onto rigid layouts, fixed contrast ratios, and uncontrolled motion. **NEXORA** solves this by delivering an **Adaptive Digital Experience Studio** where teams and users can compose modular interactive journeys, dynamically adapt sensory/visual modes in real time, inspect deterministic Accessibility + Performance + Security readiness scores, and publish validated blueprints.

---

## 2. PS1 Requirements & Feature Mapping

> **Assumptions (explicitly stated):**
> - **PS1 Scope:** Because only the problem title *"Next-Gen Digital Experiences"* was listed on Page 1 of the brief, PS1 is mapped to delivering an adaptive, multi-modal, accessible, secure, and high-performance interactive experience platform.
> - **6th Judging Criterion:** Assumed to be **UX, Design & Product Completeness** alongside Code Quality, Security, Efficiency, Testing, and Accessibility.
> - **Existing Context:** Workspace was empty; NEXORA is built fresh from scratch.

| Req ID | Explicit Requirement | NEXORA Concrete Feature | Implementation Modules |
| :--- | :--- | :--- | :--- |
| **R1** | Communicate problem & solution in < 5s | Hero banner with problem/solution framing, SVG preview (`next/image`), and 1-click Sensory-Safe Focus preset | `src/components/features/HeroSection.tsx`, `public/nexora-hero.svg` |
| **R2** | Adaptive multi-modal digital experience | Live Adaptive Experience Engine switching Theme (System/Light/Dark), Contrast (AA/AAA), Motion (Fluid/Reduced), Typography (Compact/Readable+), and Viewport (360px/768px/1280px+) | `src/hooks/useAdaptiveExperience.tsx`, `src/components/features/AdaptiveToolbar.tsx` |
| **R3** | Core interactive experience creation flow | Experience Studio & Block Composer to create/edit/reorder/remove Narrative, Telemetry, Pulse Poll, and Action CTA blocks with live responsive preview | `src/components/features/ExperienceStudio.tsx`, `src/components/features/StudioPreviewCanvas.tsx` |
| **R4** | Real-time quality & readiness telemetry | Deterministic evaluator computing Accessibility (WCAG AA/AAA), Efficiency (DOM/KB budget), and Security (Zod + XSS check) scores | `src/lib/telemetry.ts`, `src/components/features/TelemetryPanel.tsx` |
| **R5** | Browse, search, filter & remix experiences | Blueprint Gallery using `<search>` landmark, category chips, `localStorage` bookmarks, and 1-click "Load in Studio" | `src/components/features/BlueprintGallery.tsx`, `src/data/blueprints.ts` |
| **R6** | Validated full-stack persistence & security | `GET/POST /api/experiences`, `GET/POST /api/feedback`, `GET /api/health` with Zod validation, sanitization, sliding-window rate limiting, and CSP headers | `src/app/api/*`, `src/lib/validation.ts`, `src/lib/sanitize.ts`, `src/lib/rate-limit.ts`, `next.config.ts`, `netlify.toml` |
| **R7** | Complete async UX & accessibility states | Loading skeletons, empty states, recoverable error banners, success notices, native `<dialog>`, and centralized polite `aria-live` announcer | `src/components/ui/StateNotice.tsx`, `src/components/ui/ModalDialog.tsx`, `src/components/ui/LiveRegion.tsx`, `src/components/features/PulseFeedbackForm.tsx` |

---

## 3. Functional & Non-Functional Requirements

### Functional Requirements
1. **Adaptive Preference Engine:** Persist theme (`system`/`light`/`dark`) via `<meta name="color-scheme">` + `localStorage` without FOUC, and toggle Contrast (`AA`/`AAA`), Motion (`system`/`reduced`), Typography (`standard`/`readable`), and Preview Viewport (`360px`/`768px`/`1280px+`).
2. **Blueprint Discovery:** Search by keyword and filter by category (`Spatial Web`, `Adaptive Learning`, `Zero-Friction Commerce`, `Civic & Accessibility`) via `GET /api/experiences`.
3. **Interactive Composition:** Add up to 8 modular blocks, reorder blocks with keyboard-accessible Up/Down controls, preview live CTA native `<dialog>` modals, and publish validated blueprints via `POST /api/experiences`.
4. **Audience Pulse Feedback:** Submit star rating, optional poll preference, and sanitized observation comments via `POST /api/feedback`.

### Non-Functional Requirements & Validation Rules
- **Security:** Client & server Zod schema validation (`src/lib/validation.ts`), HTML/script/URI stripping (`src/lib/sanitize.ts`), sliding-window rate limiter (`src/lib/rate-limit.ts`), honeypot anti-spam field, strict CSP + `X-Frame-Options: DENY` + `X-Content-Type-Options: nosniff`. Zero secrets in repo.
- **Efficiency:** Next.js App Router with Server Component initial render, `next/font/google`, `next/image` with local SVG, dynamic import (`next/dynamic`) for `TelemetryPanel`, zero heavy UI bloat.
- **Accessibility (WCAG 2.1 AA/AAA):** Semantic landmarks (`header`, `nav`, `main`, `search`, `footer`), single `<h1>`, skip-to-content link, post-interaction validation errors (`aria-invalid` + `aria-describedby` + focus-first-invalid), 44px+ touch targets, `prefers-reduced-motion`, and `forced-colors` support.

---

## 4. Tech Stack & Architecture

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 + CSS custom properties (`light-dark()` with `@media (prefers-color-scheme: dark)` fallback)
- **Motion & Icons:** Framer Motion (`<MotionConfig reducedMotion>`) + `lucide-react`
- **Validation:** Zod v4 (client + server)
- **Testing:** Vitest + React Testing Library + `@testing-library/user-event`

```text
src/
├── app/
│   ├── api/
│   │   ├── experiences/route.ts   # GET/POST validated blueprint endpoints
│   │   ├── feedback/route.ts      # GET/POST validated audience pulse endpoints
│   │   └── health/route.ts        # Readiness health probe
│   ├── globals.css                # Design tokens, WCAG AAA mode, reduced-motion, focus rings
│   ├── layout.tsx                 # Fonts, color-scheme FOUC guard, skip link, provider
│   └── page.tsx                   # Server Component seeding initial blueprints
├── components/
│   ├── ui/                        # Button, Card, Badge, Input, Textarea, Select, ModalDialog, LiveRegion, StateNotice, ThemeToggle
│   └── features/                  # Navbar, HeroSection, AdaptiveToolbar, BlueprintGallery, ExperienceStudio, StudioPreviewCanvas, TelemetryPanel, PulseFeedbackForm, NexoraWorkspace, Footer
├── data/blueprints.ts             # Curated blueprints + ephemeral in-memory store
├── hooks/                         # useAdaptiveExperience, useAsyncState
├── lib/                           # validation, sanitize, rate-limit, request-guard, telemetry, cn
├── types/experience.ts            # Strict domain interfaces
└── tests/                         # Unit, API route, and RTL accessibility tests
.github/workflows/ci.yml           # GitHub Actions CI (format, typecheck, lint, test, build)
```

---

## 5. Screenshots Placeholder

- `[Screenshot 1: Hero & Adaptive Experience Engine (Light & Dark AAA)]`
- `[Screenshot 2: Interactive Experience Studio & 360px Mobile Viewport Preview]`
- `[Screenshot 3: Live Readiness Telemetry & Audience Pulse Validation]`

---

## 6. Local Setup & Verification Commands

```bash
# 1. Install dependencies
npm install

# 2. Optional local env overrides (no API keys needed)
cp .env.example .env.local

# 3. Run development server
npm run dev

# 4. Run full verification suite
npm run typecheck
npm run lint
npm test
npm run build
```

---

## 7. Deployment (Netlify)

Node.js is pinned to `20` via `.nvmrc` and `netlify.toml` (with `@netlify/plugin-nextjs` and security headers).

### Option A: GitHub → Netlify
1. Push this repository to GitHub.
2. In Netlify Dashboard, click **Add new site → Import an existing project**.
3. Select your GitHub repo. Netlify automatically reads `netlify.toml` (`npm run build`, publish `.next`, Node `20`, `@netlify/plugin-nextjs`).
4. Click **Deploy site** — no environment secrets required.

### Option B: Netlify CLI
```bash
npm install -g netlify-cli
netlify login
netlify init
netlify deploy --build --prod
```

---

## 8. Demo Script

See [DEMO.md](./DEMO.md) for the complete 3-minute hackathon pitch script and 5 criterion-mapped talking points.

## License

MIT — see [LICENSE](./LICENSE).
