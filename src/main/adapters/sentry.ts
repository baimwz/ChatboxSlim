import type { SentryAdapter, SentryScope } from '../../shared/utils/sentry_adapter'

/**
 * Custom build: telemetry is disabled.
 *
 * The upstream Sentry adapter is kept as a no-op implementation so every
 * caller (knowledge base, models, IPC handlers) keeps working with the same
 * public interface, but no Sentry client is initialized and no data is sent
 * anywhere. `@sentry/node` is intentionally not imported here.
 */
export class MainSentryAdapter implements SentryAdapter {
  captureException(_error: unknown): void {
    // no-op: error reporting is disabled in this fork
  }

  withScope(callback: (scope: SentryScope) => void): void {
    callback({
      setTag(_key: string, _value: string): void {},
      setExtra(_key: string, _value: unknown): void {},
    })
  }
}

export const sentry = new MainSentryAdapter()

export function flushSentry(_timeout: number): Promise<boolean> {
  return Promise.resolve(true)
}
