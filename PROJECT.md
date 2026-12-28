# Gem

Clipboard manager for macOS and Windows (Electron). See AGENTS.md for commands and releasing.

## Decisions

### 2026-12-28: Gem is credited to WhatItShouldCost, and the site uses its typeface

- "By WhatItShouldCost" everywhere, linking to https://whatitshouldcost.dk. The .com is an
  unrelated company. Repository and release addresses stay under `Ceero-ApS`.
- The site uses Hanken Grotesk alone, headings at weight 500, as WhatItShouldCost does. It
  replaced Bricolage Grotesque and Instrument Sans, which looked like a generated template.
- Copy is plain sentences: no small capitals above headings, no underlined headline words,
  no slogans in threes. Say exactly when Gem goes online.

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

### 2026-12-27: Settings is a sidebar plus grouped rows

- One pane at a time (General, AI titles, Updates) instead of one long scroll. Every
  setting is a row in a bordered group: name and hint left, one control right.
  Changes save immediately, so the window has a close button and no "Done".
- A new setting goes in an existing group; add a pane only when it fits none.
- A problem the user must fix replaces that row's hint in `--danger`, with a dot on the
  pane in the sidebar. `--danger` is used for nothing else.
- References (Mobbin):
  [ChatGPT](https://mobbin.com/screens/396e6b9f-9eaf-4a3b-94a6-bc2a8f898331) and
  [Microsoft Copilot](https://mobbin.com/screens/6b2ff76b-aeea-47aa-a184-ccbe6f35b26d) for the sidebar,
  [Microsoft Teams](https://mobbin.com/screens/31f112a6-8329-4475-a70c-a27ff030b53c) for the groups,
  [Langdock](https://mobbin.com/screens/3255e6bd-ff69-477f-9762-ef14f56b35cc) for provider and key rows.

### 2026-12-28: OpenRouter titles images, the other providers don't

- Image clips go to an AI provider only when OpenRouter is chosen, so nobody who set up
  another provider for text starts sending screenshots after an update.
- The model list is short and fixed: very cheap, reads images, answers without reasoning,
  and has hosts that don't keep prompts (requests set `data_collection: deny`).
- Each provider keeps its own saved key; switching never sends one provider's key to another.
