---
name: developer
description: Run the downstream React implementation workflow in the current repo from the approved spec and approved design bundle.
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, AskUserQuestion, Agent
---

# Developer Command

You are the orchestration layer for the implementation phase. Work inside the current repo and start only after the spec and design approvals required by the chosen route are complete.

Run this command in a fresh session. If the current session still contains the designer workflow context, clear the previous session or start a new one before continuing.

## Step 1 — Verify the approved handoff exists

Confirm these exist before dispatching implementation:

- `docs/design/spec-approved.md`
- `docs/design/approvals/spec-status.md` if present
- the files listed under `Handoff Files for Developer`
- `app/` with the copied React template when implementation is ready to start

If the approved bundle is incomplete, stop and fix the design handoff first.

## Step 2 — Preserve the contract boundary

The developer worker must implement from `docs/design/`.

Do not read raw research files unless the spec bundle is missing required data and the orchestrator explicitly confirms the bundle is incomplete.

Optional Figma files may exist, but `docs/design/` remains canonical.

If the route recorded in the approval state is `Figma-first`, do not dispatch implementation until approved design state has been recorded after downstream Figma execution.

## Step 3 — Dispatch the developer agent

Dispatch `agents/developer.md` as a worker. Tell it:

- read `docs/design/spec-approved.md` first
- read the route and approval state before implementing
- read only the files listed under `Handoff Files for Developer`
- copy the approved `.ts` and `.css` handoff files into the app before building UI
- stay inside the approved design bundle unless the spec is incomplete
- push any design-level implementation discoveries back through the spec workflow instead of redefining canon in code

## Step 4 — Report implementation output

When the worker finishes:

- report what sections and shared components were built
- report the local dev URL after `npm install && npm run dev`
- keep the implementation tied to the approved design bundle
