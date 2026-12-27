import DOMPurify from 'dompurify'
import { marked } from 'marked'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import type { ClipItem } from '../../../shared/types'
import { highlightSnippet } from '../highlight'
import { KIND_META } from '../kinds'
import { KindIcon, LinkIcon, PinIcon, SparkleIcon } from './Icons'

const PREVIEW_CHARS = 1200
/** Build a card's body this far before it scrolls into view. */
const BODY_MARGIN_PX = 800

/**
 * Drag a compact name chip instead of the whole card. A full-size card under the
 * cursor covers the board tabs you are aiming at; a chip leaves them visible.
 *
 * The element has to be in the document for setDragImage to rasterise it, so it
 * is parked off-screen and removed on the next tick — by then the browser has
 * taken its snapshot.
 */
function useNameDragImage(label: string, color: string) {
  return (e: React.DragEvent): void => {
    const chip = document.createElement('div')
    chip.className = 'dragchip'
    chip.textContent = label
    chip.style.setProperty('--dragchip-color', color)
    document.body.appendChild(chip)
    e.dataTransfer.setDragImage(chip, 14, chip.offsetHeight / 2)
    setTimeout(() => chip.remove(), 0)
  }
}

/**
 * Callbacks take the item (or its id) instead of closing over it, so the same
 * functions serve every card and memo() can skip the cards that didn't change.
 */
interface CardProps {
  item: ClipItem
  /** Relative copy time; a prop so memoized cards still refresh when it changes. */
  age: string
  /** Build the body on mount instead of waiting until it nears the viewport. */
  eager: boolean
  /** Set when the card is shown inside a pinboard — colors the header like Paste. */
  boardColor: string | null
  selected: boolean
  editing: boolean
  /** True while an AI title is being generated for this clip. */
  titling: boolean
  /** Briefly true right after a click copies this clip, to flash a confirmation. */
  copied: boolean
  onSelect: (id: string) => void
  /** Single click: copy the clip to the clipboard and close the panel. */
  onActivate: (id: string) => void
  onTogglePin: (item: ClipItem) => void
  onContextMenu: (id: string) => void
  onStartRename: (id: string) => void
  onRenamed: (id: string, title: string) => void
  onEditCancel: () => void
}

export const Card = memo(function Card({
  item,
  age,
  eager,
  boardColor,
  selected,
  editing,
  titling,
  copied,
  onSelect,
  onActivate,
  onTogglePin,
  onContextMenu,
  onStartRename,
  onRenamed,
  onEditCancel
}: CardProps) {
  const headerColor = boardColor ?? (item.kind === 'color' ? item.content : KIND_META[item.kind].color)
  const setDragImage = useNameDragImage(item.title ?? KIND_META[item.kind].label, headerColor)

  // Bodies are the expensive part (highlighting, Markdown, image decoding) and
  // most of a long history is never scrolled to, so build them on approach.
  const ref = useRef<HTMLDivElement>(null)
  const [showBody, setShowBody] = useState(eager)
  useEffect(() => {
    const el = ref.current
    if (showBody || !el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setShowBody(true)
      },
      { root: el.parentElement, rootMargin: `0px ${BODY_MARGIN_PX}px` }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [showBody])
  const kindTitle = kindLabel(item, showBody)

  return (
    <div
      ref={ref}
      className={`card${selected ? ' card--selected' : ''}${titling && !item.title ? ' card--titling' : ''}${copied ? ' card--copied' : ''}`}
      data-id={item.id}
      draggable={!editing}
      onDragStart={(e) => {
        e.dataTransfer.setData('application/x-gem-item', item.id)
        e.dataTransfer.effectAllowed = 'copy'
        setDragImage(e)
      }}
      onClick={(e) => {
        // A click on the title bar must not copy: copying bumps the item to the
        // front of history, which re-orders the strip between the two clicks of
        // a double-click, so the rename never started on any card but the first.
        if ((e.target as HTMLElement).closest('.card__header')) return
        onActivate(item.id)
      }}
      onContextMenu={(e) => {
        e.preventDefault()
        onSelect(item.id)
        onContextMenu(item.id)
      }}
      role="option"
      aria-selected={selected}
    >
      <div
        className="card__header"
        // Solid, not a translucent 82%→60% gradient: over the vibrancy window
        // that let the desktop bleed through and washed every header into the
        // same hazy tint, so the kind colours stopped reading as distinct.
        style={{ background: headerColor }}
        onDoubleClick={(e) => {
          if (editing) return
          e.stopPropagation()
          onStartRename(item.id)
        }}
      >
        {editing ? (
          <input
            className="card__title-input"
            defaultValue={item.title ?? ''}
            placeholder={kindTitle}
            autoFocus
            spellCheck={false}
            onClick={(e) => e.stopPropagation()}
            onBlur={(e) => onRenamed(item.id, e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onRenamed(item.id, e.currentTarget.value)
              else if (e.key === 'Escape') onEditCancel()
            }}
          />
        ) : titling && !item.title ? (
          <span className="card__kind card__naming">
            <SparkleIcon size={12} className="card__naming-icon" />
            Naming…
          </span>
        ) : (
          <span className="card__kind" title={item.title ?? 'Double-click to rename'}>
            {!item.title && <KindIcon kind={item.kind} size={12} className="card__kind-icon" />}
            {item.title ?? kindTitle}
          </span>
        )}
        <button
          className={`card__pin${item.pinned ? ' card__pin--active' : ''}`}
          title={item.pinned ? 'Unpin' : 'Pin'}
          onClick={(e) => {
            e.stopPropagation()
            onTogglePin(item)
          }}
        >
          <PinIcon size={13} filled={item.pinned} />
        </button>
      </div>
      <div className="card__body">
        {showBody && <CardBody item={item} />}
      </div>
      <div className="card__footer">
        <span>{age}</span>
        {copied ? <span className="card__copied">Copied ✓</span> : <span>{sizeLabel(item)}</span>}
      </div>
    </div>
  )
})

function kindLabel(item: ClipItem, detectLanguage: boolean): string {
  if (item.kind === 'code' && detectLanguage) {
    const lang = highlightSnippet(item.content).language
    return lang ? `Code · ${lang}` : 'Code'
  }
  return KIND_META[item.kind].label
}

function sizeLabel(item: ClipItem): string {
  if (item.kind === 'image' && item.width && item.height) {
    return `${item.width}×${item.height}`
  }
  if (item.chars !== undefined) {
    return item.chars === 1 ? '1 character' : `${item.chars.toLocaleString()} characters`
  }
  return ''
}

function CardBody({ item }: { item: ClipItem }) {
  switch (item.kind) {
    case 'image':
      return item.thumbnail ? (
        <img className="card__image" src={item.thumbnail} alt="Copied image" draggable={false} />
      ) : (
        <div className="card__text">Image</div>
      )
    case 'color':
      return (
        <div className="card__color" style={{ background: item.content }}>
          <code className="card__color-code">{item.content}</code>
        </div>
      )
    case 'link':
      return <LinkBody url={item.content} />
    case 'code':
      return <CodeBody content={item.content} />
    case 'markdown':
      return <MarkdownBody content={item.content} />
    case 'text':
      return <div className="card__text">{item.content.slice(0, PREVIEW_CHARS)}</div>
  }
}

function LinkBody({ url }: { url: string }) {
  const host = useMemo(() => {
    try {
      return new URL(url.startsWith('http') ? url : `https://${url}`).hostname.replace(
        /^www\./,
        ''
      )
    } catch {
      return url
    }
  }, [url])
  return (
    <div className="card__link">
      <div className="card__link-badge">
        <LinkIcon size={20} />
      </div>
      <div className="card__link-host">{host}</div>
      <div className="card__link-url">{url}</div>
    </div>
  )
}

function CodeBody({ content }: { content: string }) {
  const { html } = highlightSnippet(content)
  return (
    <pre className="card__code">
      <code dangerouslySetInnerHTML={{ __html: html }} />
    </pre>
  )
}

function MarkdownBody({ content }: { content: string }) {
  const html = useMemo(() => {
    const raw = marked.parse(content.slice(0, PREVIEW_CHARS), { async: false, gfm: true })
    return DOMPurify.sanitize(raw)
  }, [content])
  return <div className="card__markdown" dangerouslySetInnerHTML={{ __html: html }} />
}
