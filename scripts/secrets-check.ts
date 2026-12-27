// Checks what the secret detector keeps away from AI providers. Usage:
//   node scripts/secrets-check.ts
// Samples are fake, and assembled at runtime so secret scanners don't flag this file.
import { looksSecret } from '../src/main/secrets.ts'

const body = 'aB3dE5fG7hJ9kL1mN2pQ4rS6tU8v'
const hex = '9f86d081884c7d659a2feaa0c55ad015'

const SECRET: Record<string, string> = {
  'EC key': `-----BEGIN ${'PRIVATE KEY'}-----\nMIGTAgEAMBMGByqGSM49\n-----END ${'PRIVATE KEY'}-----`,
  'OpenSSH key': `-----BEGIN OPENSSH ${'PRIVATE KEY'}-----\nb3BlbnNzaC1rZXk\n`,
  'Anthropic key': `sk-${'ant'}-api03-${body}`,
  'Stripe key': `sk_${'live'}_${body}`,
  'GitHub token': `my token ghp_${body}`,
  'AWS key id': `AKIA${'ABCDEFGH12345678'}`,
  'Google key': `AIza${body}${body}`,
  'Slack token': `xoxb-${body}`,
  JWT: `eyJ${body}.eyJ${body}.${body}`,
  'Bearer header': `curl -H "Authorization: Bearer ${body}" https://api.example.com`,
  'database URL': 'postgres://admin:hunter22@db.example.com:5432/app',
  '.env file': 'PORT=3000\nDB_PASSWORD=hunter22\nDEBUG=true',
  JSON: '{"user": "anna", "apiKey": "abcd1234"}',
  'password in prose': 'Here is the login, user anna, password: summer(2026)',
  'password is': 'The wifi password is hunter22, see you there',
  Danish: 'Brugernavn: anna\nAdgangskode: sommer2026',
  'login on two lines': 'anna@example.com\nTr0ub4dor&3x',
  'raw hex key': hex,
  'random token': body
}

const NORMAL: Record<string, string> = {
  meeting: 'Meeting with Sofia moved to Thursday 3pm, room 4B — bring the Q3 budget draft',
  booking: 'Your flight BA 905 to Berlin on 14 March is confirmed. Booking reference: XK49PL.',
  code: 'export function useDebounce<T>(value: T, delay = 300) {\n  const [v, setV] = useState(value)\n  return v\n}',
  types: 'interface Login {\n  user: string\n  password: string\n  token?: string | null\n}',
  'token from a call': 'const token = await getToken()\nif (token === undefined) return',
  'env lookup': 'const apiKey = process.env.API_KEY',
  sql: 'SELECT u.id, u.email, count(o.id) FROM users u GROUP BY u.id HAVING count(o.id) > 5;',
  docker: 'docker build -t registry.example.com/api:latest . && docker push registry.example.com/api:latest',
  path: '/Volumes/Work/projects/website/src/components/PricingTable.tsx',
  uuid: 'Order 3f2504e0-4f89-41d3-9a0c-0305e82c3301 was shipped',
  markdown: '# Q3 launch checklist\n\n- [ ] Finalise pricing page\n- [ ] Record demo video',
  emails: 'anna.Smith1@example.com\nbo@example.com',
  Danish: 'Der er møde på fredag kl. 10, husk at tage kontrakten med til udlejeren'
}

const failures = [
  ...Object.entries(SECRET).filter(([, text]) => !looksSecret(text)).map(([n]) => `missed: ${n}`),
  ...Object.entries(NORMAL).filter(([, text]) => looksSecret(text)).map(([n]) => `false alarm: ${n}`)
]

// Worst cases for backtracking, at the longest clip Gem keeps.
for (const unit of ['a', 'a.', 'token', 'token ', 'eyJ-', 'SG.a', 'a://', '-----BEGIN ', 'sk-', 'aB1/']) {
  const start = performance.now()
  looksSecret(unit.repeat(100_000 / unit.length))
  const ms = performance.now() - start
  if (ms > 250) failures.push(`slow (${Math.round(ms)} ms): ${unit}`)
}

const total = Object.keys(SECRET).length + Object.keys(NORMAL).length
console.log(failures.length ? failures.join('\n') : `ok: ${total} samples, no slow input`)
process.exitCode = failures.length ? 1 : 0
