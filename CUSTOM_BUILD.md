# Custom Build: Kostenanzeige + lokale Provider (kein Chatbox-AI-Cloud-Zwang)

> **Wichtig für zukünftige Sessions:** Lies diese Datei zuerst! Sie erklärt,
> was dieser Fork vom offiziellen [`chatboxai/chatbox`](https://github.com/chatboxai/chatbox)
> unterscheidet, wie die App gebaut wird und wie Updates vom Original hier
> eingearbeitet werden.

Dieser Fork basiert auf `chatboxai/chatbox` v1.25.1 (`main`, Stand Commit
`4d524f26 "chore: prepare open 1.25.1 release"`) und enthält **sechs eigene
Commits** auf `main` (Rebase-Stand 2026-12-20):

| Commit-Betreff | Inhalt |
|---|---|
| `feat(cost)` | Token-Kosten pro Nachricht + Session-Summe |
| `refactor(cloud)` | Chatbox-AI-Cloud-UI entfernt, nur lokale/BYOK-Provider |
| `docs` | diese Datei (`CUSTOM_BUILD.md`) |
| `build: fix electron-builder …` | electron-builder-Fixes für lokales macOS-Packaging |
| `build: disable auto-update …` | Auto-Update deaktiviert (Fork wird nie vom Original ersetzt) |
| `ci: add macOS GitHub Actions …` | GitHub-Actions-Workflow für macOS-Build/Release |

> Hinweis: v1.25.1 bringt upstream ein eigenes **Token-Usage-Dashboard**
> (Settings → Token Usage, `src/shared/token-usage/*`) mit; das ist eine
> reine Token-/Kostenstatistik und unabhängig von unserem Kosten-Chip pro
> Nachricht / Session-Summe im Header.

Zielplattform: **macOS x64** (Intel MacBook Pro 2019).

---

## 1. Was wurde geändert?

### Teil A – Kostenanzeige (Commit 1)

- **Exakte Kosten über OpenRouter:** `usage: { include: true }` wird an
  OpenRouter geschickt (`src/shared/providers/definitions/models/openrouter.ts`,
  `getCallSettings()`). Der Stream-Processor liest den exakten `cost` (USD)
  aus `providerMetadata.openrouter.usage` pro `finish-step`, akkumuliert ihn
  über Tool-Loop-Steps und persistiert ihn als `usage.costUsd`
  (`packages/chatbox-core/src/generation/stream-chunk-processor.ts`).
- **Fallback-Schätzung:** `src/shared/models/message-cost.ts` rechnet Kosten
  aus models.dev-Registry-Preisen (`costInput`/`costOutput` pro 1M Tokens),
  wenn der Provider keinen exakten Wert liefert (z.B. Custom-Provider).
  Lokale Provider (Ollama, LM Studio) sind kostenlos → kein Chip.
  Gespeichert in `GenerationService.ts` (3 Finalisierungs-Pfade).
- **Anzeige:**
  - Kosten-Chip unter Assistant-Nachrichten
    (`src/renderer/components/chat/Message.tsx`, Tipps-Block,
    Werte via `message-token-display.ts`; `~`-Präfix = Schätzung)
  - Session-Summe `totalCostUsd` auf `SessionHeader`
    (`src/shared/types/session.ts`), inkrementell aktualisiert über
    `src/renderer/stores/session/cost.ts` → angezeigt im Header neben dem
    Chatnamen (`src/renderer/components/layout/Header.tsx`)
- **Einstellung:** `showCost` (Standard an, Chip-Toggle „Cost" in
  Einstellungen → Chat → „Message info" via
  `src/renderer/routes/settings/-messageMeta.ts`).

### Teil B – Cloud-Entfernung, „soft" (Commit 2)

Prinzip: **UI raus, Code bleibt.** Die Chatbox-AI-Cloud-Features sind
unerreichbar, aber die Dateien existieren weiter → Upstream-Merges bleiben
einfach. Konkret:

- **Provider-Katalog gefiltert** auf OpenRouter, Ollama, LM Studio (+ eigene
  Custom-Provider):
  - `src/shared/providers/registry.ts` → `ENABLED_BUILTIN_PROVIDER_IDS`,
    `isEnabledBuiltinProvider()`
  - `src/shared/providers/catalog.ts` → `projectProviderCatalog()` filtert
  - Chatbox-AI-Lizenz-Sonderfälle dort entfernt
- **UI-Entfernungen:**
  - Account-/Chatbox-AI-Nav-Eintrag: `src/renderer/components/settings/settingsNav.tsx`
  - Welcome-Card deaktiviert: `src/renderer/hooks/useHomeWelcomeCardMode.ts` (gibt immer `'none'`)
  - „Sign in to Chatbox AI"-Upsell + Quota-Hinweis:
    `src/renderer/components/chat/GenericMessageError.tsx`
  - Sidebar-Quota-Karte: `src/renderer/components/layout/LowQuotaReminder.tsx` (Stubb, `return null`)
  - Chatbox-AI-Modellkatalog wird **nicht mehr geladen** (keine Calls an
    Chatbox-Server): `src/renderer/hooks/useChatboxAIModels.ts` (Stub)
  - VibeDrop-Cloud-Publish-Button: `src/renderer/components/Markdown.tsx` (`canDeploy = false`)
  - Chatbox-AI-Parsing-Ads beim Laden:
    `src/renderer/components/chat/MessageLoading.tsx` (Blöcke entfernt)
- **Web-Suche:** Nur der Chatbox-AI-Backend-Eintrag `build-in` wurde entfernt
  (`src/renderer/packages/web-search/constants.ts` →
  `WEB_SEARCH_PROVIDER_OPTIONS`). **Bleiben:** Bing, DeepSeek, Tavily,
  SearxNG, BoCha, Querit. Standard = Bing; Migration 10 schreibt gespeicherte
  `build-in`-Setups auf Bing um
  (`packages/chatbox-core/src/domain/settings/settings-migrations.ts`,
  `SETTINGS_PERSIST_VERSION = 10`).
- **Dokumentparser:** Chatbox-AI-Option aus der Settings-UI entfernt
  (`src/renderer/components/settings/DocumentParserSettings.tsx`); lokal
  bleibt Standard auf Desktop.
- **Unerreichbar, aber unangetastet** (Lizenz-gated, ohne Lizenz nie sichtbar):
  QuotaExhausted-Karten, AgentModeReward, Image-Creator-Quota
  (`PendingActionBar`), VoiceInput-Chatbox-AI-Option, Settings-Modals
  `/settings/chatbox-ai`.

**Bewusst behalten:** models.dev-Registry, MCP, Agent-Mode, RAG,
Datei-Backups/Exporte, alle lokalen Features.

---

## 2. Build (macOS x64, Intel MBP 2019)

### Besonderheiten der Umgebung

- **Node v26** ist offiziell zu neu (Repo verlangt `>=22.13 <23`).
  Deshalb **jeder pnpm-Aufruf** mit `--config.engine-strict=false` **und**
  `npm_config_engine_strict=false` (das Env-Var erben erst die
  verschachtelten pnpm-Calls — `pnpm run build` als Aggregator schlägt
  trotz Flag fehl, die drei Sub-Scripts einzeln laufen durch):
  ```bash
  npm_config_engine_strict=false pnpm --config.engine-strict=false <script>
  ```
- Install war: `pnpm install --ignore-scripts --config.engine-strict=false`
  (unter Node 26; für Produktions-Builds ggf. Node 22 via
  https://nodejs.org installieren und `pnpm install` erneut laufen lassen).
- Route-Generierung vor Renderer-Builds: `node scripts/generate-routes.mjs`
  (der Build macht das nicht automatisch; `pnpm check` schon).

### Getestete Build-Rezeptur (macOS, Intel x64)

```bash
cd chatbox
node scripts/generate-routes.mjs

export npm_config_engine_strict=false
eval pnpm --config.engine-strict=false run build:main      # ~30 s
eval pnpm --config.engine-strict=false run build:preload
eval pnpm --config.engine-strict=false run build:renderer  # ~50 s

CSC_IDENTITY_AUTO_DISCOVERY=false UPDATE_CHANNEL=alpha \
  pnpm --config.engine-strict=false exec electron-builder build \
    --publish never --mac
```

Hinweise:
- Das `mac.target.arch`-Array in `electron-builder.yml` baut **beide**
  Architekturen; `--x64` zusätzlich ändert daran nichts. Für **nur x64** die
  Arch-Liste in der yml auf `[x64]` setzen.
- Ohne Apple-Developer-Zertifikat läuft das Signing ad-hoc
  (`CSC_IDENTITY_AUTO_DISCOVERY=false`), Notarisierung ist `false` —
  die DMG startet lokal problemlos (Gatekeeper fragt beim ersten Start).
- `CSC_IDENTITY_AUTO_DISCOVERY=false UPDATE_CHANNEL=alpha` sind nötig:
  ohne `UPDATE_CHANNEL` bricht electron-builder beim Asar-Expand ab.
- Fixes gegenüber Upstream, die der Build braucht (sind committed):
  - `.npmrc`: `registry=https://registry.npmjs.org/` (verlangt von
    `.erb/scripts/ensure-app-deps.cjs`)
  - `.erb/scripts/ensure-app-deps.cjs`: `pnpm list ... --ignore-workspace`
    (sonst resolves release/app gegen den Workspace-Root-Lockfile → leerer
    Baum → Verifikation schlägt fehl)
  - `release/app/package.json`: `pnpm.overrides` + `release/app/pnpm-lock.yaml`
    (pinnt die Transitive auf die Versionen aus `package-lock.json`, damit
    die Skew-Prüfung grün ist)

### Ergebnisse

| Datei | Architektur |
|---|---|
| `release/build/Chatbox-1.25.0.dmg` | **x64 (Intel)** ← für den MBP 2019 |
| `release/build/Chatbox-1.25.0-mac.zip` | x64 (zip) |
| `release/build/Chatbox-1.25.0-arm64.dmg` | Apple Silicon |
| `release/build/mac/Chatbox.app` | x64 App (unpacked) |

### Schnelle Verifikation ohne Volle-Paket-Build

```bash
node scripts/generate-routes.mjs
node --max-old-space-size=8192 ./node_modules/typescript/bin/tsc --noEmit      # Renderer
(cd packages/chatbox-core && ../../node_modules/typescript/bin/tsc --noEmit -p tsconfig.json)
node --max-old-space-size=8192 ./node_modules/vitest/vitest.mjs run \
  packages/chatbox-core/src/generation/stream-chunk-processor.test.ts \
  packages/chatbox-core/src/domain/settings/settings-migrations.test.ts \
  packages/chatbox-core/src/application/model/provider-catalog.test.ts \
  src/shared/models/message-cost.test.ts \
  src/renderer/routes/settings/-messageMeta.test.ts
```

Bekannte vorbestehende Flakiness (auch im Upstream-Original): die
SQLite-Read-Budget/Context-Window-Tests in
`packages/chatbox-core/src/persistence/` und `.../application/session/`
schlagen unter paralleler Last gelegentlich fehl, einzeln laufen sie grün.

---

## 3. Upstream-Updates einarbeiten

Das Original liegt als Remote `upstream` bei (siehe Abschnitt 6) — die
eigene Historie ist **klein und linear** (6 Commits), daher ist **Rebase**
der sauberste Weg:

```bash
git remote add upstream https://github.com/chatboxai/chatbox.git
git fetch upstream --tags

git checkout main
git rebase upstream/main        # unsere 6 Commits oben drauf
# bei Konflikten: Dateien aus Abschnitt 1 oben prüfen, lösen, git add, git rebase --continue
```

Warum Rebase statt Merge? Unsere Änderungen bleiben immer **die letzten
sechs Commits** — der Fork-Diff gegen Upstream ist immer exakt sichtbar
(`git diff upstream/main...main`), und die Cloud-Entfernung muss bei jedem
Update nur gegen die **neuen** Upstream-Änderungen angepasst werden.

### Typische Konflikt-/Drift-Quellen bei Updates

1. **`src/shared/providers/registry.ts` / `catalog.ts`** — wenn Upstream
   Provider hinzufügt/umbenennt: `ENABLED_BUILTIN_PROVIDER_IDS` prüfen.
2. **`settings-migrations.ts`** — Upstream fügt Migrationen hinzu:
   `SETTINGS_PERSIST_VERSION` auf die Upstream-Zahl + unsere Migration 10
   (build-in → bing) mit **höherer** Nummer hinten anfügen.
3. **`stream-chunk-processor.ts`** — wenn sich das AI-SDK/Finish-Chunk-Format
   ändert: `extractProviderCostUsd()` und die `costUsd`-Weitergabe prüfen.
4. **`Message.tsx` / `Header.tsx`** — wenn Upstream den Tipps-Block bzw.
   Header umbaut: Kosten-Chip / `sessionCostLabel` wieder einsetzen.
5. **`settingsNav.tsx`** — falls der Account-Nav-Eintrag wieder auftaucht:
   erneut aus `getSettingsNavGroups()` entfernen.
6. **Web-Search `constants.ts`** — falls Upstream `build-in`-Optionen an
   neuen Stellen rendert, dort ebenfalls `WEB_SEARCH_PROVIDER_OPTIONS`
   verwenden.

### Nach jedem Rebase

```bash
pnpm --config.engine-strict=false install
# Verifikation wie in Abschnitt 2 (Schnelle Verifikation)
# dann: git push --force-with-lease  (falls der Fork schon gepusht war)
```

---

## 4. Auto-Update deaktiviert (wichtig!)

Der Upstream-`AppUpdater` (`src/main/app-updater.ts`) fragt hartkodierte
Chatbox-Feed-URLs ab, lädt Updates automatisch und installiert sie beim
Beenden — der Custom-Build würde sich also selbst durch die offizielle
Version ersetzen. Deshalb:

- `src/main/app-updater.ts` ist gestubb't: IPC-Handler (`updater:check`,
  `install-update`) bleiben registriert, aber als No-Ops; `tryUpdate()`
  gibt immer `null` zurück.
- `electron-builder.yml` hat keine `publish`-Sektion mehr — es wird kein
  echtes Update-Feed-Config mehr erzeugt. electron-builder schreibt trotzdem
  eine generische `app-update.yml` (Default GitHub) **nach** afterPack in
  das Bundle; diese Datei ist inert, weil `electron-updater` nirgends mehr
  importiert wird und nichts `checkForUpdates()` aufruft (verifiziert).
- Updates am Fork: manuell bauen und `.app`-Bundle ersetzen.

---

## 5. Daten (gemeinsam mit der offiziellen App)

Beide Apps haben die Bundle-ID `xyz.chatboxapp.app` und nutzen dasselbe
Electron-User-Data-Verzeichnis:

```
~/Library/Application Support/xyz.chatboxapp.app/
```

Dort liegen **alle** Daten (kein Import/Export nötig):
- `IndexedDB/` — Sessions/Chats
- `Local Storage/` + `config.json` — Einstellungen
- `chatbox-databases/chatbox_kb.db` — Knowledge Base (SQLite)
- `chatbox-databases/chatbox_session_rag*.db` — RAG-Index
- `chatbox-blobs/` — Anhänge

Regeln:
- **Nie beide Apps gleichzeitig laufen lassen** (SQLite-WAL/IndexedDB-Locks).
- Vor dem ersten Start des Custom-Builds Backup ziehen
  (`cp -a ... xyz.chatboxapp.app.backup`).
- Deinstallieren der offiziellen App (Papierkorb) berührt dieses
  Verzeichnis nicht — Daten bleiben.

---

## 6. Auf GitHub veröffentlichen

### Rechtlicher Rahmen (GPLv3)

Der Upstream-Code steht unter **GPLv3** – Forken, Ändern und öffentliches
Verteilen sind ausdrücklich erlaubt, **wenn**:

1. `LICENSE` und alle Copyright-Hinweise erhalten bleiben,
2. Änderungen kenntlich gemacht werden (Git-Historie + diese Datei),
3. der **komplette korrespondierende Quellcode** derselben Version unter
   GPLv3 verfügbar ist (öffentliches GitHub-Repo + Link auf Tag/Commit im
   Release erfüllt das), auch für Binaries (DMG/ZIP),
4. keine zusätzlichen Nutzungsbeschränkungen/DRM aufgezwungen werden.

**Markenrecht ist nicht von der GPL abgedeckt** (GPLv3 §7(e)): Name
„Chatbox“, Logo/Icons und `chatboxai.app` sind Marken des Upstreams. Ein
öffentlicher Fork sollte deshalb deutlich als **inoffizieller Fork**
gekennzeichnet werden; am sichersten mit eigenem Produktnamen/Icon.
Aktuell stehen `productName: Chatbox`, `appId: xyz.chatboxapp.app` und die
Original-Icons in `assets/` – eine Umbenennung ändert aber auch den
User-Data-Pfad (Daten-Migration nötig).

**Telemetrie vor Veröffentlichung prüfen:** Der Code enthält weiterhin die
Sentry-DSN und Google-Analytics-ID des Upstreams;
`allowReportingAndTracking` ist standardmäßig `true`. Öffentliche Builds
sollten diese Telemetrie deaktivieren/entfernen, damit keine Nutzerdaten an
die Infrastruktur des Upstreams gehen.

### GitHub Actions

`.github/workflows/build-macos.yml` baut bei jedem Tag `v*` (und manuell
per „Run workflow“) macOS x64 (`macos-15-intel`) und arm64 (`macos-15`),
führt Typecheck + Fork-Tests aus und hängt DMG/ZIP an das GitHub-Release.
Die Builds sind **nicht notarisiert** (kein Apple-Developer-Zertifikat):
macOS Gatekeeper warnt beim ersten Start (Rechtsklick → Öffnen bzw.
`xattr -dr com.apple.quarantine /Applications/Chatbox.app`).
Windows/Linux sind bewusst nicht in der Pipeline (Windows-Signierskript
`custom_win_sign.js` fehlt im öffentlichen Repo).

### Remote-Setup für den eigenen Fork

```bash
# Fork auf GitHub anlegen, dann:
git remote rename origin upstream
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main

# Release-Build auslösen:
git tag v1.25.1-fork.1
git push origin v1.25.1-fork.1
```

Upstream bleibt so als `upstream` für spätere Rebase-Updates erhalten.

---

## 7. Offene To-dos

- [ ] GitHub-Fork erstellen (macht der Nutzer selbst), Remote `origin`
      setzen und `main` pushen
- [ ] Telemetrie (Sentry/GA) für öffentliche Builds deaktivieren
- [ ] Optional: Branding (Name/Icon/appId) für öffentlichen Fork anpassen
- [ ] x64-DMG bauen und auf dem Intel MBP testen (Kosten-Chip bei einem
      echten OpenRouter-Request prüfen)
- [ ] Optional: Node 22 für saubere Build-Umgebung installieren
