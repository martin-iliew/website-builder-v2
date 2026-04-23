import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, readFile, rm } from "node:fs/promises"
import os from "node:os"
import path from "node:path"

import { main } from "../scripts/init-figma-project.mjs"

test("init-figma-project records Figma as a downstream target under spec-first orchestration", async () => {
  const repoRoot = await mkdtemp(path.join(os.tmpdir(), "website-builder-v2-"))

  try {
    const output = []

    await main(
      ["--repo", repoRoot, "--project-name", "Acme Launch"],
      {
        now: "2026-04-23T10:00:00.000Z",
        stdout: (text) => output.push(text),
        openUrl: () => {
          throw new Error("openUrl should not be called during metadata generation")
        }
      }
    )

    const figmaMap = JSON.parse(
      await readFile(path.join(repoRoot, "docs", "design", "figma-map.json"), "utf8")
    )
    const figmaSync = await readFile(path.join(repoRoot, "docs", "design", "figma-sync.md"), "utf8")

    assert.equal(figmaMap.orchestration.owner, "standalone_ai_plugin")
    assert.equal(figmaMap.targets.figma.role, "downstream_design_target")
    assert.equal(figmaMap.targets.react.role, "downstream_implementation_target")
    assert.equal(figmaMap.sourceOfTruth, "docs/design")
    assert.match(
      figmaSync,
      /The standalone AI plugin owns orchestration, approvals, and routing\./
    )
    assert.match(
      figmaSync,
      /Figma is a downstream design target that consumes approved specs and emits sync metadata\./
    )
    assert.match(
      figmaSync,
      /React is a downstream implementation target and should start only after approved design state\./
    )
  } finally {
    await rm(repoRoot, { recursive: true, force: true })
  }
})
