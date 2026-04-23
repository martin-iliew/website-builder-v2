# Design System Guide

This file is the canonical design-system contract for this repository.

Any AI agent, automation, or contributor changing UI, tokens, component styling, or theme aliases must follow this guide before editing:

- [src/styles/tokens.css](/C:/Users/Martin/Desktop/Weband/Repositories/vite/src/styles/tokens.css)
- [src/styles/typography.css](/C:/Users/Martin/Desktop/Weband/Repositories/vite/src/styles/typography.css)
- [src/components/ui/section.tsx](/C:/Users/Martin/Desktop/Weband/Repositories/vite/src/components/ui/section.tsx)
- [src/components/ui/button.tsx](/C:/Users/Martin/Desktop/Weband/Repositories/vite/src/components/ui/button.tsx)
- [src/components/ui/typography.tsx](/C:/Users/Martin/Desktop/Weband/Repositories/vite/src/components/ui/typography.tsx)

## Purpose

The design system exists to keep visual decisions consistent and composable.

Do not style components by reaching straight into raw palette tokens from TSX. Do not invent one-off color utilities in component code. Put visual meaning into semantic tokens first, expose them through the correct `@theme inline` namespace, then consume them through Tailwind utilities.

## Token Architecture

The token system has four layers:

1. Raw tokens
   Example: `--brand-600`, `--neutral-200`, `--black-950`
2. Semantic tokens
   Example: `--bg-brand`, `--surface-brand`, `--text-primary`, `--border-focus`
3. Tailwind theme aliases in `@theme inline`
   Example: `--background-color-brand`, `--color-surface-brand`, `--text-color-primary`, `--border-color-focus`
4. Utility classes in components
   Example: `bg-brand`, `bg-surface-brand`, `text-primary`, `border-focus`

The expected flow is:

`raw token -> semantic token -> @theme inline alias -> utility class`

## Typography System

Typography is part of the design system, not an optional styling layer.

Primary sources:

- [src/components/ui/typography.tsx](/C:/Users/Martin/Desktop/Weband/Repositories/vite/src/components/ui/typography.tsx)
- [src/styles/typography.css](/C:/Users/Martin/Desktop/Weband/Repositories/vite/src/styles/typography.css)

Rules:

- Use the `Text` typography primitive for authored text first.
- If that is not possible, use the typography CSS classes directly.
- Never use raw text sizing utilities for authored copy.
- Never compose new type styles from ad hoc `text-*`, `leading-*`, `tracking-*`, or `font-*` utility combinations when a typography primitive already exists.
- Treat typography metrics and typography weight differently:
  - size, line-height, tracking, and paragraph spacing should sync exactly between code and Figma
  - font weight should use Tailwind's built-in weight vocabulary in code and matching `font/weight/*` variables in Figma
 - Keep heading hierarchy valid. Do not skip heading levels just because a larger or smaller visual style looks right.

Typography is exposed through a single preferred API:

- `Text` with a configured `variant` prop
- `variant="display-x-large"`, `display-large`, `display-medium`, `display-small`, `display-x-small`
- `variant="heading-x-large"`, `heading-large`, `heading-medium`, `heading-small`, `heading-x-small`
- `variant="body-x-large"`, `body-large`, `body-medium`, `body-small`, `body-x-small`
- `variant="label-large"`, `label-medium`, `label-small`

The `Text` configuration owns both:

- the HTML tag for each variant
- the typography CSS class for each variant

If semantics need to differ from the default mapping, use the optional `as` prop without changing the configured `variant`.

Use the `as` prop specifically for accessibility-driven one-off changes, such as keeping a visual `display-x-large` style while rendering an `h2` to avoid multiple `h1` elements or to preserve the page outline.

Typography CSS classes are the fallback when a dedicated component is not practical, such as:

- `code`
- `kbd`
- text inside third-party primitive slots
- button roots that own their own inline content layout

Figma typography should follow the same role+size structure for new work:

- `display/xl`, `display/lg`, `display/md`, `display/sm`, `display/xs`
- `heading/xl`, `heading/lg`, `heading/md`, `heading/sm`, `heading/xs`
- `body/xl`, `body/lg`, `body/md`, `body/sm`, `body/xs`
- `label/lg`, `label/md`, `label/sm`

Legacy Figma styles using `default` and `strong` can remain during migration, but new components and new screens should use the stable role+size style names. Weight should be configured through the shared `font/weight/*` variables, not encoded into the style family name.

### Typography Weight Contract

Font weight does not need a parallel CSS-token family when code is already using Tailwind utilities directly.

Use Tailwind's built-in utilities in code:

- `font-thin`
- `font-extralight`
- `font-light`
- `font-normal`
- `font-medium`
- `font-semibold`
- `font-bold`
- `font-extrabold`
- `font-black`

Figma should mirror that same naming as shared configuration variables:

- `font/weight/thin`
- `font/weight/extralight`
- `font/weight/light`
- `font/weight/normal`
- `font/weight/medium`
- `font/weight/semibold`
- `font/weight/bold`
- `font/weight/extrabold`
- `font/weight/black`

Rules:

- Do not create role-specific weight tokens such as `font/weight/body/default`.
- Do not invent alternate names like `regular` when Tailwind already defines the shared vocabulary as `normal`.
- Let each typography style choose one of the shared weight names.
- In Figma, bind text styles to `fontWeight` variables instead of leaving raw numeric weights or style-specific weight aliases.
- In shared CSS such as [src/styles/typography.css](/C:/Users/Martin/Desktop/Weband/Repositories/vite/src/styles/typography.css), only use Tailwind-compatible numeric weights (`100` through `900` in `100`-step increments). Do not leave intermediate values like `450` or `550` in the published type scale.

Good:

```tsx
<Text variant="display-small" className="text-primary">
  Build the homepage
</Text>
<Text variant="body-medium" className="text-secondary">
  Reusable sections keep layout consistent.
</Text>
<Button>Primary action</Button>
```

Good fallback:

```tsx
<code className="body-sm rounded bg-background px-1.5 py-0.5 text-primary">
  {`<Section tone="subtle">…</Section>`}
</code>
```

Bad:

```tsx
<h2 className="text-4xl font-semibold tracking-tight">Build the homepage</h2>
<p className="text-sm leading-6">Reusable sections keep layout consistent.</p>
```

## Source Of Truth

`src/styles/tokens.css` is the single source of truth for spacing, motion, semantic color, and theme alias definitions.

Rules:

- Raw palette values live in root custom properties.
- Semantic intent lives in root semantic custom properties.
- Tailwind-facing aliases live only in `@theme inline`.
- Component code should usually consume Tailwind utilities, not raw CSS variables.
- The preferred authoring path is `bg-*`, `text-*`, and `border-*` utilities generated from those aliases, not `var(--...)` in TSX.

## Raw Tokens

Raw tokens define palette and foundational values only.

Examples:

- `--brand-600`
- `--neutral-200`
- `--black-950`
- `--white-1000`

Rules:

- Raw tokens are not component API.
- Do not use raw palette tokens directly in TSX classes.
- Do not choose raw tokens in a component because they "look close enough".
- Raw tokens can be referenced by semantic tokens inside `tokens.css`.

Bad:

```tsx
<div className="bg-[var(--brand-600)] text-[var(--black-950)]" />
```

Good:

```tsx
<div className="bg-primary text-foreground" />
```

## Semantic Tokens

Semantic tokens express intent, not palette position.

Current semantic families include:

- Backgrounds: `--bg-default`, `--bg-muted`, `--bg-brand`
- Surfaces: `--surface-level-*`, `--surface-brand`, `--surface-hover`
- Text: `--text-primary`, `--text-secondary`, `--text-inverse`
- Borders: `--border-primary`, `--border-brand`, `--border-focus`

Rules:

- Semantic names should describe role or meaning.
- Semantic names should not encode raw palette numbers.
- Prefer names like `--text-secondary` or `--surface-selected`.
- Avoid names like `--pink-button` or `--gray-card-border`.

If a component needs a new visual role, add a semantic token first.

## `@theme inline` Contract

`@theme inline` is the bridge between semantic tokens and Tailwind utilities.

Examples:

- `--background-color-default` -> `bg-default`
- `--background-color-brand` -> `bg-brand`
- `--color-surface-brand` -> `bg-surface-brand`
- `--text-color-primary` -> `text-primary`
- `--text-color-on-brand` -> `text-on-brand`
- `--border-color-primary` -> `border-primary`
- `--border-color-focus` -> `border-focus`

Rules:

- Use the Tailwind namespace that matches the utility family you want to generate.
- Use `--background-color-*` for `bg-*` utilities.
- Use `--text-color-*` for `text-*` utilities.
- Use `--border-color-*` for `border-*` utilities.
- Use `--color-*` for general-purpose color aliases that are intentionally shared or not tied to one utility family, such as the current `surface-*` and `scrim-*` aliases.
- Do not force everything through `--color-*`.
- Do not bypass `@theme inline` and fall back to `var(--...)` in TSX just to reach a semantic token.
- If a semantic token exists in `:root` but is not exported in `@theme inline`, component classes will drift or fail.

Practical rule:

- If you want to write `bg-default`, add `--background-color-default`.
- If you want to write `text-primary`, add `--text-color-primary`.
- If you want to write `border-primary`, add `--border-color-primary`.
- If you want to write `bg-surface-brand`, keep using `--color-surface-brand`.
- Do not invent shadcn-style aliases like `background`, `foreground`, `primary`, or `ring` unless they are intentionally defined in `tokens.css` and documented here.

## Naming Rules

Use these naming rules consistently.

### Raw Tokens

- Format: `--<family>-<step>`
- Examples: `--brand-600`, `--neutral-300`

### Semantic Tokens

- Format: `--<role>-<meaning>`
- Examples: `--bg-default`, `--text-primary`, `--border-focus`, `--surface-brand`

### Theme Aliases

- Format depends on the utility family:
- `--background-color-<utility-name>`
- `--text-color-<utility-name>`
- `--border-color-<utility-name>`
- `--color-<utility-name>` for general-purpose color aliases
- Examples: `--background-color-default`, `--text-color-primary`, `--border-color-focus`, `--color-surface-brand`

### Utility Classes

- Format depends on Tailwind prefix:
  - `bg-default`
  - `bg-brand`
  - `text-primary`
  - `text-on-brand`
  - `border-primary`
  - `border-focus`
  - `bg-surface-brand`

## Component Consumption Rules

Component code should consume semantic utilities, not palette values.

Spacing should also consume spacing tokens when the component is a reusable layout primitive.

### Layout And Structural Components

Layout primitives should prefer generic semantic aliases:

- `bg-default`
- `text-primary`
- `bg-muted`
- `border-primary`

This is the contract layout primitives should follow, including [src/components/ui/section.tsx](/C:/Users/Martin/Desktop/Weband/Repositories/vite/src/components/ui/section.tsx).

Use generic aliases when the component represents page structure, layout, containers, or long-lived shared shells.

For spacing:

- Prefer spacing-token utilities like `py-section-md` for reusable section rhythm
- Keep horizontal page gutter, centering, and `max-width` on the inner wrapper, not on the outer section shell
- Avoid hard-coded section padding utilities in reusable layout primitives

`Section` is responsible for semantic surfaces and vertical layout spacing. The inner wrapper is responsible for horizontal gutters, centering, and width constraints. The text inside a section should still come from typography components or typography CSS classes.

### Interactive Components

Controls should prefer more specific semantic tokens:

- `bg-surface-brand`
- `hover:bg-surface-brand-hover`
- `text-on-brand` or `text-inverse` when the semantic meaning is explicitly inverse
- `border-brand`
- `focus-visible:border-focus`

This is the contract interactive controls should follow, including [src/components/ui/button.tsx](/C:/Users/Martin/Desktop/Weband/Repositories/vite/src/components/ui/button.tsx).

Use component-specific semantics when a control has distinct interactive states and should not inherit generic page-surface meaning.

Controls should also use the typography system for their label treatment. For buttons, this means applying `.label-lg`, `.label-md`, or `.label-sm` on the button root rather than composing raw `text-*` and `font-*` utilities or nesting a separate CTA text primitive.

## Current Component Examples

### `Section`

`Section` should use broad layout semantics:

- `default`: `bg-default text-primary`
- `subtle`: `bg-subtle text-primary`
- `muted`: `bg-muted text-primary`
- `inverse`: `bg-inverse text-inverse`
- `brand`: `bg-brand text-on-brand`
- `height="auto"`: intrinsic section height
- `height="screen"`: `min-h-svh` full-viewport section shell

Interpretation:

- `Section` is a layout primitive.
- It should stay on generic background and foreground semantics.
- It should use spacing tokens for reusable vertical rhythm.
- The outer section shell should stay full-bleed so the tone/background spans the viewport.
- Full-viewport sections should use the dedicated `height` variant on the outer shell rather than overloading `width`.
- `width="constrained"` and `width="wide"` should render centered max-width wrappers.
- `width="full"` should keep a full-width inner wrapper.
- Horizontal gutter should be built into the inner wrapper with the shared container padding token, not exposed as a separate inset prop.
- It should not reach for control-specific tokens like `surface-brand`.
- It should not own typography decisions for arbitrary child content.

Preferred usage:

```tsx
<Section
  tone="default"
  width="full"
  height="screen"
  className="..."
  id="hero"
>
  ...
</Section>
```

### `Button`

`Button` should use control semantics:

- `default`: `bg-surface-brand text-on-brand`
- `secondary`: `bg-surface-brand text-on-brand`
- `outline`: `border-brand hover:bg-muted hover:text-primary`
- focus styles: `border-focus`

Interpretation:

- `Button` is an interaction primitive.
- It should use surface and state semantics, not raw brand values.
- Hover, active, selected, and focus styles should all be described semantically.
- It should use the typography system for its label sizing rather than raw text utilities.

## Utility Alias Rules

The canonical alias contract should mirror the utility family it is meant to power.

Rules:

- Prefer `bg-default`, `bg-subtle`, `bg-muted`, `bg-brand`, and `bg-inverse` for background semantics.
- Prefer `text-primary`, `text-secondary`, `text-tertiary`, `text-inverse`, and `text-on-brand` for text semantics.
- Prefer `border-primary`, `border-subtle`, `border-strong`, `border-brand`, and `border-focus` for border semantics.
- Keep `--color-*` aliases for semantic families that are intentionally broader than one utility family, such as `surface-*`.
- Treat legacy aliases like `bg-background`, `text-foreground`, `border-ring`, and similar names as migration debt unless they are explicitly reintroduced in `tokens.css`.

## Brand Alias Rules

The `brand` family is not a free-for-all accent token.

In the current system:

- `bg-brand` is the main brand background utility
- `bg-surface-brand` is the filled control surface utility
- `text-on-brand` is the readable text color on brand fills
- `border-brand` is the brand border accent utility

Rules:

- Prefer `bg-brand` for page or section brand backgrounds.
- Prefer `bg-surface-brand` for interactive filled surfaces such as buttons.
- Prefer `text-on-brand` when text sits on a brand fill.
- Prefer `border-brand` for border accents.

## When To Add A New Token

Add a new token only when the visual role is genuinely new.

Good reasons:

- A new component state has meaning not covered by current semantics.
- A new surface type appears repeatedly across the system.
- Existing aliases would force misleading naming.

Bad reasons:

- A one-off screen needs a slightly different shade.
- A component wants a custom look unrelated to the rest of the system.
- Reusing a nearby semantic token feels inconvenient.

## How To Add A New Semantic Token

Follow this order:

1. Start from the component need.
2. Name the semantic role.
3. Add the semantic token in `:root`.
4. Map it in `@theme inline` using the namespace that matches the intended utility.
5. Consume it with a utility class.
6. Reuse it only if the meaning matches.

Example:

```css
:root {
  --surface-elevated: var(--neutral-50);
}

@theme inline {
  --color-surface-elevated: var(--surface-elevated);
}
```

Then in TSX:

```tsx
<div className="bg-surface-elevated" />
```

## What Not To Do

Do not:

- use raw palette tokens directly in component classes
- skip semantic token creation and add only a one-off theme alias
- create component-specific tokens with vague names
- use generic aliases for conflicting meanings
- bypass `@theme inline` by writing arbitrary color values in JSX
- bypass the typography system for authored text
- use raw text sizing utilities when a typography primitive already exists
- make `Section` consume control tokens
- make `Button` consume page-layout tokens when an interaction token exists

## Decision Heuristics For AI Agents

When editing or generating UI:

1. Ask whether the component is structural or interactive.
2. Ask whether the text can use a typography component.
3. Prefer existing semantic aliases before creating new ones.
4. If no semantic token fits, add one in `tokens.css`.
5. Export it through the correct `@theme inline` namespace.
6. Use the Tailwind utility, not the CSS variable directly in TSX.

Quick heuristic:

- Page shell, section, card, container: use generic aliases
- Page shell, section, card, container: prefer `bg-default`, `text-primary`, and `border-primary`
- Button, input, chip, tab, menu item: use control semantics
- Focus state: use `border-focus`, and only add a ring alias if it is intentionally defined in `tokens.css`
- Inverse text on dark/brand fills: use `text-inverse` or `text-on-brand`
- Authored text: use `Text` first, typography CSS classes second, raw text utilities never
- Prefer `Text` variant names that describe the configured role and size rather than composing separate role and size props in consumers

## Maintenance Rules

When changing tokens:

- preserve semantic meaning even if palette values change
- update `@theme inline` whenever a new semantic utility is introduced, using the correct namespace for the intended utility family
- keep aliases minimal and intentional
- prefer extending the current system over creating parallel naming schemes
- prefer utility names that let component authors write `bg-*`, `text-*`, and `border-*` classes directly instead of `var(--...)`

When changing components:

- update classes to consume semantic aliases
- update text to consume typography components or typography CSS classes
- avoid direct CSS variable references in TSX
- avoid raw `text-*`, `leading-*`, `tracking-*`, and `font-*` combinations for authored text
- keep variant names tied to behavior and tone, not raw color names

## Priority Order

When making styling decisions, follow this priority:

1. Reuse an existing semantic utility
2. Add a new semantic token
3. Export it in `@theme inline`
4. Consume it through Tailwind utilities

Do not invert that order.

## Canonical References

Primary source files:

- [src/styles/tokens.css](/C:/Users/Martin/Desktop/Weband/Repositories/vite/src/styles/tokens.css)
- [src/styles/typography.css](/C:/Users/Martin/Desktop/Weband/Repositories/vite/src/styles/typography.css)
- [src/components/ui/section.tsx](/C:/Users/Martin/Desktop/Weband/Repositories/vite/src/components/ui/section.tsx)
- [src/components/ui/button.tsx](/C:/Users/Martin/Desktop/Weband/Repositories/vite/src/components/ui/button.tsx)
- [src/components/ui/typography.tsx](/C:/Users/Martin/Desktop/Weband/Repositories/vite/src/components/ui/typography.tsx)

If a future change conflicts with this guide, update the guide in the same change so the design-system contract stays current.
