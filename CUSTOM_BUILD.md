# Custom Build: Chatbox Slim (entschlackter Local-/BYOK-Fork ohne Chatbox-AI-Cloud)

> **Wichtig für zukünftige Sessions:** Lies diese Datei zuerst! Sie erklärt,
> was dieser Fork vom offiziellen [`chatboxai/chatbox`](https://github.com/chatboxai/chatbox)
> unterscheidet, wie die App gebaut wird und wie Updates vom Original hier
> eingearbeitet werden.

Dieser Fork basiert auf `chatboxai/chatbox` v1.25.1 (`main`, Stand Commit
`4d524f26 "chore: prepare open 1.25.1 release"`) und enthält **zwölf eigene
Commits** auf `main` (Rebase-Stand 2026-12-20):

| Commit-Betreff | Inhalt |
|---|---|
| `feat(cost)` | Token-Kosten pro Nachricht + Session-Summe |
| `refactor(cloud)` | Chatbox-AI-Cloud-UI entfernt, nur lokale/BYOK-Provider |
| `docs` | diese Datei (`CUSTOM_BUILD.md`) |
| `build: fix electron-builder …` | electron-builder-Fixes für lokales macOS-Packaging |
| `build: disable auto-update …` | Auto-Update deaktiviert (Fork wird nie vom Original ersetzt) |
| `ci: add macOS GitHub Actions …` | GitHub-Actions-Workflow für macOS-Build/Release |
| `chore(telemetry)` | Sentry, Google Analytics, Plausible und JK-Tracking als No-Ops; Upstream-IDs entfernt |
| `feat(branding)` | Produktname `Chatbox Slim`, App-ID `dev.chatboxslim.app`, eigene Icons, Fork-Links |
| `fix(data)` | Legacy-User-Data-Verzeichnis wird früh explizit beibehalten |
| `docs: update CUSTOM_BUILD …` | Doku für öffentlichen Fork aktualisiert |
| `refactor(branding)` | Produktname auf `Chatbox Slim` fokussiert (Cloud-Entschlackung statt Kosten), Icon ohne `$` |
| `docs: add fork README` | öffentliche Fork-README mit Unterschieden, Datenschutz, Datenpfad und GPL-Attribution |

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

### Teil C – Telemetrie vollständig deaktiviert (Commit 7)

Prinzip: **Adapter/Interfaces bleiben, Netzwerk und IDs verschwinden.**

- **Sentry:** `src/main/adapters/sentry.ts`, `src/renderer/adapters/sentry.ts`,
  `src/renderer/setup/sentry_init.ts` und `src/renderer/utils/sentry.ts` sind
  No-Ops ohne `@sentry/*`-Import. DSN `sentry.midway.run` ist aus dem Code
  entfernt. `initSentry()` liefert immer `false`, `captureException`/
  `withScope`/`reportError` senden nichts, `flushSentry` resolved sofort.
- **Google Analytics:** `src/main/analystic-node.ts`, `src/renderer/setup/ga_init.ts`
  und die `initTracking`/`trackingEvent`-Methoden der Plattformen sind No-Ops.
  GA-ID `G-B365F44W6E` und API-Secret sind entfernt; `src/shared/analytics.ts`
  exportiert nur noch einen leeren Kompatibilitäts-String.
- **Plausible/JK:** `src/renderer/setup/plausible_init.ts`,
  `jk_analytics_init.ts`, `src/renderer/utils/track.ts` und
  `src/renderer/packages/event.ts` senden nichts mehr.
- **HTML-Einstiege:** gtag-/Plausible-Scripts aus `src/renderer/index.html`,
  `index.ejs` und `index.web.ejs` entfernt.
- **Setting:** `allowReportingAndTracking` steht standardmäßig auf `false`
  (Schema bleibt für alte Profile erhalten), hat aber **keinerlei Wirkung**;
  der Schalter in Einstellungen → Erweitert wurde entfernt.
- **Session-Diagnostics/ErrorBoundary:** Fehler bleiben in lokalen Logs/UI;
  kein Report an den Upstream.

### Teil D – Eigenes Branding (Commit 8)

- **Produkt/IDs:** `productName: Chatbox Slim`, `appId: dev.chatboxslim.app`,
  `artifactName: ChatboxSlim-${version}-${arch}.${ext}` (Windows analog
  `ChatboxSlim-${version}-${arch}-Setup.${ext}`). `package.json` und
  `release/app/package.json` führen `name: chatbox-slim`,
  `productName: Chatbox Slim`. `publish` bleibt entfernt, Auto-Update aus.
- **Icons:** Eigenes, schlichtes Motiv (weiße Chat-Bubble mit schlankem
  Minus-Balken auf Teal-Blau-Verlauf — Fokus auf Entschlackung statt Kosten)
  aus `assets/icon.svg` / `assets/iconTemplate.svg`.
  Generator: `python3 scripts/generate-fork-icons.py` (Pillow). Er erzeugt
  `assets/icon.{png,icns,ico}`, `assets/icons/*`, Tray-Templates,
  `icons/*.webp`, Renderer-Icons/Favicons, App-Icon-Picker, Notification-Cover
  sowie die Mobile-/Splash-Quellen in `resources/`. **Kein Original-Chatbox-Logo
  mehr im Build.** Das Motiv ist ein eigener, bewusst einfacher Platzhalter und
  kann später durch ein professionelles Design ersetzt werden.
- **UI/Menü/Texte:** Fenstertitel, Splash, Sidebar-/TitleBar-Name, Welcome-Modal,
  About-Seite, Tray-Tooltip, macOS-Menü und Windows-App-Name zeigen
  `Chatbox Slim`; Paketbeschreibung, HTML-Meta und README stellen die
  Entschlackung der Chatbox-Cloud-Funktionen in den Vordergrund (Kosten-Chip
  bleibt als kleines Zusatzfeature erhalten). Menü-/About-/Feedback-/Changelog-Links verweisen auf das
  Fork-Repo (`FORK_REPO_URL` in `src/shared/branding.ts`, aktuell
  `https://github.com/baimwz/ChatboxSlim` – bei anderem GitHub-Namen dort
  anpassen). Chat-Exporte tragen `Chatbox Slim` + Fork-URL; Provider-Header
  (`HTTP-Referer`/`X-Title`) nutzen ebenfalls die Fork-Daten.
- **Nicht geändert:** interne Identifier (`chatbox-databases`, `chatbox-blobs`,
  `config.json`, IPC-Kanäle, Protokoll `chatbox://`, DB-Schemata) bleiben für
  Datenkompatibilität unverändert. Cloud-API-Endpunkte in soft-removed
  Code-Pfaden bleiben technisch vorhanden, sind aber ohne Cloud-UI unerreichbar.

### Teil E – Datenkompatibilität (Commit 9)

- `src/main/user-data-compat.ts` wird in `main.ts` **vor** jedem Modul geladen,
  das `app.getPath('userData')` liest (insbesondere vor
  `legacy-database-migration.ts` und `store-node.ts`).
- Es setzt `userData` früh explizit auf das bisherige Verzeichnis:
  1. `~/Library/Application Support/xyz.chatboxapp.app` (dokumentierter
     offizieller Pfad), falls vorhanden,
  2. sonst `~/Library/Application Support/xyz.chatboxapp.ce` (bisheriger
     `productName` in `release/app/package.json`), falls vorhanden,
  3. sonst (frische Installation) `~/Library/Application Support/xyz.chatboxapp.app`.
- `--user-data-dir` und `CHATBOX_QA=1` werden nicht überschrieben (isolierte
  Test-/QA-Profile bleiben intakt).
- Es wird **nichts verschoben, gelöscht oder kopiert**; die offizielle App
  bleibt unberührt. Bestehende Chats, Settings, Wissensdatenbank, RAG-Indizes
  und Anhänge werden direkt weiterverwendet. Details in Abschnitt 5.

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
| `release/build/ChatboxSlim-1.25.1-x64.dmg` | **x64 (Intel)** ← für den MBP 2019 |
| `release/build/ChatboxSlim-1.25.1-x64.zip` | x64 (zip) |
| `release/build/ChatboxSlim-1.25.1-arm64.dmg` | Apple Silicon |
| `release/build/mac/Chatbox Slim.app` | x64 App (unpacked) |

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

## 5. Daten (kompatibel mit offizieller App und altem Fork)

Der Fork heißt jetzt `Chatbox Slim` (App-ID `dev.chatboxslim.app`), **nutzt aber
weiterhin das bisherige User-Data-Verzeichnis**. Das ist wichtig, weil Electron
den Pfad normalerweise aus `productName`/`name` ableitet und die Umbenennung
sonst alle Chats/Settings/KBs unsichtbar machen würde.

Auflösung beim Start (`src/main/user-data-compat.ts`, vor jedem Pfadzugriff):

1. Existiert `~/Library/Application Support/xyz.chatboxapp.app/` → dieses
   Verzeichnis (dokumentierter Pfad der offiziellen App).
2. Sonst, falls vorhanden: `~/Library/Application Support/xyz.chatboxapp.ce/`
   (bisheriger `productName` in `release/app/package.json`).
3. Sonst (frische Installation): `~/Library/Application Support/xyz.chatboxapp.app/`.

`app.setPath('userData', ...)` wird synchron als Side-Effect-Modul geladen,
bevor `legacy-database-migration.ts`, `store-node.ts` oder ein anderes Modul
`app.getPath('userData')` aufruft. `--user-data-dir` und `CHATBOX_QA=1` bleiben
unangetastet. Es wird **nichts kopiert, verschoben oder gelöscht**; die offizielle
App wird nicht beschädigt.

Dort liegen **alle** Daten (kein Import/Export nötig):
- `IndexedDB/` — Sessions/Chats
- `Local Storage/` + `config.json` — Einstellungen
- `chatbox-databases/chatbox_kb.db` — Knowledge Base (SQLite)
- `chatbox-databases/chatbox_session_rag*.db` — RAG-Index
- `chatbox-blobs/` — Anhänge

Regeln:
- **Nie beide Apps gleichzeitig laufen lassen** (SQLite-WAL/IndexedDB-Locks).
- Vor dem ersten Start des Custom-Builds Backup ziehen
  (`cp -a "$HOME/Library/Application Support/xyz.chatboxapp.app" "$HOME/Library/Application Support/xyz.chatboxapp.app.backup"`;
  bei Bedarf analog `.ce`).
- Deinstallieren der offiziellen App (Papierkorb) berührt dieses
  Verzeichnis nicht — Daten bleiben.
- Update vom alten Fork: einfach das neue `Chatbox Slim.app`-Bundle bauen/starten;
  es findet das bestehende Datenverzeichnis automatisch. Kein manueller Import.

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
„Chatbox“, Logo/Icons und `chatboxai.app` sind Marken des Upstreams. Der Fork
ist deshalb als **inoffizieller Fork** gekennzeichnet: `productName: Chatbox Slim`,
`appId: dev.chatboxslim.app`, eigene Icons (Platzhalter-Motiv, siehe Teil D) und
Fork-Repo-Links statt `chatboxai.app`. GPL-Attribution bleibt in `LICENSE`,
`README.md` und dieser Datei erhalten.

**Telemetrie:** Sentry, Google Analytics, Plausible und JK-Tracking sind
vollständig deaktiviert (No-Ops); DSN, GA-ID, API-Secret und Tracking-Scripts
sind aus dem Code entfernt. `allowReportingAndTracking` steht auf `false` und
hat keine Wirkung mehr. Vor Releases per `rg` prüfen, dass
`sentry.midway.run`, `G-B365F44W6E`, `googletagmanager` und
`plausible.midway.run` nicht mehr in `src/`, `packages/`, `assets/` oder im
Build auftauchen.

### GitHub Actions

`.github/workflows/build-desktop.yml` baut bei jedem Tag `v*` (und manuell
per „Run workflow“) macOS x64 (`macos-15-intel`), macOS arm64 (`macos-15`), Windows x64 (`windows-latest`) und Linux x64 (`ubuntu-latest`),
führt Typecheck + Fork-Tests aus und hängt DMG/ZIP an das GitHub-Release.
Die Builds sind **nicht notarisiert** (kein Apple-Developer-Zertifikat):
macOS Gatekeeper warnt beim ersten Start (Rechtsklick → Öffnen bzw.
`xattr -dr com.apple.quarantine "/Applications/Chatbox Slim.app"`).
Die Workflow-Uploads nutzen `release/build/*.dmg` / `*.zip` und passen damit
weiterhin zu den neuen Artefaktnamen `ChatboxSlim-<version>-<arch>.<ext>`.
Windows und Linux werden jetzt mitgebaut (jeweils x64, unsigniert); Windows nutzt den NSIS-Installer, Linux AppImage + deb.

### Remote-Setup für den eigenen Fork

```bash
# Fork auf GitHub anlegen, dann:
git remote rename origin upstream
git remote add origin https://github.com/<user>/ChatboxSlim.git
git push -u origin main

# Release-Build auslösen:
git tag v1.25.1-fork.1
git push origin v1.25.1-fork.1
```

Falls der GitHub-Owner/Repo-Name von `baimwz/ChatboxSlim` abweicht:
`FORK_REPO_SLUG` in `src/shared/branding.ts` anpassen (wird für Menü, About,
Fehler-/Export-Links und Provider-Header verwendet). Upstream bleibt als
`upstream` für spätere Rebase-Updates erhalten.

---

## 7. Offene To-dos

- [x] Telemetrie (Sentry/GA/Plausible/JK) für öffentliche Builds deaktiviert
- [x] Branding (Name/Icon/appId/Artefaktname) für öffentlichen Fork angepasst
- [x] User-Data-Pfad kompatibel beibehalten (keine Migration nötig)
- [ ] GitHub-Fork erstellen (macht der Nutzer selbst), Remote `origin`
      setzen und `main` pushen; ggf. `FORK_REPO_SLUG` in `src/shared/branding.ts`
      auf den echten GitHub-Namen setzen
- [ ] Neue Icons manuell sichtprüfen (Dock/Finder/Tray/Installer/About/Web-Favicon)
- [ ] x64-DMG bauen und auf dem Intel MBP testen (Start, Daten vom alten Fork,
      Kosten-Chip bei einem echten OpenRouter-Request prüfen)
- [ ] Optional: Node 22 für saubere Build-Umgebung installieren
- [ ] Optional: eigenes professionelles Icon-Design statt des schlichten
      Platzhalter-Motivs (Bubble + Minus) aus `assets/icon.svg`
