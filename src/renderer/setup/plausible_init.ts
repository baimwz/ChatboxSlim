export type PlausibleNavigationSubscriber = (onResolved: (hrefChanged: boolean) => void) => void

/**
 * Custom build: Plausible analytics are disabled.
 *
 * The export keeps its signature for renderer startup code, but no pageviews
 * or custom events are emitted and no navigation listener is registered.
 */
export async function initPlausibleTracking(_subscribeToNavigation?: PlausibleNavigationSubscriber): Promise<void> {
  // no-op: analytics are disabled in this fork
}
