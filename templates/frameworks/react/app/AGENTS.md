# Agent Instructions

This repository has a canonical AI-facing design-system guide:

- [docs/design-system-guide.md](/C:/Users/Martin/Desktop/Weband/Repositories/vite/docs/design-system-guide.md)

Any agent editing UI code, tokens, variants, Tailwind theme aliases, or visual states must follow that guide.

Minimum contract:

- Use `src/styles/tokens.css` as the token source of truth.
- Preserve the architecture: raw token -> semantic token -> `@theme inline` alias -> utility class.
- Use `src/components/ui/typography.tsx` and `src/styles/typography.css` as the typography source of truth.
- Do not style TSX with raw palette variables or arbitrary one-off color values.
- Use typography components first for authored text.
- If that is not possible, use the typography CSS classes.
- Do not use raw text sizing utilities for authored copy.
- Prefer existing semantic utilities.
- Add new semantics in `tokens.css` before introducing new utility usage.
- Keep shared layout components on generic semantic aliases.
- Keep interactive controls on explicit surface, text, border, and state semantics.

If you change the styling contract, update `docs/design-system-guide.md` in the same change.
