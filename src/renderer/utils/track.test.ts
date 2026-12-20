import { beforeEach, describe, expect, it, vi } from 'vitest'

import { trackEvent } from './track'

describe('trackEvent (telemetry disabled)', () => {
  const plausible = vi.fn()
  const fetchMock = vi.fn()

  beforeEach(() => {
    plausible.mockReset()
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('window', {
      location: { href: 'https://app.chatboxai.app/#/session/private-session-id' },
      plausible,
    })
  })

  it('never forwards events to Plausible', () => {
    trackEvent('generate', { provider: 'openai' })

    expect(plausible).not.toHaveBeenCalled()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
