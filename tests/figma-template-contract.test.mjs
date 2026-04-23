import test from "node:test"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import path from "node:path"

const repoRoot = "C:/Users/Martin/Desktop/Weband/website-builder-v2"

test("figma template contract seeds shared component axes and variable groups", async () => {
  const contractPath = path.join(repoRoot, "templates", "design", "template-contract.json")
  const mapPath = path.join(repoRoot, "templates", "design", "figma-map.json")

  const contract = JSON.parse(await readFile(contractPath, "utf8"))
  const map = JSON.parse(await readFile(mapPath, "utf8"))

  assert.equal(contract.components.button.componentSetName, "Button")
  assert.deepEqual(contract.components.button.variantAxes.variant, [
    "default",
    "outline",
    "secondary",
    "ghost",
    "destructive",
    "link",
  ])
  assert.deepEqual(contract.components.button.variantAxes.size, [
    "default",
    "xs",
    "sm",
    "lg",
    "icon",
    "icon-xs",
    "icon-sm",
    "icon-lg",
  ])
  assert.equal(contract.components.sectionShell.componentSetName, "SectionShell")
  assert.equal(contract.typography.variantSource, "textConfig")
  assert.equal(map.templateContract.path, "templates/design/template-contract.json")
  assert.equal(map.components.Button.kind, "component_set")
})
