# Changelog

## [0.21.4](https://github.com/m4rz3r0/vistazo-decky/releases/tag/v0.21.4) — 2026-12-19

### Fixed

- Obsidiana 1.30 restores the black background on game pages and the emoji keyboard on SteamOS 3.9.8.
- Media thumbnails have rounded corners and use the theme colour for focus. The selected media filter stays visible when focus moves away.
- Storage drives use the same focus ring as other settings. Collection covers keep their rounded corners, and the friends list no longer shows edge gradients.

### Theme diagnostics

- Run `node tools/theme-check.mjs --scan` from the repository with Steam's debugger connected to check the loaded windows without sending key presses or navigating.
- The checker recognises Steam's shorter class names and accounts for alternative selectors. The full tour now opens the controller settings correctly.

### Compatibility

Tested on SteamOS 3.9.8. The scan still flags two older selectors for GameCapsule and Reset. Neither produced a visible issue on the screens tested.

[Earlier releases](https://github.com/m4rz3r0/vistazo-decky/releases)
