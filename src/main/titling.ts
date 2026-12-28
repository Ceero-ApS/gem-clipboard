import Anthropic from '@anthropic-ai/sdk'
import type { AiProvider, ClipKind, TitleStyle } from '../shared/types'

// Pure (no Electron) so scripts/title-eval.ts can drive the same code path.

export type EnrichableKind = 'text' | 'code' | 'markdown' | 'image'

export const MIN_CHARS = 20
const SNIPPET_MAX = 2500
const SNIPPET_HEAD = 1800
const TIMEOUT_MS = 20_000
const ONE_LINER_MAX = 40
const BAD_TITLES = new Set(['text', 'code', 'snippet', 'untitled', 'clipboard', 'content', 'markdown', 'image', 'screenshot'])

const KIND_HINT: Record<EnrichableKind, string> = {
  text:
    'This is a plain-text clipping. Name its specific subject or purpose, keeping the most ' +
    'distinguishing detail (a name, place, product, amount, or topic). Examples: ' +
    '"Berlin flight booking confirmation", "Landlord rent increase email", "Dentist appointment Thursday 3pm".',
  code:
    'This is a source code snippet. Name what the code does, using the main function, class or ' +
    'command name and its purpose, not the language. Examples: "Debounce hook for search input", ' +
    '"Postgres users table migration", "Docker build and push script".',
  markdown:
    'This is a Markdown document. Name its subject, drawing on its heading or first section. ' +
    'Examples: "Q3 launch checklist", "Auth service API reference".',
  image:
    'This is a copied image, often a screenshot. Name what it shows, using the app, page, person, ' +
    'object or the most telling visible text. Examples: "Stripe payout settings page", ' +
    '"Login form validation error", "Golden retriever on a beach".'
}

const STYLE_HINT: Record<TitleStyle, string> = {
  short: '3-6 words, under 40 characters',
  descriptive: '6-10 words that capture both the subject and its key detail, under 80 characters'
}

export function buildPrompt(kind: EnrichableKind, style: TitleStyle, recent: string[]): string {
  const distinct =
    recent.length > 0
      ? ` Titles of other recent clips, for contrast (make this one clearly distinct if its subject differs): ${recent.join(' | ')}.`
      : ''
  return (
    'You name clipboard snippets for a clipboard manager. ' +
    KIND_HINT[kind] +
    ' Be specific and concrete so the clip is recognisable at a glance among many similar ones; ' +
    'avoid vague words like "snippet", "text", "content", "info" or "code".' +
    distinct +
    ` The title must be ${STYLE_HINT[style]}, in sentence case, in the same language as the clip, ` +
    'with no quotes and no trailing punctuation. ' +
    'Reply with ONLY a JSON object: {"title": "<the title>"}\n\n' +
    (kind === 'image' ? 'Name the attached image.' : 'Name this snippet:\n\n')
  )
}

/** Title without an API call for clips that don't need one; null → ask the model. */
export function localTitle(kind: ClipKind, content: string): string | null {
  const text = content.trim()
  if (kind === 'link') {
    try {
      const url = new URL(/^www\./i.test(text) ? `https://${text}` : text)
      const host = url.hostname.replace(/^www\./, '')
      const path = url.pathname === '/' ? '' : decodeURIComponent(url.pathname).replace(/\/$/, '')
      return (host + path).slice(0, 60)
    } catch {
      return null
    }
  }
  if (kind === 'text' && !text.includes('\n') && text.length >= 2 && text.length <= ONE_LINER_MAX) {
    return text
  }
  return null
}

const LICENSE_RE = /licen[sc]e|copyright|SPDX/i
const IMPORT_RE = /^\s*(import\s|from\s+\S+\s+import\s|const\s+\S+\s*=\s*require\(|#include\s|using\s|package\s)/

function stripBoilerplate(code: string): string {
  let s = code.replace(/^﻿/, '').trimStart()
  const block = /^\/\*[\s\S]*?\*\//.exec(s)
  if (block && LICENSE_RE.test(block[0])) s = s.slice(block[0].length).trimStart()
  const lines = s.split('\n')
  let i = 0
  while (i < lines.length && /^\s*(\/\/|#(?!include))/.test(lines[i]!) && LICENSE_RE.test(lines[i]!)) i++
  while (i < lines.length && (IMPORT_RE.test(lines[i]!) || lines[i]!.trim() === '')) i++
  const rest = lines.slice(i).join('\n').trim()
  // Imports alone are the whole clip → keep them, they're all there is to name.
  return rest.length >= 40 ? rest : s
}

/** Head + tail for long clips — the useful part is often at the end. */
export function prepareSnippet(kind: EnrichableKind, content: string): string {
  const s = kind === 'code' ? stripBoilerplate(content) : content.replace(/^﻿/, '').trimStart()
  if (s.length <= SNIPPET_MAX) return s
  return `${s.slice(0, SNIPPET_HEAD)}\n[… ${s.length - SNIPPET_MAX} characters omitted …]\n${s.slice(-(SNIPPET_MAX - SNIPPET_HEAD))}`
}

export function parseTitle(raw: string): string | null {
  let candidate = raw
  const json = /\{[\s\S]*\}/.exec(raw)
  if (json) {
    try {
      const parsed = JSON.parse(json[0]) as { title?: unknown }
      if (typeof parsed.title === 'string') candidate = parsed.title
    } catch {
      // not JSON after all — fall through to first-line handling
    }
  }
  const firstLine = candidate.trim().split('\n')[0] ?? ''
  const cleaned = firstLine
    .replace(/^["'“”‘’`]+|["'“”‘’`.]+$/g, '')
    .trim()
    .slice(0, 80)
  if (cleaned.length < 2 || BAD_TITLES.has(cleaned.toLowerCase())) return null
  return cleaned
}

/** The provider refused the API key itself, as opposed to a passing failure. */
export function isKeyRejected(err: unknown): boolean {
  return err instanceof Anthropic.AuthenticationError || err instanceof KeyRejectedError
}

class KeyRejectedError extends Error {}

async function httpError(provider: string, res: Response): Promise<Error> {
  const body = await res.text()
  const message = `${provider} ${res.status}: ${body.slice(0, 200)}`
  // Gemini answers 400, not 401, for a key it doesn't recognise.
  return res.status === 401 || body.includes('API_KEY_INVALID')
    ? new KeyRejectedError(message)
    : new Error(message)
}

export async function requestTitle(
  provider: AiProvider,
  model: string,
  key: string,
  prompt: string,
  /** Data URL of the clip's image; only OpenRouter takes one. */
  image?: string
): Promise<string> {
  switch (provider) {
    case 'anthropic': {
      const client = new Anthropic({ apiKey: key, timeout: TIMEOUT_MS, maxRetries: 1 })
      const response = await client.messages.create({
        model,
        max_tokens: 256,
        messages: [{ role: 'user', content: prompt }]
      })
      const block = response.content.find((b) => b.type === 'text')
      return block && block.type === 'text' ? block.text : ''
    }
    case 'openai': {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          reasoning_effort: 'none',
          max_completion_tokens: 256,
          response_format: { type: 'json_object' },
          messages: [{ role: 'user', content: prompt }]
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS)
      })
      if (!res.ok) throw await httpError('OpenAI', res)
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
      return data.choices?.[0]?.message?.content ?? ''
    }
    case 'openrouter': {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          reasoning: { enabled: false },
          max_tokens: 256,
          response_format: { type: 'json_object' },
          // Skip hosts that may store or train on what they're sent.
          provider: { data_collection: 'deny' },
          messages: [
            {
              role: 'user',
              content: image
                ? [
                    { type: 'text', text: prompt },
                    { type: 'image_url', image_url: { url: image } }
                  ]
                : prompt
            }
          ]
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS)
      })
      if (!res.ok) throw await httpError('OpenRouter', res)
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
      return data.choices?.[0]?.message?.content ?? ''
    }
    case 'gemini': {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 256, responseMimeType: 'application/json' }
          }),
          signal: AbortSignal.timeout(TIMEOUT_MS)
        }
      )
      if (!res.ok) throw await httpError('Gemini', res)
      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[]
      }
      return data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
    }
  }
}
