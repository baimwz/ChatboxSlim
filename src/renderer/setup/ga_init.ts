/**
 * Custom build: Google Analytics is disabled.
 *
 * The function keeps its exported name so renderer startup code stays
 * unchanged, but it never initializes tracking, registers focus listeners or
 * emits events.
 */
export function initGoogleAnalyticsTracking(): Promise<void> {
  return Promise.resolve()
}
