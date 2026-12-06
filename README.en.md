<div align="center">

[简体中文](README.md) · **English**

# Steel Frontier

**v8.0.0 · Field Atlas**

Pick an objective, equip your crew and take your mech into the field.

[Play online](https://hublotcheung.github.io/steel-frontier/) · [Windows portable](https://github.com/HublotCheung/steel-frontier/releases/tag/v8.0.0) · [Changelog](CHANGELOG.md) · [Report an issue](https://github.com/HublotCheung/steel-frontier/issues)

![Field Atlas deployment and ranked insignia](docs/media/v8/menu.png)

Designed & developed by **Hublot Cheung**

</div>

## Deploy

Choose solo, local versus or an online room. In local versus, click either tank in the chassis bay to edit that player's chassis and support. Select the map and mission, then deploy. Browser play requires no build. On Windows, extract the entire ZIP before running `SteelFrontier.exe`.

| Mission | Win condition |
|---|---|
| Core siege | Break either enemy shield generator, then destroy the 5,000 HP core. |
| Ranked siege | Same objective; local rating +22 / −14. The ranked card shows your insignia. |
| Team elimination | Destroy 20 enemy main tanks. Convoys and buildings do not count. |
| Armored football | Push or shoot the ball into the opposing goal twice. |
| Relay control | Accumulate 45 seconds of uncontested control. |

## Read the terrain

Seven seeded biomes use local terrain patches. Wetlands have brush and shallow pools, tundra has ice and deep water, and forges have isolated lava pools. No starting bridge is required. Brush conceals tanks from distant enemies and restricts the occupant's detection radius to 112 world units. Nearby enemies and stray shells still matter. In local versus, entering brush switches the shared screen to two separate views.

| Chassis | Traversal | Charged mech ultimate |
|---|---|---|
| Breaker | Demolish ordinary rock | Shatter nearby reinforced cover; gain heavy firepower and armor |
| Architect | Lay a crossing | Phase through solid cover, repair and arc |
| Peregrine | Leap to safe ground | Vault obstacles; gain speed and rapid fire |

There are 33 items across firepower, survival and engineering, all capped at LV5. Each match draws from common and biome items. Bosses always drop three epic items or two epics and one legendary.

![Local brush sight and the opposing view](docs/media/v8/brush.png)

## Controls and sharing

P1 defaults: WASD move, Space fire, Q traverse, X transform, E build, R cycle tower, C support, V auto-fire. P2 can use arrows or a second gamepad. Keyboard bindings, gamepad buttons, axes, deadzones and touch-control positions and sizes are configurable.

Ten offline languages: Simplified Chinese, Traditional Chinese, Cantonese, English, Japanese, Korean, French, Russian, Spanish and Arabic. Share the game, source or match report using a QR code, PNG card, copied text or system sharing where supported.

Local and solo play work offline. Online rooms support 2–4 players with a v8 host and clients over PeerJS / WebRTC; there is no mid-match joining or host migration. V7 match data can be imported without overwriting the original save. Rank remains local.

<details><summary>View a football match report</summary>

![Football result and QR sharing](docs/media/v8/report.png)

</details>

## Development and license

Run `python3 -m http.server 8000` in the repository and open `http://localhost:8000`. Run `node desktop/scripts/test-mech.cjs` for the simulation contracts. Build the desktop app with `npm ci --prefix desktop` and `npm run build:win --prefix desktop`.

[Release notes](release/NOTES_v8.0.0.md) · [Development](docs/DEVELOPMENT.md) · [Contributing](CONTRIBUTING.md) · [License](LICENSE.txt) · [EULA](EULA.md). Noncommercial use only. PeerJS and the QR library retain their own licenses.
