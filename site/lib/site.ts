export const SITE_URL = 'https://www.gemclipboard.app'
export const REPO_URL = 'https://github.com/Ceero-ApS/gem-clipboard'
export const MAC_URL = `${REPO_URL}/releases/latest/download/Gem-macOS-universal.zip`
export const WIN_URL = `${REPO_URL}/releases/latest/download/Gem-Windows-Setup.exe`
export const VERSION = '0.2.35'
/** Ships in the SoftwareApplication JSON-LD as dateModified. Bump with VERSION. */
export const VERSION_DATE = '2026-12-28'

/** Gem's maker, for attribution, authorship metadata and the Organization JSON-LD. */
export const MAKER = 'WhatItShouldCost'
export const MAKER_URL = 'https://whatitshouldcost.dk'

export const TAGLINE = 'Copy it once. Find it again.'
/** Search-result description — kept under ~155 chars so Google doesn't truncate it. */
export const META_DESCRIPTION =
  'Gem keeps what you copy, so you can search it and paste it again. A free, open-source clipboard manager for Mac and Windows. No account.'
/** The long form — used for OG/JSON-LD, where there is no snippet limit. */
export const DESCRIPTION =
  'Gem is a free, open-source clipboard manager for macOS and Windows. It keeps a searchable history of the text, links, images, colors and code you copy, with previews, boards for text you reuse and optional AI titles. Your history stays on your computer. No account, no subscription. Made by WhatItShouldCost.'

/** Short, extractable Q&A — powers both the visible FAQ and FAQPage JSON-LD (GEO). */
export const FAQ: { q: string; a: string }[] = [
  {
    q: 'What is Gem?',
    a: 'Gem is a free, open-source clipboard manager for macOS and Windows. It keeps a searchable history of what you copy, with previews of code, Markdown, links, colors and screenshots. Press ⌘⇧V (Ctrl+Alt+V on Windows) to open it over any app.'
  },
  {
    q: 'Is there a free clipboard manager for both Mac and Windows?',
    a: 'Yes. Gem runs on both and is free and open source (MIT). It has a searchable history, previews of what you copied and boards for text you reuse, and it stores everything on your own computer.'
  },
  {
    q: 'Is Gem free?',
    a: 'Yes. Gem is open source under the MIT license. There is no subscription and no paid tier, so you get every feature.'
  },
  {
    q: 'Does Gem work on Windows?',
    a: 'Yes, on Windows 10 and 11 (x64). It opens with Ctrl+Alt+V, because many Windows apps use Ctrl+Shift+V for pasting as plain text.'
  },
  {
    q: 'Does Gem run on Intel Macs?',
    a: 'Yes. The Mac download runs on both Intel and Apple Silicon Macs, so there is only one file to pick.'
  },
  {
    q: 'Can I rename a clip in Gem?',
    a: 'Yes. Double-click a card’s title, or right-click the card and choose Rename. Gem keeps your name for it.'
  },
  {
    q: 'Can I change the keyboard shortcut that opens Gem?',
    a: 'Yes, under Settings → Shortcut. On macOS you can choose ⌘⇧V, ⌘⌥V, ⌃⇧V or ⌘⇧Space. On Windows it is Ctrl+Alt+V, Ctrl+Shift+Space, Alt+Shift+V or Win+Shift+V.'
  },
  {
    q: 'How is Gem different from Paste?',
    a: 'Gem is free, open source and runs on Windows as well as macOS. Paste is a paid app for Apple devices, and it syncs between them with iCloud. Gem does not sync: your history stays on the computer where you copied it.'
  },
  {
    q: 'Does Gem send my clipboard to the cloud?',
    a: 'Not unless you turn on AI titles. Your history is a file on your own computer, with no account, sync or telemetry. If you turn on AI titles with your own key, the text of new clips goes to the provider you chose, and with OpenRouter pictures do too. Gem also asks GitHub for new versions, which does not include anything you copied.'
  },
  {
    q: 'Does Gem use AI, and do I need an API key?',
    a: 'Only if you want it to. AI titles are off by default. Turn them on and Gem names new clips with your own OpenAI, Gemini, Anthropic or OpenRouter API key. The key is stored encrypted on your device and used only for titles.'
  },
  {
    q: 'How long does Gem keep my clipboard history?',
    a: '7 days by default. You can choose anything from 1 day to forever in Settings. Pinned items and anything on a board are always kept.'
  },
  {
    q: 'Is the macOS build of Gem signed and notarized?',
    a: 'Yes. It is signed with a Developer ID certificate and notarized by Apple, so it opens without a warning. If a much older version shows one, open System Settings → Privacy & Security and click “Open Anyway”, or download the current version.'
  }
]
