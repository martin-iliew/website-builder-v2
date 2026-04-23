# Design System Contract

This directory defines the shared contract the standalone AI plugin must use when it builds downstream Figma and React outputs.

## Purpose

The goal is to keep design and code close enough that:

- the AI can apply a brand by editing token values instead of rebuilding components
- Figma can reuse existing component sets and variables
- React can reuse existing components and token aliases
- drift is blocked by a shared component and token contract

`docs/design/` remains the workflow source of truth for project-specific work. This directory defines the stable system contract that project specs should target.

## Contract Layers

1. Raw tokens
   These are the primitive scales such as `brand-50` through `brand-950`, neutral scales, and alpha blacks/whites.
2. Semantic tokens
   These map the primitives into reusable meanings such as `bg-brand`, `surface-brand`, `text-primary`, `border-focus`, and spacing aliases.
3. Component contracts
   These define which variants exist, which semantic tokens each component must bind to, and how Figma and React names should align.
4. Sync rules
   These define how the AI updates brand values, writes CSS overrides, updates Figma variables, and decides when a component needs a new variant instead of an ad hoc override.

## Current Scope

The first shared vertical slice is:

- Button
- Section
- Typography

This is enough to make the AI operate from a real system instead of improvising surface-by-surface.

## Required AI Behavior

- Update brand and project token overrides first.
- Recompute semantic token aliases from those approved values.
- Push matching values into Figma variables.
- Use existing Figma components when the approved variants exist.
- Use existing React components when the approved variants exist.
- If a requested design needs a new tone, size, or state, update the contract and spec first instead of adding one-off overrides in Figma or code.

## Drift Rules

- Figma and React may not invent their own variant names for these components.
- Structural changes must update the spec and contract before downstream execution continues.
- Cosmetic changes must still reconcile back into the spec before the next major stage.
- If code and Figma disagree, the approved spec plus this contract wins until implementation approval changes canon.
