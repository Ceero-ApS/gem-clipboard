import type { Metadata } from 'next'
import Link from 'next/link'
import { DownloadLink } from '../../components/download-link'
import { MAC_URL, MAKER, MAKER_URL, REPO_URL, SITE_URL, WIN_URL } from '../../lib/site'

const TITLE = 'The free, open-source Paste alternative for Mac & Windows'
const DESC =
  'Gem is a free, open-source alternative to Paste (pasteapp.io) for macOS and Windows, with a searchable clipboard history, previews and boards. See what each app does better.'

export const metadata: Metadata = {
  title: 'Free Paste Alternative for Mac & Windows',
  description: DESC,
  keywords: [
    'Paste alternative',
    'free Paste alternative',
    'pasteapp.io alternative',
    'Paste app alternative Mac',
    'Paste for Windows',
    'free clipboard manager Mac',
    'free clipboard manager Windows',
    'open source clipboard manager'
  ],
  alternates: { canonical: '/paste-alternative' },
  openGraph: {
    type: 'article',
    url: `${SITE_URL}/paste-alternative`,
    title: TITLE,
    description: DESC
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESC }
}

interface Row {
  feature: string
  gem: string | boolean
  paste: string | boolean
}

const ROWS: Row[] = [
  { feature: 'Price', gem: 'Free', paste: 'Paid subscription' },
  { feature: 'Open source', gem: true, paste: false },
  { feature: 'macOS', gem: true, paste: true },
  { feature: 'Windows', gem: true, paste: false },
  { feature: 'iOS / iPad', gem: false, paste: true },
  { feature: 'Previews of what you copied', gem: true, paste: true },
  { feature: 'Pinboards', gem: true, paste: true },
  { feature: 'Cloud sync across devices', gem: 'Local only', paste: 'iCloud' },
  { feature: 'AI-generated titles', gem: 'Yes (your own key)', paste: false },
  { feature: 'Account required', gem: false, paste: false }
]

const PAGE_FAQ = [
  {
    q: 'Is there a free alternative to Paste?',
    a: 'Yes. Gem is a free, open-source clipboard manager for macOS and Windows. Like Paste, it shows a preview of each thing you copied and has boards for text you reuse.'
  },
  {
    q: 'Does Paste work on Windows?',
    a: 'No. Paste runs on Mac, iPhone and iPad. Gem runs on Windows and Mac.'
  },
  {
    q: 'How do I switch from Paste to Gem?',
    a: 'Download Gem, move it to Applications on a Mac or run the installer on Windows, and open it with ⌘⇧V or Ctrl+Alt+V. Gem can’t import your Paste history. It starts a new one when you install it.'
  },
  {
    q: 'Is Gem as good as Paste?',
    a: 'It depends on what you need. Both keep a searchable history with previews and boards. Paste is more mature and syncs between Apple devices with iCloud. Gem is free, runs on Windows too and keeps everything on your computer.'
  }
]

export default function PasteAlternativePage() {
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Paste alternative',
        item: `${SITE_URL}/paste-alternative`
      }
    ]
  }
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: PAGE_FAQ.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a }
    }))
  }

  return (
    <>
      <nav className="nav">
        <div className="shell nav__inner">
          <Link className="brand" href="/">
            <GemMark />
            Gem
          </Link>
          <div className="nav__links">
            <Link className="nav__link" href="/#how">
              How it works
            </Link>
            <Link className="nav__link" href="/#faq">
              FAQ
            </Link>
            <a className="nav__link" href={REPO_URL}>
              GitHub
            </a>
            <DownloadLink className="nav__cta" href={MAC_URL} platform="mac" location="nav">
              Download
            </DownloadLink>
          </div>
        </div>
      </nav>

      <main className="shell article">
        <p className="article__crumb">
          <Link href="/">Gem</Link> › Paste alternative
        </p>

        <h1 className="article__h1">
          A free, open-source Paste alternative
        </h1>
        <p className="article__lede">
          <a href="https://pasteapp.io">Paste</a> is a good clipboard manager, but it&apos;s paid,
          closed source and only for Apple devices. Gem also gives you a searchable history with
          previews and boards. It&apos;s free, open source and runs on both Mac and Windows.
        </p>

        <div className="cta" style={{ justifyContent: 'flex-start', marginBottom: '2.5rem' }}>
          <DownloadLink className="btn btn--primary" href={MAC_URL} platform="mac" location="hero">
            Download for Mac
          </DownloadLink>
          <DownloadLink className="btn btn--ghost" href={WIN_URL} platform="windows" location="hero">
            Download for Windows
          </DownloadLink>
        </div>

        <h2 className="h2">Gem vs Paste</h2>
        <div className="cmp">
          <table>
            <thead>
              <tr>
                <th>Feature</th>
                <th>Gem</th>
                <th>Paste</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.feature}>
                  <th scope="row">{r.feature}</th>
                  <td>
                    <Cell value={r.gem} good />
                  </td>
                  <td>
                    <Cell value={r.paste} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="h2" style={{ marginTop: '3rem' }}>
          Choose Gem if
        </h2>
        <ul className="article__list">
          <li>
            You use Windows, or both a Mac and a PC. Paste doesn&apos;t run on Windows.
          </li>
          <li>
            You don&apos;t want another subscription.
          </li>
          <li>
            You want your history kept on your own computer, by an app whose code you can read.
          </li>
        </ul>

        <h2 className="h2" style={{ marginTop: '2.5rem' }}>
          Choose Paste if
        </h2>
        <p className="article__lede" style={{ marginBottom: '2.5rem' }}>
          You only use Apple devices and want your clipboard to sync between your Mac, iPhone and
          iPad. Gem doesn&apos;t sync, and Paste has been around longer.
        </p>

        <h2 className="h2">Questions</h2>
        <div className="faq__list" style={{ marginTop: '1.5rem' }}>
          {PAGE_FAQ.map(({ q, a }) => (
            <details className="faq__item" key={q}>
              <summary className="faq__q">
                {q}
                <span className="faq__chevron" aria-hidden="true" />
              </summary>
              <p className="faq__a">{a}</p>
            </details>
          ))}
        </div>

        <div className="download__card" style={{ marginTop: '3.5rem' }}>
          <h2 className="h2" style={{ margin: '0 auto' }}>
            Download Gem for free
          </h2>
          <div className="download__buttons">
            <DownloadLink className="btn btn--primary" href={MAC_URL} platform="mac" location="section">
              Download for Mac
            </DownloadLink>
            <DownloadLink className="btn btn--ghost" href={WIN_URL} platform="windows" location="section">
              Download for Windows
            </DownloadLink>
          </div>
          <p className="download__note">
            No account and no subscription. The source is on <a href={REPO_URL}>GitHub</a>.
          </p>
        </div>
      </main>

      <footer className="footer shell">
        <span className="footer__maker">
          MIT © {new Date().getFullYear()} Gem by{' '}
          <a href={MAKER_URL}>
            {MAKER}
          </a>
        </span>
        <div className="footer__links">
          <Link href="/">Home</Link>
          <a href={REPO_URL}>GitHub</a>
          <a href={`${REPO_URL}/releases`}>Releases</a>
        </div>
      </footer>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
    </>
  )
}

function Cell({ value, good = false }: { value: string | boolean; good?: boolean }) {
  if (value === true) return <span className={`cmp__yes${good ? ' cmp__yes--brand' : ''}`}>✓</span>
  if (value === false) return <span className="cmp__no">—</span>
  return <span>{value}</span>
}

function GemMark() {
  return (
    <svg className="brand__mark" viewBox="0 0 1024 1024" aria-hidden="true">
      <rect width="1024" height="1024" rx="228" fill="#181310" />
      <g stroke="#fff" strokeOpacity="0.55" strokeWidth="14" strokeLinejoin="round">
        <polygon points="392,336 632,336 512,476" fill="#c9f7db" />
        <polygon points="392,336 272,476 512,476" fill="#6fe3a4" />
        <polygon points="632,336 752,476 512,476" fill="#2fbf71" />
        <polygon points="272,476 432,476 512,796" fill="#128a4f" />
        <polygon points="432,476 592,476 512,796" fill="#3ecf7d" />
        <polygon points="592,476 752,476 512,796" fill="#0c6b3c" />
      </g>
    </svg>
  )
}
