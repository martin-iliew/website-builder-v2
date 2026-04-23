# End-to-End Workflow Example

This file shows one complete example run of the current `website-builder-v2` workflow.

It is intentionally concrete. Instead of placeholders, it follows one fictional company from `/designer` to `npm run dev` so you can see:

- what the `/designer` command asks
- what the designer agent asks
- which files already exist in the plugin
- which files are copied into the project
- which files are created fresh by the designer
- which files are copied into `app/` by the developer

## Running example brand

**LumenGrid** is a fictional company used throughout this walkthrough.

- Company: LumenGrid
- Website: `https://lumengrid.example`
- What the company does: energy analytics software for industrial facilities
- Primary page goal: book a demo
- Audience: operations leaders, plant managers, energy teams
- Visual direction: modern / polished with a slightly cinematic hero

---

## File Lifecycle Labels

Throughout this document, every file is described with one of these labels:

- **Already in template**: exists inside this plugin before a project is created.
- **Copied from template**: copied from this plugin into the target project during `/designer`.
- **Created by designer command**: written by `commands/designer.md`.
- **Created by designer agent**: written fresh under `docs/design/`.
- **Updated after designer approval**: revised by the designer after review.
- **Copied into app by developer agent**: moved from `docs/design/` into `app/` before implementation.

---

## Step 1 — User Runs `/designer`

The user opens a repo, starts the design phase there, and does not pass a project path.

Example:

```text
/designer
```

The current working repo is the project.

### What `/designer` asks first

- What company or project is this for?
- Is there an existing website connected to the project? If yes, what is the URL and what parts matter?
- What the company does
- Primary page goal
- Visual energy direction
- Any hard constraints

### Example answers

- Company name: LumenGrid
- Existing website connected to the project: "Yes. `https://lumengrid.example`. Reuse positioning and product screenshots, but redesign the page."
- What the company does: "We help factories spot wasted energy and act on it."
- Primary page goal: "Book demos with operations teams."
- Visual energy direction: "Modern/polished."
- Hard constraints: "Use deep green, avoid startup gradients, keep copy plainspoken."

---

## Step 2 — `/designer` Scaffolds the Repo

The command checks the current repo for:

- `docs/research/`
- `docs/design/`
- `app/`
- `assets/fonts/`
- `assets/images/`

If `research/` does not exist yet, the plugin creates it. The workflow does not assume the user prepared it beforehand.

The command then creates a predictable workspace such as:

- `research/discovery/company/brand/`
- `research/discovery/company/contacts/`
- `research/discovery/assets/images/`
- `research/discovery/assets/logos/`
- `research/discovery/research/`
- `research/strategy/requirements/`

### Files and folders created here

- **Created by designer command**: `docs/research/`
- **Created by designer command**: `docs/design/content/`
- **Created by designer command**: `docs/design/data/`
- **Created by designer command**: `docs/design/styles/`
- **Created by designer command**: `docs/design/components/ui/`
- **Created by designer command**: `docs/design/components/layout/`
- **Created by designer command**: `docs/design/sections/`
- **Created by designer command**: `app/`

---

## Step 3 — The Full React Template Is Copied

### Content templates

These files already exist in this plugin:

- **Already in template**: `templates/content/content-brief.md`
- **Already in template**: `templates/content/contacts-template.md`
- **Already in template**: `templates/content/images-template.md`

They are copied into the project as:

- **Copied from template**: `docs/design/content/content-brief.md`
- **Copied from template**: `docs/design/content/contacts-template.md`
- **Copied from template**: `docs/design/content/images-template.md`

### Example: what was already in the template

`templates/content/content-brief.md` starts as a blank guided form:

```md
## Company Snapshot

- Company name:
- Website URL:
- What the company does:
- Primary audience:
- Primary conversion goal:
```

After copy, the project version starts with the same blank content. Later, the designer agent fills it in.

### Full React app template

The plugin copies the entire folder:

```text
templates/frameworks/react/app/ -> app/
```

It is important that this is the whole repo template copy, not a hand-picked list of individual files.

These are just highlighted examples from that full copy:

- **Already in template**: `templates/frameworks/react/app/CLAUDE.md`
- **Already in template**: `templates/frameworks/react/app/ARCHITECTURE.md`
- **Already in template**: `templates/frameworks/react/app/src/assets/images.ts`
- **Already in template**: `templates/frameworks/react/app/src/styles/index.css`
- **Already in template**: `templates/frameworks/react/app/src/pages/(home)/page.tsx`

Examples inside the copied project:

- **Copied from template**: `app/CLAUDE.md`
- **Copied from template**: `app/ARCHITECTURE.md`
- **Copied from template**: `app/src/assets/images.ts`
- **Copied from template**: `app/src/styles/index.css`
- **Copied from template**: `app/src/pages/(home)/page.tsx`

### Example: what was already in the React template

`app/CLAUDE.md` already includes this rule after copy:

```md
- Read `design.md` in the project root as mandatory design contract before changing product code.
```

That line is not generated per project. It ships with the template.

---

## Step 4 — `build-context.md` Is Written

The designer command writes the designer agent's first input file.

- **Created by designer command**: `docs/design/build-context.md`

### Example snippet

```md
# Build Context

## Current repo

lumengrid-site

## Runtime

React is always selected

## Company context

- Company name: LumenGrid
- Existing website connected to the project: yes
- Existing website URL: https://lumengrid.example
- What they do: Energy analytics software for industrial facilities
- Primary page goal: Book demos
```

This file is new. It does not exist in the template.

---

## Step 5 — Designer Agent Starts

The designer agent reads `docs/design/build-context.md` first, then begins its workflow in the same session started by `/designer`.

## Stage 1 Questions — Research and Brand

### What the AI asks the designer

- Company name
- Is there an existing website connected to this project? If yes, what URL matters?
- What the company does
- Primary page goal
- Any brand references or competitors
- Any hard constraints

### Example answers

- "LumenGrid helps industrial teams find wasted energy fast."
- "Our closest reference is modern enterprise software, not flashy SaaS."
- "Competitors feel too technical and cold."
- "No purple, no neon, no vague sustainability slogans."

### Files influenced

- **Created by designer agent**: `docs/design/research-summary.md`

### Example snippet

```md
## Company snapshot

LumenGrid sells energy visibility software for industrial operations teams.

## Audience

Plant managers, energy analysts, and operations leaders.

## Differentiators

- Faster signal detection
- Clear plant-level recommendations
- Practical ROI framing
```

---

## Step 6 — Stage 2 Content Collection

The designer agent makes sure the copied content templates exist, then asks how each one should be handled.

### What the AI asks the designer

For each file, the AI asks whether to:

- answer now
- have the AI research it
- use placeholders temporarily

That decision is made for:

- `docs/design/content/content-brief.md`
- `docs/design/content/contacts-template.md`
- `docs/design/content/images-template.md`

### Example answers

- `content-brief.md`: "Answer now"
- `contacts-template.md`: "AI researches"
- `images-template.md`: "Use placeholders temporarily"

### How copied template files get updated

`docs/design/content/content-brief.md` started as a blank copied template. After the designer answers, it becomes:

```md
## Company Snapshot

- Company name: LumenGrid
- Website URL: https://lumengrid.example
- What the company does: Industrial energy analytics software
- Primary audience: Operations and energy teams
- Primary conversion goal: Demo requests
```

That means this file is now:

- **Copied from template**
- **Updated after designer approval**

### New typed handoff files created here

- **Created by designer agent**: `docs/design/data/copy.ts`
- **Created by designer agent**: `docs/design/data/images.ts`
- **Created by designer agent**: `docs/design/data/contacts.ts`
- **Created by designer agent**: `docs/design/data/navigation.ts`

### Example: `copy.ts`

```ts
export const copy = {
  hero: {
    headline: "See energy waste before it hits output.",
    body: "LumenGrid helps industrial teams spot anomalies, rank fixes, and prove savings.",
    cta: "Book a live demo",
  },
} as const;
```

### Example: `images.ts`

```ts
export const images = {
  "hero-plant": {
    src: "https://images.example/lumengrid/control-room.jpg",
    alt: "Operators reviewing plant energy dashboards",
    intendedUsage: "hero",
    sourceStatus: "researched",
  },
} as const;
```

If the designer already has brand assets, the AI tells them to place files in `docs/design/assets/` and then records those files in `images.ts` with alt text and intended usage.

---

## Step 7 — Stage 3 Visual Direction

Now the designer agent asks style questions.

### What the AI asks the designer

- preferred brand colors
- preferred fonts
- visual mood
- reference sites
- things to avoid

The user might answer:

- brand colors: "deep green and warm neutrals"
- preferred fonts: "no opinion"
- visual mood: "modern, calm, credible"
- reference sites: "enterprise software, but more premium"
- things to avoid: "no startup gradients"

### Files created here

- **Created by designer agent**: `docs/design/style-direction.md`
- **Created by designer agent**: `docs/design/styles/tokens.css`
- **Created by designer agent**: `docs/design/styles/typography.css`
- **Created by designer agent**: `docs/design/styles/fonts.css`

### Example: `style-direction.md`

```md
## Chosen style

Modern

## Why

LumenGrid needs enterprise trust and operational clarity, not consumer-app energy.

## Key decisions

- Deep green as accent, not full-page fill
- Warm off-white base
- Clean sans typography
```

### Example: what changes relative to the template

- `styles/tokens.css` in the plugin is the canonical structure.
- `docs/design/styles/tokens.css` is a newly generated project-specific version.
- Later, the developer copies that project-specific version into `app/src/styles/tokens.css`.

So the lifecycle is:

- **Already in template**: `styles/tokens.css`
- **Created by designer agent**: `docs/design/styles/tokens.css`
- **Copied into app by developer agent**: `app/src/styles/tokens.css`

---

## Step 8 — Stage 4 Page Structure

The designer agent proposes a story arc and asks the designer to review it.

### What the AI asks the designer

The AI proposes sections, then asks the designer to **approve, remove, reorder, or add sections**.

Typical prompt categories:

- Should the hero be more product-led or outcome-led?
- Do you want a proof section before or after process?
- Is there a case study section?
- Should the CTA repeat earlier?

### Example approved structure

1. Hero
2. Operational pain
3. Product resolution
4. Proof and metrics
5. How it works
6. Invitation / CTA

### Files updated here

- **Created by designer agent**: `docs/design/structure.md`
- **Created by designer agent**: `docs/design/data/navigation.ts`

### Example: `navigation.ts`

```ts
export const navigation = {
  items: [
    { label: "Why LumenGrid", href: "#why" },
    { label: "How It Works", href: "#process" },
    { label: "Results", href: "#proof" },
  ],
  cta: { label: "Book a live demo", href: "#cta" },
} as const;
```

---

## Step 9 — Stage 5 Component and Section Specs

The designer agent writes reusable specs and numbered section specs.

### Files created here

- **Created by designer agent**: `docs/design/components/ui/button.md`
- **Created by designer agent**: `docs/design/components/ui/card.md`
- **Created by designer agent**: `docs/design/components/layout/header.md`
- **Created by designer agent**: `docs/design/components/layout/footer.md`
- **Created by designer agent**: `docs/design/sections/01-hero.md`
- **Created by designer agent**: `docs/design/sections/02-operational-pain.md`

### Example: `01-hero.md`

```md
# Hero

## Copy

Headline: See energy waste before it hits output.
Body: LumenGrid helps industrial teams spot anomalies, rank fixes, and prove savings.

## Components

- SectionShell
- Typography
- MediaFrame
- Button

## Animations

- hero-headline -> splittext-line-mask-lift
- hero-body -> scroll-trigger-reveal
```

These files do not come from a template. They are new designer outputs.

---

## Step 10 — Stage 6 Master Spec and Approval Gate

The designer agent writes two key files:

- **Created by designer agent**: `docs/design/design.md`
- **Created by designer agent**: `docs/design/spec-approved.md`

### Their roles

- `design.md`: human-readable master spec
- `spec-approved.md`: implementation gate and file index

### Example: `spec-approved.md`

```md
# Spec Approved — LumenGrid Landing Page

## Handoff Files for Developer

- docs/design/design.md
- docs/design/data/copy.ts
- docs/design/data/images.ts
- docs/design/data/contacts.ts
- docs/design/data/navigation.ts
- docs/design/styles/tokens.css
- docs/design/styles/typography.css
- docs/design/styles/fonts.css
- docs/design/components/ui/button.md
- docs/design/components/layout/header.md
- docs/design/sections/01-hero.md
```

After the designer reviews the bundle and says it is ready, these files become:

- **Created by designer agent**
- **Updated after designer approval**

## Step 11 — Clear the Session, Then Run `/developer`

Once the designer approves `docs/design/spec-approved.md`, the design session ends.

The user must clear the session and start a fresh session in the same repo:

```text
/developer
```

This clean session boundary matters. The developer phase should start from the approved docs bundle, not from leftover chat context.

## Step 12 — Developer Agent Starts

The developer command checks:

1. `docs/design/spec-approved.md`
2. every file listed under `Handoff Files for Developer`

Then it dispatches the developer agent in that fresh session.

The developer does not go back into raw research unless the spec bundle is incomplete.

### What the developer sees already in the template

Inside the copied React app, these files already exist before any implementation:

- **Copied from template**: `app/ARCHITECTURE.md`
- **Copied from template**: `app/CLAUDE.md`
- **Copied from template**: `app/src/assets/images.ts`
- **Copied from template**: `app/src/styles/index.css`
- **Copied from template**: `app/src/pages/(home)/page.tsx`

For example, `app/src/assets/images.ts` starts as a placeholder file:

```ts
export const images: Record<string, string> = {
  // Example entries (replaced per project):
};
```

It exists already, but it is meant to be replaced by project handoff data.

---

## Step 13 — Developer Copy Step

Before building UI, the developer copies approved design artifacts into the app.

### Files copied here

- **Copied into app by developer agent**: `docs/design/data/copy.ts` -> `app/src/assets/copy.ts`
- **Copied into app by developer agent**: `docs/design/data/images.ts` -> `app/src/assets/images.ts`
- **Copied into app by developer agent**: `docs/design/data/contacts.ts` -> `app/src/assets/contacts.ts`
- **Copied into app by developer agent**: `docs/design/data/navigation.ts` -> `app/src/assets/navigation.ts`
- **Copied into app by developer agent**: `docs/design/styles/tokens.css` -> `app/src/styles/tokens.css`
- **Copied into app by developer agent**: `docs/design/styles/typography.css` -> `app/src/styles/typography.css`
- **Copied into app by developer agent**: `docs/design/styles/fonts.css` -> `app/src/styles/fonts.css`
- **Copied into app by developer agent**: `docs/design/design.md` -> `design.md`

### Example of file evolution

`app/src/assets/images.ts`:

1. **Copied from template** with placeholder comments
2. **Copied into app by developer agent** with real `LumenGrid` image data

After copy, it may look like:

```ts
export const images = {
  "hero-plant": "https://images.example/lumengrid/control-room.jpg",
} as const;
```

`design.md` in the project root:

- does **not** come from the React template
- is **copied into app by developer agent** from `docs/design/design.md`
- becomes the mandatory contract file referenced by `app/CLAUDE.md`

---

## Step 14 — Developer Builds the React Site

Using the copied data and specs, the developer creates or updates:

- `app/src/components/ui/*`
- `app/src/components/layout/*`
- `app/src/pages/(home)/sections/*`
- `app/src/animations/animations.ts`
- `app/src/animations/homePage.ts`

### Example implementation mapping

- `docs/design/components/ui/button.md` -> informs `app/src/components/ui/button.tsx`
- `docs/design/components/layout/header.md` -> informs `app/src/components/layout/header.tsx`
- `docs/design/sections/01-hero.md` -> informs `app/src/pages/(home)/sections/hero.tsx`

The developer pulls copy and media from:

- `app/src/assets/copy.ts`
- `app/src/assets/images.ts`
- `app/src/assets/contacts.ts`
- `app/src/assets/navigation.ts`

---

## Step 15 — Final Verification and Dev Server

The developer confirms:

- every section uses `SectionShell`
- every text element uses named typography classes
- every animated element has a `data-animate`
- every `data-animate` value is handled in `app/src/animations/homePage.ts`
- the page order matches `docs/design/structure.md`

Then the developer runs:

```bash
npm install && npm run dev
```

The final result is a running React app built from the approved `docs/design/` handoff.

---

## Condensed File Timeline

### Plugin-owned before any project exists

- `templates/content/content-brief.md`
- `templates/content/contacts-template.md`
- `templates/content/images-template.md`
- `templates/frameworks/react/app/...`
- `styles/tokens.css`

### Created or copied during `/designer`

- `docs/research/`
- `docs/design/build-context.md`
- `docs/design/content/*.md`
- `app/*`

### Created by the designer

- `docs/design/research-summary.md`
- `docs/design/style-direction.md`
- `docs/design/data/*.ts`
- `docs/design/styles/*.css`
- `docs/design/components/**/*.md`
- `docs/design/sections/*.md`
- `docs/design/design.md`
- `docs/design/spec-approved.md`

### Copied by the developer into implementation surfaces

- `app/src/assets/*.ts`
- `app/src/styles/*.css`
- `design.md`

This is the full intended flow of the current React-only designer-led workflow.
