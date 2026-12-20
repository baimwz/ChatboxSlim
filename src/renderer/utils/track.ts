import type { Plausible } from '@/analytics/plausible'

declare global {
  interface Window {
    plausible?: Plausible
  }
}

/**
 * Custom build: event tracking is disabled. No event leaves the app, even if
 * a tracking script or preference is present.
 */
export function trackEvent(_event: string, _props: Record<string, unknown> = {}): void {
  // no-op: analytics are disabled in this fork
}
