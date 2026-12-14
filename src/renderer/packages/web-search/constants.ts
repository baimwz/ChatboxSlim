export const WEB_SEARCH_PROVIDERS = [
  { value: 'build-in', label: 'Chatbox AI' },
  { value: 'bing', label: 'Bing Search' },
  { value: 'deepseek', label: 'DeepSeek' },
  { value: 'tavily', label: 'Tavily' },
  { value: 'bocha', label: 'BoCha' },
  { value: 'querit', label: 'Querit' },
  { value: 'searxng', label: 'SearXNG' },
] as const

export type WebSearchProviderValue = (typeof WEB_SEARCH_PROVIDERS)[number]['value']

/**
 * Providers offered in the settings UI. The Chatbox AI backend ('build-in')
 * needs a Chatbox account and is disabled in this build; Bing and the rest stay.
 */
export const WEB_SEARCH_PROVIDER_OPTIONS = WEB_SEARCH_PROVIDERS.filter((provider) => provider.value !== 'build-in')
