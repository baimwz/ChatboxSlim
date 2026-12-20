// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  initSettingsStoreMock,
  isWindowFocusedMock,
  onWindowFocusedMock,
  platformInitTrackingMock,
  settingsStoreGetStateMock,
  settingsStoreSubscribeMock,
  trackingEventMock,
} = vi.hoisted(() => ({
  initSettingsStoreMock: vi.fn(),
  isWindowFocusedMock: vi.fn(async () => true),
  onWindowFocusedMock: vi.fn(),
  platformInitTrackingMock: vi.fn(async () => undefined),
  settingsStoreGetStateMock: vi.fn(),
  settingsStoreSubscribeMock: vi.fn(),
  trackingEventMock: vi.fn(),
}))

vi.mock('@/platform', () => ({
  default: {
    initTracking: platformInitTrackingMock,
    isWindowFocused: isWindowFocusedMock,
    onWindowFocused: onWindowFocusedMock,
    trackingEvent: trackingEventMock,
  },
}))
vi.mock('@/stores/settingsStore', () => ({
  initSettingsStore: initSettingsStoreMock,
  settingsStore: {
    getState: settingsStoreGetStateMock,
    subscribe: settingsStoreSubscribeMock,
  },
}))

describe('Google Analytics initialization (telemetry disabled)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    initSettingsStoreMock.mockReset()
    isWindowFocusedMock.mockClear()
    onWindowFocusedMock.mockClear()
    platformInitTrackingMock.mockClear()
    settingsStoreGetStateMock.mockReset()
    settingsStoreSubscribeMock.mockReset()
    trackingEventMock.mockClear()
    vi.stubGlobal('fetch', vi.fn())
    vi.resetModules()
  })

  it('never initializes tracking or emits events, even when the stored preference is enabled', async () => {
    const enabledSettings = { allowReportingAndTracking: true }
    initSettingsStoreMock.mockResolvedValue(enabledSettings)
    settingsStoreGetStateMock.mockReturnValue(enabledSettings)

    const { initGoogleAnalyticsTracking } = await import('./ga_init')
    await initGoogleAnalyticsTracking()
    await vi.advanceTimersByTimeAsync(1_000)

    expect(initSettingsStoreMock).not.toHaveBeenCalled()
    expect(platformInitTrackingMock).not.toHaveBeenCalled()
    expect(onWindowFocusedMock).not.toHaveBeenCalled()
    expect(settingsStoreSubscribeMock).not.toHaveBeenCalled()
    expect(trackingEventMock).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalled()
  })
})
