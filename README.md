<div align="center">

# TENG.

### **THINK. BUILD. INNOVATE.**

A futuristic, interactive 3D personal developer portfolio built with Next.js App Router, TypeScript, Three.js / React Three Fiber, GSAP ScrollTrigger, Framer Motion, and Lenis.

[![Next.js](https://img.shields.io/badge/Next.js-14.2.5-05070B?style=for-the-badge&logo=next.js&logoColor=F5F7FF)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-1677FF?style=for-the-badge&logo=typescript&logoColor=F5F7FF)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-0.168-00D9FF?style=for-the-badge&logo=three.js&logoColor=05070B)](https://threejs.org/)
[![GSAP](https://img.shields.io/badge/GSAP-3.12.5-855CFF?style=for-the-badge)](https://gsap.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.1-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=F5F7FF)](https://tailwindcss.com/)

[Repository](https://github.com/Teng-Prime/TENG) · [GitHub Profile](https://github.com/Teng-Prime)

</div>

---

## Project Preview

> **Screenshot Placeholder:** No screenshot assets currently exist in `public/`.  
> To add a preview image:
> 1. Capture desktop (`1440×900`) and/or mobile (`375×812`) screenshots of the running app.
> 2. Save them inside `public/images/` (for example, `public/images/preview-hero.png` and `public/images/preview-projects.png`).
> 3. Replace this notice with Markdown image links:
>    ```md
>    ![TENG Portfolio Hero Preview](./public/images/preview-hero.png)
>    ```

---

## About the Project

**TENG — The Digital Universe** is a personal developer portfolio engineered to combine minimalist dark aesthetics (`#05070B` / `#080D18` / `#101522`), electric-blue and cyan highlights (`#1677FF` / `#00D9FF` / `#855CFF`), procedural WebGL 3D visuals, and scroll-synchronized motion design.

Rather than relying on static cards or generic portfolio templates, the application guides visitors through a unified digital environment featuring a procedural 3D humanoid avatar across multiple sections, a pinned horizontal desktop project showcase, dynamic case-study pages, an interactive particle canvas, and a validated contact API with honest delivery status handling.

---

## Features

- **Cinematic Loading Intro (`LoadingScreen`)** — Five-phase opening sequence with deterministic particle convergence, letter-by-letter `TENG.` reveal, rotating energy rings, progress counter, electric-blue split curtain exit, a `SKIP →` control, and SPA re-visit skip logic.
- **Procedural 3D Futuristic Avatar (`AvatarScene`)** — Custom Three.js / React Three Fiber titanium humanoid bust with glowing visor, collar wings, floating crown arc, orbiting geometric shards, pointer-tracking rim lighting, and scroll-reactive perspective across five tailored variants (`hero`, `about`, `skills`, `projects`, `contact`).
- **Scroll-Driven Choreography (`SmoothScroll`, `ScrollProgressHUD`, `AmbientUniverseBackdrop`)** — Lenis smooth scrolling synchronized with GSAP ScrollTrigger, progressive section color tinting, a mouse-following spotlight beam, a top progress bar, and a clickable desktop section waypoint rail.
- **Kinetic Typography (`KineticText`)** — Custom GSAP text animation component supporting character 3D reveals, masked word slides, letter-spacing settles, scroll-scrubbed motion, and glitch pulses.
- **Hero Stage (`Hero`)** — Full-screen entrance featuring 3D metallic typography (`HI, I'M TENG.` / `I BUILD THE FUTURE.`), availability badge, interactive light beam, floating HUD cards, and scroll exit parallax.
- **About & Philosophy (`About`)** — Asymmetric two-column layout (`BEYOND THE CODE.`), masked typography, three distinct kinetic philosophy lines, count-up stat cards, and the 3D digital identity chamber.
- **Interactive Tech Universe (`Skills` & `SkillOrbit`)** — Five filterable technology categories (`Frontend`, `Backend`, `DevOps & Cloud`, `AI & Automation`, `Cybersecurity`) rendered with a GSAP particle-to-constellation entrance, animated SVG lattice connections, progress rings, and a 3-ring skill orbit surrounding the 3D avatar.
- **Pinned Horizontal Project Showcase & Case Studies (`Projects`, `ProjectCard`, `/projects/[id]`)** — Desktop (`>= 1024px`) GSAP ScrollTrigger pinned horizontal gallery with clickable `01`–`04` jump controls, responsive unpinned grid fallback for filters and smaller screens, Holographic Project Command strip, unique per-project visual patterns, and static-generated detail pages (`generateStaticParams`) for:
  1. `ANJALI HOTEL MANAGEMENT SYSTEM`
  2. `AI CONTENT AUTOMATION`
  3. `NEWS & STORY PLATFORM`
  4. `DEVOPS & CI/CD AUTOMATION`
- **Scroll-Drawn Experience Timeline (`Journey`)** — Alternating milestone timeline (`THE JOURNEY.`) with GSAP ScrollTrigger progressive SVG spine drawing, glowing node pulses, and editable placeholder chapters.
- **Interactive Services (`Services`)** — Five 3D-tilted service cards (`01`–`05`) with cursor spotlight borders and an accessible detail modal (`role="dialog"`) whose CTA pre-fills the contact form subject.
- **Experimental Particle Cosmos (`Universe`)** — Interactive 2D `<canvas>` (`ENTER MY DIGITAL UNIVERSE.`) featuring depth-layered particles, 3D-projected wireframe polyhedra, and click-to-emit energy shockwaves.
- **Contact & API Integration (`Contact`, `ContactForm`, `/api/contact`)** — Client and server-side validation, input sanitization, HTML escaping, in-memory per-IP rate limiting (5 requests per 10 minutes), optional Resend / Webhook delivery, and a transparent `mailto:` + copy-to-clipboard fallback when no backend email transport is configured.
- **Optional Web Audio Sound Design (`SoundProvider`, `soundEngine`)** — Synthesized ambient drone and subtle UI hover/click/whoosh cues via Web Audio API; **disabled by default** (`SOUND OFF`) with a toggle in the navigation bar.
- **Custom Cursor, Page Transitions & Easter Egg** — Context-aware fine-pointer cursor (`VIEW`, `EXPLORE`, magnetic hover, click ripples), fast App Router page transition sweep (`template.tsx`), and a hidden `T` + `E` + `N` + `G` keyboard sequence particle explosion (`EasterEgg`).

---

## Technology Stack

| Category | Technologies | Role in Project |
| :--- | :--- | :--- |
| **Framework & Language** | Next.js `14.2.5` (App Router), React `18`, TypeScript `5` | Routing, SSR/SSG, metadata/OG image generation, and API route handlers |
| **Styling & Icons** | Tailwind CSS `3.4.1`, `clsx`, `tailwind-merge`, `lucide-react` | Dark futuristic design tokens, glassmorphism utilities, responsive layout, and iconography |
| **3D Graphics** | Three.js `0.168.0`, `@react-three/fiber` `8.17.6`, `@react-three/drei` `9.111.3` | Procedural 3D humanoid avatar, lighting, environment reflections, and particle aura |
| **Motion & Smooth Scroll** | GSAP `3.12.5` (`@gsap/react`, `ScrollTrigger`), Framer Motion `11.11.1`, `@studio-freight/lenis` `1.0.42` | Scroll pinning/scrubbing, kinetic text, layout/modal transitions, and inertial smooth scrolling |
| **Audio & Browser APIs** | Web Audio API, HTML5 Canvas 2D, IntersectionObserver | Zero-asset audio synthesis, particle cosmos rendering, and viewport-gated performance |
| **Tooling** | ESLint (`eslint-config-next`), PostCSS, Autoprefixer | Code quality linting and CSS compilation |

---

## Project Structure

```text
TENG_web/
├── public/
│   └── site.webmanifest                  # Web app manifest referencing /icon.svg
├── src/
│   ├── app/
│   │   ├── api/contact/route.ts          # POST handler: validation, rate limiting, Resend/Webhook
│   │   ├── projects/[id]/page.tsx        # Dynamic SSG project case-study route
│   │   ├── globals.css                   # Theme tokens, glassmorphism, cursor rules, keyframes
│   │   ├── icon.svg                      # Brand favicon SVG
│   │   ├── layout.tsx                    # Root metadata, Google Fonts, global providers/HUDs
│   │   ├── opengraph-image.tsx           # Dynamic 1200×630 Open Graph PNG generator (next/og)
│   │   ├── page.tsx                      # Homepage assembling Hero through Footer
│   │   ├── robots.ts                     # /robots.txt configuration
│   │   ├── sitemap.ts                    # /sitemap.xml generator
│   │   └── template.tsx                  # Route transition wrapper
│   ├── components/
│   │   ├── about/About.tsx               # About section, philosophy, stats, 3D identity frame
│   │   ├── animations/                   # LoadingScreen, KineticText, FadeIn, TextReveal, MagneticElement
│   │   ├── avatar/AvatarScene.tsx        # Procedural R3F 3D humanoid + WebGL fallback orb
│   │   ├── contact/                      # Contact section & ContactForm
│   │   ├── footer/Footer.tsx             # Minimalist footer & Back-to-Top control
│   │   ├── hero/Hero.tsx                 # Cinematic hero opening sequence
│   │   ├── journey/Journey.tsx           # Scroll-drawn experience timeline
│   │   ├── navigation/Navigation.tsx     # Floating navbar, mobile drawer, sound toggle
│   │   ├── projects/                     # Projects horizontal/grid showcase & ProjectCard
│   │   ├── services/Services.tsx         # Service cards & breakdown dialog
│   │   ├── skills/                       # Skills constellation & SkillOrbit
│   │   ├── ui/                           # Button, CustomCursor, SoundProvider, PageTransition, HUDs, EasterEgg
│   │   └── universe/Universe.tsx         # Interactive 2D canvas particle & wireframe cosmos
│   ├── data/
│   │   ├── experience.ts                 # Timeline milestone entries (placeholder chapters)
│   │   ├── profile.ts                    # Brand bio, roles, philosophy, stats, social URLs
│   │   ├── projects.ts                   # Featured projects, tech stacks, highlights, architecture
│   │   ├── skills.ts                     # Skill categories & proficiency levels
│   │   └── social.ts                     # Social links and navigation definitions
│   ├── hooks/
│   │   ├── useMousePosition.ts           # Normalized pointer coordinates
│   │   ├── usePerformanceTier.ts         # Viewport/hardware/FPS adaptive performance tier
│   │   ├── useScrollProgress.ts          # Document scroll progress (0–1)
│   │   └── useSmoothScroll.ts            # Lenis helper hook
│   ├── lib/
│   │   ├── soundEngine.ts                # Web Audio API synth engine
│   │   └── utils.ts                      # Tailwind class merge helper (cn)
│   └── types/index.ts                    # Shared TypeScript interfaces
├── .env.example                          # Optional contact backend environment template
├── .eslintrc.json                        # Next.js Core Web Vitals ESLint config
├── .gitignore                            # Ignores node_modules, .next, env files, build artifacts
├── next.config.mjs                       # Next.js config (transpilePackages: ['three'])
├── package.json                          # Project scripts and dependencies
├── postcss.config.mjs                    # PostCSS configuration
├── tailwind.config.ts                    # Custom brand colors, keyframes, and shadows
└── tsconfig.json                         # Strict TypeScript config with @/* path alias
```

---

## Getting Started

### Prerequisites

- **Node.js** `>= 18.17` (verified on Node `26.13.1` and npm `11.20.0`)
- **npm** (or a compatible Node package manager)

### 1. Clone the Repository

```bash
git clone https://github.com/Teng-Prime/TENG.git
cd TENG
```

### 2. Install Dependencies

```bash
npm install
```

> If your package manager reports peer dependency conflicts with React 18 / Drei, install with `npm install --legacy-peer-deps`.

### 3. Configure Environment Variables (Optional)

Copy `.env.example` to `.env.local` if you want to enable server-side contact form email or webhook delivery:

```bash
cp .env.example .env.local
```

Without `.env.local`, the application still runs normally and the contact form falls back cleanly to a `mailto:` prompt and clipboard copy.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Quality Checks & Production Build

```bash
# TypeScript type-check
npx tsc --noEmit

# ESLint check
npm run lint

# Production build
npm run build

# Start production server
npm run start
```

---

## Environment Variables

All environment variables are optional and only used by [src/app/api/contact/route.ts](src/app/api/contact/route.ts) on the server:

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `RESEND_API_KEY` | No | `""` | Resend API key used to send contact submissions via `https://api.resend.com/emails`. |
| `CONTACT_TO_EMAIL` | No | `ngylyteng@gmail.com` | Recipient email address used when `RESEND_API_KEY` is configured. |
| `CONTACT_FROM_EMAIL` | No | `TENG Portfolio <onboarding@resend.dev>` | Verified sender identity used when `RESEND_API_KEY` is configured. |
| `CONTACT_WEBHOOK_URL` | No | `""` | HTTP/HTTPS webhook endpoint used if `RESEND_API_KEY` is not set. |

> Never commit `.env` or `.env.local` containing real API keys or credentials. Both are excluded in `.gitignore`, and a safe template is provided in [.env.example](file:///Users/office_02/Desktop/TENG/TENG_web/.env.example).

---

## Deployment

This is a standard Next.js `14.2.5` App Router project with server routes (`/api/contact` and `next/og` in `src/app/opengraph-image.tsx`), so it requires a Node.js-compatible Next.js host (such as Vercel, Railway, Render, or a Docker/Node server running `npm run build` followed by `npm run start`). Static-only `output: 'export'` is not enabled because of the `/api/contact` POST route.

Before deploying to your own domain:

1. Update the canonical domain (`https://teng.dev`) in:
   - [src/app/layout.tsx](file:///Users/office_02/Desktop/TENG/TENG_web/src/app/layout.tsx) (`metadataBase`, `openGraph.url`, `alternates.canonical`)
   - [src/app/sitemap.ts](file:///Users/office_02/Desktop/TENG/TENG_web/src/app/sitemap.ts) (`baseUrl`)
   - [src/app/robots.ts](file:///Users/office_02/Desktop/TENG/TENG_web/src/app/robots.ts) (`baseUrl`)
2. Set `RESEND_API_KEY` (plus `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL`) or `CONTACT_WEBHOOK_URL` in your hosting provider's environment settings if you want live server-side contact delivery.

---

## Customization

Most portfolio content is centralized under `src/data/`:

- **Profile, Bio, Philosophy & Stats:** Edit [src/data/profile.ts](file:///Users/office_02/Desktop/TENG/TENG_web/src/data/profile.ts) (`name`, `tagline`, `bio`, `philosophy`, `stats`, `email`, `social`).
- **Skills & Proficiency Levels:** Edit [src/data/skills.ts](file:///Users/office_02/Desktop/TENG/TENG_web/src/data/skills.ts) to add, remove, or reorder skills across the 5 categories.
- **Projects & Case-Study Pages:** Edit [src/data/projects.ts](file:///Users/office_02/Desktop/TENG/TENG_web/src/data/projects.ts). Both the homepage showcase and `/projects/[id]` detail pages (`generateStaticParams`) automatically read from this array. Project cards currently render custom procedural SVG patterns; to add screenshot thumbnails, place image files in `public/images/` and extend `ProjectCard.tsx`.
- **Journey Timeline:** Edit [src/data/experience.ts](file:///Users/office_02/Desktop/TENG/TENG_web/src/data/experience.ts) to replace placeholder chapters (`Chapter 01`–`05`) with real milestones.
- **Social Links & Navigation:** Update [src/data/social.ts](file:///Users/office_02/Desktop/TENG/TENG_web/src/data/social.ts). Note that [Navigation.tsx](file:///Users/office_02/Desktop/TENG/TENG_web/src/components/navigation/Navigation.tsx), [Contact.tsx](file:///Users/office_02/Desktop/TENG/TENG_web/src/components/contact/Contact.tsx), and [Footer.tsx](file:///Users/office_02/Desktop/TENG/TENG_web/src/components/footer/Footer.tsx) also define component-level social/navigation constants—update those if changing handles or email addresses.
- **Services:** Edit the `SERVICES` array inside [src/components/services/Services.tsx](file:///Users/office_02/Desktop/TENG/TENG_web/src/components/services/Services.tsx).
- **3D Avatar & Theme Colors:** Customize the procedural Three.js humanoid, lighting, or per-section camera presets in [src/components/avatar/AvatarScene.tsx](file:///Users/office_02/Desktop/TENG/TENG_web/src/components/avatar/AvatarScene.tsx), and adjust brand tokens in [tailwind.config.ts](file:///Users/office_02/Desktop/TENG/TENG_web/tailwind.config.ts) and [src/app/globals.css](file:///Users/office_02/Desktop/TENG/TENG_web/src/app/globals.css).

---

## Performance and Accessibility

- **Viewport-Gated WebGL & Canvas Loops:** `AvatarScene` is dynamically imported (`ssr: false`) and uses an `IntersectionObserver` (`rootMargin: '250px'`) to mount the R3F `<Canvas>` only near the viewport, preventing WebGL context exhaustion. `Universe` pauses its `requestAnimationFrame` loop when scrolled off-screen or when the browser tab is hidden.
- **WebGL Fallbacks & Disposal:** `AvatarScene` includes capability detection, a `webglcontextlost` listener, and a `WebGLErrorBoundary` falling back to a CSS hologram orb, plus explicit disposal of Three.js geometries and materials on unmount.
- **Adaptive Hardware Scaling:** `usePerformanceTier` reduces particle density and `dpr` on mobile/tablet devices or when sustained frame rate drops below 38 FPS.
- **Reduced Motion Compliance:** `prefers-reduced-motion` is respected across GSAP ScrollTrigger animations, Framer Motion transitions, Lenis smooth scrolling, `LoadingScreen`, `Universe`, `CustomCursor`, `SoundProvider`, `EasterEgg`, and CSS animations in `globals.css`.
- **Keyboard, Pointer & Screen Reader Support:** Semantic landmarks, `Escape`-key dismissal on modals/menus/Easter egg, `aria-pressed` state on the audio toggle, `aria-live` status updates on the contact form, input-guarded Easter egg key listeners, and desktop fine-pointer scoping (`(hover: hover) and (pointer: fine)`) so touch devices never lose their native cursor.

---

## Contributing

Contributions, bug reports, and improvements are welcome:

1. Fork the repository (`https://github.com/Teng-Prime/TENG`).
2. Create a feature branch (`git checkout -b feat/your-change`).
3. Make your changes and run verification checks:
   ```bash
   npx tsc --noEmit && npm run lint && npm run build
   ```
4. Commit with a clear message and open a Pull Request.

---

## License

No `LICENSE` file is currently present in this repository, and `package.json` is marked `"private": true`. All rights remain reserved by the repository owner unless an explicit open-source license is added.

---

## Contact

- **GitHub:** [https://github.com/Teng-Prime](https://github.com/Teng-Prime)
- **Repository:** [https://github.com/Teng-Prime/TENG](https://github.com/Teng-Prime/TENG)
- **Email (configured placeholder in codebase):** `ngylyteng@gmail.com`
