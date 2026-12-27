// Pure (no Electron) so scripts/secrets-check.ts can run it directly. Repetition is
// bounded in every pattern: clips can be 100k characters of anything.

/** Formats that are secret by shape alone, wherever they appear in the text. */
const TOKEN_PATTERNS: RegExp[] = [
  /-----BEGIN [A-Z0-9 ]{0,40}PRIVATE KEY/,
  // OpenAI, Anthropic, Stripe
  /\b(?:sk|rk|pk)[-_][A-Za-z0-9_-]{16,}/,
  /\bwhsec_[A-Za-z0-9]{16,}/,
  // GitHub, GitLab, npm, Hugging Face, Slack
  /\b(?:gh[oprsu]_|github_pat_|glpat-|npm_|hf_|xox[abeoprs]-)[A-Za-z0-9_-]{16,}/,
  // AWS access key id, Google API key and OAuth token, SendGrid
  /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
  /\bAIza[A-Za-z0-9_-]{30,}/,
  /\bya29\.[A-Za-z0-9_-]{16,}/,
  /\bSG\.[A-Za-z0-9_-]{16,200}\.[A-Za-z0-9_-]{16,}/,
  // JWT
  /(?<![\w-])eyJ[A-Za-z0-9_-]{8,2000}\.[A-Za-z0-9_-]{8,}/,
  /\bBearer\s+[A-Za-z0-9._~+/=-]{16,}/i,
  // Credentials inside a URL: scheme://user:password@host
  /\b[a-z][a-z0-9+.-]{0,20}:\/\/[^\s/:@]{0,200}:[^\s/@]{1,500}@/i,
  // Long hex: raw keys, but also hashes, which is an acceptable miss
  /\b[0-9a-f]{32,}\b/i
]

/** A credential's name followed by its value: `DB_PASSWORD=…`, `"apiKey": "…"`, `Password: …`. */
const LABELLED =
  /(?:passw(?:or)?d|passcode|passphrase|pwd|secret|token|api[-_ ]?key|access[-_ ]?key|private[-_ ]?key|credentials?|adgangskode|kodeord)[\w-]{0,40}["'`]?\s*(?::=|=>|[:=]|\bis\b)\s*(?:(["'`])([^"'`\n]{4,})\1|([^\s"'`,;]{4,}))/gi

/** Unquoted values that are code or placeholders, not the credential itself. */
const NOT_A_VALUE =
  /^[({[<=!$]|^[A-Za-z_.$?]+[([<](?!\d)|^(?:string|number|boolean|null|undefined|true|false|unknown|never|void|required|optional|await|async|this|self|process\.env|import\.meta|os\.environ)\b/i

const URL_OR_EMAIL = /:\/\/|^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i

function hasLabelledSecret(text: string): boolean {
  for (const match of text.matchAll(LABELLED)) {
    if (match[2] !== undefined) return true
    if (match[3] !== undefined && !NOT_A_VALUE.test(match[3])) return true
  }
  return false
}

function entropy(s: string): number {
  const counts = new Map<string, number>()
  for (const c of s) counts.set(c, (counts.get(c) ?? 0) + 1)
  let bits = 0
  for (const n of counts.values()) bits -= (n / s.length) * Math.log2(n / s.length)
  return bits
}

/** Long random-looking strings: mixed case, several digits, no repetition. */
function hasRandomToken(text: string): boolean {
  for (const [token] of text.matchAll(/[A-Za-z0-9+/_=-]{24,}/g)) {
    if (!/[a-z]/.test(token) || !/[A-Z]/.test(token)) continue
    if ((token.match(/\d/g)?.length ?? 0) >= 2 && entropy(token) >= 4) return true
  }
  return false
}

/** A line that is nothing but a typical password: lower, upper, digit and symbol. */
function hasPasswordLine(text: string): boolean {
  return text.split('\n').some((raw) => {
    const line = raw.trim()
    return (
      /^\S{8,64}$/.test(line) &&
      /[a-z]/.test(line) &&
      /[A-Z]/.test(line) &&
      /\d/.test(line) &&
      /[!@#$%^&*?~]/.test(line) &&
      !URL_OR_EMAIL.test(line)
    )
  })
}

/**
 * Whether text appears to contain a password, key or token. Used to keep clips
 * out of AI requests, so it leans towards yes: a false positive only costs a title.
 */
export function looksSecret(text: string): boolean {
  return (
    TOKEN_PATTERNS.some((re) => re.test(text)) ||
    hasLabelledSecret(text) ||
    hasRandomToken(text) ||
    hasPasswordLine(text)
  )
}
