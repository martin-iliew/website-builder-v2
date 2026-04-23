---
name: design-init-figma
description: Initialize repo-local metadata for the downstream Figma target used by the approved spec-first workflow.
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, AskUserQuestion
---

# Design Init Figma Command

Use this command to bootstrap the downstream Figma target for the current repo before export or import.

`docs/design/` remains canonical. The standalone AI plugin owns orchestration. Figma gets a project-specific workspace for approved design execution only.

## Step 1 — Ensure the repo-local sync files exist

Confirm these files exist, creating them from the plugin templates if needed:

- `docs/design/figma-sync.md`
- `docs/design/figma-map.json`
- `docs/design/init-figma-project.mjs`

## Step 2 — Create the project-specific Figma file

Preferred order:

1. Duplicate the shared template URL for this repo and let that duplicated template file become the designer working file.
2. If exact local-file portability is needed, import `templates/design/source-template.fig` instead.
3. Do not create a separate blank MCP file as part of the default bootstrap flow, because that opens the wrong file and breaks the expectation that the duplicated template is the working file.

The goal is:

- a single duplicated or imported template file as the downstream design working file
- full-file template preservation when `.fig` import or shared duplication is chosen

Naming rule:

- If you are importing a local `.fig`, rename the local file to the project name before import. That is the cheapest reliable way to get the new Figma file name to match the repo automatically.
- If you are duplicating a shared URL, the current Figma write API in this runtime cannot rename the document or file automatically afterward. Record the new URL in the repo, then rename the file once in Figma if it still says `Copy of ...`.

## Step 3 — Record the project file in the repo

Bootstrap the duplicate flow:

```bash
node docs/design/init-figma-project.mjs --repo . --project-name "<repo name>" --template-url "<template figma url>" --open-duplicate-url true
```

The script should skip reopening that duplicate URL if the repo is already waiting on the duplicated file URL. Use `--force true` only when you intentionally want to reopen the duplicate flow.

Then, once the duplicated file exists, record it:

```bash
node docs/design/init-figma-project.mjs --repo . --project-name "<repo name>" --project-url "<new figma url>"
```

This writes the repo-local Figma URL/key and downstream target metadata into:

- `docs/design/figma-sync.md`
- `docs/design/figma-map.json`

If the new project file URL is still unknown, the command should leave an explicit wall and next step in those files instead of silently stopping at `pending`.

Desktop-app handoff requirement:

- Opening the recorded project file in the desktop app depends on Figma browser preferences, not a private app protocol the plugin can control directly.
- The user must enable `Open links in desktop app` in the browser for Figma, log into the same Figma account in both browser and desktop app, and allow local network access or Apps on device for `figma.com`.

## Step 4 — Stop when the repo is configured

Do not export or import design content as part of this command.
Its job ends once the repo-specific Figma workspace is recorded locally as a downstream target.
