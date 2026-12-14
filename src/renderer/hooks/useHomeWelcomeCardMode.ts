import type { HomeWelcomeCardMode } from '@/utils/homeWelcomeCard'

/**
 * Which welcome card the home, session and image creator pages show.
 *
 * This build is local-providers-only (OpenRouter, Ollama, LM Studio, custom),
 * so the Chatbox AI login/promo card is disabled and always resolves to 'none'.
 */
export function useHomeWelcomeCardMode(): HomeWelcomeCardMode {
  return 'none'
}
