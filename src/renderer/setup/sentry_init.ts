import type { SentryScope } from '@shared/utils/sentry_adapter'

/**
 * Custom build: telemetry is disabled.
 *
 * No Sentry client is initialized, regardless of the stored
 * `allowReportingAndTracking` preference. The exports keep their public shape
 * for existing callers.
 */
export function initSentry(): Promise<boolean> {
  return Promise.resolve(false)
}

const noopSentry = {
  captureException(_error: unknown): void {},
  withScope(callback: (scope: SentryScope) => void): void {
    callback({
      setTag(_key: string, _value: string): void {},
      setExtra(_key: string, _value: unknown): void {},
    })
  },
  close(_timeout?: number): Promise<boolean> {
    return Promise.resolve(true)
  },
}

export default noopSentry
