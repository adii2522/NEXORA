# NEXORA — 3-Minute Hackathon Demo Script

## 3-Minute Live Demo Flow

### 0:00 – 0:35 | The 5-Second Problem & Solution (Hero)
- **Open `/` on desktop (1280px+).**
- **Say:** *"Today's web apps are rigid—one static layout, one contrast ratio, one motion profile. NEXORA solves PS1 ('Next-Gen Digital Experiences') by letting creators compose digital journeys that adapt in real time to every user's sensory, cognitive, and device needs while verifying accessibility, efficiency, and security live."*
- **Action:** Click **"Try Sensory-Safe Focus Mode"** in the hero to instantly demonstrate WCAG AAA High Contrast, Reduced Motion, and Readable+ spacing.

### 0:35 – 1:25 | Multi-Modal Adaptation & Blueprint Discovery
- **Action:** Scroll to the **Adaptive Experience Engine** toolbar. Switch between **Light / Dark / System**, **Mobile (360px)**, **Tablet (768px)**, and **Desktop (1280px+)** frames.
- **Action:** In **Curated Experience Blueprints**, filter by **Civic & Accessibility** or search `"Transit"`, bookmark a card, and click **"Load in Studio"** on *Aurora Spatial Product Launch*.
- **Highlight:** Notice screen-reader-friendly live region status updates and zero full-page reloads.

### 1:25 – 2:25 | Interactive Experience Studio & Readiness Telemetry
- **Action:** In the **Experience Studio**, add a new **Telemetry Metric Card** block (or reorder blocks with the keyboard-accessible Up/Down buttons).
- **Action:** Click the CTA button inside the **Live Preview Frame** to open the native `<dialog>` modal (`Escape` or `Done` restores focus cleanly).
- **Action:** Point to **Live Experience Readiness** (`TelemetryPanel`) updating Accessibility (WCAG AA/AAA), Efficiency (KB budget), and Security (Zod + XSS check) scores in real time.
- **Action:** Click **"Publish Blueprint to Catalog"** (`POST /api/experiences`) to show loading, validation, and live catalog update.

### 2:25 – 3:00 | Hardened Audience Pulse & Verification
- **Action:** In **Audience Pulse**, click **"Submit Audience Pulse"** empty first to show post-interaction validation focusing the first invalid field cleanly. Then enter valid details and submit (`POST /api/feedback`) to watch the live poll percentages and stream update.
- **Close:** *"Every input is Zod-validated client and server, sanitized against XSS, rate-limited, CSP-hardened, and verified with Vitest, ESLint, and production Next.js build."*

---

## 5 Judging Talking Points (Mapped to AI Evaluator Criteria)

1. **Code Quality:** Strict TypeScript (`strict: true`, `noUncheckedIndexedAccess`), clean layered architecture (`app/`, `components/ui/`, `components/features/`, `lib/`, `hooks/`, `types/`, `data/`), zero `any`, zero dead code, ESLint + Prettier clean.
2. **Security:** Shared Zod schemas validate both client forms and Next.js API route handlers (`400` structured errors), custom sanitization strips HTML/scriptable URIs with zero `dangerouslySetInnerHTML`, sliding-window rate limiter guards `POST` routes (`429`), honeypot blocks bots, and `next.config.ts` + `netlify.toml` enforce strict CSP and `X-Frame-Options: DENY`.
3. **Efficiency:** Server Component root (`page.tsx`), `next/font/google`, local SVG via `next/image`, dynamic import (`next/dynamic`) for `TelemetryPanel`, minimal dependencies, and zero external paid APIs so the demo runs offline and on Netlify edge/serverless.
4. **Testing:** Comprehensive Vitest + React Testing Library suite covering sanitization, Zod schemas, sliding-window rate limiting, readiness evaluation, API route integration (`GET/POST`), and keyboard/ARIA component interactions.
5. **Accessibility (WCAG 2.1 AA/AAA):** Semantic landmarks (`header`, `nav`, `main`, `search`, `footer`), skip-to-content link, native `<dialog>` (`showModal()`), `light-dark()` + `<meta name="color-scheme">` FOUC-free theming, AAA contrast mode, `prefers-reduced-motion`, 44px+ touch targets, and post-interaction validation synced with `aria-invalid` and a polite `aria-live` region.
