import test from "node:test"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import path from "node:path"

const repoRoot = "C:/Users/Martin/Desktop/Weband/website-builder-v2"

test("design-system contract defines shared token and component rules for Figma and React", async () => {
  const contractPath = path.join(repoRoot, "docs", "design-system", "contract.json")
  const raw = await readFile(contractPath, "utf8")
  const contract = JSON.parse(raw)

  assert.equal(contract.authority.sourceOfTruth, "docs/design")
  assert.equal(contract.sync.defaultExecutionRoute, "figma_first")
  assert.equal(contract.tokens.brand.scale.length, 11)
  assert.deepEqual(contract.components.button.variants.variant, [
    "default",
    "outline",
    "secondary",
    "ghost",
    "destructive",
    "link",
  ])
  assert.deepEqual(contract.components.section.variants.tone, [
    "default",
    "subtle",
    "muted",
    "inverse",
    "brand",
  ])
  assert.equal(contract.components.typography.variantSource, "textConfig")
  assert.equal(
    contract.components.button.figma.componentName,
    "Button"
  )
})
