# Chatbox Slim

**An unofficial, debloated fork of [Chatbox](https://github.com/chatboxai/chatbox) focused on local-first AI chat without the Chatbox AI cloud.**

Chatbox Slim keeps the parts of Chatbox that work locally and with your own API keys, and removes the cloud account, upsell, telemetry and auto-update machinery around them. It is not affiliated with, endorsed by, or supported by the Chatbox / chatboxai.app team.

> **Status:** early public fork based on Chatbox v1.25.1 (GPLv3). Expect rough edges; see [CUSTOM_BUILD.md](./CUSTOM_BUILD.md) for every fork-specific change, build recipe and upstream-rebase notes.

## What is different?

- **No Chatbox AI cloud UI** — account/login screens, Chatbox AI model catalog, quota cards, cloud upsell banners, VibeDrop cloud publishing and the Chatbox AI search backend are removed or disabled.
- **No telemetry** — Sentry, Google Analytics, Plausible and JK tracking are disabled no-ops; upstream DSNs/IDs and tracking scripts are not shipped. `allowReportingAndTracking` remains only for profile-schema compatibility and has no effect.
- **No auto-update** — the fork never replaces itself with an official Chatbox release. Updates are manual builds/releases.
- **Local / BYOK providers only** — OpenRouter, Ollama, LM Studio and custom OpenAI-compatible providers remain available. Existing local features such as MCP, Agent Mode, knowledge base/RAG, backups, exports and token/cost display are kept.
- **Own branding** — name `Chatbox Slim`, app id `dev.chatboxslim.app`, own icon set, fork links instead of official support/download links.
- **Compatible user data** — keeps the existing Electron user-data directory (`xyz.chatboxapp.app`, falling back to `xyz.chatboxapp.ce` if that is where your profile lives). No manual migration or import is required; existing chats, settings, knowledge bases and attachments stay available.

## Privacy

Chatbox Slim does not send error reports or analytics events to the upstream Chatbox infrastructure. Your chats, settings, knowledge base and attachments stay in the local Electron user-data directory. Requests to AI providers are made directly with the provider/API key you configure.

## Data compatibility

Chatbox Slim resolves the legacy user-data directory at startup before any module reads it:

1. `~/Library/Application Support/xyz.chatboxapp.app/` if it exists
2. otherwise `~/Library/Application Support/xyz.chatboxapp.ce/` if it exists
3. otherwise `~/Library/Application Support/xyz.chatboxapp.app/`

Nothing is moved, copied or deleted. Do **not** run the official Chatbox app and Chatbox Slim at the same time (SQLite/IndexedDB locks). Back up the user-data directory before trying a new build:

```bash
cp -a "$HOME/Library/Application Support/xyz.chatboxapp.app" \
      "$HOME/Library/Application Support/xyz.chatboxapp.app.backup"
```

## Downloads

Builds are published on the fork's GitHub Releases page:

- **macOS x64 (Intel) / arm64 (Apple Silicon):** `ChatboxSlim-<version>-<arch>.dmg` and `.zip`
- **Windows x64:** `ChatboxSlim-<version>-x64-Setup.exe`
- **Linux x64:** `ChatboxSlim-<version>-x86_64.AppImage` and `ChatboxSlim-<version>-amd64.deb`
- Builds are currently unsigned / ad-hoc signed. On macOS Gatekeeper warns on first launch: right-click → Open, or run `xattr -dr com.apple.quarantine "/Applications/Chatbox Slim.app"`.

> Replace `baimwz/ChatboxSlim` with the final fork repository if it lives under a different GitHub owner.

## Build from source

Requirements: Node.js 22.13+ (22.x recommended), pnpm 10+, Git. See [CUSTOM_BUILD.md](./CUSTOM_BUILD.md) for the full macOS x64 build recipe and environment notes.

```bash
git clone https://github.com/baimwz/ChatboxSlim.git
cd ChatboxSlim

pnpm install
node scripts/generate-routes.mjs

pnpm run build:main
pnpm run build:preload
pnpm run build:renderer

CSC_IDENTITY_AUTO_DISCOVERY=false UPDATE_CHANNEL=alpha \
  pnpm exec electron-builder build --publish never --mac
```

Artifacts are written to `release/build/` as `ChatboxSlim-<version>-<arch>.<ext>`.

## Upstream sync

The fork keeps its changes in small, rebase-friendly commits on `main`. Upstream is expected to be added as remote `upstream`:

```bash
git remote add upstream https://github.com/chatboxai/chatbox.git
git fetch upstream --tags
git rebase upstream/main
```

See [CUSTOM_BUILD.md](./CUSTOM_BUILD.md) for typical conflict sources and verification commands.

## Issues / feedback

Please use this fork's issue tracker for fork-specific bugs and feature requests: [Issues](https://github.com/baimwz/ChatboxSlim/issues). Upstream Chatbox issues belong to the upstream project.

## License and attribution

Chatbox Slim is a modified version of [Chatbox](https://github.com/chatboxai/chatbox), licensed under **GPLv3**. See [LICENSE](./LICENSE). Copyright and license notices from the upstream project remain in place; fork-specific changes are documented in the git history and in [CUSTOM_BUILD.md](./CUSTOM_BUILD.md).

Chatbox, the Chatbox logo and chatboxai.app are trademarks of their respective owners. This fork uses its own name, icon and links and is clearly marked as an unofficial fork.
