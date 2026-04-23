# Figma Sync Contract

- `connect_to_figma`: yes
- `docs/design` remains canonical: yes
- Preferred template source: `templates/design/source-template.fig`
- Shared template URL: `https://www.figma.com/design/rndiRxeDG69RNBJEEnEffh/Design-system?node-id=0-1&p=f&t=fIluPPmjv3ttu579-0`
- Duplicate URL:
- Project file name:
- Project file URL:
- Project file key:
- Last initialization:
- Initialization status:
- Rename status:

## Rules
- Each repo owns its own project-specific Figma file.
- Duplicate or import the full template file to preserve variables, styles, and component relationships.
- `docs/design/` remains the canonical contract until an explicit import step updates it.
- Figma never silently overwrites docs.

## Init Flow
1. Prefer a bundled `.fig` file so the plugin does not depend on one user's private Figma permissions.
2. If a bundled `.fig` file is unavailable, fall back to a shared template URL that viewers are allowed to duplicate.
3. After the new project file exists, record its URL and key here and in `figma-map.json`.
4. Export and import commands must target the project-specific file, never the shared template.

## Current Wall

## Next Step

## Rename Notes
- Desired Figma file name:
- Recommended import filename:
- Rename guidance:

## Notes
- Shipping the plugin with `templates/design/source-template.fig` is the most portable option.
- If the plugin only ships a shared Figma URL, that file must keep viewer duplication/export enabled.
- Component, section, and page mappings live in `docs/design/figma-map.json`.
