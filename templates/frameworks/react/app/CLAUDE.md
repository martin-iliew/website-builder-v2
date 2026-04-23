# Claude Instructions

For any change involving UI, tokens, Tailwind theme aliases, component styling, or new visual variants, follow the canonical design-system guide first:

- [docs/design-system-guide.md](docs/design-system-guide.md)

Required rules:

- Treat `src/styles/tokens.css` as the source of truth for semantic styling tokens.
- Follow the token flow: raw token -> semantic token -> `@theme inline` alias -> utility class.
- Treat `src/components/ui/typography.tsx` and `src/styles/typography.css` as the source of truth for typography.
- Do not use raw palette tokens directly in TSX classes.
- Use typography components first for authored text.
- If that is not possible, use the typography CSS classes.
- Do not use raw text sizing utilities for authored copy.
- Prefer existing semantic utilities before creating new ones.
- If a new visual role is needed, add a semantic token and export it via `@theme inline` before using it in a component.
- Keep layout primitives on generic semantics and interaction primitives on control-specific semantics.

If a styling change introduces a new pattern or changes the contract, update `docs/design-system-guide.md` in the same change.
