import { beforeEach, describe, expect, test, vi } from 'vitest'

const { captureException, setExtra, setTag } = vi.hoisted(() => ({
  captureException: vi.fn(),
  setExtra: vi.fn(),
  setTag: vi.fn(),
}))

vi.mock('@sentry/react', () => ({
  captureException,
  withScope: (callback: (scope: { setExtra: typeof setExtra; setTag: typeof setTag }) => void) =>
    callback({ setExtra, setTag }),
}))

import { reportError } from './sentry'

describe('reportError (telemetry disabled)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('never reports to Sentry, even with full context', () => {
    reportError(new Error('boom'), {
      domain: 'session',
      extras: { retryCount: 2 },
      handled: false,
      operation: 'generation',
      priority: 'high',
      tags: { provider: 'openai' },
    })
    reportError('failed', { domain: 'application', operation: 'startup' })

    expect(captureException).not.toHaveBeenCalled()
    expect(setTag).not.toHaveBeenCalled()
    expect(setExtra).not.toHaveBeenCalled()
  })
})
