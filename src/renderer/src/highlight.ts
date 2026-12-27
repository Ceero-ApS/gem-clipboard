import DOMPurify from 'dompurify'
import hljs from 'highlight.js/lib/common'

const SNIPPET_CHARS = 1200
const CACHE_SIZE = 200

export interface Highlighted {
  html: string
  language: string | null
}

const cache = new Map<string, Highlighted>()

/**
 * Syntax-highlight the start of a clip for its card. Auto-detection runs every
 * registered grammar over the text, so results are cached (cards remount on each
 * search keystroke) and only the common languages are bundled.
 */
export function highlightSnippet(content: string): Highlighted {
  const snippet = content.slice(0, SNIPPET_CHARS)
  const cached = cache.get(snippet)
  if (cached) return cached
  const { value, language } = hljs.highlightAuto(snippet)
  const result = { html: DOMPurify.sanitize(value), language: language ?? null }
  if (cache.size >= CACHE_SIZE) {
    const oldest = cache.keys().next().value
    if (oldest !== undefined) cache.delete(oldest)
  }
  cache.set(snippet, result)
  return result
}

/** Highlight a long excerpt in the language already detected from its start. */
export function highlightFull(content: string): string {
  const { language } = highlightSnippet(content)
  return DOMPurify.sanitize(
    language ? hljs.highlight(content, { language }).value : hljs.highlightAuto(content).value
  )
}
