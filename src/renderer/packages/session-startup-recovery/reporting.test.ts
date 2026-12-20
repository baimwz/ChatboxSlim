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
  default: { type: 'mobile', getVersion: async () => '1.24.0', getPlatform: async () => 'android' },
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

describe('startup diagnostics reporting (telemetry disabled)', () => {
  it('never initializes Sentry or sends a report, even when reporting is allowed', async () => {
    const { reportStartupFailure } = await import('./reporting')
    const diagnostic = createStartupDiagnostic(new Error('Active thread projection is unavailable'), 'read')

    await expect(reportStartupFailure('private-session', diagnostic)).resolves.toBeUndefined()
    await expect(reportStartupFailure('private-session', diagnostic)).resolves.toBeUndefined()

    expect(mocks.init).not.toHaveBeenCalled()
    expect(mocks.capture).not.toHaveBeenCalled()
    expect(mocks.fetch).not.toHaveBeenCalled()
  })
})
