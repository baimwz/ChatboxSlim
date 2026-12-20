// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from 'vitest'

const { initSettingsStoreMock, settingsStoreGetStateMock, settingsStoreSubscribeMock } = vi.hoisted(() => ({
  initSettingsStoreMock: vi.fn(async () => ({ allowReportingAndTracking: true })),
  settingsStoreGetStateMock: vi.fn(() => ({ allowReportingAndTracking: true })),
  settingsStoreSubscribeMock: vi.fn(),
}))

const { initJkAnalyticsMock, trackJkViewEventMock } = vi.hoisted(() => ({
  initJkAnalyticsMock: vi.fn(),
  trackJkViewEventMock: vi.fn(),
}))

vi.mock('@/analytics/jk', () => ({
  initJkAnalytics: initJkAnalyticsMock,
  trackJkViewEvent: trackJkViewEventMock,
}))
vi.mock('@/analytics/jk-events', () => ({ JK_EVENTS: { APP_LAUNCH: 'app_launch' } }))
vi.mock('@/stores/settingsStore', () => ({
  initSettingsStore: initSettingsStoreMock,
  settingsStore: {
    getState: settingsStoreGetStateMock,
    subscribe: settingsStoreSubscribeMock,
  },
}))
vi.mock('../platform', () => ({
  default: {
    getVersion: vi.fn(async () => '1.0.0'),
    onWindowFocused: vi.fn(),
  },
}))

describe('telemetry initialization (telemetry disabled)', () => {
  beforeEach(() => {
    initSettingsStoreMock.mockClear()
    settingsStoreGetStateMock.mockReset()
    settingsStoreGetStateMock.mockReturnValue({ allowReportingAndTracking: true })
    settingsStoreSubscribeMock.mockClear()
    initJkAnalyticsMock.mockClear()
    trackJkViewEventMock.mockClear()
    window.plausible = undefined
    window.history.replaceState({}, '', '/')
    vi.resetModules()
  })

  it('does not hydrate settings or touch the network on import', async () => {
    vi.stubGlobal('fetch', vi.fn())
    await Promise.all([import('./ga_init'), import('./jk_analytics_init'), import('./plausible_init')])

    expect(initSettingsStoreMock).not.toHaveBeenCalled()
    expect(initJkAnalyticsMock).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('never initializes trackers or emits events, even when settings allow reporting', async () => {
    const plausibleMock = vi.fn()
    const navigationSubscriber = vi.fn()
    window.plausible = plausibleMock

    const [{ initGoogleAnalyticsTracking }, { initJkTracking }, { initPlausibleTracking }] = await Promise.all([
      import('./ga_init'),
      import('./jk_analytics_init'),
      import('./plausible_init'),
    ])

    await initGoogleAnalyticsTracking()
    await initPlausibleTracking(navigationSubscriber)
    await initJkTracking()

    expect(initSettingsStoreMock).not.toHaveBeenCalled()
    expect(settingsStoreSubscribeMock).not.toHaveBeenCalled()
    expect(initJkAnalyticsMock).not.toHaveBeenCalled()
    expect(trackJkViewEventMock).not.toHaveBeenCalled()
    expect(navigationSubscriber).not.toHaveBeenCalled()
    expect(plausibleMock).not.toHaveBeenCalled()
  })
})
