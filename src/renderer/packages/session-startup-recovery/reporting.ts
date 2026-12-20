import platform from '@/platform'
import type { SessionStartupDiagnostic } from './diagnostics'

/**
 * Custom build: telemetry is disabled.
 *
 * Startup diagnostics stay local; no Sentry report is sent and no report ID is
 * returned to the caller. `getDiagnosticEnvironment` remains available for
 * local recovery details.
 */
export async function getDiagnosticEnvironment() {
  const [version, os] = await Promise.all([
    platform.getVersion().catch(() => 'unknown'),
    platform.getPlatform().catch(() => 'unknown'),
  ])
  const safe = (value: string) => (/^[A-Za-z0-9._+ -]{1,80}$/.test(value) ? value : 'unknown')
  return { version: safe(version), platform: `${platform.type}/${safe(os)}` }
}

export function reportStartupFailure(
  _sessionId: string,
  _diagnostic: SessionStartupDiagnostic
): Promise<string | undefined> {
  return Promise.resolve(undefined)
}
