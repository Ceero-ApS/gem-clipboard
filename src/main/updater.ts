import { app } from 'electron'
import electronUpdater, { type ProgressInfo, type UpdateInfo } from 'electron-updater'
import type { UpdateState } from '../shared/types'

// electron-updater ships CommonJS; pull autoUpdater off the default export (ESM interop).
const { autoUpdater } = electronUpdater

type Emit = (state: UpdateState) => void
/** The latest status, kept so a window opened later can still show it. */
let current: UpdateState = { status: 'idle' }
let emit: Emit = () => {}
/** True during a check the user didn't ask for: no "Checking…", no errors. */
let quiet = false

/**
 * What a newly opened window should show. "Up to date" and errors go stale (and
 * the quiet launch check can fail simply because the Mac is offline), so they
 * only reach windows that are open when they happen.
 */
export function updateState(): UpdateState {
  return current.status === 'not-available' || current.status === 'error'
    ? { status: 'idle' }
    : current
}

/**
 * Wire electron-updater to the GitHub releases feed (configured via build.publish,
 * baked into app-update.yml). We don't auto-download — the user triggers it from
 * Settings — but a queued update installs on the next quit.
 */
export function initUpdater(send: Emit): void {
  emit = (state) => {
    current = state
    send(state)
  }
  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('checking-for-update', () => {
    if (!quiet) emit({ status: 'checking' })
  })
  autoUpdater.on('update-available', (info: UpdateInfo) => {
    // A check that was still running must not hide a download.
    if (current.status === 'downloading' || current.status === 'downloaded') return
    emit({ status: 'available', version: info.version })
  })
  autoUpdater.on('update-not-available', () => emit({ status: 'not-available' }))
  autoUpdater.on('download-progress', (p: ProgressInfo) =>
    emit({ status: 'downloading', percent: Math.round(p.percent) })
  )
  autoUpdater.on('update-downloaded', (info: UpdateInfo) =>
    emit({ status: 'downloaded', version: info.version })
  )
  autoUpdater.on('error', (err: Error) => {
    if (!quiet) emit({ status: 'error', message: err?.message ?? 'Update failed' })
  })

  setTimeout(() => void refreshUpdate(), 8_000)
}

/**
 * Quiet check, run shortly after launch and whenever Settings opens, so a found
 * update is replaced by a newer one without restarting Gem. Leaves a running
 * check and a started or finished download alone.
 */
export async function refreshUpdate(): Promise<void> {
  if (!app.isPackaged || quiet) return
  if (['checking', 'downloading', 'downloaded'].includes(current.status)) return
  quiet = true
  try {
    await autoUpdater.checkForUpdates()
  } catch {
    // Offline, most likely: keep showing what we already know.
  } finally {
    quiet = false
  }
}

export async function checkForUpdate(): Promise<void> {
  if (!app.isPackaged) {
    emit({ status: 'not-available' })
    return
  }
  // Joins a quiet check that is already running, so say so ourselves.
  quiet = false
  emit({ status: 'checking' })
  try {
    await autoUpdater.checkForUpdates()
  } catch (err) {
    emit({ status: 'error', message: err instanceof Error ? err.message : 'Update check failed' })
  }
}

export async function downloadUpdate(): Promise<void> {
  emit({ status: 'downloading', percent: 0 })
  try {
    await autoUpdater.downloadUpdate()
  } catch (err) {
    emit({ status: 'error', message: err instanceof Error ? err.message : 'Download failed' })
  }
}

export function installUpdate(): void {
  autoUpdater.quitAndInstall()
}
