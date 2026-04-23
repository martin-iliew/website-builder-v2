---
name: website-builder-visual-taste
description: Visual style selection and design direction for website-builder-v2 landing pages. Covers four consolidated style families — Cinematic, Editorial, Modern, and Bold — with baseline settings for DESIGN_VARIANCE, MOTION_INTENSITY, and VISUAL_DENSITY. Use when the designer agent is choosing a visual direction or when reviewing whether a design fits the chosen style.
---

# Visual Taste — Landing Page Style System

This skill consolidates 14 visual styles into 4 families matched to landing page storytelling. Choose one family, then a specific style within it. Apply its baseline settings and design directives to the full spec.

---

## Style Selection

### Match brand signals to a family:

| Signal | Family |
|--------|--------|
| Product-as-hero, immersive, dramatic scroll | **Cinematic** |
| Typography-led, magazine-paced, cultural | **Editorial** |
| Human, warm, professional polish | **Modern** |
| Bold, confrontational, high-energy campaign | **Bold** |

If the client is: startup / agency / service brand → Modern or Editorial.
If the client is: hardware / premium product / launch → Cinematic.
If the client is: fashion / culture / art-adjacent → Editorial or Bold.
If the client is: SaaS / tech tool / platform → depends on energy — Dark Cinematic or Modern.

---

## Family 1 — Cinematic

**Styles in this family:** cinematic-product · dark-luxe · gallery-minimal

**When to choose:** The product or service is the visual hero. Scroll triggers narrative reveals. The brand communicates premium, exclusive, or dramatic energy.

### Baseline settings:
- DESIGN_VARIANCE: 7
- MOTION_INTENSITY: 8
- VISUAL_DENSITY: 3

### Design directives:

**Layout:** Full-bleed first scene. Image fills the viewport. Text is secondary to the visual. Use pinned sections with scrub for story reveals. One strong scene at a time — never crowd two narratives on screen.

**Typography:** Display font carries the emotion. Headlines are large and sparse. Body copy is small against dark backgrounds. Never use centered hero unless the product IS the center (e.g. a physical object on a pedestal).

**Color:** Dark backgrounds preferred. Off-black (not pure black). Brand accent used sparingly — one moment per page where it hits hard. White text on dark. Avoid gradients from purple to blue.

**Motion intensity:** High. Image sequences on scroll. Text reveals are masked liftoffs (line mask). Parallax depth on image layers. Slow, confident easing — `power4.out`, never `bounce`. `scrub: 1` or higher for scroll-linked animations.

**Dark-luxe variant specifics:** Deep blacks, gold or cream accents. Sensual but not flashy. Section transitions use opacity and scale rather than slides. No bright CTAs — use outlined buttons with hover fills.

**Gallery-minimal variant specifics:** Image-led with extreme white space. Grid pacing with large gaps. Motion is subtle — soft fades and slight y-shifts. Typography is minimal and restrained.

---

## Family 2 — Editorial

**Styles in this family:** editorial-premium · swiss-system · monochrome-modern

**When to choose:** The story is told through text and image equally. The brand is intelligent, cultured, or design-aware. Magazine or publication energy.

### Baseline settings:
- DESIGN_VARIANCE: 5
- MOTION_INTENSITY: 3
- VISUAL_DENSITY: 4

### Design directives:

**Layout:** Grid-based. Strong vertical rhythm. Columns are deliberate — not just three equal cards. Mix wide and narrow columns. Use asymmetry to create tension between image and text.

**Typography:** Typography IS the design. Serif display for headlines against sans body. Contrast between font weights matters. Headlines run longer — allow wrapping. Use large type at full width as a design element.

**Color:** Restrained. Neutral backgrounds. One color used for punctuation — a bold red, a warm ochre, a deep green — not as a background but as a typographic accent or rule.

**Motion:** Minimal but precise. Text reveals are word-by-word stagger or character-by-character for editorial effect. `character-wave-stagger` or `scroll-word-opacity-highlight`. Smooth paragraph reveals. No dramatic transforms.

**Swiss-system variant specifics:** Strict grid. Horizontal rules as dividers. Numbers and labels for structure. Rational composition — everything is placed intentionally on a modular grid. Only functional motion.

**Monochrome-modern variant specifics:** Black and white or highly desaturated palette. Clarity through contrast and whitespace. Photography treated as black-and-white or with strong tone. Motion restrained — clip-path reveals and simple fades.

---

## Family 3 — Modern

**Styles in this family:** warm-modern · minimalism · quiet-luxury · soft

**When to choose:** The brand is professional, approachable, and trustworthy. The landing page needs to convert without being cold. Human energy with design polish.

### Baseline settings:
- DESIGN_VARIANCE: 5
- MOTION_INTENSITY: 4
- VISUAL_DENSITY: 4

### Design directives:

**Layout:** Balanced, spacious, breathable. Mix of full-width sections and contained-width text blocks. Asymmetric split layouts (60/40 image/text). Cards are used but not spammed — max 3 per grid unless it is a logo field.

**Typography:** Clean sans for body. Display font for headlines — warm, confident weight. Line height is generous. Body copy at 60–70ch max width.

**Color:** Warm neutral palette. Off-white backgrounds with warm tints. Brand color used as accent — one primary CTA color, used sparingly elsewhere. Never pure white, never pure black.

**Motion:** Confident but not dramatic. `fadeInUp`, `staggerFadeIn`, `createScrollReveal`. Stagger on card grids — `0.12s` per card. Section openings use a soft upward reveal. Hover states have gentle scale and shadow transitions.

**Quiet-luxury variant specifics:** Restraint above all. No animations that feel urgent. Slow fades. Generous white space. Typography refinement is the luxury signal, not motion.

**Soft variant specifics:** Rounded corners. Pastel accents. Friendly typography — slightly looser tracking. Motion has gentle `back.out(1.7)` ease for a soft overshoot feel.

---

## Family 4 — Bold

**Styles in this family:** brutalism · soft-brutalism · premium-bento

**When to choose:** The brand has a strong visual identity that can carry confrontational design. Campaign energy. Design itself is the statement.

### Baseline settings:
- DESIGN_VARIANCE: 8
- MOTION_INTENSITY: 6
- VISUAL_DENSITY: 5

### Design directives:

**Layout:** Asymmetric and deliberate. Oversized typography as layout element. Borders as structural dividers. Bento-style modular grids for feature storytelling. Break the expected — do not default to standard section widths.

**Typography:** Bold. Maximum contrast between sizes. Giant numerals for statistics. All-caps for labels and eyebrows. Condensed or expanded faces where available.

**Color:** High contrast. Bold accent. Unexpected color pairings that fit the brand. Dark sections alternating with light — not a uniform background throughout.

**Motion:** Expressive. `clip-path-text-reveal`, `3d-perspective-text-scroll`, `character-wave-stagger`. Hover states are magnetic or scale-based. Bento card motion uses staggered scale entrances.

**Premium-bento variant specifics:** Feature cards with motion on hover. Grid cells animate in staggered sequence. Each bento card has a distinct motion identity — not all the same animation.

**Soft-brutalism variant specifics:** Structure of brutalism, warmth of modern. Rounded corners on otherwise bold layouts. Vivid accent but not harsh. Motion has some energy but still feels polished.

---

## Anti-patterns (for all families)

- Never default to: centered hero → three feature cards → testimonial grid → pricing → FAQ → footer. This layout is banned.
- Never use the AI purple-blue aesthetic: no purple hero gradients, cyan-indigo SaaS fog, neon violet glows.
- Never use `h-screen` for the hero — use `min-h-[100dvh]`.
- Never leave a section without a clear role in the narrative.
- Never use images as pure decoration — every image carries meaning or story.
- Never mix warm and cool neutrals randomly. Decide on a temperature and commit.
