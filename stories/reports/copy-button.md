# Consistency report: Copy button

Passed · status stable · changes since e5d47b89b04bbc89e17f24131c0ddc017e212220 · 2026-11-29

- ✓ Spacing, radius, colour and type use tokens
- ✓ Motion uses --duration-*, --ease-* and motionTokens
- ✓ Respects reduced motion
- ✓ Built from Silicon UI components where they exist (warning)
- ✓ Registered with title, description, category and status
- ✓ Has a demo (and so a Storybook story)
- ✓ Named in CHANGELOG.md
- ! Every prop has a doc comment (warning)
  - Undocumented: CopyButtonProps.value, CopyButtonProps.label, CopyButtonProps.className, CopyButtonProps.iconOnly, CopyButtonProps.variant, CopyButtonProps.disabled, CopyButtonProps.onCopied
