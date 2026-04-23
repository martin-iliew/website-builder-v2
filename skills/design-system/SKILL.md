---
name: website-builder-design-system
description: Enforces design token usage, typography classes, and component primitives for the React-only website-builder-v2 workflow.
---

# Design System Rules

Apply these rules to every React component and section built in website-builder-v2.

## 1. Tokens first

The active token files live in:

- `app/src/styles/tokens.css`
- `app/src/styles/typography.css`
- `app/src/styles/fonts.css`

Use semantic utilities such as:

- `bg-default`
- `bg-inverse`
- `bg-brand`
- `text-primary`
- `text-secondary`
- `text-on-brand`
- `border-default`
- `border-subtle`
- `shadow-md`
- `shadow-xl`

Never use raw hex values, arbitrary `var(...)` Tailwind brackets, or Tailwind gray/white defaults for content styling.

## 2. Typography is named

Every text element must use one of the approved classes:

- `landing-hero`
- `heading-1` through `heading-7`
- `body`
- `body-small`
- `caption`
- `label`
- `small`
- `cta`
- `cta-sm`

Apply them via React `className`.

## 3. Reuse template primitives

Prefer the existing primitives before adding new wrappers:

- `SectionShell`
- `Typography`
- `MediaFrame`
- `Icon`

Every section must use `SectionShell` as its outer wrapper.

## 4. Hard blocks

Never introduce:

- hardcoded colors
- hardcoded font sizes
- raw `style={{ color: ... }}` content styling
- `text-4xl` / `text-sm` style classes for real copy
- wrapper-only `data-animate` attributes for multiple text nodes

## 5. Project customization source

The designer-owned source files live in `docs/design/styles/`. The developer copies them into `app/src/styles/` before implementation.

The canonical base structure comes from the plugin's shipped `styles/tokens.css`.
