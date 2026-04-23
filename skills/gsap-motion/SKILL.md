---
name: website-builder-gsap-motion
description: GSAP animation patterns for the React-only website-builder-v2 workflow. Covers trend-kit lookup, animation helpers, and homePage.ts orchestration.
---

# GSAP Motion — website-builder-v2

This skill covers how to write and orchestrate GSAP animations for the React app template.

## 1. File architecture

Animations live in two files only:

- `app/src/animations/animations.ts` — reusable primitives
- `app/src/animations/homePage.ts` — React page orchestration

Never put animation code inside section components.

## 2. Pulling motion from trend-kit

Trend-kit lives in the runtime path pointed to by `TREND_KIT_ROOT`. Inside that root, read `motion-library/`.

Selection workflow:

1. Read `agent-shortlists.yaml`
2. Pick the matching pattern
3. Read that pattern's `index.md`
4. Read that pattern's `snippet.js`
5. Adapt it into typed GSAP helpers

Only implement the patterns required by `docs/design/spec-approved.md`.

## 3. Orchestration rules

- `homePage.ts` maps every `data-animate` value to an animation helper
- `prefersReducedMotion()` must be respected
- use `autoAlpha` instead of `opacity`
- use transforms, never layout properties
- keep pinned sections on explicit pixel distances such as `end: \"+=2000\"`
- SplitText must wait for fonts to be ready

## 4. React setup

Use `useGSAP` in `app/src/animations/homePage.ts` and keep GSAP cleanup scoped there. Section components only declare semantic markup and `data-animate` attributes.
