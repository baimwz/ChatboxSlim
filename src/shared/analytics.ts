// Custom build: no upstream analytics identifier is shipped. The constant is
// kept as an empty string so existing imports and types stay compatible.
export const GOOGLE_ANALYTICS_MEASUREMENT_ID = ''
export const GOOGLE_ANALYTICS_APP_OPEN_EVENT = 'app_open'

export type AnalyticsEventValue = string | number | boolean
export type AnalyticsEventParams = Record<string, AnalyticsEventValue>
