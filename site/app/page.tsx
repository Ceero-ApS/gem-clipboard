import Link from 'next/link'
import { DemoMobile } from '../components/demo-mobile'
import { DemoScene } from '../components/demo-scene'
import { DownloadLink } from '../components/download-link'
import { FadeIn } from '../components/fade-in'
import { HeroPanel } from '../components/hero-panel'
import { KeyPress } from '../components/keys'
import { MacbookPro } from '../components/macbook-pro'
import { PinboardDemo } from '../components/pinboard-demo'
import { PinboardMobile } from '../components/pinboard-mobile'
import { Scrolly } from '../components/scrolly'
import { Stats } from '../components/stats'
import { FAQ, MAC_URL, MAKER, MAKER_URL, REPO_URL, WIN_URL } from '../lib/site'
import { getRepoStats } from '../lib/stats'

export default async function Page() {
  const stats = await getRepoStats()
  return (
    <>
      <nav className="nav">
        <div className="shell nav__inner">
          <a className="brand" href="#">
            <GemMark />
            Gem
            <span className="brand__by">by {MAKER}</span>
          </a>
          <div className="nav__links">
            <a className="nav__link" href="#how">
              How it works
            </a>
            <a className="nav__link" href="#trust">
              Privacy
            </a>
            <a className="nav__link" href="#faq">
              FAQ
            </a>
            <a className="nav__link" href={REPO_URL}>
              GitHub
            </a>
            <a className="nav__cta" href="#download">
              Download
            </a>
          </div>
        </div>
      </nav>

      <main>
        <header className="hero shell">
          <FadeIn>
            <h1>
              Copy it once. <br />
              Find it again.
            </h1>
          </FadeIn>
          <FadeIn delay={0.08}>
            <p className="hero__lede">
              Gem remembers the text, links, pictures and code you copy, and brings them back with one
              shortcut. It&apos;s free and open source, for Mac and Windows.
            </p>
          </FadeIn>
          <FadeIn delay={0.16}>
            <div className="cta">
              <DownloadLink className="btn btn--primary" href={MAC_URL} platform="mac" location="hero">
                <AppleIcon />
                Download for Mac
              </DownloadLink>
              <DownloadLink className="btn btn--ghost" href={WIN_URL} platform="windows" location="hero">
                <WindowsIcon />
                Download for Windows
              </DownloadLink>
            </div>
            <p className="hero__fineprint">
              No account and no subscription. Coming from Paste?{' '}
              <Link className="hero__inlinelink" href="/paste-alternative">
                See how they compare
              </Link>
            </p>
            <Stats stats={stats} />
          </FadeIn>
          <HeroPanel />
        </header>

        <Scrolly />

        <section className="demo shell" id="demo">
          <FadeIn>
            <h2 className="h2">Open it, pick a clip, keep working</h2>
            <p className="section-lede">
              Press the shortcut over any app, choose a clip and press Enter. Gem pastes it and gets
              out of the way.
            </p>
          </FadeIn>
          <FadeIn delay={0.1}>
            <div className="macbook">
              <MacbookPro className="macbook__frame" aria-hidden="true" />
              <div className="macbook__screen">
                <DemoScene />
              </div>
            </div>
            <DemoMobile />
          </FadeIn>
        </section>

        <section className="pinboards shell">
          <div className="split">
            <FadeIn>
              <div>
                <h2 className="h2">Keep the things you paste every week</h2>
                <p className="section-lede">
                  Drag a card onto a board and it stays until you delete it: a signature, a regex, the
                  reply you send most often. Boards sit as tabs next to your history.
                </p>
                <p className="section-note">
                  Double-click a card&apos;s title to rename it.
                </p>
              </div>
            </FadeIn>
            <FadeIn delay={0.12}>
              <PinboardDemo />
              <PinboardMobile />
            </FadeIn>
          </div>
        </section>

        <section className="keys">
          <div className="shell" style={{ textAlign: 'center' }}>
            <FadeIn>
              <h2 className="h2" style={{ margin: '0 auto' }}>
                Everything works from the keyboard
              </h2>
            </FadeIn>
            <KeyPress />
            <div className="keys__hintrow">
              <span>
                <kbd>↵</kbd> paste into the app you came from
              </span>
              <span>
                <kbd>Space</kbd> quick-look
              </span>
              <span>
                <kbd>⇥</kbd> switch boards
              </span>
              <span>
                <kbd>Esc</kbd> close
              </span>
            </div>
            <p className="keys__note">
              ⌘⇧V on Mac, Ctrl+Alt+V on Windows. You can change it in Settings.
            </p>
          </div>
        </section>

        <section className="trust shell" id="trust">
          <FadeIn>
            <h2 className="h2">What you copy stays on your computer</h2>
          </FadeIn>
          <div className="trust__rows">
            <FadeIn>
              <div className="trust__row">
                <h3>Your history is a local file</h3>
                <p>
                  Gem saves it on your own machine. There&apos;s no account, no sync and no tracking, and
                  you can read the source code to check.
                </p>
              </div>
            </FadeIn>
            <FadeIn>
              <div className="trust__row">
                <h3>Old clips are deleted</h3>
                <p>
                  History is kept for 7 days unless you choose something else, from 1 day to forever. Pins
                  and boards always stay.
                </p>
              </div>
            </FadeIn>
            <FadeIn>
              <div className="trust__row">
                <h3>AI titles are optional</h3>
                <p>
                  Gem can name clips with your own OpenAI, Gemini, Anthropic or OpenRouter key. It&apos;s
                  off until you turn it on, and the key is stored encrypted on your computer. Once
                  it&apos;s on, the text of new clips goes to the provider you chose. OpenRouter gets
                  copied pictures too.
                </p>
              </div>
            </FadeIn>
            <FadeIn>
              <div className="trust__row">
                <h3>When Gem goes online</h3>
                <p>
                  It asks GitHub for a new version when it starts and when you open Settings. AI
                  titles are the only other reason.
                </p>
              </div>
            </FadeIn>
          </div>
        </section>

        <section className="faq shell" id="faq">
          <FadeIn>
            <h2 className="h2">Questions</h2>
          </FadeIn>
          <div className="faq__list">
            {FAQ.map(({ q, a }) => (
              <FadeIn key={q}>
                <details className="faq__item">
                  <summary className="faq__q">
                    {q}
                    <span className="faq__chevron" aria-hidden="true" />
                  </summary>
                  <p className="faq__a">{a}</p>
                </details>
              </FadeIn>
            ))}
          </div>
        </section>

        <section className="download shell" id="download">
          <FadeIn>
            <div className="download__card">
              <h2 className="h2" style={{ margin: '0 auto' }}>
                Download Gem for free
              </h2>
              <div className="download__buttons">
                <DownloadLink
                  className="btn btn--primary"
                  href={MAC_URL}
                  platform="mac"
                  location="section"
                >
                  <AppleIcon />
                  Mac (Intel &amp; Apple Silicon)
                </DownloadLink>
                <DownloadLink
                  className="btn btn--ghost"
                  href={WIN_URL}
                  platform="windows"
                  location="section"
                >
                  <WindowsIcon />
                  Windows (x64)
                </DownloadLink>
              </div>
              <p className="download__note">
                On a <b>Mac</b>, unzip the file and move Gem to Applications. It&apos;s signed and
                notarized by Apple, so it opens without a warning. On <b>Windows</b>, run the
                installer. It isn&apos;t code-signed yet, so if SmartScreen appears, choose{' '}
                <em>More info</em> and then <em>Run anyway</em>. The source is on{' '}
                <a href={REPO_URL}>GitHub</a>.
              </p>
            </div>
          </FadeIn>
        </section>
      </main>

      <footer className="footer shell">
        <span className="footer__maker">
          MIT © {new Date().getFullYear()} Gem by{' '}
          <a href={MAKER_URL}>
            {MAKER}
          </a>
        </span>
        <div className="footer__links">
          <Link href="/paste-alternative">Paste alternative</Link>
          <a href={REPO_URL}>GitHub</a>
          <a href={`${REPO_URL}/releases`}>Releases</a>
          <a href={`${REPO_URL}/issues`}>Issues</a>
        </div>
      </footer>
    </>
  )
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

function AppleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 12.54c-.03-2.89 2.36-4.27 2.47-4.34-1.35-1.97-3.44-2.24-4.18-2.27-1.78-.18-3.47 1.05-4.37 1.05-.9 0-2.29-1.02-3.77-1-1.94.03-3.72 1.13-4.72 2.86-2.01 3.49-.51 8.66 1.45 11.49.96 1.39 2.1 2.94 3.6 2.88 1.45-.06 1.99-.93 3.74-.93s2.24.93 3.77.9c1.56-.03 2.54-1.41 3.49-2.81 1.1-1.61 1.55-3.17 1.58-3.25-.04-.01-3.03-1.16-3.06-4.58zM14.16 4.06c.8-.97 1.34-2.32 1.19-3.66-1.15.05-2.55.77-3.38 1.73-.74.86-1.39 2.23-1.22 3.55 1.29.1 2.6-.65 3.41-1.62z" />
    </svg>
  )
}

function WindowsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3 5.5 10.5 4.4v7.1H3V5.5zm0 13 7.5 1.1v-7H3v5.9zM11.5 4.25 21 3v8.5h-9.5v-7.25zm0 15.5L21 21v-8.5h-9.5v7.25z" />
    </svg>
  )
}
