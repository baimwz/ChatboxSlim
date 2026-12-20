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

describe('legacy userData compatibility', () => {
  it('prefers the documented official path when both legacy directories exist', () => {
    const existing = new Set(['/appData/xyz.chatboxapp.app', '/appData/xyz.chatboxapp.ce'])
    expect(
      resolveLegacyUserDataPath({
        appDataDir: '/appData',
        exists: (candidate) => existing.has(candidate),
      })
    ).toBe('/appData/xyz.chatboxapp.app')
  })

  it('uses the .ce directory when it is the only existing profile', () => {
    expect(
      resolveLegacyUserDataPath({
        appDataDir: '/appData',
        exists: (candidate) => candidate === '/appData/xyz.chatboxapp.ce',
      })
    ).toBe('/appData/xyz.chatboxapp.ce')
  })

  it('falls back to the documented legacy path on a fresh install', () => {
    expect(
      resolveLegacyUserDataPath({
        appDataDir: '/appData',
        exists: () => false,
      })
    ).toBe(`/appData/${DEFAULT_LEGACY_USER_DATA_DIR}`)
    expect(LEGACY_USER_DATA_DIRS).toEqual(['xyz.chatboxapp.app', 'xyz.chatboxapp.ce'])
  })

  it('sets Electron userData to the legacy path before use', () => {
    const setUserDataPath = vi.fn()
    const target = applyLegacyUserDataPath({
      argv: ['electron', '.'],
      env: {},
      appDataDir: '/appData',
      exists: () => false,
      setUserDataPath,
    })

    expect(target).toBe('/appData/xyz.chatboxapp.app')
    expect(setUserDataPath).toHaveBeenCalledWith('/appData/xyz.chatboxapp.app')
  })

  it('does not override an explicit isolated profile', () => {
    const setUserDataPath = vi.fn()
    expect(
      applyLegacyUserDataPath({
        argv: ['electron', '--user-data-dir=/tmp/profile'],
        env: {},
        appDataDir: '/appData',
        setUserDataPath,
      })
    ).toBeNull()
    expect(
      applyLegacyUserDataPath({
        argv: ['electron', '.'],
        env: { CHATBOX_QA: '1' },
        appDataDir: '/appData',
        setUserDataPath,
      })
    ).toBeNull()
    expect(setUserDataPath).not.toHaveBeenCalled()
  })
})
