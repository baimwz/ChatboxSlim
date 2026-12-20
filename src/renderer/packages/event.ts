import type { AnalyticsEventParams } from '@shared/analytics'

/**
 * Custom build: event tracking is disabled. No event leaves the app.
 */
export function trackingEvent(_name: string, _params: AnalyticsEventParams = {}): void {
  // no-op: analytics are disabled in this fork
}
