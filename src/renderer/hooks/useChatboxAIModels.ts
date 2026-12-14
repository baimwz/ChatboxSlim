import type { ChatboxAILicenseDetail, ProviderModelInfo } from '@shared/types'
import type { ChatboxAIModelList } from '@/packages/remote'

export const CHATBOX_AI_MODELS_QUERY_KEY = 'chatbox-ai-models'

/**
 * No-op in this build (local providers only): kept for the Chatbox AI settings
 * components, which are unreachable but still compiled.
 */
export function useRefreshChatboxAIModelsOnLicenseChange(
  _licenseKey: string | null | undefined,
  _detail:
    | Pick<ChatboxAILicenseDetail, 'plan' | 'name' | 'status' | 'expires_at' | 'token_expire_time'>
    | null
    | undefined
): void {}

/**
 * Disabled in this build (local providers only): no Chatbox AI model catalog is
 * fetched and all model lists resolve empty. Consumers keep their shape and
 * simply never see Chatbox AI models.
 */
const useChatboxAIModels = () => {
  const noopRefetch = () => Promise.resolve({ status: 'idle' as const })

  return {
    allChatboxAIModels: [] as ProviderModelInfo[],
    chatboxAIModels: [] as ProviderModelInfo[],
    chatboxAIImageModels: [] as ProviderModelInfo[],
    chatboxAIModelList: null as ChatboxAIModelList | null,
    data: null,
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: noopRefetch,
  }
}

export default useChatboxAIModels
