import { ApiError } from '@shared/models/errors'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const captureExceptionMock = vi.fn()
const setTagMock = vi.fn()

vi.mock('@sentry/react', () => ({
  withScope: (callback: (scope: { setTag: (key: string, value: string) => void }) => void) =>
    callback({ setTag: setTagMock }),
  captureException: (error: unknown) => captureExceptionMock(error),
}))

import { captureAgentModeException } from './agent-mode'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('captureAgentModeException (telemetry disabled)', () => {
  it('never forwards expected or unexpected errors to Sentry', () => {
    captureAgentModeException(new ApiError('rate limited'), { operation: 'suggestion' })
    captureAgentModeException(new Error('boom'), {
      operation: 'generation',
      provider: 'openai',
      model: 'gpt-4o',
      agentMode: 'on',
      fullAccess: true,
    })
    captureAgentModeException('string failure', { operation: 'tool_retry' })

    expect(captureExceptionMock).not.toHaveBeenCalled()
    expect(setTagMock).not.toHaveBeenCalled()
  })
})
