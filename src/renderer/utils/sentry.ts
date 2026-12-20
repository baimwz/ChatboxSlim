export interface ReportErrorContext {
  domain: string
  extras?: Record<string, unknown>
  handled?: boolean
  operation: string
  priority?: 'critical' | 'high' | 'normal'
  tags?: Record<string, string | number | boolean>
}

/**
 * Custom build: telemetry is disabled.
 *
 * Errors stay in local logs and the UI; nothing is sent to Sentry.
 */
export function reportError(_error: unknown, _context: ReportErrorContext): void {
  // no-op: error reporting is disabled in this fork
}
