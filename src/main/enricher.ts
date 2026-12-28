import { nativeImage } from 'electron'
import { titlesImages, type AiProvider, type ClipItem, type TitlesProgress } from '../shared/types'
import type { SettingsStore } from './settings'
import type { HistoryStore } from './store'
import { looksSecret } from './secrets'
import {
  MIN_CHARS,
  buildPrompt,
  isKeyRejected,
  localTitle,
  parseTitle,
  prepareSnippet,
  requestTitle,
  type EnrichableKind
} from './titling'

const RECENT_TITLES = 5

/** Longest side of an image sent for titling: screenshot text stays legible, uploads small. */
const IMAGE_MAX = 1024

function enrichableKind(item: ClipItem, provider: AiProvider): EnrichableKind | null {
  if (item.kind === 'image') return titlesImages(provider) ? 'image' : null
  return item.kind === 'text' || item.kind === 'code' || item.kind === 'markdown' ? item.kind : null
}

/** The stored PNG, scaled down, as a data URL; null when the file is gone or unreadable. */
function loadImage(path: string): string | null {
  const image = nativeImage.createFromPath(path)
  if (image.isEmpty()) return null
  const { width, height } = image.getSize()
  if (Math.max(width, height) <= IMAGE_MAX) return image.toDataURL()
  return image.resize(width > height ? { width: IMAGE_MAX } : { height: IMAGE_MAX }).toDataURL()
}

/**
 * Clips that must never reach an AI provider. An image's content is a file path,
 * so what it shows can't be checked.
 */
function isSecret(item: ClipItem): boolean {
  return item.concealed === true || (item.kind !== 'image' && looksSecret(item.content))
}

/**
 * Gives freshly captured clips a title: derived locally where no model is needed
 * (links, short one-liners), otherwise generated with the user's own API key
 * (BYOK). Runs entirely in the main process; failures are logged and skipped —
 * the clip simply keeps its kind label. A rejected key is also shown in Settings.
 */
export class Enricher {
  private queue: Promise<void> = Promise.resolve()
  /** Item ids with an in-flight titling request, for the "naming…" indicator. */
  private readonly inFlight = new Set<string>()
  /** Items still pending in the running "Update all titles" batch, and its size. */
  private readonly batchIds = new Set<string>()
  private batchTotal = 0

  constructor(
    private readonly store: HistoryStore,
    private readonly settings: SettingsStore,
    private readonly onTitled: () => void,
    private readonly onTitlingChange: (ids: string[]) => void,
    private readonly onProgress: (progress: TitlesProgress | null) => void,
    private readonly onKeyStatus: () => void
  ) {}

  /** The running "Update all titles" batch, or null. Survives the Settings window closing. */
  progress(): TitlesProgress | null {
    return this.batchTotal > 0
      ? { total: this.batchTotal, done: this.batchTotal - this.batchIds.size }
      : null
  }

  /** Whether a clip can be titled by the chosen provider. */
  canTitle(item: ClipItem): boolean {
    return (
      this.settings.aiEnabled() &&
      enrichableKind(item, this.settings.aiProvider()) !== null &&
      !isSecret(item)
    )
  }

  maybeEnrich(item: ClipItem): void {
    if (!this.settings.aiEnabled()) return
    if (item.title !== undefined) return
    const local = localTitle(item.kind, item.content)
    if (local) {
      this.store.rename(item.id, local)
      this.onTitled()
      return
    }
    this.schedule(item, false)
  }

  /** Re-generate the title of an existing clip (user-triggered, always uses the model). */
  regenerate(id: string): void {
    const item = this.store.get(id)
    if (!item || !this.settings.aiEnabled()) return
    this.schedule(item, true)
  }

  /**
   * Re-title every clip: links and one-liners locally, the rest through the
   * model (one request each, queued). Returns how many model requests were queued.
   */
  regenerateAll(): number {
    if (!this.settings.aiEnabled()) return 0
    let queued = 0
    let renamed = false
    for (const item of this.store.state().items) {
      const local = localTitle(item.kind, item.content)
      if (local) {
        this.store.rename(item.id, local)
        renamed = true
      } else if (this.schedule(item, true, true)) {
        queued++
      }
    }
    if (renamed) this.onTitled()
    if (queued > 0) this.onProgress(this.progress())
    return queued
  }

  private schedule(item: ClipItem, force: boolean, inBatch = false): boolean {
    const kind = enrichableKind(item, this.settings.aiProvider())
    if (!kind || item.content.length < MIN_CHARS) return false
    if (this.inFlight.has(item.id) || isSecret(item)) return false

    // Mark it immediately so the card shows a "naming…" shimmer even while the
    // request waits in the queue behind an earlier clip.
    this.inFlight.add(item.id)
    if (inBatch) {
      this.batchIds.add(item.id)
      this.batchTotal++
    }
    this.emitTitling()

    // One request at a time — clipboard bursts shouldn't fan out.
    const expected = force ? item.title : undefined
    this.queue = this.queue.then(() => this.enrich(item.id, kind, item.content, expected))
    return true
  }

  private async enrich(
    itemId: string,
    kind: EnrichableKind,
    content: string,
    expectedTitle: string | undefined
  ): Promise<void> {
    const key = this.settings.aiKey()
    if (!key) {
      this.finish(itemId)
      return
    }
    const provider = this.settings.aiProvider()
    // The provider may have changed while an image waited in the queue.
    const image = kind === 'image' && titlesImages(provider) ? loadImage(content) : null
    if (kind === 'image' && !image) {
      this.finish(itemId)
      return
    }
    const reportKey = (rejected: boolean): void => {
      if (this.settings.reportAiKey(provider, key, rejected)) this.onKeyStatus()
    }
    try {
      const recent = this.recentTitles(itemId)
      const prompt =
        buildPrompt(kind, this.settings.aiTitleStyle(), recent) +
        (image ? '' : prepareSnippet(kind, content))
      const raw = await requestTitle(provider, this.settings.aiModel(), key, prompt, image ?? undefined)
      reportKey(false)
      const title = parseTitle(raw)
      if (!title) return
      const current = this.store.get(itemId)
      // The item may have been deleted or renamed by the user in the meantime.
      if (!current || current.title !== expectedTitle) return
      this.store.rename(itemId, title)
      this.onTitled()
    } catch (err) {
      if (isKeyRejected(err)) reportKey(true)
      console.error('AI titling failed:', err instanceof Error ? err.message : err)
    } finally {
      this.finish(itemId)
    }
  }

  /**
   * Recent titles, sent along as style examples. Titles derived locally are the
   * clip's own text (a copied password is its own title), so those stay here.
   */
  private recentTitles(excludeId: string): string[] {
    const titles: string[] = []
    for (const item of this.store.state().items) {
      if (titles.length === RECENT_TITLES) break
      if (item.id === excludeId || !item.title) continue
      if (item.title === localTitle(item.kind, item.content)) continue
      if (isSecret(item) || looksSecret(item.title)) continue
      titles.push(item.title)
    }
    return titles
  }

  private finish(itemId: string): void {
    if (this.inFlight.delete(itemId)) this.emitTitling()
    if (this.batchIds.delete(itemId)) {
      if (this.batchIds.size === 0) this.batchTotal = 0
      this.onProgress(this.progress())
    }
  }

  private emitTitling(): void {
    this.onTitlingChange([...this.inFlight])
  }
}
