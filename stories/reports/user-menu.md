# Consistency report: User menu

Failed · status stable · whole component · 2026-11-28

- ✓ Spacing, radius, colour and type use tokens
- ✗ Motion uses --duration-*, --ease-* and motionTokens
  - raw value: .8s
  - raw value: 2.4s
- ✓ Respects reduced motion
- ! Built from Silicon UI components where they exist (warning)
  - Raw <button> (5). Reviewer: is a Silicon UI component the better choice here?
- ✓ Registered with title, description, category and status
- ✓ Has a demo (and so a Storybook story)
- ✓ Named in CHANGELOG.md
- ! Every prop has a doc comment (warning)
  - Undocumented: UserMenuProps.user, UserMenuProps.defaultStatus, UserMenuProps.onStatusChange, UserMenuProps.theme, UserMenuProps.defaultTheme, UserMenuProps.onSignOut, UserMenuProps.signOutKeys, UserMenuProps.align, UserMenuProps.open, UserMenuProps.defaultOpen, UserMenuProps.onOpenChange, UserMenuProps.className
