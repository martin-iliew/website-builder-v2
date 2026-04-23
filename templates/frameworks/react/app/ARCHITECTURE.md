# React App Architecture

Vite + React 19 + TypeScript + Tailwind v4. Single-page landing site with a flat `src/` source tree and a centralized GSAP motion system.

## Directory Structure

```text
├── public/
├── src/
│   ├── animations/
│   │   ├── animations.ts         # GSAP primitives (fadeIn, stagger, SplitText, marquee, …)
│   │   └── homePage.ts           # useAnimations hook — wires data-animate IDs to animations
│   ├── assets/
│   │   ├── fonts/                # Local font files (.woff2)
│   │   └── icons/                # Local SVG icons
│   ├── components/
│   │   ├── layout/               # Layout components
│   │   ├── shared/
│   │   │   └── smooth-scrolling.tsx # Lenis smooth scroll provider (wraps children)
│   │   ├── ui/
│   │   │   ├── button.tsx        # Button components
│   │   │   ├── icons.tsx         # <Icon variant="name" /> wrapper
│   │   │   ├── section.tsx       # Section layout wrapper
│   │   │   └── typography.tsx    # Typed typography components (Text with variants)
│   │   └── theme-provider.tsx    # Dark/light theme context
│   ├── lib/
│   │   └── utils.ts              # cn() utility (clsx + tailwind-merge)
│   ├── pages/
│   │   └── (home)/
│   │       ├── components/       # Page-specific components
│   │       ├── sections/         # Section components (built per spec)
│   │       └── page.tsx          # Home page — mounts useAnimations hook
│   ├── styles/
│   │   ├── fonts.css             # @font-face declarations
│   │   ├── index.css             # Global entry — imports tokens, typography, fonts
│   │   ├── tokens.css            # Design token utilities (@theme — bg-*, text-*, border-*)
│   │   └── typography.css        # Typography scale utilities (display-*, heading-*, body-*, …)
│   ├── App.tsx                   # Route shell (react-router-dom)
│   ├── main.tsx                  # Entry — mounts app, wraps providers
│   └── vite-env.d.ts             # Vite environment types
├── docs/
│   └── design-system-guide.md    # Token and visual rules
├── AGENTS.md                     # AI Agent instructions
├── ARCHITECTURE.md               # This file
├── CLAUDE.md                     # Claude Code conventions for this project
├── components.json               # shadcn/ui config
├── index.html                    # HTML entry with #root mount point
├── package.json
└── vite.config.ts
```

## Boot Sequence

```text
index.html (#root)
  └── main.tsx
        ├── BrowserRouter
        ├── StrictMode
        ├── ThemeProvider         ← dark/light theme context (if used)
        └── SmoothScrolling       ← Lenis instance
              └── App             ← react-router-dom route shell
                    └── HomePage  ← pages/(home)/page.tsx
                          └── useAnimations(containerRef)
```

## Motion System

All GSAP is managed outside section components.

**`src/animations/animations.ts`** — stateless primitives. Registers `ScrollTrigger`, `SplitText`, `TextPlugin`, `DrawSVGPlugin`.

**`src/animations/homePage.ts`** — `useAnimations(scope)` hook. Runs inside `useGSAP({ scope })`. Queries `[data-*]` elements within the page container and calls animation primitives. Respects `prefersReducedMotion()`. This is the only file that should contain GSAP calls — never import GSAP in section components.

**Section contract:** Section components declare `data-animate="<id>"` on elements. The animation hook reads these IDs and applies the matching animation function. No GSAP, no `useEffect`, no `useGSAP` inside section files.

## Token System

`src/styles/tokens.css` defines the full design token set via Tailwind v4 `@theme`. All color, spacing, radius, shadow, and font tokens generate real utility classes. Use `bg-default`, `text-primary`, `bg-inverse`, `text-inverse`, `border-primary`, etc. — never raw hex, never `[var(--token)]` bracket syntax.

`src/styles/tokens.css`, `src/styles/typography.css`, and `src/styles/fonts.css` are aligned with the approved designer handoff in `docs/design-system-guide.md` before implementation begins.

## Key Rules

- **Path alias:** `@/` resolves to `src/`. Use it for all internal imports.
- **Images/Assets:** Local font files go in `src/assets/fonts/`, icons go in `src/assets/icons/`. Import icons dynamically or via the registry in `src/components/ui/icons.tsx`.
- **Fonts:** Declare `@font-face` in `src/styles/fonts.css`.
- **UI primitives:** Import generic reusable primitives (`Button`, `Section`) from `src/components/ui/`. Never hand-build these if a foundational component exists.
- **Typography:** Use `<Text variant="...">` from `src/components/ui/typography` (`display-*`, `heading-*`, `body-*`, `label-*`). Never use raw Tailwind text-size utilities in section components.
- **Icons:** Use `<Icon variant="lucide-name" />` from `src/components/ui/icons`. Never use emoji as icons.
- **Sections:** Write to `src/pages/(home)/sections/` only. One component per file, default export.
- **No GSAP in sections:** No `gsap.*`, no `useGSAP`, no `useEffect` with animation logic.
