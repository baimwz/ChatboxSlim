import type { AnalyticsEventParams } from '../shared/analytics'

/**
 * Custom build: analytics are disabled.
 *
 * Kept as a no-op with the same signature so the IPC handler in main.ts and
 * any existing callers keep working. No Google Analytics request is made and
 * no measurement ID / API secret lives in the code anymore.
 */
export async function event(_name: string, _params: AnalyticsEventParams = {}): Promise<void> {
  // no-op: event tracking is disabled in this fork
}
