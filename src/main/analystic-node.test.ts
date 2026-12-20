import { beforeEach, describe, expect, it, vi } from 'vitest'

const { fetchMock, ofetchMock } = vi.hoisted(() => ({
  fetchMock: vi.fn(),
  ofetchMock: vi.fn(),
}))

vi.mock('ofetch', () => ({
  ofetch: ofetchMock,
}))

import { event } from './analystic-node'

describe('main-process analytics (telemetry disabled)', () => {
  beforeEach(() => {
    ofetchMock.mockReset()
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })

  it('never sends a network request, even for enabled-looking events', async () => {
    await event('app_open', { session_id: 123, chatbox_platform: 'darwin' })
    await event('generate', { provider: 'openai' })

    expect(ofetchMock).not.toHaveBeenCalled()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('resolves without returning request data', async () => {
    await expect(event('app_open')).resolves.toBeUndefined()
  })
})
