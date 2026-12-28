import { useRef, useState, type ReactNode } from 'react'
import {
  AI_MODELS,
  RETENTION_OPTIONS,
  SHORTCUTS_MAC,
  SHORTCUTS_WIN,
  type AiProvider,
  type AiUpdate,
  type TitleStyle,
  type TitlesProgress,
  type SettingsView,
  type Theme,
  type UpdateState,
  titlesImages
} from '../../../shared/types'
import { CloseIcon, DownloadIcon, MonitorIcon, MoonIcon, SettingsIcon, SparkleIcon, SunIcon } from './Icons'

interface SettingsProps {
  settings: SettingsView
  version: string
  update: UpdateState
  onThemeChange: (theme: Theme) => void
  onRetentionChange: (days: number) => void
  onShortcutChange: (accel: string) => void
  onAiChange: (update: AiUpdate) => void
  /** Re-title every clip; resolves with the number of AI requests queued. */
  onRegenerateAll: () => Promise<number>
  /** The running "Update all titles" batch, or null. */
  titlesProgress: TitlesProgress | null
  onCheckUpdate: () => void
  onDownloadUpdate: () => void
  onInstallUpdate: () => void
  onClose: () => void
}

const IS_MAC =
  typeof navigator !== 'undefined' && navigator.platform.toUpperCase().includes('MAC')

const SHORTCUTS = IS_MAC ? SHORTCUTS_MAC : SHORTCUTS_WIN

const THEME_OPTIONS: { value: Theme; label: string; Icon: typeof SunIcon }[] = [
  { value: 'system', label: 'System', Icon: MonitorIcon },
  { value: 'light', label: 'Light', Icon: SunIcon },
  { value: 'dark', label: 'Dark', Icon: MoonIcon }
]

const PROVIDERS: { value: AiProvider; label: string }[] = [
  { value: 'openai', label: 'OpenAI' },
  { value: 'gemini', label: 'Gemini' },
  { value: 'anthropic', label: 'Anthropic' },
  { value: 'openrouter', label: 'OpenRouter' }
]

type Pane = 'general' | 'ai' | 'updates'

const PANES: { id: Pane; label: string; Icon: typeof SunIcon }[] = [
  { id: 'general', label: 'General', Icon: SettingsIcon },
  { id: 'ai', label: 'AI titles', Icon: SparkleIcon },
  { id: 'updates', label: 'Updates', Icon: DownloadIcon }
]

export function Settings(props: SettingsProps) {
  const { settings, version, update, onClose } = props
  const [pane, setPane] = useState<Pane>('general')
  const updateWaiting = update.status === 'available' || update.status === 'downloaded'

  return (
    <div className="settings">
      <aside className="settings__sidebar">
        <div className="settings__title">Settings</div>
        <nav className="settings__nav" aria-label="Settings sections">
          {PANES.map(({ id, label, Icon }) => (
            <button
              key={id}
              className={`settings__nav-item${pane === id ? ' settings__nav-item--active' : ''}`}
              aria-current={pane === id ? 'page' : undefined}
              onClick={() => setPane(id)}
            >
              <Icon size={15} />
              {label}
              {id === 'updates' && updateWaiting && (
                <span className="settings__dot" role="img" aria-label="Update ready" />
              )}
              {id === 'ai' && settings.ai.keyRejected && (
                <span
                  className="settings__dot settings__dot--error"
                  role="img"
                  aria-label="API key rejected"
                />
              )}
            </button>
          ))}
        </nav>
        {version && <div className="settings__version">Gem {version}</div>}
      </aside>

      <main className="settings__main">
        <header className="settings__bar">
          <h1 className="settings__heading">{PANES.find((p) => p.id === pane)?.label}</h1>
          <button className="settings__close" aria-label="Close settings" onClick={onClose}>
            <CloseIcon size={15} />
          </button>
        </header>
        <div className="settings__body" key={pane}>
          {pane === 'general' && <GeneralPane {...props} />}
          {pane === 'ai' && <AiPane {...props} />}
          {pane === 'updates' && <UpdatesPane {...props} />}
        </div>
      </main>
    </div>
  )
}

function Group({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <section className="settings__section" aria-label={label}>
      {label && <h2 className="settings__label">{label}</h2>}
      <div className="settings__group">{children}</div>
    </section>
  )
}

interface RowProps {
  title: string
  hint?: string | undefined
  /** Something the user has to fix; replaces the hint. */
  error?: string | undefined
  /** Id of the control this row names; makes the text clickable. */
  htmlFor?: string
  children: ReactNode
}

/** Name and explanation on the left, one control on the right. */
function Row({ title, hint, error, htmlFor, children }: RowProps) {
  return (
    <div className="settings__row">
      <div className="settings__text">
        {htmlFor ? <label htmlFor={htmlFor}>{title}</label> : <span>{title}</span>}
        {error ? (
          <p className="settings__hint settings__hint--error" role="alert">
            {error}
          </p>
        ) : (
          hint && <p className="settings__hint">{hint}</p>
        )}
      </div>
      {children}
    </div>
  )
}

interface SegmentsProps<T extends string> {
  label: string
  options: { value: T; label: string; Icon?: typeof SunIcon }[]
  value: T
  onChange: (value: T) => void
}

function Segments<T extends string>({ label, options, value, onChange }: SegmentsProps<T>) {
  return (
    <div className="settings__segments" role="radiogroup" aria-label={label}>
      {options.map(({ value: option, label: text, Icon }) => (
        <button
          key={option}
          role="radio"
          aria-checked={value === option}
          className={`settings__segment${value === option ? ' settings__segment--active' : ''}`}
          onClick={() => onChange(option)}
        >
          {Icon && <Icon size={14} />}
          {text}
        </button>
      ))}
    </div>
  )
}

function GeneralPane({
  settings,
  onThemeChange,
  onRetentionChange,
  onShortcutChange
}: SettingsProps) {
  return (
    <>
      <Group>
        <Row title="Appearance">
          <Segments
            label="Appearance"
            options={THEME_OPTIONS}
            value={settings.theme}
            onChange={onThemeChange}
          />
        </Row>
        <Row
          title="Open Gem with"
          htmlFor="shortcut"
          hint={
            IS_MAC
              ? 'Opens the panel over any app.'
              : 'Windows reserves Ctrl+Shift+V for “paste as plain text”.'
          }
        >
          <select
            id="shortcut"
            className="settings__select"
            value={settings.shortcut}
            onChange={(e) => onShortcutChange(e.target.value)}
          >
            {SHORTCUTS.map((s) => (
              <option key={s.accel} value={s.accel}>
                {s.label}
              </option>
            ))}
          </select>
        </Row>
        <Row
          title="Keep items for"
          htmlFor="retention"
          hint="Pins and pinboards are always kept."
        >
          <select
            id="retention"
            className="settings__select"
            value={settings.retentionDays}
            onChange={(e) => onRetentionChange(Number(e.target.value))}
          >
            {RETENTION_OPTIONS.map((o) => (
              <option key={o.days} value={o.days}>
                {o.label}
              </option>
            ))}
          </select>
        </Row>
      </Group>
      <p className="settings__footnote">
        History is stored locally and never leaves this device unless AI titles are enabled.
      </p>
    </>
  )
}

function AiPane({ settings, onAiChange, onRegenerateAll, titlesProgress }: SettingsProps) {
  const { ai } = settings
  const images = titlesImages(ai.provider)
  const keyRef = useRef<HTMLInputElement>(null)
  const [keyDirty, setKeyDirty] = useState(false)
  const [regen, setRegen] = useState<string | null>(null)

  const submitAi = (patch: Partial<AiUpdate>): void => {
    const update: AiUpdate = { enabled: ai.enabled, provider: ai.provider, ...patch }
    const typedKey = keyRef.current?.value.trim() ?? ''
    if (keyDirty && typedKey.length > 0) {
      update.apiKey = typedKey
    }
    onAiChange(update)
    if (update.apiKey !== undefined && keyRef.current) {
      keyRef.current.value = ''
      setKeyDirty(false)
    }
  }

  const updateAll = (): void => {
    if (
      !window.confirm(
        `Replace the titles of ALL clips, including ones you renamed? Uses one API call per text, code${images ? ', Markdown or image' : ' or Markdown'} clip.`
      )
    )
      return
    setRegen('Working…')
    void onRegenerateAll()
      .then((n) => setRegen(`Queued ${n} title${n === 1 ? '' : 's'}`))
      .catch(() => setRegen('Could not start'))
  }

  return (
    <>
      <Group>
        <Row
          title="Name new clips automatically"
          htmlFor="ai-enabled"
          hint={
            images
              ? 'Sends new clips and images to the provider below. Skips likely secrets in text, but can’t spot them in images.'
              : 'Sends new clips to the provider below, but skips likely secrets.'
          }
        >
          <input
            id="ai-enabled"
            type="checkbox"
            className="settings__switch"
            checked={ai.enabled}
            onChange={(e) => submitAi({ enabled: e.target.checked })}
          />
        </Row>
      </Group>

      <Group label="Provider">
        <Row title="Service">
          <Segments
            label="AI provider"
            options={PROVIDERS}
            value={ai.provider}
            onChange={(provider) => submitAi({ provider })}
          />
        </Row>
        <Row
          title="Model"
          htmlFor="ai-model"
          hint={images ? 'Low-cost, and can read images.' : undefined}
        >
          <select
            id="ai-model"
            className="settings__select"
            value={ai.model}
            onChange={(e) => submitAi({ model: e.target.value })}
          >
            {AI_MODELS[ai.provider].map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </Row>
        <Row
          title="API key"
          htmlFor="ai-key"
          hint={ai.hasKey ? `Saved, encrypted: ${ai.keyHint}` : 'Stored encrypted on this device.'}
          error={
            ai.keyRejected
              ? `${providerLabel(ai.provider)} rejected ${ai.keyHint}. Paste a new key.`
              : undefined
          }
        >
          <div className="settings__key-row">
            <input
              id="ai-key"
              ref={keyRef}
              type="password"
              className="settings__key"
              placeholder={ai.hasKey ? 'Replace key' : `${providerLabel(ai.provider)} API key`}
              spellCheck={false}
              aria-invalid={ai.keyRejected}
              onChange={(e) => setKeyDirty(e.target.value.trim().length > 0)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitAi({})
              }}
            />
            <button
              className="settings__btn settings__btn--accent"
              disabled={!keyDirty}
              onClick={() => submitAi({})}
            >
              Save
            </button>
          </div>
        </Row>
      </Group>

      <Group label="Titles">
        <Row title="Style" htmlFor="ai-style">
          <select
            id="ai-style"
            className="settings__select"
            value={ai.titleStyle}
            onChange={(e) => submitAi({ titleStyle: e.target.value as TitleStyle })}
          >
            <option value="short">Short · 3–6 words</option>
            <option value="descriptive">Descriptive · 6–10 words</option>
          </select>
        </Row>
        <Row
          title="Saved clips"
          hint={
            titlesProgress
              ? `Updating titles · ${titlesProgress.done} / ${titlesProgress.total}`
              : (regen ?? 'Replace every title, including ones you renamed.')
          }
        >
          {titlesProgress ? (
            <progress
              className="settings__progress"
              max={titlesProgress.total}
              value={titlesProgress.done}
              aria-label="Updating titles"
            />
          ) : (
            <button
              className="settings__btn"
              disabled={!ai.enabled || !ai.hasKey || regen === 'Working…'}
              onClick={updateAll}
            >
              Update all titles
            </button>
          )}
        </Row>
      </Group>
    </>
  )
}

function UpdatesPane({
  version,
  update,
  onCheckUpdate,
  onDownloadUpdate,
  onInstallUpdate
}: SettingsProps) {
  return (
    <Group>
      <Row
        title={updateLine(update, version)}
        hint={update.status === 'error' ? update.message : undefined}
      >
        {update.status === 'downloading' ? (
          <progress
            className="settings__progress"
            max={100}
            value={update.percent}
            aria-label="Downloading update"
          />
        ) : (
          <UpdateButton
            update={update}
            onCheck={onCheckUpdate}
            onDownload={onDownloadUpdate}
            onInstall={onInstallUpdate}
          />
        )}
      </Row>
    </Group>
  )
}

function providerLabel(provider: AiProvider): string {
  return PROVIDERS.find((p) => p.value === provider)?.label ?? provider
}

function updateLine(update: UpdateState, version: string): string {
  switch (update.status) {
    case 'checking':
      return 'Checking for updates…'
    case 'available':
      return `Version ${update.version} is available`
    case 'downloading':
      return `Downloading… ${update.percent}%`
    case 'downloaded':
      return `Version ${update.version} ready to install`
    case 'not-available':
      return `Gem ${version} — up to date`
    case 'error':
      return `Gem ${version} — couldn’t check`
    default:
      return version ? `Gem ${version}` : 'Gem'
  }
}

interface UpdateButtonProps {
  update: UpdateState
  onCheck: () => void
  onDownload: () => void
  onInstall: () => void
}

function UpdateButton({ update, onCheck, onDownload, onInstall }: UpdateButtonProps) {
  switch (update.status) {
    case 'checking':
      return (
        <button className="settings__btn" disabled>
          Checking…
        </button>
      )
    case 'available':
      return (
        <button className="settings__btn settings__btn--accent" onClick={onDownload}>
          Download
        </button>
      )
    case 'downloaded':
      return (
        <button className="settings__btn settings__btn--accent" onClick={onInstall}>
          Restart &amp; update
        </button>
      )
    default:
      return (
        <button className="settings__btn" onClick={onCheck}>
          Check for updates
        </button>
      )
  }
}
