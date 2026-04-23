---
name: design-export-figma
description: Push the approved docs/design contract into the downstream Figma target without changing the React app. Updates figma-sync.md and figma-map.json.
allowed-tools: Read, Write, Edit, Glob, Grep, AskUserQuestion, Agent
---

# Design Export Figma Command

Use this command to export the approved design bundle into a repo-specific Figma file. `docs/design/` remains the canonical source of truth and the standalone AI plugin remains the orchestration authority.

Stay in the design-sync layer only. Do not modify implementation files or start the local app runtime from this command.

Hard gate:

- do not run this command before `docs/design/spec-approved.md` exists
- do not run this command unless the recorded route requires downstream Figma execution

## Step 1 — Read the approved design bundle

Read these files first:

- `docs/design/spec-approved.md`
- `docs/design/design.md`
- `docs/design/figma-sync.md`
- `docs/design/figma-map.json`
- `templates/design/template-contract.json`

If the repo does not yet have a project-specific Figma file URL or key recorded, initialize it first.

## Step 2 — Validate export readiness

Confirm the approved bundle includes the tokens, components, sections, page layout, approved route state, and template contract needed for export.

Before writing to Figma, read `templates/design/template-contract.json` and keep the downstream file aligned with its component axes and variable group expectations.

Bootstrap order:

1. Prefer duplicating the shared template URL so the duplicated template file itself becomes the repo's designer working file.
2. Record the new project file URL and key in both `docs/design/figma-sync.md` and `docs/design/figma-map.json`.
3. If exact local-file portability is required, import `templates/design/source-template.fig` and use that imported file as the working file.
4. Do not create a separate blank MCP file as the default path for designer work.

Naming rule:

- For `.fig` import, rename the local `.fig` file to the project name before importing it.
- For shared URL duplication, record the new project file URL in the repo, then rename the file once in Figma if it still has a generic duplicate name. The current Figma write API in this runtime cannot rename the document or file programmatically.

Use the plugin helper script to write those repo-local files after the project file exists:

```bash
node docs/design/init-figma-project.mjs --repo . --project-name "<repo name>" --project-url "<new figma url>"
```

If Figma tooling is unavailable in the current runtime, record pending export status in `docs/design/figma-sync.md`, do not pretend the export happened, and stop with clear next steps.

## Step 3 — Pre-flight: discover what exists in the file

Before writing a single node, run read-only `use_figma` calls to discover:

1. **Variable collections and variables** — call `figma.variables.getLocalVariableCollectionsAsync()` and `figma.variables.getLocalVariablesAsync()`. Build a lookup map keyed by variable name. Every color, spacing, and radius used anywhere in the export MUST come from this map via `figma.variables.setBoundVariableForPaint()` or `node.setBoundVariable()`. **Never pass a raw `{r,g,b}` color value to any fill, stroke, or property.**

2. **Text styles** — call `figma.getLocalTextStylesAsync()`. Build a lookup map keyed by style name. Every text node MUST have its `textStyleId` set to a style from this map. **Never set `fontSize`, `fontName`, `lineHeight`, or `letterSpacing` directly on a text node.**

3. **Existing components** — scan all pages for `COMPONENT` and `COMPONENT_SET` nodes. Reuse existing components as instances via `component.createInstance()` rather than recreating them.
4. **Template contract alignment** — verify that the file contains the component sets and text styles declared in `templates/design/template-contract.json`. If a required component set is missing, create it to match the contract before building sections.

If a variable or text style does not exist for a needed value, create it first — then use it. Never fall back to raw values.

## Step 4 — Export from docs to Figma

If Figma tooling is available, create or update the downstream design working pages and frames in this order:

### Page structure

- `Cover`
- `Foundations`
- `Components`
- `Sections`
- `Page`

### Non-negotiable construction rules — violations are bugs

**Rule 1 — Variables only, never raw values.**
All fills, strokes, and corner radii must be bound to variables:
```js
// CORRECT
const paint = figma.variables.setBoundVariableForPaint(
  { type: 'SOLID', color: { r: 0, g: 0, b: 0 } },
  'color',
  variableObject
);
node.fills = [paint];

// WRONG — never do this
node.fills = [{ type: 'SOLID', color: { r: 0.78, g: 0.19, b: 0.17 } }];
```

**Rule 2 — Text styles only, never raw font properties.**
Every text node must use a text style:
```js
// CORRECT
textNode.textStyleId = textStyleMap['body/lg'].id;

// WRONG — never do this
textNode.fontSize = 18;
textNode.fontName = { family: 'Inter', style: 'Regular' };
```
If the file has no Faberge text styles loadable in the plugin runtime, use the nearest Inter-based style and name the node to indicate the production font: `node.name = 'headline [Faberge display/xl in production]'`.

**Rule 3 — Auto-layout on every container, no manual x/y positioning of children.**
Every frame that contains children must have `layoutMode` set to `'VERTICAL'` or `'HORIZONTAL'`. Set `itemSpacing`, `paddingTop/Bottom/Left/Right`. Use `layoutSizingHorizontal = 'FILL'` / `'HUG'` / `'FIXED'` after appending children. Never position children by setting `child.x` or `child.y` inside an auto-layout frame.

**Rule 4 — Real components, not frame mockups.**
UI elements that repeat (Button, Card, Label, etc.) must be real Figma components:
```js
// CORRECT
const comp = figma.createComponent();
// ... configure with auto-layout + variable fills + text styles ...
const set = figma.combineAsVariants([comp, comp2], page);

// WRONG — never use a plain frame to represent a component
const fakeComp = figma.createFrame(); // this is not a component
```
Use `component.createInstance()` wherever the component appears in a section or page layout.

### Execution sequence

1. Discover variables and text styles (read-only calls — see Step 3).
2. Update primitive color variables if the file has generic template colors (e.g. update `color/brand/600` to match the project's brand color).
3. Create real master components on the `Components` page. Start by matching the shared contract exactly:
   - `Button` component set with `variant` and `size` axes from `templates/design/template-contract.json`
   - `SectionShell` component set with `tone`, `height`, and `width` axes from `templates/design/template-contract.json`
   - text styles aligned with the typography variant names in the template contract
   Then create any additional repeating elements. Use `figma.createComponent()` + `combineAsVariants()`. Bind all fills to variables. Apply text styles to all text nodes.
4. Build the `Foundations` page: color token swatches (each swatch `fills` bound to the matching variable), typography specimens (each specimen text node using its text style ID).
5. Build the `Sections` page: one frame per `docs/design/sections/*.md`, in approved order. Each frame uses auto-layout, semantic variable fills (dark surface → `color/bg/inverse`, light surface → `color/bg/default`), text styles for all text, and real component instances for buttons and cards.
6. Build the `Page` frame: full page assembly stacking all section frames vertically, using component instances throughout.
7. Build the `Cover` page: auto-layout frame, variable fills, text styles.
8. After each major write, return all created node IDs and update `figma-map.json`.
9. If downstream Figma edits change structure, content, or layout intent, stop and reconcile those changes back into `docs/design/` before further execution.

### Incremental approach

Work in one `use_figma` call per logical unit (one component, one section, one page). Never try to build everything in a single call. Validate with `get_screenshot` after components and after the page assembly.

## Step 5 — Update sync metadata

Update:

- `docs/design/figma-sync.md`
- `docs/design/figma-map.json`

Record:

- export status
- repo-specific Figma file URL and file key
- mapped components, sections, and pages
- the fact that Figma remains a downstream target tied to the approved spec

Never mark export complete if the tooling did not actually run.
