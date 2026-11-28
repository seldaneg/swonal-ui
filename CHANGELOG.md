# Changelog

Short, human-readable release notes for Swonal UI. Each version section below is automatically published to GitHub Releases and displayed inside the Android Kiosk **App Update** dialog.

## [2.4.0](https://github.com/seldaneg/swonal-ui/compare/v2.3.3...v2.4.0) (2026-11-28)


### New Features

* add scripts/scrcpy.sh helper and authorize host adb key on Tonal ([2a958b8](https://github.com/seldaneg/swonal-ui/commit/2a958b8c4229f7abf4bf04d70102ab2b1a73a48e))
* add Smart Flex resistance mode across daemon, Kiosk, Companion, and MCP ([d9ca6d1](https://github.com/seldaneg/swonal-ui/commit/d9ca6d1cb5d93db835b7faf4ef1c2510550bc856))
* **admin,analytics:** add /admin hardware calibration & exercise manager plus workout streak heatmap ([368cde1](https://github.com/seldaneg/swonal-ui/commit/368cde1cd5fd9957403441d6f804740fc1eeff7d))
* **android:** add an X close button to the routine builder's Select Exercise picker ([#29](https://github.com/seldaneg/swonal-ui/issues/29)) ([0f86f43](https://github.com/seldaneg/swonal-ui/commit/0f86f43349d6975a3a9a820be74c2bed55e3fd43))
* **android:** add in-app auto-updater with human-readable changelog ([#1](https://github.com/seldaneg/swonal-ui/issues/1)) ([2bcca57](https://github.com/seldaneg/swonal-ui/commit/2bcca574faf6eec8a97aa02ab3a693fd0bbaffff))
* **android:** add native History, Application Settings, and Admin screens (zero GeckoView warmup) ([ca636ab](https://github.com/seldaneg/swonal-ui/commit/ca636ab6d9151323373e72dac96e83410043cf77))
* **android:** optional screen sleep after inactivity ([#26](https://github.com/seldaneg/swonal-ui/issues/26)) ([62fa37f](https://github.com/seldaneg/swonal-ui/commit/62fa37f0495ef2772cf87dcc4b07fb2492348f29))
* **auth,music,settings:** add passcode lock, popup music picker, user management, and Web Playback fallback ([1d8f28c](https://github.com/seldaneg/swonal-ui/commit/1d8f28cf115a2a9c3ba7a92ad7b51072060700f6))
* **companion:** add Saved Workouts picker modal on main Remote tab ([3377f9d](https://github.com/seldaneg/swonal-ui/commit/3377f9d3a7a98a6c72fcd8f2443a6c0390701dda))
* **companion:** apply mobile ergonomics, hold-to-engage safety, contrast, and movement nav polish ([099144a](https://github.com/seldaneg/swonal-ui/commit/099144a5ff4f66d631994370b48b064336bb3ad9))
* decentralized peer-to-peer friends feature (nostr protocol) ([bbf8ef5](https://github.com/seldaneg/swonal-ui/commit/bbf8ef57754fb0272f4158eb8ed056c5eaecd000))
* **history,perf,settings:** add /history page, remove blur-140px lag, clean settings header & HA split ([9b2bfde](https://github.com/seldaneg/swonal-ui/commit/9b2bfde64d82c866191cc782f8d565577289ad46))
* **kiosk:** add offline Vosk STT and opt-in on-device HTTPS (:53443) ([c471faf](https://github.com/seldaneg/swonal-ui/commit/c471faffa2715374a60225c8b41914b1c8f01327))
* **kiosk:** bundle offline Vosk voice model in APK and make local motor daemon read-only ([50ae603](https://github.com/seldaneg/swonal-ui/commit/50ae603be711a358fde1026aec76935ad80c3fd5))
* **kiosk:** convert History, App Settings, and Admin into full-screen native pages ([7e919b6](https://github.com/seldaneg/swonal-ui/commit/7e919b62f6da74f67e4fb94f554db33f94e88bac))
* **kiosk:** embed profile prefs, diagnostics, sync, catalog, bug report & release check in full-page settings ([8c798f4](https://github.com/seldaneg/swonal-ui/commit/8c798f42ef7f971866c9d68bfe870560b0131e49))
* **kiosk:** persist Form Demo PiP state per user and sync across Partner Work-In rotation ([962f005](https://github.com/seldaneg/swonal-ui/commit/962f0054a5ad36a9cff637eb61ed1bda804c16b2))
* **kiosk:** tap large weight number on Load Dial to open touch weight keypad ([2ed5d88](https://github.com/seldaneg/swonal-ui/commit/2ed5d88ec90b345f2f4d47f26b6110e97bbdff1f))
* **mcp:** add Streamable HTTP (2025-03-26) transport at /mcp alongside /mcp/sse ([7e76913](https://github.com/seldaneg/swonal-ui/commit/7e76913c9e8870fd299ce6596992a94d065e36eb))
* **milestone-1:** scaffold monorepo and implement tonal-daemon with mock hardware engine and bar tilt cutout ([4adba98](https://github.com/seldaneg/swonal-ui/commit/4adba98c07ce86647e562e54d97058e62a24e8e8))
* **milestone-2:** implement prisma sqlite schema, 50-exercise seed catalog, and pluggable music provider architecture ([38f6b07](https://github.com/seldaneg/swonal-ui/commit/38f6b07c63cddb7354635380821444d35fcf3021))
* **milestone-3:** implement built-in MCP server layer and backend API/WebSocket hub ([37b71f1](https://github.com/seldaneg/swonal-ui/commit/37b71f1a89884245d4ef77df7f7d7080958e5af2))
* **milestone-4:** build athletic design system and 1080x1920 portrait kiosk UI ([6ad94e4](https://github.com/seldaneg/swonal-ui/commit/6ad94e45d25bff193028e27dc0f0e8b93eedbf1f))
* **milestone-5:** implement mobile companion web view, couch workout builder, and real-time remote control ([d88ef1a](https://github.com/seldaneg/swonal-ui/commit/d88ef1a01bd701e6edb3f52b026ae17fe734b5b5))
* **milestone-6:** finalize docker stack, e2e verification suite, and documentation ([b1a0a9f](https://github.com/seldaneg/swonal-ui/commit/b1a0a9fd4cd45d0116052787ae9aeb2f0da41722))
* move MCP settings to AI tab, add per-user workout programs on users page, and add incremental sync to install script ([6a1794f](https://github.com/seldaneg/swonal-ui/commit/6a1794f496272316ab47763f5ca6527e2c2dbe5f))
* **music,security:** add Web Playback SDK, librespot defaulting, playlist tracks, and security hardening ([cfb1a34](https://github.com/seldaneg/swonal-ui/commit/cfb1a3433dd7df1b5cbceb0cad8880d3e0f7e21f))
* **music:** add per-user favorite playlists, hide unconfigured providers, and refresh/open-app device UX ([f0fcfe8](https://github.com/seldaneg/swonal-ui/commit/f0fcfe8eaf2e3942147870e3406f1a0142d134e5))
* native android kiosk, settings tabs, tonal speakers branding & boot resilience ([bd75c60](https://github.com/seldaneg/swonal-ui/commit/bd75c60a4e70d2e6baebee509fd3960dfb27d132))
* **phase-2:** implement self-hosted exercise demo loops, Home Assistant MQTT/webhook bus, and community music providers ([8fa4e54](https://github.com/seldaneg/swonal-ui/commit/8fa4e54e79082e593a4ffd9b1768a7c8627b3cfd))
* **pwa:** add manifest.webmanifest and PNG icons for chromeless standalone app mode ([0f599d9](https://github.com/seldaneg/swonal-ui/commit/0f599d9269fd7fbd86398a44fd7c51c74a7494a7))
* **routines:** add Copy Block to the Kiosk and Companion routine builders ([#27](https://github.com/seldaneg/swonal-ui/issues/27)) ([8d5604e](https://github.com/seldaneg/swonal-ui/commit/8d5604eb1d0c267eeb6a7400014a8f0b7c990704))
* **settings:** add /settings page, continuous pause-to-send voice coach mic, and dynamic Spotify redirect URI ([cdc00d4](https://github.com/seldaneg/swonal-ui/commit/cdc00d4b41c7a3f5fca6dce4821cd3a9f8a47d25))
* **settings:** add copy-paste MCP server configs and user IDs to /settings ([a2a0758](https://github.com/seldaneg/swonal-ui/commit/a2a0758ffd84afb02c2fb0449971bf33f8a56659))
* **settings:** persist publicUrlOverride on server for reloads, QR code, and Spotify callback ([d95f50f](https://github.com/seldaneg/swonal-ui/commit/d95f50f373f64be1d5f7bb095db73cab109b2f94))
* **spotify,voice:** add on-device AudioTrack PCM speaker bridge, Keymaster PKCE pairing, and hands-free AirPods voice coach ([133d440](https://github.com/seldaneg/swonal-ui/commit/133d440e52a314743846dbf4af9925948965a245))
* **spotify:** add /api/spotify OAuth routes, env config validation, and Connect Spotify UI ([64a9121](https://github.com/seldaneg/swonal-ui/commit/64a9121fb78de99d8ce478af0660ba8ce4ada479))
* swap Firefox for Bromite 108 and bypass PIN lock for private LAN clients ([cce88e2](https://github.com/seldaneg/swonal-ui/commit/cce88e268d9e63aeb01441de917c5ccb64ced831))
* Tonal V1 arm/button decoding, routine schedules, motor safety & security hardening ([5c11c50](https://github.com/seldaneg/swonal-ui/commit/5c11c50e2bc2f9c4c50910992fee106ed9fcb448))
* **ui:** add H/R/A and RPE info bubbles, SVG favicon, settings-scoped BYOK/diagnostics, and hide unconfigured music UI ([14cddd5](https://github.com/seldaneg/swonal-ui/commit/14cddd5613e242f77e005cee8ee7735c5f53afe5))
* **ui:** add Post-Workout Summary modal and Strength Progression analytics charts ([84867d6](https://github.com/seldaneg/swonal-ui/commit/84867d6753a72fd94baf8cb7c728d62492db7e0b))
* **ui:** polish 1080x1920 kiosk ergonomics, contrast, and add VBT, symmetry, overload, export, backup, calibration, and BYOK voice coach ([a2d26b4](https://github.com/seldaneg/swonal-ui/commit/a2d26b48f643b55c19b9e5d3ab4ca40013ca047f))


### Bug Fixes

* **android:** only highlight the selected attachment button ([#28](https://github.com/seldaneg/swonal-ui/issues/28)) ([60c2c24](https://github.com/seldaneg/swonal-ui/commit/60c2c249451d9e480d5b51254e3002bc1a5b5402))
* **ci,kiosk:** deduplicate release Discord webhooks and add GeckoView PromptDelegate for alert/confirm ([6f828d3](https://github.com/seldaneg/swonal-ui/commit/6f828d3c811dc9f0cf12f13958792a0b014c01a1))
* **client:** polyfill &lt;dialog&gt; for Firefox 68 and remove expensive SVG filter/mask for Tonal GPU ([81911d4](https://github.com/seldaneg/swonal-ui/commit/81911d43584892780fbe9c555b85e40b9d493185))
* **daemon,installer:** load config.yaml on Termux and warn when the motor is LAN-exposed ([4cc67f6](https://github.com/seldaneg/swonal-ui/commit/4cc67f69aa340f89221b2db4978651081c4dbd80))
* **daemon,installer:** support Termux Android 6 Python 3.8 and vendor patched swolectl ([#5](https://github.com/seldaneg/swonal-ui/issues/5)) ([fb4c999](https://github.com/seldaneg/swonal-ui/commit/fb4c999380903adb87fcf9d56456d584ec0a0414))
* **daemon,server-app,kiosk:** real Tonal V1 arm-position scales, allowed position sets, one-arm alignment ([#25](https://github.com/seldaneg/swonal-ui/issues/25)) ([c4783ad](https://github.com/seldaneg/swonal-ui/commit/c4783ad893f1ea460f989a43c82451ff053305d7))
* **daemon:** allow safe Stock Tonal handoff when weight is off on stale serial FD and ensure overlay permission ([9564993](https://github.com/seldaneg/swonal-ui/commit/95649930f78a20b3fa400ab9dbba37fb15ab0e46))
* **daemon:** arm buttons never toggle weight, both handle buttons do; disengage uncommanded hardware engage ([#20](https://github.com/seldaneg/swonal-ui/issues/20)) ([3041789](https://github.com/seldaneg/swonal-ui/commit/3041789306d560b6f071bc8099482268b3978d9b))
* **daemon:** start the target weight at the configured minimum, not 45 lb ([#23](https://github.com/seldaneg/swonal-ui/issues/23)) ([0758304](https://github.com/seldaneg/swonal-ui/commit/075830407e5689c1dd97fc43800d80f57583efbb))
* **device:** prevent disk exhaustion by pruning temp apks, pip/apt caches, and rotating logs ([3810076](https://github.com/seldaneg/swonal-ui/commit/38100769f8557df084c609994e19bb3280cc44ba))
* **device:** set Termux PREFIX/LD_LIBRARY_PATH/UID and use uncompressed tar for Android 6 ([7dadb26](https://github.com/seldaneg/swonal-ui/commit/7dadb261459e68840e7c920534bf6cf244d10b66))
* **docs:** resolve React useCallback crash and refresh all screenshots with vivid UI captures ([c8724d2](https://github.com/seldaneg/swonal-ui/commit/c8724d2f3146b0098addab184b96c9c7ee638be6))
* **env:** load monorepo root .env and support PUBLIC_URL base URL override ([111d9f4](https://github.com/seldaneg/swonal-ui/commit/111d9f4a84de9c4dd09fe9b1f6b1bb8e99bf6970))
* **env:** merge non-empty values from root .env over empty package .env defaults ([a15691f](https://github.com/seldaneg/swonal-ui/commit/a15691f34573a20a8d191f121ff6fef2ed3d6ec9))
* **installer:** replace /system/etc bind-mount with systemless Magisk DNS module to prevent SELinux Wi-Fi firmware denial ([#13](https://github.com/seldaneg/swonal-ui/issues/13)) ([3df0c88](https://github.com/seldaneg/swonal-ui/commit/3df0c885db13ac3bfdd13c46998078c5a45a6d10))
* **kiosk,scripts:** avoid Android 6 FileProvider fallback in updater, harden Magisk grant, and fix scrcpy auto-detect ([84f55b7](https://github.com/seldaneg/swonal-ui/commit/84f55b7b9328a0bbb738ee88efd1706b685f6a97))
* **kiosk:** auto-normalize sync URL scheme and save SERVER_SYNC before Sync Now / Pull ([568b5ef](https://github.com/seldaneg/swonal-ui/commit/568b5ef021397566598b61b189a262421afb2cab))
* **kiosk:** eliminate Light/Dark bottom-corner border artifacts, add fixed-height mode helper text, and keep Voice label static ([f67b5d5](https://github.com/seldaneg/swonal-ui/commit/f67b5d54fe4e7bc417b0914252cc912b797a09df))
* **kiosk:** fix Swocial detach crash & immersive nav bar; add MCP info, HA/URL override, passcode lock, catalog search, and History streak/weekly volume ([bddf8e0](https://github.com/seldaneg/swonal-ui/commit/bddf8e08736584fb115f6b2c55fad0b367240f1e))
* **kiosk:** green Voice On / muted mic icon when off, and launch Return-to-Swonal overlay on Stock Tonal switch ([1de6d1d](https://github.com/seldaneg/swonal-ui/commit/1de6d1d8bc5ee0bc5e3e3f8959a2ee0d2d405416))
* **kiosk:** live-refresh Light/Dark theme canvas in AppSettingsDialog and restore Exercise Media URL editor ([4d160da](https://github.com/seldaneg/swonal-ui/commit/4d160da8a5df8b5319a4944390074cf2acc08178))
* **kiosk:** remove API-23 translucent card elevation shadows, reorder mode pills, drop (+25%) badge & 'digital' ([3e06a98](https://github.com/seldaneg/swonal-ui/commit/3e06a98c126565ae929dc0ba3dc1b6f8d984bf98))
* **kiosk:** resolve gecko child crash, persist user cache offline, auto-reconnect on boot ([54c1e89](https://github.com/seldaneg/swonal-ui/commit/54c1e8916449f033e2ba64a6afb65605bcb18d83))
* **kiosk:** sync daemonConnected when local daemon connects to eliminate startup OFFLINE race ([45b2c8b](https://github.com/seldaneg/swonal-ui/commit/45b2c8b24ec704c8c8e4ade74bcbcdbfc75dff15))
* **music:** clarify Web Playback SDK error when browser blocks Spotify DRM/tracking ([9a5ede2](https://github.com/seldaneg/swonal-ui/commit/9a5ede2b9deab5b708c671b8e5eb1eb6c038c237))
* **music:** remove placeholder music data and require connected service to play ([708d9c5](https://github.com/seldaneg/swonal-ui/commit/708d9c54c51f73d4d3570115db1367ae349606c3))
* **qr:** use real LAN network IP instead of localhost for Companion QR code ([1b951b3](https://github.com/seldaneg/swonal-ui/commit/1b951b382e50ae9ce3a1571059204159bc9011da))
* **scrcpy:** auto-reconnect Wi-Fi ADB and isolate on port 5038 in scrcpy.sh ([048daa1](https://github.com/seldaneg/swonal-ui/commit/048daa105fcbae092c1dda034359a3cdeeaa1064))
* **scripts:** make ci-local.sh run the same checks as CI ([#44](https://github.com/seldaneg/swonal-ui/issues/44)) ([7109ad0](https://github.com/seldaneg/swonal-ui/commit/7109ad07e48257ced06e566bd8cc131887154df1))
* **server-app,kiosk:** a set with 0 completed reps never becomes a PR ([#18](https://github.com/seldaneg/swonal-ui/issues/18)) ([08d8959](https://github.com/seldaneg/swonal-ui/commit/08d8959324c4aaf39373bb7da7086107209238fa))
* **server-app:** run the seed script entry only when invoked directly ([36a9ebc](https://github.com/seldaneg/swonal-ui/commit/36a9ebca0b1a2fc55a96c82cc120353e1709d301))
* **server-app:** save exercise notes on create and update ([95b7060](https://github.com/seldaneg/swonal-ui/commit/95b70600fba52cacea33d81f5aa438d6e750954d))
* **server-app:** skip outbound Nostr relay sync in tests and bind ws to SimplePool module ([920188a](https://github.com/seldaneg/swonal-ui/commit/920188a96330945ab92b906666cac6bc37679333))
* **spotify,routines:** add Web Playback OAuth scopes and filter saved routines by active lifter ([5425c4f](https://github.com/seldaneg/swonal-ui/commit/5425c4f2e06264e4cf6e8d3aaa0c34924011224e))
* **spotify:** cap rate limit delay and add prominent friend code QR modals to kiosk and companion ([538620b](https://github.com/seldaneg/swonal-ui/commit/538620b0df03b7366618db900ead8f38754bd9d4))
* **spotify:** resolve callback URL from baseUrl override or non-localhost request Host ([e952434](https://github.com/seldaneg/swonal-ui/commit/e95243457c65e3f3d7764999b69dad88c6084914))


### Performance

* **client:** deduplicate idle telemetry frames, throttle cable updates, and memoize analytics ([9bd09ca](https://github.com/seldaneg/swonal-ui/commit/9bd09ca4e38260fe75f1465b18a433a8a28e8761))
* **kiosk:** drive 30Hz cable bars via GPU transforms/refs and memoize dial ticks ([abd0c61](https://github.com/seldaneg/swonal-ui/commit/abd0c615e1e1843a2782796fac3232b1abb44c96))
* **kiosk:** lazy-mount Workout Library and group Free Lift Catalog into collapsible muscle-group sections ([baf95e9](https://github.com/seldaneg/swonal-ui/commit/baf95e930bb00b91b63ef544f06c78f776d8e6ff))
* **ui,ws:** remove nested dialog backdrop-blur lag, keep WS open across user load, and make Web Playback SDK opt-in ([bbccee6](https://github.com/seldaneg/swonal-ui/commit/bbccee62d9d4b6ffac710477d00f304fcce2b8a6))

## [2.3.3](https://github.com/brombomb/swonal-ui/compare/v2.3.2...v2.3.3) (2026-11-28)


### Bug Fixes

* **server-app,kiosk:** a set with 0 completed reps never becomes a PR ([#18](https://github.com/brombomb/swonal-ui/issues/18)) ([08d8959](https://github.com/brombomb/swonal-ui/commit/08d8959324c4aaf39373bb7da7086107209238fa))

## [2.3.2](https://github.com/brombomb/swonal-ui/compare/v2.3.1...v2.3.2) (2026-11-28)


### Bug Fixes

* **daemon,server-app,kiosk:** real Tonal V1 arm-position scales, allowed position sets, one-arm alignment ([#25](https://github.com/brombomb/swonal-ui/issues/25)) ([c4783ad](https://github.com/brombomb/swonal-ui/commit/c4783ad893f1ea460f989a43c82451ff053305d7))

## [2.3.1](https://github.com/brombomb/swonal-ui/compare/v2.3.0...v2.3.1) (2026-11-28)


### Bug Fixes

* **scripts:** make ci-local.sh run the same checks as CI ([#44](https://github.com/brombomb/swonal-ui/issues/44)) ([7109ad0](https://github.com/brombomb/swonal-ui/commit/7109ad07e48257ced06e566bd8cc131887154df1))

## [2.3.0](https://github.com/brombomb/swonal-ui/compare/v2.2.0...v2.3.0) (2026-11-28)


### New Features

* **android:** optional screen sleep after inactivity ([#26](https://github.com/brombomb/swonal-ui/issues/26)) ([62fa37f](https://github.com/brombomb/swonal-ui/commit/62fa37f0495ef2772cf87dcc4b07fb2492348f29))
* **routines:** add Copy Block to the Kiosk and Companion routine builders ([#27](https://github.com/brombomb/swonal-ui/issues/27)) ([8d5604e](https://github.com/brombomb/swonal-ui/commit/8d5604eb1d0c267eeb6a7400014a8f0b7c990704))


### Bug Fixes

* **android:** only highlight the selected attachment button ([#28](https://github.com/brombomb/swonal-ui/issues/28)) ([60c2c24](https://github.com/brombomb/swonal-ui/commit/60c2c249451d9e480d5b51254e3002bc1a5b5402))

## [2.2.0](https://github.com/brombomb/swonal-ui/compare/v2.1.4...v2.2.0) (2026-11-28)


### New Features

* **android:** add an X close button to the routine builder's Select Exercise picker ([#29](https://github.com/brombomb/swonal-ui/issues/29)) ([0f86f43](https://github.com/brombomb/swonal-ui/commit/0f86f43349d6975a3a9a820be74c2bed55e3fd43))


### Bug Fixes

* **daemon:** arm buttons never toggle weight, both handle buttons do; disengage uncommanded hardware engage ([#20](https://github.com/brombomb/swonal-ui/issues/20)) ([3041789](https://github.com/brombomb/swonal-ui/commit/3041789306d560b6f071bc8099482268b3978d9b))
* **daemon:** start the target weight at the configured minimum, not 45 lb ([#23](https://github.com/brombomb/swonal-ui/issues/23)) ([0758304](https://github.com/brombomb/swonal-ui/commit/075830407e5689c1dd97fc43800d80f57583efbb))

## [2.1.4](https://github.com/brombomb/swonal-ui/compare/v2.1.3...v2.1.4) (2026-11-28)


### Bug Fixes

* **server-app:** save exercise notes on create and update ([95b7060](https://github.com/brombomb/swonal-ui/commit/95b70600fba52cacea33d81f5aa438d6e750954d))

## [2.1.3](https://github.com/brombomb/swonal-ui/compare/v2.1.2...v2.1.3) (2026-11-28)


### Bug Fixes

* **daemon,installer:** load config.yaml on Termux and warn when the motor is LAN-exposed ([4cc67f6](https://github.com/brombomb/swonal-ui/commit/4cc67f69aa340f89221b2db4978651081c4dbd80))
* **server-app:** run the seed script entry only when invoked directly ([36a9ebc](https://github.com/brombomb/swonal-ui/commit/36a9ebca0b1a2fc55a96c82cc120353e1709d301))

## [2.1.2](https://github.com/brombomb/swonal-ui/compare/v2.1.1...v2.1.2) (2026-11-26)


### Bug Fixes

* **installer:** replace /system/etc bind-mount with systemless Magisk DNS module to prevent SELinux Wi-Fi firmware denial ([#13](https://github.com/brombomb/swonal-ui/issues/13)) ([3df0c88](https://github.com/brombomb/swonal-ui/commit/3df0c885db13ac3bfdd13c46998078c5a45a6d10))

## [2.1.1](https://github.com/brombomb/swonal-ui/compare/v2.1.0...v2.1.1) (2026-11-26)


### Bug Fixes

* **server-app:** skip outbound Nostr relay sync in tests and bind ws to SimplePool module ([920188a](https://github.com/brombomb/swonal-ui/commit/920188a96330945ab92b906666cac6bc37679333))

## [2.1.0](https://github.com/brombomb/swonal-ui/compare/v2.0.2...v2.1.0) (2026-11-26)


### New Features

* add Smart Flex resistance mode across daemon, Kiosk, Companion, and MCP ([d9ca6d1](https://github.com/brombomb/swonal-ui/commit/d9ca6d1cb5d93db835b7faf4ef1c2510550bc856))
* **android:** add native History, Application Settings, and Admin screens (zero GeckoView warmup) ([ca636ab](https://github.com/brombomb/swonal-ui/commit/ca636ab6d9151323373e72dac96e83410043cf77))
* **kiosk:** add offline Vosk STT and opt-in on-device HTTPS (:53443) ([c471faf](https://github.com/brombomb/swonal-ui/commit/c471faffa2715374a60225c8b41914b1c8f01327))
* **kiosk:** bundle offline Vosk voice model in APK and make local motor daemon read-only ([50ae603](https://github.com/brombomb/swonal-ui/commit/50ae603be711a358fde1026aec76935ad80c3fd5))
* **kiosk:** convert History, App Settings, and Admin into full-screen native pages ([7e919b6](https://github.com/brombomb/swonal-ui/commit/7e919b62f6da74f67e4fb94f554db33f94e88bac))
* **kiosk:** embed profile prefs, diagnostics, sync, catalog, bug report & release check in full-page settings ([8c798f4](https://github.com/brombomb/swonal-ui/commit/8c798f42ef7f971866c9d68bfe870560b0131e49))
* **mcp:** add Streamable HTTP (2025-03-26) transport at /mcp alongside /mcp/sse ([7e76913](https://github.com/brombomb/swonal-ui/commit/7e76913c9e8870fd299ce6596992a94d065e36eb))


### Bug Fixes

* **ci,kiosk:** deduplicate release Discord webhooks and add GeckoView PromptDelegate for alert/confirm ([6f828d3](https://github.com/brombomb/swonal-ui/commit/6f828d3c811dc9f0cf12f13958792a0b014c01a1))
* **daemon:** allow safe Stock Tonal handoff when weight is off on stale serial FD and ensure overlay permission ([9564993](https://github.com/brombomb/swonal-ui/commit/95649930f78a20b3fa400ab9dbba37fb15ab0e46))
* **kiosk:** auto-normalize sync URL scheme and save SERVER_SYNC before Sync Now / Pull ([568b5ef](https://github.com/brombomb/swonal-ui/commit/568b5ef021397566598b61b189a262421afb2cab))
* **kiosk:** eliminate Light/Dark bottom-corner border artifacts, add fixed-height mode helper text, and keep Voice label static ([f67b5d5](https://github.com/brombomb/swonal-ui/commit/f67b5d54fe4e7bc417b0914252cc912b797a09df))
* **kiosk:** fix Swocial detach crash & immersive nav bar; add MCP info, HA/URL override, passcode lock, catalog search, and History streak/weekly volume ([bddf8e0](https://github.com/brombomb/swonal-ui/commit/bddf8e08736584fb115f6b2c55fad0b367240f1e))
* **kiosk:** green Voice On / muted mic icon when off, and launch Return-to-Swonal overlay on Stock Tonal switch ([1de6d1d](https://github.com/brombomb/swonal-ui/commit/1de6d1d8bc5ee0bc5e3e3f8959a2ee0d2d405416))
* **kiosk:** live-refresh Light/Dark theme canvas in AppSettingsDialog and restore Exercise Media URL editor ([4d160da](https://github.com/brombomb/swonal-ui/commit/4d160da8a5df8b5319a4944390074cf2acc08178))
* **kiosk:** remove API-23 translucent card elevation shadows, reorder mode pills, drop (+25%) badge & 'digital' ([3e06a98](https://github.com/brombomb/swonal-ui/commit/3e06a98c126565ae929dc0ba3dc1b6f8d984bf98))

## [2.0.2](https://github.com/brombomb/swonal-ui/compare/v2.0.1...v2.0.2) (2026-11-26)


### Bug Fixes

* **kiosk,scripts:** avoid Android 6 FileProvider fallback in updater, harden Magisk grant, and fix scrcpy auto-detect ([84f55b7](https://github.com/brombomb/swonal-ui/commit/84f55b7b9328a0bbb738ee88efd1706b685f6a97))
* **kiosk:** sync daemonConnected when local daemon connects to eliminate startup OFFLINE race ([45b2c8b](https://github.com/brombomb/swonal-ui/commit/45b2c8b24ec704c8c8e4ade74bcbcdbfc75dff15))

## [2.0.1](https://github.com/brombomb/swonal-ui/compare/v2.0.0...v2.0.1) (2026-11-26)


### Bug Fixes

* **daemon,installer:** support Termux Android 6 Python 3.8 and vendor patched swolectl ([#5](https://github.com/brombomb/swonal-ui/issues/5)) ([fb4c999](https://github.com/brombomb/swonal-ui/commit/fb4c999380903adb87fcf9d56456d584ec0a0414))

## [1.2.0](https://github.com/brombomb/swonal-ui/compare/v1.1.1...v1.2.0) (2026-11-23)


### New Features

* **android:** add in-app auto-updater with human-readable changelog ([#1](https://github.com/brombomb/swonal-ui/issues/1)) ([2bcca57](https://github.com/brombomb/swonal-ui/commit/2bcca574faf6eec8a97aa02ab3a693fd0bbaffff))

## [v1.2.0] - 2026-11-23
- **In-App Auto-Updater**: Automatically checks for new Swonal releases on startup and installs updates silently with a 1-tap root installer (blocked while weight is engaged for safety).
- **Human-Readable What's New**: View a concise changelog right on the Tonal screen before installing an update, or check anytime from Settings / Diagnostics.

## [v1.1.1] - 2026-11-22
- **Generic First-Run Defaults**: Removed personal host defaults from pre-built APKs and installer scripts for smooth first-time setup.
- **Hardened Docker Compose**: Closed unused ingress ports and bound mock daemon to loopback.
- **Safety & Security Docs**: Added motor safety warning, bug report template, and security reporting policy.

## [v1.1.0] - 2026-11-22
- **Routine Schedules**: Assign days of the week (`S M T W T F S`) to saved routines and launch today's workout in 1 tap from the main screen.
- **Free Lift Randomizer**: Tap the new dice (`🎲`) button in the Free Lift Catalog to pick a random movement.
- **Live Arm Sensors & Smart Handle Buttons**: Accurate Tonal V1 Height (`H 1–12`), Rotation (`R 1–3`), and Angle (`A 1–5`) tracking with color-coded Target / Left / Right rows, plus Smart Handle button weight toggle (`0x2003`).
- **Enhanced Motor Safety**: Automatic weight shutoff when switching workouts, on app disconnect, or after 45 seconds of cable inactivity, plus serialized motor commands and security hardening.
- **Compact Bottom Bar**: Hid the Spotify player for now while keeping the Tonal device volume slider front and center.

## [v1.0.0] - 2026-11-20
- Initial public release of `swonal-ui` for rooted Tonal V1 hardware.
