# Changelog

## [0.23.0](https://github.com/m4rz3r0/vistazo-decky/releases/tag/v0.23.0) — 2026-12-27

### Added

- Uninstall from the game page: a bin beside the settings button, on Steam games installed on this machine. It asks first, with Cancel already selected.
- On a Steam game's page, X opens its store page and Y its Workshop, when it has one. With a keyboard, F3 and F4. The foot of the screen says so.
- On the home, the menu button (F9, or a right click) opens a game's options: its page, the store, the Workshop and uninstall.
- On the home with a keyboard: Home and End go to the ends of the shelf, a letter jumps to the next game that starts with it, and Delete uninstalls, after asking. Delete works on the game page too.

### Fixed

- With a mouse, whatever is under the pointer is marked everywhere in Big Picture: settings, achievements, library, menus and dialogs. Before, most of it showed nothing, or Steam's grey, while the last selection stayed lit.
- A click on an empty part of the home or of a game page no longer leaves the keyboard without a selection.
- On the home, the wheel moves the shelf from anywhere on the screen, not only over the covers.
- Obsidiana 1.34, with a gamepad as well: the focus ring is no longer cut at the sides of a game's properties, on storage drives and on notifications, or drawn twice on family members and text fields.
- The main button of a dialog shows the ring when it is selected, and so do the switches on the achievements page.
- The check boxes in the library filters can be seen again.

## [0.22.1](https://github.com/m4rz3r0/vistazo-decky/releases/tag/v0.22.1) — 2026-12-25

### Fixed

- With a mouse, Steam's search box no longer turns the whole top bar grey: only the rounded box shows (Obsidiana 1.33).
- On the home, clicking the search box with a mouse opens it.
- On the home, the search box also leaves room for the friends corner while it is selected and shows your status.
- Updating Vistazo with the home open shows the new home at once instead of keeping the old one until you leave it. This works for updates from this version on: after installing this one, leave the home and come back.

## [0.22.0](https://github.com/m4rz3r0/vistazo-decky/releases/tag/v0.22.0) — 2026-12-23

### Fixed

- Obsidiana 1.32 covers Steam's rebuilt achievements page, including games with separate sets for their DLC: progress in gold, no blue cards, the theme's focus ring, and readable titles. The screens Steam moves to the same components later take the theme's colours too.
- Steam's top bar and other text are no longer dimmed by theme rules that had started to match unrelated elements.
- The game page no longer leaves the "Players" column empty, or suggests the wrong achievements, the first time a game is opened.
- On the home, down from Steam's top bar goes back to the covers instead of stopping at the friends corner.
- The clock, "Last session" and "Play time" stay readable over bright art.
- Settings menus with long values are no longer cut short.
- The friends list shows the focus ring on its tabs, its group titles and "Add friend".
- The theme's large text option also applies to the achievements page.

### Changed

- On the home, Steam's search box opens beside the friends corner instead of covering it.
- The achievements block on the game page shows how many sets are finished, and is marked by the same focus ring as everything else, so the medal keeps its colour.
- Storage, downloads, family and search labels are in sentence case.

### Theme diagnostics

- `node tools/theme-check.mjs --scan` also lists theme classes that match an unusually large number of elements, the sign of a class that Steam now uses for something else.

## [0.21.5](https://github.com/m4rz3r0/vistazo-decky/releases/tag/v0.21.5) — 2026-12-20

### Fixed

- Obsidiana 1.31 keeps the parent item readable when a submenu opens in Steam Big Picture, including the ASTRONEER launch options. A subtle tint marks the parent while the controller focus ring follows the selection.
- Hovering over an enabled context menu item now highlights it with the theme colour.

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
