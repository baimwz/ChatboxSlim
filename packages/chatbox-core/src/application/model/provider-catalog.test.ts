import { describe, expect, it } from 'vitest'
import { createDefaultSettings, ModelProviderType } from '../../domain/settings'
import { projectProviderCatalog } from '../../model'

describe('projectProviderCatalog', () => {
  it('keeps catalog, configuration, runtime support and selectability distinct', () => {
    const settings = createDefaultSettings()
    settings.providers = {
      openrouter: {
        apiKey: 'key',
        models: [{ modelId: 'gpt-test' }],
      },
    }

    const openrouter = projectProviderCatalog(settings, 'mobile').find((provider) => provider.id === 'openrouter')

    expect(openrouter).toMatchObject({
      configured: true,
      runtimeSupported: true,
      selectable: true,
    })
  })

  it('limits the built-in catalog to local / bring-your-own-key providers', () => {
    const settings = createDefaultSettings()
    settings.licenseKey = 'license'
    settings.providers = {
      'chatbox-ai': { models: [{ modelId: 'gateway-model' }] },
      openai: { apiKey: 'key' },
      deepseek: { apiKey: 'key' },
    }

    const catalog = projectProviderCatalog(settings, 'mobile')
    const builtinIds = catalog.filter((provider) => !provider.isCustom).map((provider) => provider.id)

    // Chatbox AI and every other cloud built-in stays out of the UI; only
    // OpenRouter plus the local runtimes (Ollama, LM Studio) remain.
    expect(builtinIds.sort()).toEqual(['lm-studio', 'ollama', 'openrouter'])
    expect(settings.providers['chatbox-ai']?.models?.[0]).toEqual({ modelId: 'gateway-model' })
  })

  it('projects models resolved the same way as model creation', () => {
    const settings = createDefaultSettings()
    settings.providers = {
      openrouter: {
        apiKey: 'key',
        models: [{ modelId: 'nvidia/nemotron-3-ultra-550b-a55b', capabilities: [] }],
      },
    }

    const catalog = projectProviderCatalog(settings, 'mobile')
    const openrouter = catalog.find((provider) => provider.id === 'openrouter')

    expect(openrouter?.models[0]?.capabilities).toEqual(expect.arrayContaining(['tool_use', 'reasoning']))
  })

  it('projects custom providers from the settings envelope', () => {
    const settings = createDefaultSettings()
    settings.customProviders = [
      {
        id: 'custom-test',
        isCustom: true,
        name: 'Custom Test',
        type: ModelProviderType.OpenAI,
      },
    ]
    settings.providers = { 'custom-test': { models: [{ modelId: 'custom-model' }] } }

    expect(projectProviderCatalog(settings, 'mobile').at(-1)).toMatchObject({
      id: 'custom-test',
      configured: true,
      runtimeSupported: true,
      selectable: true,
    })
  })
})
