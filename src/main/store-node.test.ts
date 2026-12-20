import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as defaults from '../shared/defaults'

const mocks = vi.hoisted(() => ({
  persistedSettings: undefined as unknown,
  set: vi.fn(),
  sentryInit: vi.fn(),
}))

vi.mock('electron', () => ({
  app: { getPath: () => '/isolated-profile', getVersion: () => '1.23.5' },
  powerMonitor: { on: vi.fn() },
}))
vi.mock('electron-store', () => ({
  default: class {
    path = '/isolated-profile/config.json'
    get(key: string, fallback?: unknown) {
      if (key !== 'settings') throw new Error(`Unexpected key: ${key}`)
      return mocks.persistedSettings === undefined ? fallback : mocks.persistedSettings
    }
    set = mocks.set
    onDidAnyChange = vi.fn()
  },
}))
vi.mock('fs-extra', () => ({ existsSync: () => false, readdirSync: () => [] }))
vi.mock('./util', () => ({ getLogger: () => ({ info: vi.fn(), error: vi.fn() }) }))
vi.mock('@sentry/node', () => ({ init: mocks.sentryInit }))

beforeEach(() => {
  vi.useFakeTimers()
  vi.resetModules()
  vi.clearAllMocks()
  mocks.persistedSettings = undefined
})
afterEach(() => {
  vi.clearAllTimers()
  vi.useRealTimers()
})

describe('main-process settings boundary', () => {
  it('uses normal first-run defaults when settings are absent', async () => {
    const { getSettings } = await import('./store-node')
    expect(getSettings()).toEqual(defaults.settings())
    expect(mocks.set).not.toHaveBeenCalled()
  })

  it.each([null, false, true, 0, 1, '', 'invalid', []])(
    'returns usable defaults without telemetry or storage writes for %j',
    async (value) => {
      mocks.persistedSettings = value
      const { getSettings } = await import('./store-node')
      expect(getSettings()).toEqual({ ...defaults.settings(), allowReportingAndTracking: false })
      expect(mocks.persistedSettings).toBe(value)
      expect(mocks.set).not.toHaveBeenCalled()
      await expect(import('./adapters/sentry')).resolves.toBeDefined()
      expect(mocks.sentryInit).not.toHaveBeenCalled()
    }
  )

  it.each([false, true])('preserves valid settings without initializing telemetry (%s)', async (enabled) => {
    const settings = { ...defaults.settings(), allowReportingAndTracking: enabled, fontSize: 18 }
    mocks.persistedSettings = settings
    const { getSettings } = await import('./store-node')
    expect(getSettings()).toBe(settings)
    const { sentry, flushSentry } = await import('./adapters/sentry')
    sentry.captureException(new Error('should stay local'))
    sentry.withScope((scope) => {
      scope.setTag('test', 'value')
      scope.setExtra('test', { value: 1 })
    })
    await expect(flushSentry(100)).resolves.toBe(true)
    expect(mocks.sentryInit).not.toHaveBeenCalled()
    expect(mocks.set).not.toHaveBeenCalled()
  })

  it('preserves partial settings objects', async () => {
    const settings = { language: 'zh-Hans', allowReportingAndTracking: false }
    mocks.persistedSettings = settings
    const { getSettings } = await import('./store-node')
    expect(getSettings()).toBe(settings)
    expect(mocks.set).not.toHaveBeenCalled()
  })

  it('keeps the Sentry adapter as a no-op even if settings become null later', async () => {
    mocks.persistedSettings = { ...defaults.settings(), allowReportingAndTracking: true }
    const { sentry } = await import('./adapters/sentry')
    mocks.persistedSettings = null
    expect(() => sentry.captureException(new Error('local only'))).not.toThrow()
    expect(mocks.sentryInit).not.toHaveBeenCalled()
    expect(mocks.set).not.toHaveBeenCalled()
  })
})
