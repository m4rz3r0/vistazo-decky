# Vistazo

**Vistazo** is a dark, opinionated [Decky Loader](https://decky.xyz) plugin for the Steam Deck: a home built on
shelves, every game page at a glance, and soft menu sounds.

[Leer en español](README.es.md)

![Vistazo on a Steam Deck: the home screen, a game page and the settings](docs/screenshots/vistazo-en.webp)

## Home

The selected game fills the screen with its art. Your games sit below on shelves: installed, retro and any of
your Steam collections. <kbd>L1</kbd> <kbd>R1</kbd> move between them (on a keyboard, <kbd>Page Up</kbd> <kbd>Page Down</kbd>, or Steam's own <kbd>F6</kbd> <kbd>F7</kbd>), <kbd>A</kbd> plays, <kbd>X</kbd> opens the game page and <kbd>Y</kbd> the full library.

On a PC the mouse works too: whatever is under the pointer gets selected, a click does what <kbd>A</kbd> does, the wheel
runs along the shelf, clicking a shelf's name opens it and the right button brings up the game's options: its page, the
store, the Workshop and uninstall (on a gamepad, the menu button). On a keyboard, <kbd>Home</kbd> and <kbd>End</kbd> go
to the ends, a letter jumps to the next game that starts with it, and <kbd>Delete</kbd> uninstalls it, asking first.

## Game page

Achievements, facts and the Deck and ProtonDB verdicts on the first screen, no tabs. Press <kbd>A</kbd> on the
achievements for the full list. <kbd>X</kbd> opens the store page and <kbd>Y</kbd> the Workshop, if it has one (on a
keyboard, <kbd>F3</kbd> and <kbd>F4</kbd>), and the bin beside the settings uninstalls the game.

Retro games from [RomM](https://github.com/rommapp/romm) get the same page, whether their entry comes from Vistazo's
RomM add-on or from [Tender](https://github.com/danielcopper/romm-tender). With the RomM add-on, the achievements you
just earned show as soon as the game closes.

## Add-ons

Vistazo is the look. What it knows beyond Steam comes from add-ons: separate Decky plugins that only those who want
them install, so nobody carries code they do not use. Vistazo's settings list them and Decky installs them, asking
first.

- **RomM** — RomM games downloaded and started through RetroDECK, with their saves kept in step and achievements as
  soon as a game closes. On a PC that streams with [Punktfunk](https://punktfunk.unom.io), they show up in its library
  too.
- **GeForce NOW** — a button on a Steam game's page to play it in the cloud, when Nvidia's service carries it.

## Sounds

Every menu sound becomes a short, soft tone, made by the plugin and played through Steam's own output.

## Theme

Vistazo brings **Obsidiana**, a theme for the whole console: true black for the OLED screen, one vivid color
for what you can press, and motion that follows the controller. With [CSS Loader](https://deckthemes.com)
from the Decky store installed, Vistazo adds it and turns it on the first time. Pick lime, fuchsia, blue or
white, larger text and motion in Vistazo's settings. There, too, the shape of your picture in the top bar: round
(as it comes), with rounded corners, or as Steam shows it (this one works without the theme as well).

## Settings

Press <img src="docs/icons/menu.svg" height="16" alt="···">, open <img src="docs/icons/plug.svg" height="16" alt="Decky"> **Decky**, then **Vistazo**. In order: **Home and games** (swap
<kbd>A</kbd> and <kbd>X</kbd>, pick your shelves, the ProtonDB rating), **Look** (theme and picture), a row with the
settings of each add-on you have, and **Install or update** (your version, a newer one when there is, and the add-ons).
Changes apply at once. The home, the game pages, the soft tones and the new-version notice are always on.

## Install

1. Press <img src="docs/icons/menu.svg" height="16" alt="···">, open <img src="docs/icons/plug.svg" height="16" alt="Decky"> **Decky** and select <img src="docs/icons/gear.svg" height="16" alt="⚙">. Under **General**, turn on **Developer mode**.
2. Under **Developer**, choose **Install plugin from URL** and enter:

   ```
   https://github.com/m4rz3r0/vistazo-decky/releases/latest/download/Vistazo.zip
   ```

3. Confirm. The new home appears the next time you go Home.

To update, open Vistazo in the quick access menu: its last row, **Install or update**, says when there is a new version, and inside it a button updates it. To remove it, open <img src="docs/icons/gear.svg" height="16" alt="⚙"> **Plugins**.

## Privacy

Everything comes from Steam on the Deck. The ProtonDB rating asks `protondb.com` with the game's number only,
and can be turned off. Once a day Vistazo asks `api.github.com` whether there is a newer version, sending nothing
about you. Opening the add-ons section reads the list of add-ons from Vistazo's own
repository on GitHub. What each add-on talks to is its own business and said in its own page. No telemetry.

## Build

```bash
pnpm install && ./pack.sh    # out/Vistazo.zip
```

BSD 3-Clause. The build bundles `@decky/ui` and `@decky/api` (LGPL-2.1).
