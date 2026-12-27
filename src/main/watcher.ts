import { clipboard, nativeImage, powerMonitor } from 'electron'
import { createHash, randomUUID } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { classifyText } from '../shared/classify'
import type { ClipItem } from '../shared/types'
import type { HistoryStore } from './store'

const POLL_MS = 400
/** Copying takes a keypress or click, so poll far less while nobody is at the machine. */
const IDLE_POLL_MS = 2000
const IDLE_AFTER_S = 60
/**
 * Encoded image formats to read straight off the clipboard, cheapest first. Names
 * are platform-specific; one that isn't on the clipboard reads as an empty buffer.
 */
const RAW_IMAGE_FORMATS =
  process.platform === 'darwin' ? ['public.png', 'public.tiff'] : ['PNG']
/** Set by password managers on what they copy: nspasteboard.org on macOS, Microsoft's on Windows. */
const CONCEALED_FORMATS =
  process.platform === 'darwin'
    ? ['org.nspasteboard.ConcealedType']
    : ['ExcludeClipboardContentFromMonitorProcessing', 'Clipboard Viewer Ignore']
const MAX_TEXT_LENGTH = 100_000
const THUMB_HEIGHT = 320

export class ClipboardWatcher {
  private lastHash = ''
  private timer: NodeJS.Timeout | null = null

  constructor(
    private readonly store: HistoryStore,
    private readonly onItem: (item: ClipItem) => void
  ) {}

  start(): void {
    // Seed the hash so whatever is already on the clipboard at launch is captured once.
    this.poll()
    const idle = powerMonitor.getSystemIdleTime() >= IDLE_AFTER_S
    this.timer = setTimeout(() => this.start(), idle ? IDLE_POLL_MS : POLL_MS)
  }

  stop(): void {
    if (this.timer) clearTimeout(this.timer)
    this.timer = null
  }

  /** Call after Gem itself writes to the clipboard so we don't re-capture it. */
  markOwnWrite(): void {
    this.lastHash = this.currentHash()
  }

  private currentHash(): string {
    const text = clipboard.readText()
    if (text.trim().length > 0) return hash(`t:${text}`)
    return this.imageHash()
  }

  /**
   * Fingerprint of the clipboard image, '' when there is none. Runs every poll
   * tick for as long as an image sits on the clipboard, so it hashes the encoded
   * bytes as they are: decoding a multi-megapixel screenshot (readImage) just to
   * learn that nothing changed is a constant battery drain.
   */
  private imageHash(): string {
    for (const format of RAW_IMAGE_FORMATS) {
      const raw = clipboard.readBuffer(format)
      if (raw.length > 0) return hash(raw)
    }
    const image = clipboard.readImage()
    return image.isEmpty() ? '' : hash(image.toBitmap())
  }

  /** Capture whatever is new on the clipboard right now. */
  poll(): void {
    try {
      const text = clipboard.readText()
      if (text.trim().length > 0) {
        const h = hash(`t:${text}`)
        if (h === this.lastHash) return
        this.lastHash = h
        this.captureText(text)
        return
      }

      const h = this.imageHash()
      if (h === '' || h === this.lastHash) return
      this.lastHash = h
      // Only pay for decoding and PNG-encoding once an actual change is confirmed.
      const image = clipboard.readImage()
      if (!image.isEmpty()) this.captureImage(image.toPNG())
    } catch (err) {
      console.error('Clipboard poll failed:', err)
    }
  }

  private captureText(text: string): void {
    const content = text.length > MAX_TEXT_LENGTH ? text.slice(0, MAX_TEXT_LENGTH) : text
    const item: ClipItem = {
      id: randomUUID(),
      kind: classifyText(content),
      content,
      chars: text.length,
      ...(CONCEALED_FORMATS.some((f) => clipboard.has(f)) ? { concealed: true } : {}),
      pinned: false,
      copiedAt: Date.now()
    }
    this.store.add(item)
    this.onItem(item)
  }

  private captureImage(png: Buffer): void {
    const id = randomUUID()
    const filePath = join(this.store.imagesDir, `${id}.png`)
    writeFileSync(filePath, png)

    const image = nativeImage.createFromBuffer(png)
    const size = image.getSize()
    const thumb =
      size.height > THUMB_HEIGHT ? image.resize({ height: THUMB_HEIGHT }) : image

    const item: ClipItem = {
      id,
      kind: 'image',
      content: filePath,
      thumbnail: thumb.toDataURL(),
      width: size.width,
      height: size.height,
      pinned: false,
      copiedAt: Date.now()
    }
    this.store.add(item)
    this.onItem(item)
  }
}

function hash(data: string | Buffer): string {
  return createHash('sha1').update(data).digest('hex')
}
