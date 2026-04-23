---
name: website-builder-storytelling-spec
description: Spec writing patterns for the designer-led website-builder-v2 workflow. Covers page arc, component spec structure, typed data handoff files, and approval rules.
---

# Storytelling Spec — Writing Guide

A website-builder spec is a closed handoff bundle, not a loose moodboard. It must let the React developer implement the page from `docs/design/` alone.

## 1. Story arc

The page should cover these beats:

- hook
- tension
- resolution
- proof
- depth
- invitation

The optimal range is 7 to 9 sections.

## 2. Required handoff files

The designer bundle should include:

- `docs/design/research-summary.md`
- `docs/design/style-direction.md`
- `docs/design/structure.md`
- `docs/design/design.md`
- `docs/design/spec-approved.md`
- `docs/design/data/copy.ts`
- `docs/design/data/images.ts`
- `docs/design/data/contacts.ts`
- `docs/design/data/navigation.ts`
- `docs/design/styles/tokens.css`
- `docs/design/styles/typography.css`
- `docs/design/styles/fonts.css`

## 3. Component spec split

Shared component specs live under:

- `docs/design/components/ui/`
- `docs/design/components/layout/`

Section specs live under:

- `docs/design/sections/`

Use numbered filenames such as `01-hero.md`.

## 4. Section spec requirements

Each section spec must include:

- narrative role
- exact copy
- typography classes
- token usage
- image references from `docs/design/data/images.ts`
- component usage
- animation annotations with trend-kit pattern names
- responsive notes

Every visible text element should have an explicit animation target.

## 5. Approval rules

`docs/design/design.md` is the human-readable master spec.

`docs/design/spec-approved.md` is the implementation gate. It must:

- reference every design artifact
- define `Handoff Files for Developer`
- keep the developer inside `docs/design/`
- avoid forcing the developer back into `research/`

Only write `spec-approved.md` when the bundle is review-ready.
