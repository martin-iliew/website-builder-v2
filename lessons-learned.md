# Lessons Learned — website-builder-v2

Observations from building the Juliany example end-to-end. These cover mistakes made, spec gaps discovered, and workflow improvements for the next project.

---

## 1. Agent file format — caught by validator, should be caught earlier

**What happened:** Both `designer.md` and `developer.md` were written with `tools:` instead of `allowed-tools:`, and were missing the required `name`, `model`, and `color` frontmatter fields. The plugin-validator agent caught them, but only after the files were already written.

**Fix:** Add a frontmatter checklist to the agent creation step. Before saving any agent file, verify: `name`, `model`, `color`, `allowed-tools`, `description` are all present. This should be part of the create-plugin workflow, not a post-hoc check.

---

## 2. Asset path inconsistency between example and docs

**What happened:** `designer.md` referenced `example/assets/images/images.yaml` and `example/assets/logos/partners.yaml`. The actual project structure puts these at `research/discovery/assets/images/images.yaml`. Every real project built with this plugin would fail at Phase 1 because the paths don't exist.

**Fix:** The example structure needs to match the documented structure exactly. Either move the example's assets folder to `research/discovery/assets/`, or update all documentation to reflect that `assets/` lives at the project root. Right now there's a mismatch — the example has `example/assets/` but the corrected `build.md` says `research/discovery/assets/`. Pick one and make them identical.

---

## 3. Broken control character in a research file

**What happened:** `research/strategy/_index.md` contained a raw control byte (`\x17`) from a copy-paste. The Edit tool cannot match non-printable characters as strings, so a normal edit failed silently. Required a Node.js Buffer workaround to fix.

**Fix:** Add a pre-processing step in the build command: before invoking the designer agent, run a quick sanity check on all research files for non-UTF-8 characters. A single `grep -rP "[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]" research/` would catch this instantly. Document this in the build command's Step 2.

---

## 4. Wrong docs path in strategy files

**What happened:** `research/strategy/requirements/functional-requirements.yaml` and `research/strategy/_index.md` referenced `docs/developer/copy-draft.md` — a path that doesn't exist. The correct path is `docs/design/copy-draft.md`. The designer agent would have written copy-draft.md to the wrong location or been confused about where to look.

**Root cause:** The spec was written before `docs/design/` was finalized as the output directory. The research files weren't updated to match.

**Fix:** The build command's Step 2 (inspect project structure) should include a check: grep all research and strategy files for any reference to `docs/` and verify those paths exist. If they don't, flag them to the user before the designer runs.

---

## 5. The inverted workflow mistake

**What happened:** When asked to "edit the agent files to work with the example," I started modifying the agent files to reference the example before the example itself was complete. The user had to explicitly say "invert what you did — make the example perfect first." This wasted effort and required reverting changes.

**Root cause:** Ambiguous instruction + wrong assumption about sequencing. I interpreted "make the agents work with the example" as "point agents at the example" instead of "finish the example so agents have something correct to reference."

**Fix:** When building a reference example, the correct order is always: (1) make the example complete and verified, (2) update agent instructions to match what you learned from building it. Never update agents mid-example.

---

## 6. `website-builder:developer` subagent returns early without building

**What happened:** The `website-builder:developer` subagent type was dispatched twice and both times returned after only reading files, without writing any code. A general-purpose agent with explicit, detailed instructions completed the full build in one pass.

**Root cause:** The `website-builder:developer` agent definition likely doesn't have sufficient tool permissions or the agent's own system prompt causes it to stop and report rather than execute. The `website-builder:developer` agent type in this plugin points to a different agent definition than the `agents/developer.md` file we maintain.

**Fix:** Either (a) ensure `agents/developer.md` is the agent definition being invoked, or (b) dispatch a `general-purpose` agent with the developer instructions embedded in the prompt. For long implementation tasks, general-purpose with explicit instructions is more reliable than a specialized agent that may have stop conditions built in.

---

## 7. WhyJuliany built with 3 pillars instead of 4

**What happened:** The section spec (`04-why-juliany.md`) specifies 4 TrustPillars. The developer agent built 3. The missing fourth pillar was "Безплатна доставка" (Free delivery).

**Root cause:** The agent read the spec but wrote the pillar array from memory rather than copying each pillar verbatim. One was dropped.

**Fix:** In the section spec format, make it harder to miss pillars by being more explicit — number them (`1.`, `2.`, `3.`, `4.`) rather than using a flat list. The spec already does this for other data; pillar content should follow the same pattern. Also add a count check in the definition of done: "verify number of rendered pillars matches spec."

---

## 8. TrustStrip data mismatch

**What happened:** The section spec (`02-trust-strip.md`) specifies the stats as: "50+ Марки партньори", "13 Магазина", "30+ Години опит", "100% Оригинални продукти". The developer agent built: "40+ Години опит", "13 Магазина", "20+ Маркови партньори", "Оторизиран Сервизен център" — different numbers, different order, different labels.

**Root cause:** The developer agent pulled these values from memory (probably from the strategy brief or the Why Juliany section) rather than strictly reading the trust-strip section spec. The stat values in the spec were not clearly distinguished from the Why Juliany pillars.

**Fix:** In `02-trust-strip.md`, mark each stat with a clear `value:` / `label:` pair rather than prose. Make it structurally impossible to confuse with other sections. The spec should look like a data file, not running text, for structured content like this.

---

## 9. `animations.ts` vs `primitives.ts` naming confusion

**What happened:** The developer agent instructions (in `developer.md`) were updated to reference `app/src/animations/primitives.ts`, but the actual template file is `app/src/animations/animations.ts`. This creates a discrepancy — future agents following the instructions would try to create `primitives.ts` while `animations.ts` already exists.

**Fix:** The agent instructions must exactly match the template file names. Either rename the template file to `primitives.ts`, or revert the instructions back to `animations.ts`. Check the template file list before writing agent instructions.

---

## 10. Section file path hardcoded incorrectly

**What happened:** The original `developer.md` hardcoded section files at `app/src/pages/(home)/sections/[SectionName].tsx` (Next.js App Router convention). The actual template uses `app/src/pages/(home)/page.tsx` for the page but doesn't have a `sections/` subfolder — sections go in `app/sections/`. The developer agent used `app/sections/` correctly in the end, but only because the prompt override specified it.

**Fix:** `spec-approved.md` must list exact file paths for every section. The designer agent should populate that table from the build-context (which knows the framework), not leave it as a template placeholder. This is now in the spec-approved.md format, but the designer needs to fill it in correctly.

---

## 11. ScrollTrigger wiring for SplitText was broken

**What happened:** In `homePage.ts`, the SplitText animations for `why-headline` and `cta-headline` called `createSplitTextLineMaskReveal` immediately on mount, then created a separate `ScrollTrigger.create` that did nothing (empty `onEnter`). The animation fires on load, not on scroll.

**Root cause:** The `createSplitTextLineMaskReveal` function in `animations.ts` likely runs immediately rather than being wrapped in a ScrollTrigger. The developer agent added a `ScrollTrigger.create` as an afterthought but didn't wire it to the animation start.

**Fix:** The `createSplitTextLineMaskReveal` primitive should accept a `scrollTrigger` options object and create the trigger internally — the same pattern as `createScrollReveal`. The orchestration layer should not need to create ScrollTriggers manually for primitives that are supposed to be scroll-triggered.

---

## 12. The designer produces spec-approved.md too late

**What happened:** `spec-approved.md` is the last file the designer writes (Phase 8), after all section specs and components are done. But it needs to contain file paths that depend on knowing the framework and template structure — which are established in Phase 4 (tokens) before the designer touches that. As a result the spec-approved.md "Build Order" section has to be filled in correctly, which is easy to get wrong.

**Fix:** The build command should pre-populate a skeleton `spec-approved.md` with the correct framework file paths before invoking the designer. The designer then fills in the content sections. This prevents path errors from someone writing a spec without knowing the exact template file layout.

---

## 13. No validation step between designer output and developer start

**What happened:** The build command dispatches the developer immediately after the user approves `spec-approved.md`. There is no check that all referenced files in spec-approved.md actually exist at the paths stated.

**Fix:** Add a Step 8.5 in the build command: before dispatching the developer, run a checklist:

- Does `docs/design/tokens.css` exist?
- Does `docs/design/components.md` exist?
- Do all files listed in spec-approved.md under "All Design Files" exist?
- Do all section spec files exist (count them)?

If any are missing, block the developer dispatch and surface the gap to the user.

---

## 14. The build command copies the template before tokens exist

**What happened:** Step 6 of the build command copies the React template to `app/`, which includes a generic `app/src/styles/tokens.css`. The designer then generates the real `tokens.css` in Step 7 (designer Phase 4). This means the app temporarily has wrong tokens. If someone tried to run the dev server between designer Phase 3 and Phase 4, they'd see unstyled output.

**This is acceptable but worth noting:** The current order (template first, tokens later) is correct for the workflow. But the developer Step 1 (overwrite tokens.css) is critical and must not be skipped. It should be the very first thing the developer does, not just "Step 1" — it should be a hard gate: if `docs/design/tokens.css` does not exist, stop immediately.

---

## 15. No package.json dependency verification before the developer runs

**What happened:** The developer agent ran without checking that GSAP was installed. In this case it was in package.json and `npm install` succeeded, but if GSAP wasn't listed, all animation code would silently fail at runtime with no build error.

**Fix:** Add to developer Step 0: read `app/package.json` and verify `gsap` and `@gsap/react` are in `dependencies`. If not, output the install command and stop. Do not write animation code against packages that aren't installed.

---

## 16. Designer must produce ALL CSS files — not only tokens.css

**What happened:** The designer only generated `docs/design/tokens.css`. The template's `fonts.css` is a generic placeholder with no actual font declarations. The template's `typography.css` was never touched. The developer copied only `tokens.css`, leaving fonts and typography as generic stubs.

**Root cause:** The designer agent's Phase 4 instructions say "write tokens.css" — nothing more. fonts.css and typography.css aren't mentioned.

**Fix:** The designer must produce three CSS files into `docs/design/styles/`:

- `fonts.css` — inspect `research/discovery/assets/fonts/` to see what files exist, generate correct `@font-face` declarations with proper paths (`/fonts/filename.ext`), correct weights, and `font-display: swap`
- `tokens.css` — already done; brand-specific token values
- `typography.css` — already good as a template; only modify if the brand requires a different type scale or breakpoints

The developer's Step 1 becomes: copy all three files from `docs/design/styles/` over `app/src/styles/`. The developer never writes CSS from scratch.

Additionally: the build command Step 5 must copy font files from `research/discovery/assets/fonts/` into `app/public/fonts/` so the `@font-face` src paths actually resolve at runtime.

---

## 17. Inline `style={{ color: "var(--text-muted)" }}` — the #1 violation, 50+ instances

**What happened:** Nearly every section, component, and layout file used inline `style={{ color/background: "var(--token)" }}` instead of Tailwind semantic classes. The ARCHITECTURE.md in the template explicitly says never use this pattern. The design-system skill explicitly bans it. Despite this, the developer agent produced ~50 violations across the codebase.

**Examples of what was generated vs what is correct:**

| Generated                                                 | Correct                              |
| --------------------------------------------------------- | ------------------------------------ |
| `style={{ color: "var(--text-muted)" }}`                  | `className="text-muted"`             |
| `style={{ background: "var(--bg-brand-subtle)" }}`        | `className="bg-brand-subtle"`        |
| `style={{ borderTop: "1px solid var(--border-subtle)" }}` | `className="border-t border-subtle"` |
| `bg-[var(--bg-brand)]` (Button.tsx)                       | `className="bg-brand"`               |
| `text-[var(--text-inverse)]` (CollectionCard.tsx)         | `className="text-inverse"`           |
| `rounded-[var(--radius-sm)]`                              | `className="rounded-sm"`             |

**Root cause:** The developer agent was not enforcing the design-system skill. The skill was loaded during plugin creation but the agent running the actual build never consulted it. The prompt said "use token classes" but did not say "the design-system SKILL defines exactly what classes are available — read it."

**Fix:** The developer agent's Step 2 must begin: "Read the design-system skill. The `@theme inline` block in `tokens.css` maps every semantic token to a Tailwind utility. Use ONLY those utilities — never inline style with CSS variables, never `bg-[var(...)]` bracket syntax." The ARCHITECTURE.md file inside the template already states this; the agent must be prompted to read it.

---

## 18. Typography component is 100% dead code — never imported anywhere

**What happened:** `typography.tsx` exports 16 typed React components (`LandingHero`, `Heading1`–`Heading7`, `Body`, `BodySmall`, `Caption`, `Small`, `Label`, `CTA`, `CTASmall`). Not a single one was imported by any section or component. Every text element is a raw `<h1>`, `<h2>`, `<p>`, or `<span>` with `className` applied manually.

**Root cause:** The developer agent instructions said "apply typography classes" but not "import and use the Typography components." The agent used the CSS classes correctly (e.g., `className="heading-1"`) but on raw HTML elements instead of the wrappers.

**Fix:** The developer instructions must say explicitly: "Never use raw `<h1>`, `<h2>`, `<p>`, `<span>` for content. Always import from `@/components/ui/typography` and render `<Heading1>`, `<Body>`, `<Label>` etc. Pass `as` prop if the semantic element needs to differ from the visual level (e.g., `<Heading1 as="h2">` for a visually large heading that is semantically second-level)." The design-system skill says this — the agent needs to be told to read it.

---

## 19. SectionShell skipped for 3 of 8 sections — and it's missing needed variants

**What happened:** Hero, TrustStrip, and ServiceStory used raw `<section>` tags instead of `SectionShell`. FinalCTA used `SectionShell` but then overrode the background with an inline style, defeating the component.

**Root cause (two parts):**

1. The agent skipped SectionShell when it needed custom layout (full-bleed, split, border-only section).
2. `SectionShell` was missing variants the design actually required: `tone="brand-subtle"` for FinalCTA's warm tint background, and `density="none"` for ServiceStory's custom-height split layout.

**Fix:**

- Add `brand-subtle` to SectionShell's `tone` variants in the template.
- Add `density="none"` variant (no padding — let the section control its own height).
- The agent instruction: "SectionShell is the root of every section without exception. If a section needs a background color not covered by an existing tone, that is a signal to add a new tone variant — not to use inline style."

---

## 20. Image URLs and copy hardcoded inline — no data files

**What happened:** Every section declares its content as module-level constants: image URLs, copy text, CTA labels, city names, pillar content — all inline. `Nav.tsx` and `Footer.tsx` each have their own copy of `navItems`, duplicated and potentially diverging.

**Gold standard:** `data/images.ts` exports a `Record<string, string>` of all image URLs keyed by semantic names (`hero-1`, `brand-tissot`, `category-mens`), and `imageAlt` for alt text. Sections import from this. Copy is still co-located in components, but images are centralized.

**Fix:** The designer agent should produce two files as part of the spec:

- `docs/design/data/images.ts` — generated from `research/discovery/assets/images/images.yaml`. Maps semantic keys to CDN URLs. Includes alt text.
- `docs/design/data/navigation.ts` — nav items, footer structure, social links. Generated from `navigation.yaml`.

The developer's Step 1 includes copying these into `app/data/`. Sections import from `@/data/images` instead of hardcoding URLs.

---

## 21. Font files never copied — fonts fail silently at runtime

**What happened:** `fonts.css` declared 9 `@font-face` rules referencing `/fonts/Faberge-Regular.otf`, `/fonts/FuturaCyrillicLight.ttf`, etc. None of those files were copied to `app/public/fonts/`. The page loaded with fallback system fonts and there were no errors, making this invisible without visual inspection.

**Fix:** The build command Step 5 (scaffold directories) must include:

```bash
cp research/discovery/assets/fonts/* app/public/fonts/
```

If the fonts directory is empty, log a warning: "No font files found at `research/discovery/assets/fonts/`. Add font files and update `docs/design/styles/fonts.css` with correct `@font-face` declarations."

---

## 22. Hero should use image-sequence-scroll-scrub by default — not a static image

**What happened:** The hero section used a single static background image. The gold-standard project uses 192 webp frames in a canvas-based scroll sequence — the Apple-style effect where frames advance as the user scrolls. trend-kit has `image-sequence-scroll-scrub` as the builder default for `hero-story` and `hero-sequence` use-cases.

**The gap:** A static hero image is generic. A 192-frame scroll sequence is cinematic. The entire point of the plugin is cinematic storytelling, and the hero is the most important section.

**How the pattern works (from trend-kit):**

- Place frames at `public/frames/frame_000001.webp` through `frame_000192.webp` (6-digit zero-padded)
- Add data attributes to the section: `data-sequence`, `data-sequence-src="/frames/frame_{i}.webp"`, `data-sequence-count="192"`
- GSAP ScrollTrigger pins the section for 2000px of scroll, scrubs a frame counter from 0 to 191
- Frames render on a `<canvas>` element. A fallback `<img>` (first frame, `fetchPriority="high"`) shows while canvas loads
- Reduced motion: shows first frame statically

**Fix:** The gsap-motion skill must call this out as the default for hero sections. The designer agent's section spec for any hero should state the image sequence pattern and tell the user: "Place your frame sequence at `public/frames/frame_000001.webp` … `frame_NNNNNN.webp`. If you don't have a frame sequence, use a single image — the skill will fall back to a parallax pattern instead."

---

## 23. Imperative hover handlers — a React anti-pattern used ~10 times

**What happened:** `Nav.tsx`, `Footer.tsx`, `ServiceStory.tsx`, and `StoreNetwork.tsx` all used `onMouseEnter`/`onMouseLeave` event handlers to imperatively set `e.currentTarget.style.color`. Example:

```tsx
onMouseEnter={e => (e.currentTarget.style.color = "var(--text-primary)")}
onMouseLeave={e => (e.currentTarget.style.color = "var(--text-secondary)")}
```

This is a React anti-pattern, breaks the Tailwind approach, uses inline CSS variables directly, and is inaccessible (doesn't respond to keyboard focus).

**Correct approach:** `className="text-secondary hover:text-primary transition-colors"` — pure CSS, no JavaScript needed.

**Fix:** The developer instructions must include: "Never use `onMouseEnter`/`onMouseLeave` for styling. Use Tailwind `hover:` prefix classes. Use `focus-visible:` for keyboard states."

---

## 24. Accessibility is completely absent

**What happened:** The auto-generated app has zero accessibility markup. No `aria-labelledby` on sections, no skip-to-content link, no `aria-hidden` on decorative images, no `aria-label` on icon-only buttons, no screen-reader alternative for the logo marquee.

**Gold standard:** Every section has `aria-labelledby` pointing to its heading. The marquee has a visually-hidden list of all brand names alongside the animated track. The hamburger button has `aria-label="Отвори меню"` and `aria-expanded`. The skip link is the first focusable element on the page.

**Fix:** The designer section spec template must include an `## Accessibility` block for each section specifying: section `aria-label` or `aria-labelledby` target, any elements that need `aria-hidden`, any interactive elements needing `aria-label`. The developer instructions must say: "Every `<section>` must have either `aria-label` or `aria-labelledby`. Decorative images get `aria-hidden='true'` and empty `alt=''`. Icon-only interactive elements get `aria-label`."

---

## 25. MediaFrame and Icon components are never used — dead code

**What happened:** The template includes `media-frame.tsx` and `icon.tsx`. Neither was imported anywhere in the generated app. Images were rendered as raw `<img>` tags. Icons were either omitted or replaced with unicode characters (`→`, `☰`).

**Fix:**

- `MediaFrame` should wrap all images. It handles aspect ratio, `object-fit`, scrim overlays, and responsive sizing. The developer instructions must say: "Never use a raw `<img>` inside a section. Use `<MediaFrame>` with the `ratio` and `tone` props."
- `Icon` should be used for any SVG iconography. The developer instructions must say: "Use `<Icon name='arrow-right' />` not `→`. Use `<Icon name='menu' />` not `☰`."
- The template's `icon.tsx` uses `lucide-react` — add lucide-react to the template's `package.json` if not already there.

---

## 26. Agent fabricates copy/data from memory instead of reading the spec

**What happened:** Two content errors traced to the same root cause — the agent wrote data arrays from memory rather than copying verbatim from the section spec:

- WhyJuliany: built 3 pillars, spec says 4
- TrustStrip: wrong numbers and labels on all 4 stats

This means every piece of data in the components is suspect. There is no way to know what else was invented vs read from the spec.

**Fix (two-part):**

1. Section specs must format all structured data (pillars, stats, cards, cities) as numbered YAML-like blocks, not prose. Make it copy-pasteable.
2. The developer instructions must say: "For each data array in a section component, read the section spec, count the items, number them as you add them to the array, and verify the count matches the spec before moving on."

---

## 27. Animation library is too shallow — basic fadeInUp for everything

**What happened:** The generated `animations.ts` has ~5 functions. Everything got either `fadeInUp` or `createScrollReveal`. The gold standard has ~15 functions including:

- `createHeroCanvasSequence` — scroll-driven frame sequence
- `createDepthCardEntrance` — 3D perspective with `rotateX(10deg)` + scale
- `createBrandMarquee` — infinite loop with hover slowdown
- `createGroundedStoreReveal` — store city names reveal
- `createClipPathImageWipe` — directional clip-path wipe
- `createWhyJulianyTimeline` — pinned scroll with cards animating in/out

The auto-generated result looks competent but flat. No section has a distinguishing animation — they all fade in from below.

**Root cause:** The developer agent didn't read the trend-kit patterns deeply. It implemented the animation names from the spec but then coded the simplest possible implementation rather than consulting `snippet.js` in the trend-kit pattern folder.

**Fix:** The developer's Step 6 must be: "For each animation pattern listed in spec-approved.md → Animation Patterns Required, read `C:/Users/Martin/Desktop/Weband/weband-marketplace/plugins/trend-kit/motion-library/[pattern-name]/snippet.js` and adapt it. Do not write animation logic from scratch. The snippets exist for this purpose."

---

## 28. Lenis smooth scrolling not properly integrated with GSAP

**What happened:** The template has a `SmoothScrolling` component but it wraps Lenis without a `ScrollTriggerSync` bridge. GSAP's ScrollTrigger reads native scroll position, but Lenis intercepts scrolling. Without calling `ScrollTrigger.update()` on every Lenis scroll event, ScrollTrigger positions will drift — animations fire at the wrong scroll positions.

**Gold standard:** A `ScrollTriggerSync` component calls `lenis.on('scroll', ScrollTrigger.update)` and `gsap.ticker.add(time => lenis.raf(time * 1000))`.

**Fix:** Update the template's `smooth-scrolling.tsx` to include the full Lenis + ScrollTrigger sync. This is a template fix — once done, all future projects get it automatically.

---

## 29. Button component quality far below gold standard

**What happened:** The auto-generated `Button.tsx` used arbitrary `bg-[var(--bg-brand)]` syntax for all its variant colors, had no active state, no focus ring, and rounded corners using `rounded-[var(--radius-sm)]` arbitrary syntax.

**Gold standard Button:** CVA-based, `rounded-full`, `active:scale-[0.98]` active press feedback, `focus-visible:ring-2 focus-visible:ring-brand` keyboard focus ring, uses Base UI's `<Button>` primitive for proper accessibility, exports both `Button` (renders `<button>`) and `ButtonLink` (renders `<a>` with identical styles).

**Fix:** The template's `Button` component should be production-quality. The developer should never need to build `Button` — they should only configure which Button variant a section uses. The template button should already have all variants correct, and the designer's token file maps `--bg-brand` etc. so the button inherits correct colors automatically.

---

## 30. Section file location inconsistency

**What happened:** `ARCHITECTURE.md` (inside the template) documents that sections go in `app/src/pages/(home)/sections/`. The auto-generated build put them in `app/sections/` (top-level). The gold standard puts them in `src/pages/(home)/sections/`. Three different locations for the same concept.

**Fix:** The template's `ARCHITECTURE.md` must match reality exactly. The `spec-approved.md` skeleton (pre-populated by the build command) must include the exact section file paths so the developer has no ambiguity. The section path should be: `app/src/pages/(home)/sections/[SectionName].tsx`.

---

## Quality Gap: Auto-Generated vs Hand-Built

A direct comparison across every major quality dimension.

| Dimension                  | Auto-Generated (`example/app/`)                                                          | Hand-Built (`05-build/src/`)                                                                                |
| -------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Token usage**            | ~50 inline `style={{ color: "var(--...)" }}` violations + `bg-[var(...)]` bracket syntax | Pure Tailwind semantic classes throughout — `text-primary`, `bg-brand`, etc.                                |
| **Typography**             | Raw `<h1>/<p>/<span>` with `className`. Typography component never imported.             | `<Heading1>`, `<Body>`, `<Label>` components used consistently                                              |
| **SectionShell**           | Skipped for 3/8 sections. Used but overridden with inline style in 1 more.               | Patterns applied manually but consistently — spacing tokens always respected                                |
| **MediaFrame**             | Never used. Raw `<img>` tags throughout.                                                 | `MediaFrame` used for images with proper aspect-ratio + scrim handling                                      |
| **Icon**                   | Never used. Unicode characters used instead.                                             | `<Icon name="...">` from lucide-react, with `aria-hidden` on decorative use                                 |
| **Data management**        | All content hardcoded inline. `navItems` duplicated across Nav and Footer.               | `data/images.ts` central registry. Semantic keys. Alt text included.                                        |
| **Fonts**                  | `fonts.css` references 9 files that don't exist at runtime.                              | Self-hosted fonts in `assets/fonts/`, all 7 body weights, full display family                               |
| **Hero**                   | Single static background image                                                           | 192-frame canvas scroll sequence (Apple-style). Pinned 2000px. DPR-aware.                                   |
| **Animation depth**        | 5 primitives. Everything gets `fadeInUp` or `createScrollReveal`.                        | 15 primitives. Each section has a signature animation. Canvas, 3D, clip-path, marquee, pinned timeline.     |
| **Animation-DOM contract** | `data-animate` attributes present                                                        | `data-motion`, `data-animate`, `data-depth-card`, `data-store-card` etc. — richer vocabulary                |
| **Hover handling**         | `onMouseEnter`/`onMouseLeave` imperatively setting `style.color` — 10 instances          | Pure CSS `hover:` Tailwind classes                                                                          |
| **Accessibility**          | Zero `aria-*` attributes. No skip link. No screen reader alternatives.                   | `aria-labelledby` on every section. Skip link. Screen-reader marquee. `aria-hidden` on decorative elements. |
| **Smooth scrolling**       | Lenis wrapper exists but ScrollTrigger sync bridge missing                               | Full Lenis + ScrollTrigger sync. `lenis.on('scroll', ScrollTrigger.update)`                                 |
| **Button quality**         | Arbitrary `bg-[var(...)]` syntax, no active state, no focus ring                         | CVA variants, `rounded-full`, `active:scale-[0.98]`, `focus-visible:ring-brand`                             |
| **CSS files produced**     | Only `tokens.css` generated. `fonts.css` is generic template stub.                       | All three CSS files are project-specific and correct                                                        |
| **Component adherence**    | Developer rebuilt hover logic inline rather than using Button text-link variant          | Components used consistently; no reimplementation                                                           |
| **Section file location**  | `app/sections/` (top-level) — wrong per ARCHITECTURE.md                                  | `src/pages/(home)/sections/` — correct                                                                      |
| **Content accuracy**       | 3 pillars instead of 4, wrong TrustStrip stats — agent invented content                  | Content pulled from structured data, verified against source                                                |
| **Code volume**            | Simple, thin components                                                                  | Richer components with proper state, a11y, and animation wiring                                             |

---

# What the Production Plugin Does Differently

The production website-builder plugin at `C:/Users/Martin/Desktop/Weband/weband-marketplace/plugins/website-builder` and what website-builder-v2 must steal.

---

## 31. PostToolUse hooks — the code never gets a chance to be wrong

**The #1 architectural difference.** The production plugin has a `validate-tokens.py` PostToolUse hook that runs on EVERY Write or Edit to any `.tsx`, `.ts`, or `.vue` file. It catches violations in real-time — the agent sees the error on its very next turn and must fix it before continuing.

**What it blocks (13 patterns):**

| Pattern                          | Regex                        | What it forces instead                                            |
| -------------------------------- | ---------------------------- | ----------------------------------------------------------------- | ------------------------------ |
| Raw hex colors                   | `#[0-9a-fA-F]{3,6}`          | Semantic token classes                                            |
| `[var(--` in className           | `\[var\(--`                  | Named Tailwind utilities (`bg-brand`, not `bg-[var(--bg-brand)]`) |
| Primitive brand scale            | `bg-brand-[digit]`           | Semantic aliases (`bg-brand`, `bg-brand-hover`)                   |
| Emoji characters                 | Unicode emoji ranges         | `<Icon name="...">` component                                     |
| `role="img"`                     | `role=['"]img['"]`           | `<Icon>` component                                                |
| Raw Tailwind text sizes          | `text-xs` through `text-9xl` | Typography components                                             |
| `data-gsap-*` attributes         | `data-gsap-*`                | `data-animate="id"` only                                          |
| Extra `data-animate-*` sub-attrs | `data-animate-trigger` etc.  | Config in animation manifest                                      |
| `initAnimations()` calls         | `initAnimations\s*\(`        | `useAnimations()` hook                                            |
| `initLenis()` calls              | `initLenis\s*\(`             | `<SmoothScrolling>` component                                     |
| Custom animation init exports    | `export (function            | const) initAnimations`                                            | Pre-seeded hook infrastructure |

**Why this matters:** Our developer agent produced 50+ inline `style={{ color: "var(--text-muted)" }}` violations. With this hook, the very first one would have been caught and the agent would have learned the pattern on its second write. Instead, it wrote 50 bad files uninterrupted.

**What to steal:** Copy `validate-tokens.py` verbatim into `website-builder-v2/hooks/`. Add the `[var(--` pattern and `text-xs`–`text-9xl` patterns. These two alone would have prevented 90% of the generated code issues.

---

## 32. TypeScript check after every edit — instant feedback loop

**`typecheck-on-tsx-edit.sh`** runs `tsc --noEmit` (or `vue-tsc`) after every Write/Edit to a TS file inside `app/`. The agent sees TypeScript errors immediately on its next turn.

**Why this matters:** Our developer agent finished the entire build before we ran `tsc`. If there had been type errors in section 2, the agent would have repeated the same mistake in sections 3–8. With this hook, the error is caught at section 2 and corrected for all subsequent sections.

**What to steal:** Copy this hook. It's simple — 60 lines of bash, works for both React and Vue.

---

## 33. Stop hook — build must pass before agent declares done

**`stop-quality-gate.sh`** runs `npm run build` when any agent completes. If the Vite/webpack build fails, `exit 1` forces the agent to fix the error before it can finish.

**Why this matters:** An agent can declare "implementation complete" while the app has import errors, missing exports, or broken JSX. The stop hook makes "done" mean "it builds."

**What to steal:** Copy this hook. 40 lines of bash.

---

## 34. PreToolUse hooks — protect against destructive actions

Two PreToolUse hooks:

- **`block-dangerous.sh`** (Bash): blocks `rm -rf /`, `git reset --hard`, `git push --force`, redundant `npm install` when `node_modules/` exists, and `cat` on log files (prevents context bloat)
- **`protect-paths.py`** (Write|Edit): blocks writes to `dist/`, `node_modules/`, `*.lock`, `.env*`, root `tsconfig.json`

**What to steal:** Copy both. They're small and prevent catastrophic mistakes.

---

## 35. Output truncation — prevents context window bloat

**`truncate-output.py`** PostToolUse on Bash: if stdout exceeds 150 lines, truncates to first 50 + last 20 with `[TRUNCATED]` message.

**Why this matters:** A single `npm install` or `npm run build` can dump 500+ lines into the context, wasting tokens and pushing important content out of the window.

**What to steal:** Copy this hook.

---

## 40. Centralized images.ts as contract — not optional, enforced

The production plugin treats `app/src/assets/images.ts` as a **contract**:

- All image URLs + alt text live here
- QA checks that no raw URLs appear outside this file
- `validate-tokens.py` doesn't directly enforce this, but the builder skill says "Never import raw image URLs directly into section components"

**Why this matters:** Our sections have hardcoded URLs inline. If a CDN URL changes, you'd have to find and replace across 8 files. With centralized `images.ts`, one file change fixes everything.

**What to steal:** The designer agent should produce `docs/design/data/images.ts` as part of its output. The developer copies it to `app/src/assets/images.ts` in Step 1. The builder skill says "import from `@/assets/images`."

---

## 41. Spacing rules are fixed values — no creativity allowed

The production builder skill defines exactly three spacing values:

- Outer padding: `py-20 md:py-28`
- Heading margin: `mb-12 md:mb-16`
- Card gap: `gap-6 md:gap-8`

**No other vertical spacing values are allowed.**

**Why this matters:** Our sections have inconsistent spacing — some use `py-10`, others `py-24`, others `py-32`. The visual rhythm breaks. Fixed spacing creates vertical consistency across all sections without the agent needing to make judgment calls.

**What to steal:** Add fixed spacing rules to the developer agent instructions and the builder skill.

---

## 42. Hero/Nav contract — explicit rules prevent common mistakes

The production builder skill specifies:

- Full-bleed hero → Nav MUST start transparent and gain backdrop/blur on scroll
- Full-bleed hero images MUST have a gradient overlay
- Never place an opaque Nav over a full-bleed hero

**Why this matters:** Our Nav.tsx implements this correctly, but only because the designer spec happened to say so. Without the contract, an agent could easily render an opaque white nav over a full-bleed hero image. Making it a rule in the skill prevents it for every project.

**What to steal:** Add to the builder skill as a hard rule.

## 43. Composition rules — prevents repetitive, monotonous layouts

**Source:** `references/design/composition-rules.md`

The production designer must pass an 8-rule composition audit before writing `page-spec.md`. Our designer has no such check — it can produce 8 sections that all use the same centered-stack layout with `bg-default`.

**The 8 rules:**

1. **Adjacent Section Variety** — no two adjacent sections may use the same `layout_pattern`
2. **Contrast Break Frequency** — max 3 consecutive `visual_role: content` without a `contrast-break`
3. **Visual Anchor Requirement** — at least 1 `visual_role: anchor` per page; 2 if >6 sections
4. **Visual Density Variation** — must include at least 1 `sparse` and 1 `dense`; max 3 consecutive same density
5. **Hero Dominance** — exactly 1 `visual_role: hero`, must be `full-bleed-media` if bg image, ≥60vh
6. **CTA Contrast** — CTA must use highest available contrast pairing vs neighbors
7. **Footer Distinction** — footer must differ in `layout_pattern` from section above
8. **Pattern Family Repetition Ban** — same family (Grid, Text-forward, Media-heavy, Strip) max 2 consecutive

**What to steal:** Copy into `references/design/`. Add to designer Phase 3 — run 8-rule audit before proceeding.

---

## 44. Design system reference — contrast pairing, element selection, banned patterns

**Source:** `references/design/design-system.md`

Far more detailed than our `skills/design-system/SKILL.md`. Key additions:

**Contrast pairing table (enforced):**

| Background                            | Allowed text                                      | Forbidden                        |
| ------------------------------------- | ------------------------------------------------- | -------------------------------- |
| `bg-default`, `bg-subtle`, `bg-muted` | `text-primary`, `text-secondary`, `text-tertiary` | `text-inverse`                   |
| `bg-inverse`                          | `text-inverse` ONLY                               | `text-primary`, `text-secondary` |
| `bg-brand`                            | `text-inverse` ONLY                               | everything else                  |

**Element selection** — 13 semantic HTML elements with "Use for" / "Never use for". Required landmarks: skip-to-content, `<main id="main-content">`, `aria-label` on `<section>`.

**15 banned patterns** including `text-primary` on `bg-inverse` (invisible), `text-inverse` on `bg-default` (invisible), `text-primary` for icons, `@apply` with semantic tokens, inline `box-shadow` for focus.

**What to steal:** Copy into `references/design/`. Merge banned patterns into design-system skill.

---

## 45. React patterns reference — exact imports, file locations, component structure

**Source:** `references/develop/react/patterns.md`

Our developer agent has generic instructions. The production specifies exact paths:

```
Section files:     app/src/pages/(home)/sections/{SectionName}.tsx
UI primitives:     app/src/components/ui/*
Shared wrappers:   app/src/components/shared/*
Motion helpers:    app/src/animations/*
```

**Exact imports the developer must use:**

```tsx
import { Heading2, Body } from "@/components/ui/typography";
import { Icon } from "@/components/ui/Icon";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
```

**6-part file structure for every section:**

1. React imports
2. No third-party imports (gsap forbidden here)
3. Local type definitions
4. Static data constants (typed)
5. Component function
6. Default export

**What to steal:** Copy into `references/develop/react/`. Developer Step 0: "Read this before writing any code."

---

## 46. Tailwind v4 token architecture reference

**Source:** `references/develop/tailwind-v4.md`

Explains the 3-layer token system (primitive → semantic → `@theme inline` bridge) and why `bg-brand` works but `bg-[var(--bg-brand)]` is wrong.

**What to steal:** Copy into `references/develop/`.

## Scripts & Lib — Don't Reinvent, Reference These

All source paths relative to `C:/Users/Martin/Desktop/Weband/weband-marketplace/plugins/website-builder/`

### Scripts (`scripts/`)

| File                                             | What it does                                                                                            | Priority |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------- | -------- |
| `scripts/validate-no-legacy-tailwind-syntax.mjs` | Scans .tsx/.ts for `[var(--` and raw text-size patterns. Run by QA.                                     | P1       |
| `scripts/check-typescript.sh`                    | `tsc --noEmit` with formatted output. Used by hooks and QA.                                             | P1       |
| `scripts/enforce-directory.sh`                   | Ensures files written to correct directories (sections in `sections/`, components in `components/ui/`). | P2       |

### Lib (`lib/`)

| File               | What it does                                                                                                                                                                                | Priority |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `lib/color.cjs`    | **Hex→OKLCH conversion, brand scale generation (50–950 from anchor), warm-tinted neutral scale.** Used by designer to build `tokens.css` programmatically instead of guessing OKLCH values. | **P0**   |
| `lib/scoring.cjs`  | Heuristic design quality scorer — 5 dimensions (Typography Hierarchy, Motion Coherence, Narrative Flow, Visual Distinctiveness, Token Cohesion). Returns 0–100. Used by design-critic.      | P1       |
| `lib/context.cjs`  | Markdown/YAML parsing, context assembly. Reduces "read 15 files" to "read 1 assembled context."                                                                                             | P2       |
| `lib/projects.cjs` | Canonical path resolution for `docs/design/`, `assets/`, `app/`. Lists section IDs from filesystem.                                                                                         | P2       |
| `lib/core.cjs`     | CLI arg parsing, plugin root resolution. Foundation for other lib modules.                                                                                                                  | P2       |
