import path from 'node:path'
import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({
  app: {
    getPath: vi.fn(() => '/mock/appData'),
    setPath: vi.fn(),
  },
}))

import {
  applyLegacyUserDataPath,
  DEFAULT_LEGACY_USER_DATA_DIR,
  LEGACY_USER_DATA_DIRS,
  resolveLegacyUserDataPath,
} from './user-data-compat'

const appDataDir = path.resolve('/appData')
const appDir = path.join(appDataDir, 'xyz.chatboxapp.app')
const ceDir = path.join(appDataDir, 'xyz.chatboxapp.ce')

describe('legacy userData compatibility', () => {
  it('prefers the documented official path when both legacy directories exist', () => {
    const existing = new Set([appDir, ceDir])
    expect(
      resolveLegacyUserDataPath({
        appDataDir,
        exists: (candidate) => existing.has(candidate),
      })
    ).toBe(appDir)
  })

  it('uses the .ce directory when it is the only existing profile', () => {
    expect(
      resolveLegacyUserDataPath({
        appDataDir,
        exists: (candidate) => candidate === ceDir,
      })
    ).toBe(ceDir)
  })

  it('falls back to the documented legacy path on a fresh install', () => {
    expect(
      resolveLegacyUserDataPath({
        appDataDir,
        exists: () => false,
      })
    ).toBe(path.join(appDataDir, DEFAULT_LEGACY_USER_DATA_DIR))
    expect(LEGACY_USER_DATA_DIRS).toEqual(['xyz.chatboxapp.app', 'xyz.chatboxapp.ce'])
  })

  it('sets Electron userData to the legacy path before use', () => {
    const setUserDataPath = vi.fn()
    const target = applyLegacyUserDataPath({
      argv: ['electron', '.'],
      env: {},
      appDataDir,
      exists: () => false,
      setUserDataPath,
    })

    expect(target).toBe(appDir)
    expect(setUserDataPath).toHaveBeenCalledWith(appDir)
  })

  it('does not override an explicit isolated profile', () => {
    const setUserDataPath = vi.fn()
    expect(
      applyLegacyUserDataPath({
        argv: ['electron', '--user-data-dir=/tmp/profile'],
        env: {},
        appDataDir,
        setUserDataPath,
      })
    ).toBeNull()
    expect(
      applyLegacyUserDataPath({
        argv: ['electron', '.'],
        env: { CHATBOX_QA: '1' },
        appDataDir,
        setUserDataPath,
      })
    ).toBeNull()
    expect(setUserDataPath).not.toHaveBeenCalled()
  })
})
