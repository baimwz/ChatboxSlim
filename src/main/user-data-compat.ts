import fs from 'node:fs'
import path from 'node:path'
import { app } from 'electron'

/**
 * Legacy Electron userData directory names used by the official Chatbox app and
 * by earlier builds of this fork.
 *
 * Electron derives the default userData path from `app.getName()` (package.json
 * `productName`). Upstream docs name `xyz.chatboxapp.app` (the old bundle/app
 * id) while the open-source package.json carried `xyz.chatboxapp.ce`. To avoid
 * splitting existing profiles after the rename to `Chatbox Cost`, we resolve the
 * legacy directory explicitly before any module touches `app.getPath('userData')`.
 */
export const LEGACY_USER_DATA_DIRS = ['xyz.chatboxapp.app', 'xyz.chatboxapp.ce'] as const
export const DEFAULT_LEGACY_USER_DATA_DIR = LEGACY_USER_DATA_DIRS[0]

export interface ResolveLegacyUserDataOptions {
  appDataDir: string
  exists?: (candidate: string) => boolean
}

/**
 * Picks the legacy userData directory that already contains user data. If both
 * exist, the documented official path (`xyz.chatboxapp.app`) wins. Fresh
 * installs keep that same documented path so the fork and the official app
 * continue to share one profile.
 */
export function resolveLegacyUserDataPath({
  appDataDir,
  exists = fs.existsSync,
}: ResolveLegacyUserDataOptions): string {
  for (const dirName of LEGACY_USER_DATA_DIRS) {
    const candidate = path.join(appDataDir, dirName)
    if (exists(candidate)) {
      return candidate
    }
  }
  return path.join(appDataDir, DEFAULT_LEGACY_USER_DATA_DIR)
}

export interface ApplyLegacyUserDataOptions {
  argv?: string[]
  env?: NodeJS.ProcessEnv
  appDataDir?: string
  exists?: (candidate: string) => boolean
  setUserDataPath?: (target: string) => void
}

/**
 * Applies the legacy userData path unless the process is running with an
 * explicit isolated profile (QA runtime or Electron's `--user-data-dir`).
 * Returns the chosen path, or null when the override was skipped.
 */
export function applyLegacyUserDataPath(options: ApplyLegacyUserDataOptions = {}): string | null {
  const argv = options.argv ?? process.argv
  const env = options.env ?? process.env

  if (env.CHATBOX_QA === '1') {
    return null
  }
  if (argv.some((arg) => arg === '--user-data-dir' || arg.startsWith('--user-data-dir='))) {
    return null
  }

  const appDataDir = options.appDataDir ?? app.getPath('appData')
  const target = resolveLegacyUserDataPath({ appDataDir, exists: options.exists })
  const setUserDataPath = options.setUserDataPath ?? ((nextPath: string) => app.setPath('userData', nextPath))
  setUserDataPath(target)
  return target
}

// Side-effect on import: main.ts imports this module before any module that can
// read or mutate app.getPath('userData'). Tests import the helpers directly.
if (process.env.NODE_ENV !== 'test' && process.env.VITEST !== 'true') {
  const legacyPath = applyLegacyUserDataPath()
  if (legacyPath) {
    console.log(`[user-data-compat] Using legacy user data directory: ${legacyPath}`)
  }
}
