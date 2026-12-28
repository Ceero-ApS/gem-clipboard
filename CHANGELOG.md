# Changelog

All notable changes to Gem are recorded here. Each version also has a matching
[GitHub Release](https://github.com/Ceero-ApS/gem-clipboard/releases) with downloads
and SHA-256 checksums. Format loosely follows [Keep a Changelog](https://keepachangelog.com);
Gem is pre-1.0, so minor versions may include breaking changes.

## [0.2.36] — 2026-12-28

- **AI titles through OpenRouter.** Settings → AI titles has a new service, OpenRouter, with a dropdown of six very cheap models that read text and images.
- **Titles for images.** With OpenRouter chosen, copied images and screenshots get titles too. Gem can't spot secrets inside images, so every new image is sent while it is on. OpenAI, Gemini and Anthropic still never receive images.
- **One API key per service.** Each AI service keeps its own saved key. Before, switching service reused the old key with the new one.
- **Settings finds newer updates.** Gem now checks each time you open Settings, so a newer version replaces one it found earlier.
- **Gem is now credited to WhatItShouldCost.** The app, its updates and your data stay the same.

## [0.2.35] — 2026-12-28

- **Settings stays in front.** Opening Gem while Settings was open put the panel on top of it. The panel now opens behind Settings.
- **Escape works in the API key field.** Pressing Escape while typing a key now closes Settings, as it does everywhere else in that window. Your saved key isn't changed.

## [0.2.34] — 2026-12-28

- **Readable buttons.** Green buttons such as "Download", "Restart & update" and "Save" turned light grey with white text when you pointed at them in light mode. They now stay green.
- **Native fonts on Windows.** Gem now uses Segoe UI on Windows, and Cascadia Mono or Consolas for code, instead of falling back to an Arial-like font.

## [0.2.33] — 2026-12-28

- **Security updates.** Updated the libraries Gem uses to clean up formatted clips and to compare versions when updating, fixing known vulnerabilities in them. The most serious one was in a feature Gem doesn't use.

## [0.2.32] — 2026-12-28

- **Settings remembers updates.** If Gem found or downloaded a new version while Settings was closed, Settings → Updates now shows it when you open it, with "Download" or "Restart & update" ready. Until now it went back to "Check for updates", so a waiting update was easy to miss.

## [0.2.31] — 2026-12-27

- **AI titles: Gem tells you when your API key is rejected.** If Anthropic, OpenAI or Gemini refuses the key, Settings → AI titles now says so in red, and a red dot marks AI titles in the sidebar. Until now clips simply stopped getting titles. The message appears after the next clip that needs a title, and clears once a working key is saved.

## [0.2.30] — 2026-12-27

- **Security: AI titles no longer send likely secrets.** With AI titles on, earlier versions sent copied private keys, API tokens and passwords to your AI provider like any other text. Short passwords could also be sent as examples alongside the next clip. Gem now skips clips that look like a key, token or password, and anything a password manager marks as concealed. If you copied secrets while AI titles were on, consider replacing them. Detection is by pattern, so an unlabeled password inside a longer text can still get through.
- **New Settings layout.** Settings is now split into General, AI titles and Updates, with a sidebar and one tidy row per setting. A dot marks Updates when a new version is ready, and downloads show a progress bar.

## [0.2.29] — 2026-12-27

- **New look.** The translucent glass is gone, replaced by solid, neutral surfaces with thin borders in both light and dark. Cards show a small colored icon for the clip type instead of a colored title bar, and green is the one accent color. The panel, preview, Settings and the welcome window all match.
- **Much lighter in the background.** Gem no longer renders your history while the panel is hidden, checks the clipboard less often once your computer has been idle for a minute, and no longer decodes a copied image again on every check. Launching and sitting idle use far less CPU.
- **Cleaner borders.** Cards and the search field no longer have a doubled top edge, and the panel's outline is no longer cut off at the corners.
- **Code highlighting now covers common languages only.** Clips in rarer languages may show without colors.
- **Fixed an "Object has been destroyed" error** when Gem was forced to exit with Settings open.

## [0.2.28] — 2026-10-21

- **"Update all titles" now shows its progress.** While a batch runs, Settings → AI titles shows a bar with a running count ("Updating titles · 120 / 435"), and the button stays disabled until it finishes. The progress is kept by the app itself, so closing and reopening Settings mid-run picks the bar back up.
- **Tidier AI-titles settings.** The re-title row sat flush against the API key field in 0.2.27; it now lives with the other title options (Model, Title style), and the key block keeps its own spacing.

## [0.2.27] — 2026-10-21

- **Fixed renaming a clip by double-clicking its title — it only worked on the first card.** The first click of the double-click ran the card's copy action, which moves that clip to the front of history; the strip re-ordered between the two clicks, so the second landed on a different card and the rename never started. Clicking a title bar no longer copies (clicking the card body still does).
- **New "Update all titles" button** in Settings → AI titles. It re-titles every saved clip, including ones you renamed, after a confirmation. Links and short one-liners are named locally; text, code and Markdown clips use one AI request each.

## [0.2.26] — 2026-10-21

- **Now built on Electron 42** (from 39), picking up roughly a year of Chromium and Node security and performance fixes, including the open Electron security advisories on the 39 line. No behaviour changes are intended.

## [0.2.25] — 2026-10-21

- **Sharper AI titles.** The titler now asks for specific, recognisable names — it keeps the distinguishing detail (a name, place, product or function) instead of calling things "text" or "snippet", answers in the clip's own language, and sees your last few titles so near-duplicates stay distinct. Long clips send their start *and* end rather than just the start, and code drops licence headers and imports first.
- **Links and short one-liners are named instantly, with no API call.** A link becomes its host and path; a single line of 40 characters or fewer is used as its own title.
- **New Title style setting** in Settings → AI titles: *Short* (3–6 words) or *Descriptive* (6–10 words).
- **New "Regenerate title" in the clip right-click menu** (text, code and Markdown clips, when AI titles are on).
- **Newest models.** Anthropic is now Haiku 5.5 / Sonnet 5.5 / Opus 5.5, OpenAI is GPT-6 Luna / 6.1 Sol / Astra, and Gemini is 3.5 Flash-Lite / 3.8 Flash / 4 Argon. OpenAI requests now use `reasoning_effort: none`, since `minimal` is no longer accepted. If you had an older model selected, Gem falls back to the cheapest current one for your provider.
- **Fixed the model picker not sticking.** The chosen model was dropped before it was saved, so Gem always used the cheapest model regardless of your pick.

## [0.2.24] — 2026-08-03

- **Fixed a flash when Settings closed by clicking outside the app.** Clicking outside both the panel and Settings dismisses them together — that un-dims the panel and fades it out in the same instant. The dim overlay used to pop off the screen the moment Settings closed instead of fading with it, flashing the brighter panel underneath for a frame mid-close. It now fades out in step with everything else.

## [0.2.23] — 2026-07-28

- **Fixed Esc leaving an empty panel behind.** Pressing Esc faded the cards out but never told the app to close the window, so the frosted rectangle stayed on screen — sitting over whatever you were working on until something else took focus. Every other way of dismissing the panel (clicking away, pressing the shortcut again, pasting) closed it properly; only Esc was affected. Esc now closes the panel with the same animation as everything else.
- **The clipboard strip's scrollbar no longer runs into the panel's rounded corner** — it's inset to line up with the cards above it.
- **Dragging a clip onto a pinboard now drags just its name.** The full-size card used to follow the cursor and cover the very tabs you were aiming at; you now drag a small labelled chip and can see where you're dropping.
- **Card headers are solid again.** They were painted as a translucent gradient, so the desktop showed through and every kind — code, link, colour, image — washed into the same hazy tint instead of reading as its own colour.
- **Images are teal instead of red.** The old header colour looked like an error state.
- **Now built on Electron 39** (from 35), so Gem picks up roughly a year of Chromium and Node security and performance work. Alongside it, the app's dependencies were updated in one batch — including DOMPurify, which sanitizes rendered Markdown previews.

## [0.2.22] — 2026-07-28

- **Fixed the doubled outline around the panel's corners.** The panel drew its top edge twice — a 1px hairline border plus an inset highlight in the same color right underneath it — so the top rendered 2px thick against 1px sides, and because the inset highlight is offset a pixel down, it curled around each corner. The result read as a second rounded rectangle sitting behind the panel, most visible at the top corners on macOS. One hairline now, even all the way around.

## [0.2.21] — 2026-07-27

- **Clipboard entries can now be renamed with a double-click**, not just via right-click → Rename — double-click a card's title bar to edit it in place.
- **Smarter AI-generated titles.** The AI titler now knows whether a clip is plain text, code, or Markdown and names it accordingly (e.g. naming a code snippet by what it does, not restating that it's "code"), instead of one generic prompt for every kind.

## [0.2.20] — 2026-07-17

- **Fixed the Settings shortcut dropdown being invisible on Windows.** Its `<select>` used a CSS gradient as the background, which macOS ignores (native menu) but Chromium on Windows renders itself and can't apply as a popup background — it silently fell back to plain white while the option text stayed near-white from the dark theme, making every unselected row unreadable. The popup rows now get an explicit solid, theme-aware color.

## [0.2.19] — 2026-07-15

- **Fixed a glitchy minimize/open animation.** The panel window itself (the frosted glass rectangle) stayed fully opaque while only the inner card shrank and faded away on dismiss, leaving a static box behind that then popped away abruptly — the window and card now fade in and out together, so nothing lingers.

## [0.2.18] — 2026-07-14

- **Fixed severe battery drain.** The clipboard watcher polls every 400ms (needed to catch copies promptly), but whenever an image sat on the clipboard it was re-encoding it to PNG on *every single poll tick* just to check whether it had changed — full DEFLATE compression of a multi-megapixel screenshot, 2.5 times a second, indefinitely, for as long as that image stayed on the clipboard. That kept the CPU from ever reaching a deep idle state. Change-detection now hashes the raw bitmap instead (no compression pass); the PNG is only encoded once, when an actual change is confirmed. Verified against a real, 5-day-uptime installed copy (which had accumulated ~3% average CPU usage) and reproduced with a synthetic 11MB screenshot: CPU now returns to ~0% within seconds of a capture and stays there for as long as the image sits on the clipboard.
- **Fixed the Windows installer actually crashing on launch.** `Gem-Windows-Setup.exe` was silently broken since the Windows build was first introduced — it crashed instantly with an access violation before ever reaching the app (a mismatched build toolchain on the machine producing these releases). Verified end-to-end on a real Windows VM: the installer now completes cleanly and Gem runs normally afterward.

## [0.2.17] — 2026-07-10

- **First-run onboarding window.** Gem now opens a proper welcome window on first launch that explains it lives in the menu bar / system tray, shows the shortcut, and how to use it — so a cold start no longer looks like "nothing happened" (the main "Windows won't launch" report). Re-openable anytime from the tray → *How to use Gem…*.
- **Configurable open shortcut.** The global hotkey is now a setting. Windows reserves **Ctrl+Shift+V** for "paste as plain text", so Gem now defaults to **Ctrl+Alt+V** on Windows (choose from a few presets in Settings → Shortcut). macOS stays on ⌘⇧V.
- **More resilient startup** — a tray-icon failure no longer aborts launch; onboarding and the shortcut still come up.
- Tray menu gains **How to use Gem…** and **Settings…** entries.

## [0.2.16] — 2026-07-09

- **Glass tuned to match the design mockup** — panel, cards, search, segments and Settings now use the approved Liquid Glass tokens (translucent surfaces, bright glass edges, top sheen) in both light and dark.
- **More polished card entries** — glassier tiles with a top sheen, translucent colored headers, and more depth.
- **Smoother open/close animation** — replaced the JS opacity timer with a GPU-composited CSS transition, fixing the minimize jitter.

## [0.2.14] — 2026-07-09

- Opening **Settings** now dims and blurs the clipboard panel behind it (a proper modal backdrop).
- **Clearer Liquid Glass** — more translucent surfaces with brighter specular edges and a stronger sheen, in both light and dark.

## [0.2.13] — 2026-07-09

- **Liquid Glass redesign.** The whole app is now far more translucent and glassy — stronger frosted blur, specular top-edge highlights, and a soft sheen on every surface (panel, cards, search, segments, Settings). The panel uses an adaptive frosted material so **light and dark are the same glass**, differing only in a subtle tint. Card headers become translucent colored glass.
- More generous spacing in the Settings window (section gaps and row breathing room).

## [0.2.12] — 2026-07-09

- Settings window now sits **above** the panel (the panel drops its always-on-top level while Settings is open).
- Fixed being unable to click away to dismiss the UI — auto-hide is now app-wide, so clicking out of the Settings window dismisses everything; moving focus between the panel and Settings is ignored.
- Added an **open/close animation**: the panel fades and warps up from the bottom on open, and fades out on close. Paste still hides instantly.

## [0.2.11] — 2026-07-09

- Opening Settings no longer minimizes the clipboard panel — it stays visible in the background. (Superseded by 0.2.12, which fixes the follow-on z-order/dismiss issues.)

## [0.2.10] — 2026-07-09

- Settings now opens as its own **screen-centered window** instead of being cramped inside the panel.
- API keys show a **masked preview** (first characters + dots) with an explicit **Save** button; the full key never leaves the main process.
- **Per-provider AI model picker** (OpenAI / Gemini / Anthropic), each defaulting to that provider's cheapest model (Haiku 4.5 / GPT-5 nano / Flash-Lite).

## [0.2.9] — 2026-07-08

- Clicking a clip copies it and **keeps the panel open** with a brief "Copied ✓" flash; the panel auto-hides when you switch away.

## [0.2.8] — 2026-07-08

- **Click to copy**: clicking a clip copies it to the clipboard and closes the panel so you can paste right away. Enter still pastes in place.

## [0.2.7] — 2026-07-08

- **First-run onboarding** walkthrough explaining the menu-bar app, ⌘⇧V, pasting, and pinboards.
- **In-app auto-updates** via electron-updater against the GitHub releases feed (Settings → Updates). Available from this version onward.

## [0.2.6] — 2026-07-07

- Refreshed **app/Dock icon** (dimensional emerald gem) and a solid, clearer **menu-bar glyph**.
- First-launch welcome notification + auto-opened panel.

## [0.2.5] — 2026-07-07

- **Universal macOS build** (Intel + Apple Silicon), signed with Developer ID and notarized.

## [0.2.4] — 2026-07-07

- macOS build is now **signed with a Developer ID and notarized by Apple** — opens with no Gatekeeper warning.

## [0.2.3] — 2026-07-07

- Fixed the macOS "Gem is damaged and can't be opened" error (ad-hoc signing).
- Cleaner social/preview (OG) image with the brand font.

## [0.2.2] — 2026-07-07

- AI titles kick in for shorter clips (from ~20 characters) and show a shimmering "Naming…" label while generating. AI titles remain opt-in (BYOK).

## [0.2.1] — 2026-07-07

- The panel now **floats**: inset from the screen edges with rounded corners and a soft shadow, on macOS and Windows.

## [0.2.0] — 2026-07-07

- **Windows support** (`Gem-Windows-Setup.exe`, x64) with an acrylic panel and Ctrl+Shift+V.
- New look: emerald gem on warm charcoal, no blue anywhere.

## [0.1.0] — 2026-07-07

- First public release for macOS: ⌘⇧V glass panel, context-aware cards (code, markdown, links, colors, images), pinboards, optional BYOK AI titles, and retention control.
