# Consistency report: Search field

Passed · status stable · whole component · 2026-11-28

- ✓ Spacing, radius, colour and type use tokens
- ✓ Motion uses --duration-*, --ease-* and motionTokens
- ✓ Respects reduced motion
- ! Built from Silicon UI components where they exist (warning)
  - Raw <input> (1). Reviewer: is a Silicon UI component the better choice here?
- ✓ Registered with title, description, category and status
- ✓ Has a demo (and so a Storybook story)
- ✓ Named in CHANGELOG.md
- ! Every prop has a doc comment (warning)
  - Undocumented: SearchFieldProps.value, SearchFieldProps.onValueChange
