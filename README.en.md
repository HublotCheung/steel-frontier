<div align="center">

[简体中文](README.md) · **English**

# Steel Frontier · 钢铁前线

**Command your war machine. Defend your core.**

Six chassis · Humanoid mecha · 33 items up to LV5 · Five objectives · **Seven biomes** · **Six tower types** · Local versus · 2–4 player rooms · **Ten languages** · **QR codes and scorecards**

**v9.1.0** · **V2 arena proportions · Half-brick destruction · Graded equipment drops** · HTML5 Canvas / Web Audio · PolyForm Noncommercial 1.0.0 · Windows x64 · GitHub Pages

[Play now](https://hublotcheung.github.io/steel-frontier/) · [Download v9.1.0](https://github.com/HublotCheung/steel-frontier/releases/tag/v9.1.0) · [Gameplay guide](#how-a-battle-unfolds) · [Development & deployment (中文)](docs/DEVELOPMENT.md) · [Changelog (中文)](CHANGELOG.md) · [EULA](EULA.md) · [Report an issue](https://github.com/HublotCheung/steel-frontier/issues/new/choose)

![Local deployment console and Primeval Wilds preview](docs/media/v9.1/en/menu.png)

Designed & developed by **Hublot Cheung**

</div>

Steel Frontier is a noncommercial tank combat game. Deploy solo, share a keyboard or join an online room, then choose a core assault, elimination, football or relay objective. Bulwark, Warden and Raptor join the original three chassis.

Restores v2.8.0's 24×24 tiles and 672×672 square arena: enemies above, allies below, with tactical information on the right. The first shell removes the incoming half of a brick and leaves a jagged edge; the second clears the tile. Bunkers remain indestructible. Brush, trees and mushroom groves conceal tanks until enemies approach within 112 field units. The map and enemies in the open stay visible, and blind shots can still hit.

Canvas renders the artwork locally. The two galleries were captured after switching the game language, using matching seeds. See the [Chinese edition](README.md), [release notes](release/NOTES_v9.1.0.md) and [license](LICENSE.txt).

## Start playing

### Windows portable build

1. Download the Windows x64 portable ZIP from the [release](https://github.com/HublotCheung/steel-frontier/releases/tag/v9.1.0).
2. Extract the entire folder to a writable location.
3. Run `SteelFrontier.exe`. No Node.js installation is needed. Keep the adjacent `SteelFrontierData` folder when updating or moving saves.

### Browser version

[Play on GitHub Pages](https://hublotcheung.github.io/steel-frontier/) or run this command at the repository root:

```bash
python3 -m http.server 8000
```

http://localhost:8000/

### Optional leaderboard server

The [optional v2 backend](server/README.md) remains in the repository. Current ranked results are local. Rooms use PeerJS / WebRTC.

## How a battle unfolds

**Select deployment → objective → biome and chassis → support → deploy.** Prepare for 10 seconds, fight for 75 seconds and refit for 5 seconds between rounds. Build on open ground within reach of your tank, collect equipment from reinforcements and advance when it serves your objective.

![Iron foundry: valve manifold and core siege](docs/media/v9.1/en/foundry.png)

![Primeval wilds: local siege, theropod excavation and mech](docs/media/v9.1/en/jurassic.png)

![Upgrade Codex shares equipment art and particles with drops](docs/media/v9.1/en/codex.png)

<details>
<summary><strong>View the other biomes, objectives and scorecard</strong></summary>

| Ultimate | Mech preview | Support example (independently selectable) |
|---|---|---|
| Titan: heavy strides, braced shield and cannon recoil | ![Titan](docs/media/v9.1/en/rig-assault.png) | ![Orbital strike](docs/media/v9.1/en/order-strike.png) |
| Artificer: swinging crane and extended arc claw | ![Artificer](docs/media/v9.1/en/rig-engineer.png) | ![Repair drones](docs/media/v9.1/en/order-repair.png) |
| Falcon: flared wings, jet boost and cushioned landing | ![Falcon](docs/media/v9.1/en/rig-scout.png) | ![EMP](docs/media/v9.1/en/order-emp.png) |

![Two seconds of combat with all three mechs at the fossil excavation](docs/media/v9.1/en/gameplay.gif)

![Dune outpost: pumpjack ruins and team elimination](docs/media/v9.1/en/desert.png)

![Polar rift: frozen relay station in ranked siege](docs/media/v9.1/en/frost.png)

![Dwarven forge: stamping hammer and lava pools](docs/media/v9.1/en/dwarf.png)

![Mushroom works: cap garden and armored football](docs/media/v9.1/en/arcade.png)

![Neon rain: circuit board and relay control](docs/media/v9.1/en/cyber.png)

![Mobile portrait: neon relay](docs/media/v9.1/en/mobile.png)

![Room lobby: create or join a session](docs/media/v9.1/en/room.png)

![Football result and QR scorecard](docs/media/v9.1/en/report.png)

</details>

## Interface and visual design

Preview the map and vehicles in the hangar. During play, scores and time appear above the field; the side panel holds the minimap, armor and tower blueprints. Entering foliage never darkens the map. In local versus, each side retains a full view of the map while one player is concealed.

## Languages and sharing · v2.5.0

### Ten languages

Select a language on the deployment screen. The selection persists across sessions.

| Language | Code |
|---|---|
| 简体中文 | `zh-CN` |
| 繁體中文 | `zh-TW` |
| 粵語 | `yue` |
| English | `en` |
| 日本語 | `ja` |
| 한국어 | `ko` |
| Français | `fr` |
| Русский | `ru` |
| Español | `es` |
| العربية | `ar` |

### Share the game or your result

Share the game or source from the menu, or share a match report in battle and after the result. Copy a link, save the QR or PNG card, or use system sharing where supported.

## Core systems

### Save and resume

Resume v9.1 solo or local matches from the menu. Older saves remain intact and require their original version. Settings and local ratings carry over. Online rooms do not support resume or host migration.

### Local versus · up to two players

The current local mode is **versus**. Click P1 or P2 in the hangar to set each chassis and support. Entering brush switches to two views.

### Opposing tactical squads

The current match has four main-tank slots, two per team. AI fills empty slots. Reinforcement convoys do not use them.

### Controls and display settings

Rebind keys, controller buttons and axes, adjust deadzones, and reposition or resize touch controls. High and Eco settings target 60 and 30 FPS.

### Core rebuild charges

Each siege core has 5,000 HP. Destruction ends the match; there are no v2 core rebuild charges.

### Opposing cores and mode boundaries

Break either enemy shield generator to expose the core in ordinary or ranked siege. Friendly fire cannot damage your core. Football, elimination and relay each have independent scoring.

### Defensive towers

Each team starts with two fixed towers up front and two at the rear. Human players can spend parts to build up to two more per team. Choose **Place tower** and select nearby open ground, or press `E` for quick placement. Approach an allied tower to repair or upgrade it.

### Faction outlines and armor

Teal deploys south with a circular badge; amber deploys north with an angular badge. Armor stripes and shell colors also identify teams. Opposing shells cancel; allied shells pass one another.

### Five game modes

| Rule | Win condition |
|---|---|
| Core siege | Break a generator, then the core |
| Ranked siege | Same; local rating +22 / −14 |
| Team elimination | Destroy 20 enemy main tanks |
| Armored football | Score two goals |
| Relay control | Hold the relay uncontested for 45 seconds total |

### Vehicle classes, mecha and tactical abilities

The Breaker breaches ordinary cover and shatters nearby reinforced cover on transformation. The Architect lays crossings and phases through cover in mech form. The Peregrine vaults to safety and gains speed and rapid fire. Any chassis can equip strike, repair or EMP support.

### Core assault and enemy AI

AI advances, plays the ball or holds the relay according to the objective. Auto-fire acquires detectable targets; players can also shoot manually.

### Revive Protocol

Main tanks respawn after five seconds. This does not reset the match score.

### Upgrades and synergies

The 33 items cap at LV5 across firepower, survival and engineering. Each match draws from 12 common items and three biome items. Branch totals of 6 and 12 levels unlock passives.

Rare / epic / legendary drops grant 1 / 2 / 3 upgrade levels. Stack identical items to LV5; each excess level converts to 30 parts. Item identity and quality are independent. Switch quality in the Upgrade Codex to preview the same equipment animation used by world drops and pickups.

### Difficulty and training

The current deployment console has no v2 four-level difficulty selector. Solo training enables auto-fire by default; it can be disabled.

### Enemies, pickups and themes

Ordinary tanks have a 12% rare drop chance. Elites have a 65% chance to drop one or two epic or legendary items. Bosses drop three epics or two epics and one legendary. Drive near team loot to collect it. Seven seeded biomes retain their shallow pools, ice, brush or lava.

### Online leaderboards

The ranked card shows this device’s rank and rating, not a global leaderboard.

## Controls

| Action | Default P1 binding |
|---|---|
| Move / fire | WASD / Space |
| Traverse / transform | Q / X |
| Build / cycle tower / support | E / R / C |
| Auto-fire / pause | V / P or Esc |

P2 uses arrows and Enter by default, or a second gamepad.

## Local data

`sf.siege.save.v10` stores matches, `sf.rank.v1` stores rating and `sf.input.v7` stores bindings. Clearing site data affects browser saves.

## Build from source

From the repository root, check the simulation and build the offline entry and Windows directory:

```bash
node desktop/scripts/test-mech.cjs
npm ci --prefix desktop
npm run build:app --prefix desktop
npm run build:win --prefix desktop
```

`desktop/dist/win-unpacked/SteelFrontier.exe` · [Developer guide](docs/DEVELOPMENT.md)

## Repository structure

```text
steel-frontier/
├── index.html
├── src/
│   ├── siege-world.js       # seed / geometry
│   ├── siege-sim.js         # match rules
│   ├── siege-landmarks.js   # v2 expedition drawings
│   ├── siege-scenery.js     # biome plates / material textures
│   └── siege-render.js      # battlefield renderer
├── styles/
├── vendor/
├── desktop/
├── server/
├── docs/media/v9.1/{zh-CN,en}/
├── release/
├── README.md / README.en.md
└── LICENSE.txt / EULA.md
```

## Roadmap

Feedback on landmark readability, contrast and frame rate is welcome. Include a theme, seed and screenshot so others can reproduce the scene. Follow issues and releases for future changes.

## Contributing and feedback

Bug reports, gameplay suggestions, balance feedback, translations and code improvements are welcome. Read the [contribution guide (中文)](CONTRIBUTING.md) and [development guide (中文)](docs/DEVELOPMENT.md), then use the repository's Issue or PR templates.

Include the game version, operating system/browser, mode, difficulty, wave and reproduction steps. Screenshots help; do not include tokens or personal data. You can also contact **[hublot_zhang@163.com](mailto:hublot_zhang@163.com)**.

Game visuals are drawn with Canvas; music and effects are synthesized with Web Audio. Sharing uses **qrcode-generator 1.4.4**, MIT, Copyright © 2009 Kazuhiko Arase; its notice is retained in `vendor/qrcode.js`. Any additional third-party assets must have their source and license documented in the PR.

## License · noncommercial use

The project uses **[PolyForm Noncommercial License 1.0.0](LICENSE.txt)** with project-specific notices and [EULA.md](EULA.md).

- **Copyright:** the project's code, visuals, UI, documentation, name and attribution marks belong to **Hublot Cheung**. Copyright © 2026 Hublot Cheung. All rights reserved.
- **Permitted uses:** personal learning, research, experimentation, testing, private entertainment, hobby projects and noncommercial community activities, subject to the license terms.
- **Prohibited commercial uses:** sales, paid downloads, subscriptions, advertising monetization, in-app purchases, commercial distribution or hosting, paid training, cryptocurrency/NFT uses, or incorporating the project or substantial parts into commercial products or services.
- **Attribution:** do not remove, hide or alter author signatures and copyright notices in the interface, battlefield, HUD, results, covers, documentation, source headers, executable metadata or packages.
- **Contributions:** the contribution guide states that submitting a PR assigns contribution copyright to Hublot Cheung for this project's noncommercial use. See [CONTRIBUTING.md](CONTRIBUTING.md); formal CLA arrangements should be reviewed with legal counsel.
- **Third-party components:** Electron, Chromium and their dependencies retain their own licenses, distributed with the Windows build.

For commercial licensing, copyright collaboration or formal CLA arrangements, contact **hublot_zhang@163.com**. The linked license and EULA contain the governing terms.

---

© 2026 **Hublot Cheung** · Steel Frontier / 钢铁前线 · Noncommercial use only.
