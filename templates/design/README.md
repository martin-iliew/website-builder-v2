# Figma Template Packaging

Ship the design-system template with this plugin as `templates/design/source-template.fig` whenever possible.

Why this exists:

- A bundled `.fig` file avoids depending on one user's private Figma permissions.
- Importing or duplicating the whole file preserves variables, styles, and component relationships better than reconstructing the file node-by-node.
- Each target repo should create its own project-specific Figma file and store that file's URL and key under `docs/design/`.

Recommended release layout:

- `templates/design/source-template.fig`
- `templates/design/figma-sync.md`
- `templates/design/figma-map.json`
- `templates/design/template-contract.json`
- `templates/design/init-figma-project.mjs`

The bundled Figma template should match the shared contract in `template-contract.json`.

At minimum, the template should already contain:

- a `Button` component set with the approved `variant` and `size` axes
- a `SectionShell` component set with the approved `tone`, `height`, and `width` axes
- text styles that match the shared typography variant names
- variable collections that support the shared color, spacing, radius, and font aliases

If the binary `.fig` file is missing from the plugin package, the AI must still treat `template-contract.json` and `figma-map.json` as the authoritative definition of what the downstream Figma file should contain.

Fallback:

- If you cannot ship `source-template.fig`, configure a shared template URL in the repo-local `docs/design/figma-sync.md` and `figma-map.json`.
- That shared file must allow viewer duplication/export or the bootstrap flow will fail for other users.
