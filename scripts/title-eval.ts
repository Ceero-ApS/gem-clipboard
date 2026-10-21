// Prints the title the real prompt produces for a set of sample clips, so prompt
// changes can be compared by eye. Usage:
//   AI_PROVIDER=anthropic AI_KEY=sk-... [AI_MODEL=...] [TITLE_STYLE=short|descriptive] \
//     pnpm dlx tsx scripts/title-eval.ts
import { DEFAULT_MODEL, type AiProvider, type TitleStyle } from '../src/shared/types'
import { classifyText } from '../src/shared/classify'
import {
  buildPrompt,
  localTitle,
  parseTitle,
  prepareSnippet,
  requestTitle,
  type EnrichableKind
} from '../src/main/titling'

const SAMPLES = [
  'https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API',
  'Meeting with Sofia moved to Thursday 3pm, room 4B — bring the Q3 budget draft',
  'Hi Anna, your flight BA 905 to Berlin on 14 March has been confirmed. Check-in opens 24 hours before departure at ba.com. Booking reference: XK49PL.',
  'export function useDebounce<T>(value: T, delay = 300) {\n  const [v, setV] = useState(value)\n  useEffect(() => {\n    const t = setTimeout(() => setV(value), delay)\n    return () => clearTimeout(t)\n  }, [value, delay])\n  return v\n}',
  '# Q3 launch checklist\n\n- [ ] Finalise pricing page\n- [ ] Record demo video\n- [ ] Email waitlist\n',
  'SELECT u.id, u.email, count(o.id) FROM users u LEFT JOIN orders o ON o.user_id = u.id GROUP BY u.id HAVING count(o.id) > 5;',
  'Der Vermieter hat die Miete ab 1. Januar um 4 % erhöht. Bitte bis Freitag schriftlich widersprechen, falls wir das nicht akzeptieren wollen.',
  'docker build -t registry.example.com/api:latest . && docker push registry.example.com/api:latest'
]

const { AI_PROVIDER, AI_KEY, AI_MODEL, TITLE_STYLE } = process.env
const provider = (AI_PROVIDER ?? 'anthropic') as AiProvider
if (!AI_KEY) throw new Error('Set AI_KEY')
const model = AI_MODEL ?? DEFAULT_MODEL[provider]
const style = (TITLE_STYLE ?? 'short') as TitleStyle

const recent: string[] = []
for (const content of SAMPLES) {
  const kind = classifyText(content)
  const local = localTitle(kind, content)
  let title = local ? `${local}  (local)` : null
  if (!title && (kind === 'text' || kind === 'code' || kind === 'markdown')) {
    const k: EnrichableKind = kind
    const prompt = buildPrompt(k, style, recent.slice(-5)) + prepareSnippet(k, content)
    title = parseTitle(await requestTitle(provider, model, AI_KEY, prompt))
    if (title) recent.push(title)
  }
  console.log(`[${kind}] ${content.slice(0, 70).replace(/\n/g, '⏎')}\n   → ${title ?? '(none)'}\n`)
}
