# Gem

Clipboard manager for macOS and Windows (Electron). See AGENTS.md for commands and releasing.

## Decisions

### 2026-12-27: solid neutral UI replaces glassmorphism

- Opaque neutral surfaces, hairline borders, and one green accent reserved for
  selection, pins, links and primary actions. Clip kinds are identified by a small
  colored icon instead of a colored title bar.
- No vibrancy, acrylic or `backdrop-filter`. Window backgrounds in
  `src/main/index.ts` must match `--bg` in `src/renderer/src/styles.css`.
- References (Mobbin):
  [Vapi](https://mobbin.com/screens/593d7acd-2e16-4365-bcd6-02ce52f48f3b) and
  [Devin](https://mobbin.com/screens/274435b9-f420-4a7c-ab68-82514c1419f9) for the panel,
  [OpenAI Platform](https://mobbin.com/screens/5ee492d6-e7a3-40b1-bda8-39b786aaa311) for Settings.
- Rejected after rendering both: captions beneath cards (less room for content) and
  kind-tinted cards (muddy in dark mode, compete with syntax colors).
