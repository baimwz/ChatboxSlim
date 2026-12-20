import type { SentryAdapter, SentryScope } from '../../shared/utils/sentry_adapter'

/**
 * Custom build: telemetry is disabled.
 *
 * Renderer-side Sentry adapter kept as a no-op implementation. `@sentry/react`
 * is not imported, so no client is bundled or initialized.
 */
export class RendererSentryAdapter implements SentryAdapter {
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
