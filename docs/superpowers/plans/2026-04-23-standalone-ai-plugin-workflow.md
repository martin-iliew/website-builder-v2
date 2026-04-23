# Standalone AI Plugin Workflow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reframe `website-builder-v2` around a standalone AI plugin that owns the workflow, keeps specs authoritative, and treats Figma and React as downstream execution targets.

**Architecture:** Update the plugin metadata, orchestration commands, and worker-agent contracts so they all describe the same authority model and stage gates. Add regression coverage for the Figma bootstrap helper so repo metadata continues to encode spec-first authority after the refactor.

**Tech Stack:** Markdown command/agent specs, Node.js ESM helper script, Node test runner

---

### Task 1: Capture the approved architecture in repo docs

**Files:**
- Create: `docs/superpowers/plans/2026-04-23-standalone-ai-plugin-workflow.md`

- [ ] **Step 1: Write the implementation plan artifact**

Create this file so the repo records the approved architecture shift before changing the workflow docs.

- [ ] **Step 2: Verify the file exists**

Run: `Test-Path docs/superpowers/plans/2026-04-23-standalone-ai-plugin-workflow.md`
Expected: `True`

### Task 2: Rewrite the workflow authority model

**Files:**
- Modify: `.claude-plugin/plugin.json`
- Modify: `.claude-plugin/marketplace.json`
- Modify: `commands/designer.md`
- Modify: `commands/developer.md`
- Modify: `commands/design-init-figma.md`
- Modify: `commands/design-export-figma.md`
- Modify: `agents/designer.md`
- Modify: `agents/developer.md`

- [ ] **Step 1: Define the failing behavior via content assertions**

Identify the stale instructions that still make Figma a peer authority or a default execution driver:
- `agents/designer.md` says Figma is the live source of truth.
- `commands/designer.md` asks the user too late whether to go to Figma or code.
- `agents/developer.md` treats Figma as a live driver instead of an approved downstream design bundle.

- [ ] **Step 2: Rewrite the docs to the new model**

Implement these rules consistently:
- the standalone AI plugin owns orchestration and approvals
- `docs/design/` stays canonical through idea, draft spec, final spec, and approved design
- hard gates block Figma or React execution before final spec approval
- Figma-first is the default execution route for new concepts and design-system work
- React-first is an exception for existing-product fidelity work
- Figma and React adapters consume approved artifacts instead of competing for authority

- [ ] **Step 3: Review for cross-file consistency**

Re-read the edited files and confirm they all describe the same stage order and authority hierarchy.

### Task 3: Lock helper script metadata to the same authority model

**Files:**
- Modify: `scripts/init-figma-project.mjs`
- Modify: `templates/design/init-figma-project.mjs`
- Create: `tests/init-figma-project.test.mjs`

- [ ] **Step 1: Write the failing regression test**

Add a test that runs the helper in a temporary repo and asserts:
- the generated map declares the standalone AI plugin as orchestration owner
- Figma is marked as a downstream target
- `docs/design` remains canonical

- [ ] **Step 2: Run the test to watch it fail**

Run: `node --test tests/init-figma-project.test.mjs`
Expected: failure because the script still emits the older Figma-centric metadata.

- [ ] **Step 3: Update both helper script copies**

Change the generated metadata and sync contract wording so they match the standalone-plugin model and no longer imply that Figma participates in orchestration authority.

- [ ] **Step 4: Re-run the targeted test**

Run: `node --test tests/init-figma-project.test.mjs`
Expected: pass

### Task 4: Run repository verification

**Files:**
- Modify: `package.json` only if needed for test execution

- [ ] **Step 1: Run the package test command**

Run: `npm test`
Expected: the `init-figma-project` regression test passes

- [ ] **Step 2: Manually inspect the key workflow files**

Re-open the edited command and agent files and verify they consistently encode:
- spec-first authority
- hard approval gates
- explicit route selection
- Figma/React as downstream targets
