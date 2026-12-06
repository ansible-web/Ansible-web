# Changelog

All notable changes to BeHappy Web will be documented in this file.

Changes inherited from upstream Telegram Web A are tracked separately
in [UPSTREAM_CHANGELOG.md](UPSTREAM_CHANGELOG.md) and are not repeated
here. This changelog covers only modifications made by the BeHappy Web
Authors.

The format is based on [Keep a Changelog](https://keepachangelog.com/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [0.4.5] - 2026-12-06

- Refresh Web A localization and use the Ansible Diamonds keys in gifts, giveaways,
  paid reactions and balance notifications.

## [0.4.4] - Unreleased

- Integrate Telegram Web A 13.0.4 through `f67802b364` (API layer 234).
- Add story publishing and local drafts, the optional Glass Effect, unread chat
  folders and rich checklist updates. Bot invitations require server support.
- Keep gift sales and the account balance in Diamonds. Remove TON balance requests,
  wallet RPCs and the TON balance link.

## [0.4.3] - Unreleased

- Integrate Telegram Web A 13.0.2 through `4566a14adb` (API layer 233).
- Add keyboard shortcut settings, WebGPU spoilers, a startup skeleton and
  confirmation when joining a group call from an Ansible link.
- Update resumable downloads, media content-type handling and widget CSS parsing.
- Preserve Ansible's DC keys, Diamonds, QR login and scrolled-up chat history.

## [0.4.2] - Unreleased

### Changed
- Update the complete client base to Telegram Web A 12.0.48 (API layer 232).
- Preserve Ansible branding, blue Diamonds, rich messages, Bot Manager, custom
  links, calls and existing account/session behavior.
- Keep the existing Diamonds balance and gift picker design while importing
  upstream navigation, localization, media and message improvements.
- Update build dependencies and regenerate protocol, localization and icon assets.

### Fixed
- Keep the existing cache migrations and apply the upstream amount migration
  as version 10, after the Ansible migrations at versions 8 and 9.
- Restore mock browser startup and align its connection and response contracts
  with the updated client for local interface checks.

## [0.3.6] - 2026-11-07

### Changed
- Port the Stars balance form redesign from Telegram Web A 12.0.48: rounded
  subscription/history cards, pill tabs and the collapsing header. Keep Ansible
  Diamonds and omit TON/Gram wallet entry points.

### Fixed
- Show existing subscriptions on opening the balance form with the corrected
  server status response, including cancelled and expired subscriptions.

## [0.3.5] - 2026-10-08

Versions 0.3.2 – 0.3.4 were not published as separate releases; this entry covers
the changes made since 0.3.1.

### Added
- Profile music: the track bar in the profile and its privacy setting.
- `setlanguage` deep link.

### Changed
- Brand media redrawn: the Ansible mark replaces the paper plane and the diamond
  replaces the star across launch icons, favicons, PWA and Tauri icons, the tray
  and push badge, login logos, Premium and currency artwork, giveaway icons,
  five Lottie animations, the default chat pattern and the icon font. The login
  logos and `GiftDiamond.svg` are now true vectors instead of embedded rasters.
- Send button glyph is the app's own dart instead of the Telegram logo silhouette.
- Dev icons are distinguishable from production ones again.
- Currency is named Diamonds throughout the code, assets and icon names
  (`star` icon → `diamond`, `stars-*` → `diamonds-*`).
- The managing bot is @BotManager; the three buttons of the bot "Edit" screen work again.
- Translation keys use our own names.
- Notifications use a light icon and a separate badge instead of one heavy image.
- Rebased onto upstream Telegram Web A 12.0.45 (see UPSTREAM_CHANGELOG.md).

### Fixed
- Language no longer resets after a reload: settings changes now reach the SharedWorker.
- Calls: a late update from a previous call no longer affects the current one, and
  a call placed right after a declined one no longer starts with the "declined" sound.
- Icon font: `menu` and `unlock-badge` glyphs were missing from the built font.
- The fallback HTTP transport is disabled and a `SecurityError` no longer drops the connection.

## [0.3.1] - 2026-08-01

### Changed
- Attach menu: attachment bots are separated from the system entries by a divider,
  matching Telegram. Ported as a single hunk from upstream #7080, whose remaining
  215 files (the tiptap input rewrite) depend on Layer 227 and stay out.

## [0.3.0] - 2026-08-01

Second wave of the upstream Telegram Web A redesign, ported from
Ajaxy/telegram-tt (12.0.30 – 12.0.36). 34 upstream commits cherry-picked
on top of the v0.2.x base.

### Added
- Round video message recording, with a record-mode menu and a one-time toggle (#7075).
- Footer action bar replacing the ad-hoc subscribe / join / start-bot / unblock /
  unpin-all / open-chat buttons (#7089).
- Voice recording bar with pause, resume and playback before sending, backed by a
  native `AudioEncoder` + AudioWorklet pipeline (`opus-recorder` stays as fallback) (#7078).
- `Marquee` primitive: long profile titles scroll instead of wrapping (#7020).
- Rounded outer corners for the media/stories grid in profiles (#7019).

### Changed
- Left column and folder sidebar became floating islands over the chat wallpaper;
  the wallpaper now spans the whole window (#6971).
- Middle header became a floating pill; the audio player, pinned message, group-call
  and bot-ad panels became separate stacked panes below it (#6971, #7063, #7072).
- Message list edges now fade with a gradient mask instead of the scroll notch, and
  reserve exact space for the header and composer so the list no longer jumps (#7059).
- Composer redesigned into a single rounded pill with a detached send button; reply,
  edit and link previews moved above the input (#7078).
- Unified shadow tokens `--shadow-island`, `--shadow-pane`, `--shadow-footer`,
  `--shadow-chat-list-panel` replace hardcoded shadows (#7039).
- `--header-height` split into `--middle-header-height` and `--column-header-height` (#7040).
- Chat invite modal, poll answer results, quick preview, new-contact modal, passcode
  settings and active sessions restyled (#7047, #7057, #7054, #7053, #7069, #6975).
- Diamond icon vertical alignment inside list items (#7104, applied to `DiamondIcon`).
- `Esc` and `Enter` are ignored while an IME composition is active (#7043, partial).

### Fixed
- Round video messages no longer carry a `TELEGRAM` caption and the Telegram
  paper-plane logo. The upstream recorder rasterizes the watermark into the very
  canvas the stream is captured from, so it was baked into every sent file rather
  than merely overlaid in the UI.
- The Ogg container of voice messages no longer advertises `telegram-web-a` as its vendor.
- The in-app "what's new" digest describes the redesign instead of the old welcome text.

### Notes
- MTProto stays on **Layer 224**; upstream Layer 225/227 commits and everything
  depending on them (rich messages, Instant View, the tiptap message-input rewrite)
  are deliberately not ported.
- The build stays on **webpack**; the upstream Vite migration is not ported. The new
  audio worklet is emitted as an asset and excluded from `babel-loader`.

## [Unreleased]

### Added
- Initial fork from upstream Telegram Web A.
- MVSy 1.0 protocol layer (replaces MTProto 2.0 in GramJS).
- Connection to BeHappy backend (`mvsy.ansible.su`).
- BeHappy branding: app name, favicon, splash, color scheme, fonts.

### Removed
- Telegram-specific branding (name, logo, About text).
- Telegram Premium UI surfaces.
- Telegram Stars integration.
- Fragment / TON wallet integration.
- Sponsored messages.
- Telegram-specific deep links (`tg://`, `t.me`).

### Changed
- Default DC list points to BeHappy servers.
- App manifest, service worker scope, and PWA install metadata rebranded.
- Help and support links point to BeHappy resources.
