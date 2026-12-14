import type { BrowserWindow } from 'electron'
import { ipcMain } from 'electron'
import { getLogger } from './util'

const log = getLogger('app-updater')

/**
 * Custom build: automatic updates are disabled.
 *
 * The upstream AppUpdater keeps the official Chatbox update feed URLs and
 * enables `autoDownload`/`autoInstallOnAppQuit`, which would silently replace
 * this fork with the official release on the next restart. Updates to this
 * fork are installed manually (rebuild and replace the app bundle).
 *
 * The IPC handlers stay registered (as no-ops) so renderer code that calls
 * `updater:check` / `install-update` resolves instead of erroring.
 */
export class AppUpdater {
  private getWindow: () => BrowserWindow | null
  private isChecking = false
  private suppressError = false

  constructor(getWindow: () => BrowserWindow | null) {
    this.getWindow = getWindow
    log.info('auto_updater: automatic updates disabled in this custom build')
    ipcMain.removeHandler('updater:check')
    ipcMain.handle('updater:check', async () => ({ started: false }))
    ipcMain.removeHandler('install-update')
    ipcMain.handle('install-update', () => {})
  }

  async tryUpdate() {
    return null
  }
}
