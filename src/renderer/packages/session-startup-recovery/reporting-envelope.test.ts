import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createStartupDiagnostic } from './diagnostics'

const mocks = vi.hoisted(() => ({
  init: vi.fn(),
  capture: vi.fn(),
  fetch: vi.fn(),
}))

vi.mock('@/setup/sentry_init', () => ({ initSentry: mocks.init }))
vi.mock('@/stores/settingsStore', () => ({
  settingsStore: { getState: () => ({ allowReportingAndTracking: true }) },
}))
vi.mock('@/platform', () => ({
  default: { type: 'desktop', getVersion: async () => '1.24.0', getPlatform: async () => 'darwin' },
}))
vi.mock('@sentry/react', () => ({
  getClient: () => ({ on: vi.fn() }),
  withScope: vi.fn(),
  captureException: mocks.capture,
}))

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal('fetch', mocks.fetch)
})

describe('startup diagnostics reporting envelope (telemetry disabled)', () => {
  it('returns no report id and sends nothing over the network', async () => {
    const { reportStartupFailure } = await import('./reporting')
    const error = new Error('database is locked')
    error.stack = 'Error: database is locked\n    at read (app:///out/renderer/assets/index.abc.js:3:14)'
    const diagnostic = createStartupDiagnostic(error, 'read')

    await expect(reportStartupFailure('private-session', diagnostic)).resolves.toBeUndefined()

    expect(mocks.init).not.toHaveBeenCalled()
    expect(mocks.capture).not.toHaveBeenCalled()
    expect(mocks.fetch).not.toHaveBeenCalled()
  })
})
