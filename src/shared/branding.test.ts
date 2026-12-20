import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { APP_ID, FORK_REPO_SLUG, FORK_REPO_URL, PRODUCT_NAME } from './branding'

describe('fork branding', () => {
  it('uses its own product name, app id and repository', () => {
    expect(PRODUCT_NAME).toBe('Chatbox Cost')
    expect(APP_ID).toBe('dev.chatboxcost.app')
    expect(FORK_REPO_SLUG).not.toBe('chatboxai/chatbox')
    expect(FORK_REPO_URL).toBe(`https://github.com/${FORK_REPO_SLUG}`)
  })

  it('keeps electron-builder and package metadata in sync', () => {
    const yml = fs.readFileSync('electron-builder.yml', 'utf8')
    expect(yml).toContain(`productName: ${PRODUCT_NAME}`)
    expect(yml).toContain(`appId: ${APP_ID}`)
    expect(yml).toContain('artifactName: ChatboxCost-${version}-${arch}.${ext}')
    expect(yml).not.toMatch(/^publish:/m)
    expect(yml).not.toContain('xyz.chatboxapp.app')

    for (const file of ['package.json', 'release/app/package.json']) {
      const pkg = JSON.parse(fs.readFileSync(file, 'utf8'))
      expect(pkg.name).toBe('chatbox-cost')
      expect(pkg.productName).toBe(PRODUCT_NAME)
    }
  })

  it('does not ship upstream telemetry identifiers or scripts', () => {
    const forbidden = new RegExp(
      [
        ['sentry', 'midway', 'run'].join('\\.'),
        ['G-B365', 'F44W6E'].join(''),
        ['google-analytics', 'com'].join('\\.'),
        ['googletag', 'manager'].join(''),
        ['plausible', 'midway', 'run'].join('\\.'),
        ['eca691', 'c5e01ebfa05958fca1fcb487a9'].join(''),
      ].join('|')
    )
    for (const file of [
      'src/main/adapters/sentry.ts',
      'src/main/analystic-node.ts',
      'src/shared/analytics.ts',
      'src/renderer/adapters/sentry.ts',
      'src/renderer/setup/sentry_init.ts',
      'src/renderer/setup/ga_init.ts',
      'src/renderer/setup/plausible_init.ts',
      'src/renderer/index.html',
      'src/renderer/index.ejs',
      'src/renderer/index.web.ejs',
    ]) {
      expect(fs.readFileSync(file, 'utf8'), file).not.toMatch(forbidden)
    }
  })
})
