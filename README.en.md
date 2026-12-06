# Steel Frontier v4.0 · Ironclash

**Human tank PvP + tower defense + roguelite upgrades.** Build your line. Forge your tank. Break their core.

[Play online](https://hublotcheung.github.io/steel-frontier/) · [Download v4.0.0](https://github.com/HublotCheung/steel-frontier/releases/tag/v4.0.0) · [Rules & networking](docs/IRONCLASH.md) · [简体中文](README.md)

![Ironclash original mechanical pixel battlefield](docs/media/v4/foundry.png)

| Deployment | Players |
|---|---|
| Solo training | 1 human + 3 AI |
| Local versus | 2 rival humans + 2 AI on a shared keyboard |
| Online room | 2–4 humans over real WebRTC; AI fills empty slots |

Two tanks per team, six building pads each. Prepare defenses, fight for 45 seconds, then draft one of three upgrades. Destroy the enemy core or finish six rounds with more core HP. Three tower types, shared parts, symmetrical neutral raids and twelve upgrades affect actual combat. Upgrades reset each match.

Foundry, desert and frost themes use quiet ground textures, raised cover, contact shadows, readable armor and tracks, team stripes and bright shells. Original top-down pixel artwork takes cues from the mechanical craftsmanship of *Metal Slug* without copying SNK assets. The five old modes and existing saves remain under **Classic modes**.

Use the Pages link, or extract the complete Windows x64 Release ZIP and run `SteelFrontier.exe`. Browser sources need no npm build; `python3 -m http.server 8000` serves them locally. Solo and local versus work offline. Online rooms use public PeerJS signaling; restricted networks may require your own TURN configuration.

P1 / each online player: WASD, Space, Q dash, E build/upgrade/repair, R tower type, 1–3 draft. Local P2: arrows, Enter, `/`, `.`, `,`, and 7–9. P / Esc pauses offline games. Landscape is recommended on touch devices.

**Validation scope:** same-machine four-browser real WebRTC, remote input, synchronization, disconnects, full rooms and slot validation tested. This does not prove cross-network NAT connectivity. Windows is a cross-built package, not a claimed Windows device test. New detailed copy is Chinese/English; ten menu languages are available, with English fallback for other detailed text. Classic localization remains intact.

[Design & sources](docs/REWORK_v4.0.md) · [Verification](docs/VERIFICATION_v4.0.md) · [Development](docs/DEVELOPMENT.md) · [License](LICENSE.txt)

Designed & developed by **Hublot Cheung** · PolyForm Noncommercial 1.0.0. PeerJS is separately MIT-licensed; see `vendor/peerjs.LICENSE`.

---

## Classic mode reference (v3.0 rules below)

The following describes the retained **Classic modes**, not Ironclash's human PvP rules.

<div align="center">

[简体中文](README.md) · **English**

# Steel Frontier · 钢铁前线

**Command your war machine. Defend your core.**

Humanoid mecha · Core assault AI · Tactical abilities · 25 upgrades · 19 synergies · 5 game modes · **3v3 squad** · **four tower types** · Defensive towers · Local co-op · Online leaderboards · **10 languages** · **Shareable QR codes and scorecards** · **Custom mobile/desktop controls**

**v3.0.0 · FAULTLINE** · **Three sectors · Relay capture · Command support · Tactical radar** · HTML5 Canvas / Web Audio · PolyForm Noncommercial 1.0.0 · Windows x64 portable build · Play on GitHub Pages

[Play now](https://hublotcheung.github.io/steel-frontier/) · [Download v3.0.0](https://github.com/HublotCheung/steel-frontier/releases/tag/v3.0.0) · [Gameplay guide (中文)](docs/GAMEPLAY.md) · [Development & deployment (中文)](docs/DEVELOPMENT.md) · [Changelog (中文)](CHANGELOG.md) · [EULA](EULA.md) · [Report an issue](https://github.com/HublotCheung/steel-frontier/issues/new/choose)

![Steel Frontier v3.0: hangar, mission briefing and command support selection](docs/media/en/menu.png)

Designed & developed by **Hublot Cheung**

</div>

Steel Frontier is a **source-available tank defense game for noncommercial use**, built around attacking the enemy core while protecting your own. Its future-warfare presentation combines procedurally drawn battlefields, synthesized sound and music, random maps, kill streaks, between-wave upgrades, three vehicle classes, temporary humanoid mecha transformations and tactical synergies. The four match modes add **3v3 AI squad battles**, four tower types, and custom mobile/desktop control settings.

Play solo or share a keyboard with a friend. Fight through the Core Campaign, compete against AI in four other modes, save and resume a run, or submit campaign scores to an optional leaderboard server.

The source is public for learning, review and community collaboration. **Commercial use is prohibited.** Copyright and attribution remain with **Hublot Cheung**; see [LICENSE.txt](LICENSE.txt) and [EULA.md](EULA.md).

The browser entry is `index.html`, with styles in `styles/` and engine, combat, rendering, persistence and UI modules in `src/`. Translation data lives in `i18n-data.js` and the QR library in `vendor/qrcode.js`. Electron wraps a combined, minified offline build. The optional Express + SQLite backend in `server/` can run separately or serve the game and API from the same origin. Leaderboards contain submitted scores, not preloaded demo results.

This is the full English project overview. Detailed gameplay, deployment, contribution and release-history documents are currently primarily in Chinese; the essential rules, controls and build steps are included below.

v3.0 **Faultline** rebuilds the campaign around forward facilities. Foundry, Spillway and Citadel combine authored routes with seeded cover. Hold A/B for **4 seconds** to capture a relay. Mixed presence freezes capture; enemies can reclaim facilities. Allied relays produce energy and salvage, creating a choice between core defense, flank pressure and resources.

Choose **Orbital Strike, Field Repair or EMP Suppression** before deployment. At **60 energy**, press **C** or tap the HUD to call support after a 1.1-second warning. Strike damages enemies and breaks ordinary brick cover; Repair restores allied armor and towers with a brief player shield; EMP freezes all enemies and cancels ability windups. The new hangar, graphite briefing screen, amber commands, radar and relay markers make those decisions visible. The other four modes retain their own rules.

![v3.0 relay ownership and orbital strike warning](docs/media/en/frontline.png)

Firepower/Control/Survival upgrade routes, synergy previews, **T repair / Y overdrive**, enemy warnings and battle reports remain. See the [research and design record](docs/REDESIGN_v3.0.md) and [verification record](docs/VERIFICATION_v3.0.md).

Each run starts with 3 salvage, capped at 12; normal kills grant 1 and bosses grant 3. Repair costs 3 and restores half maximum tower health, including destroyed towers. Overdrive costs 5 and runs tower attack/repair cooldowns at 1.6× speed for 10 seconds. Co-op shares salvage and either player's proximity enables support.

The engine retains its 60Hz fixed simulation, independent battle random stream, spatial queries and theme prewarming. A bounded flow cache supports multiple relay targets. Performance graphics affects decoration only. In this release's fixed Chrome scenes, median rendering was about 0.9ms across four themes, with P95 at 1.2–1.6ms. These CPU call timings are not device frame-rate claims. See the [raw measurements](docs/benchmarks/v3.0-chrome.json).

The open loadout console, 25 visible upgrades, 12 physical loot types and theme-specific towers remain. Automatic themes rotate every 45 seconds of active play while preserving core counters, tower health, damaged walls and battle progress. Non-core modes have no core fortifications.

Directional sparks, explosions, layered audio and proportional phone fitting remain. All artwork is locally rendered Canvas geometry; no online asset service is required to play.

**Nano Siphon, Berserk Engine, Iron Fortress, Field Repair and Arc Chain** remain enemy loot: normal enemies drop a buff at 22%, heavy enemies at 40%, bosses at 100%. Repeats upgrade to level 3, all five can coexist, and co-op inventories are independent. Buffs persist through respawns and waves within the run, then reset on a new game. New tanks have 3 base HP.

Choose or rotate **12 battlefield themes**, including seven new cyberpunk, wasteland, rainforest, blizzard, Jurassic, platform-adventure and superhero-inspired settings. Each adds procedural scenery and weather; the last two use original tribute designs.

Music remains **Daybreak Parade** (96 BPM) in the menu and **Blue Sky Advance** (112 BPM) in combat. Click or press a key to enable audio. Music has its own toggle and volume; `M` mutes all audio. The default music volume is 40%; existing preferences are retained. Both tracks work offline.

## Start playing

### Windows portable build

1. Download `SteelFrontier-Windows-x64-Portable.zip` from the [v3.0.0 Release](https://github.com/HublotCheung/steel-frontier/releases/tag/v3.0.0).
2. **Extract the entire archive** to a writable directory, keeping the complete `SteelFrontier` folder.
3. Run `SteelFrontier.exe`, enter a commander name, select a paint scheme, difficulty and game mode, and deploy.

Supports Windows 10 / 11 x64. Node.js is not required to play. Settings, saves and records are stored in `SteelFrontierData` beside the executable; copy that folder too when moving the game. Do not copy only the EXE.

The release is unsigned, so Windows SmartScreen may show an unknown-publisher prompt. Verify the download source before running it. A `.sha256` file accompanies the ZIP; compare it with `Get-FileHash <path-to-zip> -Algorithm SHA256` in PowerShell.

### Browser version

**Play online: https://hublotcheung.github.io/steel-frontier/** — GitHub Pages serves the root of `main`.

To run locally:

```bash
git clone https://github.com/HublotCheung/steel-frontier.git
cd steel-frontier
python3 -m http.server 8000
```

Open **http://localhost:8000**. On Windows, use `py -m http.server 8000` if appropriate. Opening `index.html` directly is also possible, but a local HTTP server provides a stable origin for saves and leaderboard requests.

No npm installation or build is needed for the browser version. Use a recent Chrome, Edge, Firefox or Safari. Touch controls are available on mobile; landscape orientation is recommended.

### Optional leaderboard server

Solo play, local co-op, saves and local records work without a leaderboard connection. To host online scores:

```bash
cd server
npm install
cp .env.example .env     # Set IP_SALT before deploying to production
npm start
```

Open **http://localhost:8080/** to play and submit scores through the same server. See the [server deployment guide (中文)](server/README.md) for Docker, Render, Railway, Fly.io, VPS, Nginx, persistent storage, rate limits and security boundaries.

GitHub Pages hosts the static game, **not this backend**. For leaderboards on the Pages site, configure a deployed API URL in the leaderboard panel. Local co-op uses one device; there is no network multiplayer or online matchmaking. Ranked mode is played against AI and stores rank locally.

## How a battle unfolds

**Choose a mode, difficulty and vehicle → push lanes, score kills, attack goals or hold the zone → combine mecha and tactical abilities → review your result and rank.**

- Mode and difficulty are independent. Difficulty controls enemy strength, core rebuild charges and tower counts; the mode defines objectives, timers and victory conditions.
- In **Core Campaign**, each wave generates a new **24 × 24** battlefield. Brick walls, steel walls, water and trees shape your approach. Clear the wave, choose one of three upgrades, and keep pushing toward the enemy core.
- Team Battle, Ranked, Brawl Ball and Hot Zone Breakout use match objectives and timers, unlimited respawns, and no between-wave upgrade selection. Vehicle classes, active abilities, tactical abilities and mecha transformations remain available.
- Campaign enemies advance from three spawn lanes. Their AI attacks the player core, dodges, coordinates fire, uses abilities and transforms. Tanks move in four directions and fire along their facing direction; consecutive kills increase score multipliers.
- At the start of each campaign wave, the player core returns to its current maximum durability. Lives, weapon level and selected upgrades carry forward.
- A command tank appears every **5 waves**. Enemy numbers, speed and firing pressure increase as the campaign progresses.
- Losing a tank consumes a shared life and reduces the main weapon by one level. If lives run out without a Revive Protocol, the run ends.
- Both sides have **defensive towers**, with counts determined by difficulty. Towers automatically fire beams, can be destroyed, and reconstruct after 18 seconds.
- A destroyed player core automatically rebuilds while charges remain, accompanied by a golden shockwave, screen effects and a brief enemy freeze. Total destructions needed to exhaust a core equal its rebuild charges plus one.
- The enemy core sits at the top of the campaign battlefield. Break through its protective ring and exhaust its rebuilds to win.

![v3.0 rainforest campaign with tactical radar and relay facilities](docs/media/en/battle.png)

![v3.0 Primal Reserve with distinctive scenery and relay facilities](docs/media/en/theme-jurassic.png)

<details>
<summary><strong>View mecha gameplay, enemy forms, tactical abilities and additional modes</strong></summary>

![Five seconds of v3.0 co-op simulation with relay capture and command support](docs/media/en/gameplay.gif)

![Five enemy mecha forms: Crimson Blade, Swift, Artillery, Siege and Command Colossus](docs/media/en/enemy-mecha.png)

![Rail Missile synergy between Magnetic Field and homing missiles](docs/media/en/tactical.png)

![Airstrike targeting the enemy core](docs/media/en/air-support.png)

![Magma Factory with branching fissures, basalt columns, a crater and cooling hardware](docs/media/en/theme-volcano.png)

![v3.0 mushroom Brawl Ball: opposing goals, a central ball, themed towers and score display](docs/media/en/football.png)

![v3.0 hero Hot Zone: capture area, hold progress, tactical HUD and themed towers](docs/media/en/hot-zone.png)

![Upgrade routes and synergy preview](docs/media/en/upgrade-routes.png)

All media shows **v3.0.0**. Chinese and English images render the same scene state. Each language includes **33 PNGs and a five-second silent GIF**, covering three sectors, relays/support, twelve themes and the existing modes. Sector and theme captures retain the generated map. Mechanic demonstrations set positions, resources, ownership and report statistics and open a small inspection area. The tower comparison uses actual game drawing functions. These are staged runtime demonstrations; see the [bilingual media index](docs/media/README.md).

</details>

## Interface and visual design

- The current interface uses a graphite briefing screen and amber command HUD with radar, relay and support status. Battlefields retain distinctive landmarks and textured cover. Faction outlines, controls and display settings are customizable.
- The desktop menu combines a two-column loadout with a full-width mode selector. Mobile uses a scrolling single column and prompts portrait users to rotate when entering battle.
- The HUD, pause menu, upgrade cards, results, codex, leaderboards, feedback and startup screen share typography, spacing and button styles.
- **Hublot Cheung** attribution appears across the interface, battlefield, HUD, loading and results screens, documentation, source headers and package metadata. Preserve these notices.

## Languages and sharing · v2.5.0

### Ten languages

Use the **Language** selector at the upper right of the main menu. Your choice is stored in `sf.lang.v1` and restored on the next visit; the first visit detects the browser language.

| Language | Code | Notes |
| --- | --- | --- |
| Simplified Chinese · 简体中文 | `zh-CN` | Source language |
| Traditional Chinese · 繁體中文 | `zh-TW` | Traditional characters and Taiwan terminology |
| Cantonese · 粵語 | `yue` | Traditional characters with Cantonese wording |
| English | `en` | English interface and descriptions |
| Japanese · 日本語 | `ja` | Japanese interface and descriptions |
| Korean · 한국어 | `ko` | Korean interface and descriptions |
| French · Français | `fr` | French interface and descriptions |
| Russian · Русский | `ru` | Russian interface and descriptions |
| Spanish · Español | `es` | Spanish interface and descriptions |
| Arabic · العربية | `ar` | Right-to-left layout and text direction |

- Menus, modes, difficulties, classes, abilities, upgrades, combos, HUD text, results, leaderboards, feedback and sharing use a common `tr()` layer covering both Canvas text and DOM content.
- Chinese source strings act as translation keys. `i18n-data.js` contains the dictionaries, character mappings and dynamic text templates.
- Arabic sets `dir="rtl"` and mirrors relevant panels, form alignment and button rows; Canvas text also uses RTL direction.
- When an exact entry is missing, non-Chinese languages attempt phrase translation and English fallback. Uncovered text may still retain its source wording. Translation corrections are welcome; see [CONTRIBUTING.md (中文)](CONTRIBUTING.md).

### Share the game or your result

The main menu's **Share** button and the results screen's sharing action open a panel with:

- **Copy link:** copy `https://hublotcheung.github.io/steel-frontier/`.
- **System sharing:** use the Web Share API where available, with link-copy fallback.
- **QR code:** generate a scannable game link and download it as PNG.
- **Scorecard:** generate a **1200 × 630** image containing mode, difficulty, score, wave, accuracy, QR code and attribution. Share the image through supported system sharing, or download a PNG.
- Links to the **GitHub repository**, **Releases** and **contribution guide**.

The game link opens the GitHub Pages browser version.

## Core systems

### Save and resume

- The game autosaves every **10 seconds**, and also saves on pause, wave-clear transitions, backgrounding and before closing.
- Use **Save and Exit** in the pause menu. The main menu offers **Continue**, showing the saved difficulty, mode, wave and time.
- Resume your wave, positions, upgrades, core state, remaining mecha time, tactical cooldowns and battlefield state. Saving during upgrade selection resumes at the three-card choice.
- Saves use `sf.save.v2`. Older v2.1 saves can be loaded with missing tactical, mecha-duration and AI formation fields filled in.
- Temporary missiles, bombs and airstrike markers are not serialized.
- A failed run or explicitly abandoning the run clears its save.

### Local co-op · up to two players

| Player | Movement | Fire | Active ability | Transform | Tactical ability |
| --- | --- | --- | --- | --- | --- |
| P1 | `W A S D` | `Space` | `Q` | `R` | `E` |
| P2 | Arrow keys | `Enter` / numpad `Enter` | `/` | `.` | `,` |

- Players share lives, weapon level, upgrades, ability upgrades, Revive Protocol, player-core rebuild charges and score.
- Each player can choose a different vehicle class. P1 uses the selected paint; P2 uses the amber paint, with `P1` / `P2` labels and distinct shield rings.
- The first nearby player collects a pickup. Its effect is shared or applies to that player, depending on the pickup.
- If one player is destroyed while the teammate is alive and shared lives remain, the battle continues and the destroyed player respawns.
- Co-op campaign scores have a separate leaderboard category.

### 3v3 tactical squad (Team Battle / Ranked / Brawl Ball / Hot Zone Breakout)

- The four match modes are **3v3**: solo play adds two AI wingmen, local co-op adds one. Core Campaign remains solo/co-op without wingmen.
- Wingmen automatically fill the classes missing from your squad. For example, an Assault player is joined by an Engineer and an Amphibious wingman.
- Each wingman has independent health, spawn shield, fire cooldown and a **4.5-second rebuild**, and does not consume player lives. Engineer wingmen periodically deploy sentries; Amphibious wingmen can cross water.
- Wingman AI follows the mode objective: hunt enemies in Team Battle/Ranked, contest the ball in Brawl Ball, and hold the center in Hot Zone Breakout. They fire to clear bricks when blocked.
- In Team Battle/Ranked, wingman kills count toward your 20-kill target and destroyed wingmen grant the enemy one kill. Tower last-hits do not count.
- The HUD shows `SQUAD 2/2`, wingman callsigns, kills and rebuild timers; wingmen have health bars on the field, and the kill feed reports eliminations, deaths and rebuilds.
- Enemy AI and hostile towers now target wingmen as well. Easy is 3v2, Normal 3v3, Hard 3v4 and Hell 3v5.

### Controls and display settings

- The main menu's **Controls & Display** panel configures:
  - Touch scheme: Auto / virtual joystick / D-Pad.
  - Independent icon sizes from 70% to 130%, adjusted inside the custom layout editor.
  - Default layout: abilities on the right, abilities on the left, or fully custom.
  - **Custom button positions and sizes**: select move, fire, active, mecha or tactical by clicking its icon or using the selector, drag to reposition, and use the editor's top slider to resize only that icon.
  - Save applies positions and sizes together. Cancel discards the draft; Reset also requires Save to take effect. Existing global size settings initialize each button's size.
- Touch button positions, sizes and hit areas all come from one `sf.controls.v1` profile, preserved on the same device and browser origin after a restart. Settings do not sync across devices.
- Mobile layouts use `dvh` and safe-area insets so the battlefield, HUD and buttons scale with the screen. Portrait orientation prompts a rotation.
- Display size presets: Auto / Compact 82% / Comfort 92% / Full 100%. Fullscreen is a separate toggle.
- The Windows desktop build additionally supports 1024×758, 1180×860, 1360×1006 window sizes and a fullscreen toggle. The window size is stored in `SteelFrontierData/window-state.json` and restored on the next launch.
- Browsers cannot resize the system window, so they expose display size and fullscreen only; desktop window options are hidden automatically.

### Core rebuild charges

Player and enemy cores start with the same number of charges:

| Difficulty | Initial charges per core | Total destructions required |
| --- | ---: | ---: |
| Easy | 3 | 4 |
| Normal | 4 | 5 |
| Hard | 5 | 6 |
| Hell | 6 | 7 |

When the **player core** reaches zero durability, a charge restores it to 1 durability, reconstructs its brick ring, repairs friendly defensive towers, clears enemy bullets and freezes enemies for 1.4 seconds, with golden reconstruction effects. Destruction after charges are exhausted ends the campaign.

The rare **Backup Core Protocol** upgrade adds a player-core rebuild charge, capped at 8 remaining charges. Co-op grants **both cores one extra initial charge**. The HUD displays remaining rebuilds and destruction progress.

### Opposing cores and mode boundaries

- Only **Core Campaign** has the bottom player core, top enemy core and their brick rings. The four match modes remove both cores and rings.
- Player attacks can break the enemy ring and damage the enemy core; enemy attacks target the player side. Each side's own ring is protected from its friendly attacks and dashes.
- An **enemy-core** rebuild consumes a charge, restores 60% durability, rebuilds its ring, repairs enemy towers and grants 1.7 seconds of invulnerability.
- Exhausting the enemy core's total destruction count wins the campaign and awards 5,000 extra points.
- Enemy-core durability is **14 / 18 / 22 / 26** on Easy / Normal / Hard / Hell.
- Core progression is included in saves and supported by the campaign's wave and result systems.

### Defensive towers

- Each side receives **1 / 2 / 3 / 4** towers on Easy / Normal / Hard / Hell, with identical counts and types for both sides.
- Towers come in four types, unlocked in order:
  - **Gatling:** range 138, 1.55-second interval, 1 damage, 8 durability.
  - **Frost:** range 128, 1.9-second interval, no damage; freezes enemies and slows players/wingmen, 7 durability.
  - **Cannon:** range 168, 2.9-second interval, 2 splash damage in a 30-radius area, 9 durability.
  - **Repair:** range 120, 3.4-second interval; repairs nearby friendly towers or grants nearby allies a shield, 8 durability.
- Beams are blocked by brick walls, steel walls and cores. Destroyed towers automatically reconstruct after **18 seconds**.
- Friendly towers target enemies; hostile towers target players and wingmen.
- Tower kills do **not** advance the 20-kill target in Team Battle or Ranked, although towers still provide fire support and some score. Wingman kills do count.
- In campaign mode, a core rebuild repairs that side's towers, and new waves regenerate both sides' towers with the map. Match-mode towers reconstruct independently. Tower types and durability are included in saves.

### Faction outlines and armor

- Tank outlines identify factions at a glance: **cyan = your tank, green = AI wingman, red = enemy**; mecha keep a matching faction ring.
- In v2.11 new tanks have **3 base HP** in all five modes. Loot buffs do not increase the health cap. Nonlethal hits grant 0.65 seconds of invulnerability.
- Campaign lives and Revive Protocol apply once tank HP reaches zero. Match modes retain timed respawns. Buff healing restores only tank HP, not reserve lives or core durability.

### Five game modes

All modes support classes, active and tactical abilities, humanoid mecha, local co-op and autosaving. The four match modes add a 3v3 AI squad; Campaign additionally has wave-clear upgrades, opposing cores and online score submission.

| Mode | Objective | Time limit | Respawns / line-up | Notes |
| --- | --- | --- | --- | --- |
| **Core Campaign** | Exhaust enemy-core rebuilds while protecting your core | None | Shared lives and Revive Protocol | Three upgrade choices after clearing a wave; the only online-leaderboard mode |
| **Team Battle** | Reach **20 kills** first | 4 minutes | Unlimited respawns after 2.2 seconds; 3-player squad vs 2–5 enemies | At timeout, kills decide the result; draws are possible; wingman kills count, tower kills do not |
| **Ranked** | Team Battle rules with rank points | 4 minutes | Unlimited respawns; 3-player squad vs one more enemy than Team Battle | Win +22 RP, loss −14 RP, draw ±0; rank saved locally |
| **Brawl Ball** | Push the ball into the enemy goal **twice** | 3 minutes | Unlimited respawns; 3-player squad; kickoff resets after a goal | Tanks, wingmen and shells can move the ball; own goals award the opponent a point |
| **Hot Zone Breakout** | Hold the center for **45 seconds**, or lead in hold time at timeout | 4 minutes | Unlimited respawns; 3-player squad; cleared 7 × 7 central zone | Contested occupancy pauses hold-time accumulation; wingmen can help capture |

**Rank tiers:** Bronze (0 RP), Silver (100), Gold (200), Platinum (300), Diamond (400) and Master (500). The first five tiers have III / II / I subdivisions. `sf.rank.v1` stores rank locally; the menu and Ranked HUD show tier and RP, and results show the before/after rank and point change.

### Vehicle classes, mecha and tactical abilities

Choose P1 and P2 classes independently in the main menu. Each class has an active ability, a tactical ability and a temporary mecha transformation. The HUD shows their cooldowns or remaining time, and mecha have overhead duration indicators.

| Class | Passive | Active ability (`Q` / `/`) | Tactical ability (`E` / `,`) | Mecha (`R` / `.`) |
| --- | --- | --- | --- | --- | --- |
| **Assault** | +6% movement speed | **Plasma Dash:** dash through bricks and damage enemies along the path | **Missile Nest:** lock onto enemies or the enemy core and launch homing missiles | **Tiger Mecha:** 38s cooldown / 8s duration; twin heavy guns, shoulder weapons, arm blades, speed and piercing |
| **Engineer** | +3s sentry duration, −10% skill cooldown | **Deploy Sentry:** place an auto-targeting sentry, base duration 15s | **Magnetic Field:** slow and pull enemies while disrupting hostile bullets | **Fortress Mecha:** 40s cooldown / 9s duration; shields, secondary guns, a shield arm and front-facing steel-wall construction |
| **Amphibious** | Always able to cross water | **Phase Submerge:** cross steel and water with increased speed for 5s | **Airstrike:** mark an enemy cluster or the enemy core and drop six bombs | **Abyss Mecha:** 40s cooldown / 8s duration; torpedoes, tidal attacks, fins and sustained submerging |

- Transformations are **temporary ultimates**, not permanent vehicle swaps. Ultimate Capacitor adds 1.5 seconds per upgrade; the normal duration is 8–9 seconds.
- Each class has a distinct mecha frame, shoulder armament and arm blades, shield or fins. v2.7 adds a V-shaped crest, faceplate, chest V-stripe, shoulder faction lamps, knee guards, energy wings, faction rings and a more humanoid silhouette inspired by cartoon Transformers.
- Active, tactical and transformation cooldowns are separate. Respawning resets ability cooldown state, but transformation remains subject to its cooldown rules.
- Class/upgrade combinations include Engineer + freezing shells for **Frost Sentry**, Assault + Reactive Spikes for **Shock Charge**, and Amphibious + Wingman Drone for **Submerged Swarm**.
- Active abilities used while transformed trigger **Flame Dash**, **Twin Sentry** or **Abyss Tide**. Tactical abilities used while transformed trigger **Tiger Roar Missile**, **Magnetic Storm Bulwark** or **Abyss Airstrike**.
- The five enemy classes can also transform at low durability into **Crimson Blade**, **Swift**, **Artillery**, **Siege** or **Command Colossus** forms for 6.5–10 seconds. See the codex's tactical section for details.

### Core assault and enemy AI

- Campaign enemies prioritize the player core, using three-lane flow-field routing, clearing blocking bricks and advancing into firing positions.
- AI objectives change with mode: hunt players and wingmen in Team Battle / Ranked, contest the ball in Brawl Ball, and occupy the center in Hot Zone Breakout.
- Higher difficulties increase reactions, predictive shooting, bullet dodging, coordinated fire and player-hunting behavior. Easy reacts more slowly and dodges less.
- Enemy classes use their own abilities: charging, overdrive, aimed volleys, support shields, reinforcements and team speed boosts. Abilities and transformations have separate cooldowns.
- Scouts flank, gunners maintain firing distance, heavy units shield the front line and nearby allies, command units summon reinforcements and provide buffs, and grunts maintain pressure.
- Enemies near their core can fall back and focus players who threaten it. Push, support and flanking roles spread pressure across three lanes.
- Core reconstruction and player respawns keep the campaign focused on repeated exchanges between offense and defense.

### Revive Protocol

From wave 3 onward, a rare pickup can grant one revival. When shared lives run out, it is consumed to restore one life and reconstruct all destroyed players. The one-charge inventory limit, per-wave drop limit, post-use wave cooldown and eligible-drop pity rules still apply.

### Upgrades and synergies

Campaign wave clears offer three cards; select one. v2.5.0 has **25 upgrades** covering firepower, survival, mobility, pickups, drones, elemental effects, retaliation, cooldowns and transformation duration. Additions introduced during the v2 series include:

- **Wingman Drone:** automatically attacks nearby enemies; combines with extra barrels for Swarm Tactics.
- **Reactive Spikes:** retaliates with an explosion when armor absorbs damage.
- **Execution Protocol:** increases damage against low-health enemies.
- **Battlefield Recovery:** repairs the core after a number of kills.
- **Cryo Field:** slows nearby enemies.
- **Last Stand:** increases damage while the player core has only 1 durability.
- **Arc Shell:** can chain electrical damage on a hit.
- **Tactical Overclock:** reduces ability and transformation cooldowns by 12%.
- **Ultimate Capacitor:** extends transformation duration by 1.5 seconds.

Meeting the requirements automatically activates **7 upgrade combos**: Bullet Storm, Icefire Verdict, Armor Counter, Rail Piercing, Phoenix Core, Greedy Magnetic Field and Swarm Tactics.

There are another **12 ability/tactical synergies**:

- **Mecha:** Flame Dash, Twin Sentry, Abyss Tide, Tiger Roar Missile, Magnetic Storm Bulwark, Abyss Airstrike.
- **Class + upgrade:** Frost Sentry, Shock Charge, Submerged Swarm.
- **Combined tactics:** Rail Missile (missiles + magnetic field), Gravity Strike (airstrike + magnetic field), Saturation Strike (missiles + airstrike).

The main menu's upgrade codex groups upgrades, combos and tactical abilities. Active synergies appear in the HUD and pause summary.

### Four difficulty levels

| Difficulty | Starting lives | Player-core durability | Initial rebuilds per core | Towers per side | Enemy-core durability | Score multiplier | AI behavior |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Easy | 5 | 3 | 3 | 1 | 14 | ×0.8 | Fewer enemies, slower reactions, less dodging and hunting |
| Normal | 3 | 2 | 4 | 2 | 18 | ×1.0 | Basic lane coordination, focused fire and abilities |
| Hard | 2 | 2 | 5 | 3 | 22 | ×1.25 | More dodging, predictive fire and defensive reactions |
| Hell | 1 | 1 | 6 | 4 | 26 | ×1.6 | Strong coordination, high precision and sustained core pressure |

Local co-op adds one initial rebuild to each core. Local best score and wave are stored separately by difficulty; rank is stored independently. Tower counts are equal for both sides.

### Enemies, pickups and themes

- **Five enemy classes:** grunts, scouts, gunners, heavy tanks and command tanks. Command tanks appear every fifth campaign wave.
- **Enemy forms and abilities:** charges, overdrive, lock-on volleys, shielding and reinforcement calls, with the five temporary mecha forms described above.
- **Seven pickups:** weapon upgrade, energy shield, orbital bombardment, extra life, time freeze, core repair and Revive Protocol.
- **Twelve themes**, rotating or fixed: Industrial Ruins, Red Sand Oilfield, Frostline, Magma Factory, Neon City, Cyber District, Afterfall, Tropical Rainforest, Arctic Storm, Primal Reserve, Mushroom Circuit and Aegis Initiative.
- Themes change colors, brick/steel/water/tree materials, environmental details, weather particles and map-generation weights.

### Online leaderboards

- Browse server-submitted scores from the main menu, filtered by difficulty and solo/co-op.
- Submit a score after a **Core Campaign** result to see its rank. The four match modes hide the upload action; Ranked updates local RP instead.
- Enter the backend URL in the leaderboard panel, or use the bundled server's same-origin hosting.
- An empty database shows that no scores are available; the game does not populate it with fabricated bot results.
- See [server/README.md (中文)](server/README.md) for validation, CORS, IP hashing, rate limiting and deployment limitations.

## Controls

| Action | Keyboard / interface |
| --- | --- |
| P1 movement | `W A S D` |
| P1 fire | Hold `Space` |
| P2 movement in co-op | Arrow keys |
| P2 fire in co-op | `Enter` / numpad `Enter` |
| Start from the menu | `Enter` / deploy button |
| Pause / resume | `P` / `Esc`, or HUD button |
| Mute | `M`, or HUD button |
| Fullscreen | `F`, or HUD button; browser support applies |
| P1 active / transform / tactical | `Q` / `R` / `E` |
| P2 active / transform / tactical | `/` / `.` / `,` |
| Select an upgrade | `1` / `2` / `3`, or click a card |

**Touch:** choose Auto, virtual joystick or D-Pad in **Controls & Display**, then drag on the movement zone to move and hold the fire button or right half to shoot. Ability, mecha and tactical buttons can be resized and repositioned. Mobile controls support solo play only. Rotate to landscape for the full battlefield and HUD.

The mouse operates menus, cards and HUD buttons; it does not aim the tank. Switching windows or backgrounding the page automatically pauses and saves.

## Local data

- Browser `localStorage` holds commander name, paint, difficulty, game mode (`sf.gamemode`), solo/co-op selection, mute state, language (`sf.lang.v1`), difficulty records, rank (`sf.rank.v1`), the current save (`sf.save.v2`) and leaderboard URL (`sf.apiBase`).
- Saves include the mode, map and brick durability, both cores and destruction counts, towers, classes, cooldowns, transformations, sentries, positions, enemy forms, wave queue, match scores/timers, ball/zone state, upgrades and combo progress.
- Temporary particles and projectiles are not saved.
- The desktop version keeps data in `SteelFrontierData` beside the EXE, so the game directory must be writable.
- Changing browser or origin, or clearing site data, affects local records, rank and saves.

## Build from source

Edit the relevant `src/` module, `styles/` stylesheet or the page structure in `index.html`. Base translations live in `i18n-data.js`, with additions in `src/i18n.js` and `src/faultline-i18n.js`; edit `vendor/qrcode.js` only when maintaining the QR dependency. Desktop builds require Node.js, npm and network access for dependencies and Electron. `build:app` combines modules in HTML order and copies the translation data and QR library.

```bash
cd desktop
npm install
npm run build:app    # Combine modules and minify HTML/CSS/JS
npm run build:win    # Build the Windows x64 application directory
```

Windows output is in `desktop/dist/win-unpacked/`, with `SteelFrontier.exe` as its entry point. See the [development guide (中文)](docs/DEVELOPMENT.md) for packaging and release procedures.

For the leaderboard backend:

```bash
cd server
npm install
npm test
npm start
```

## Repository structure

```text
steel-frontier/
├── index.html                 # Page structure and ordered script entry
├── src/                       # Engine, config, combat, rendering, saves and UI
├── styles/game.css            # Responsive interface styles
├── i18n-data.js               # Ten-language dictionaries, templates and RTL metadata
├── vendor/qrcode.js           # qrcode-generator 1.4.4 (MIT), used for sharing
├── desktop/                   # Electron wrapper and build scripts
├── server/                    # Express + SQLite backend, tests and deployment docs
├── docs/                      # Gameplay/development guides and media
├── release/                   # Release checksums; ZIP files are not tracked in Git
├── .github/                   # Issue and PR templates
├── README.md                  # Chinese project overview
├── README.en.md               # English project overview
├── CHANGELOG.md
├── CONTRIBUTING.md
├── EULA.md                    # End-user license agreement
└── LICENSE.txt                # PolyForm Noncommercial 1.0.0
```

## Roadmap

These are maintenance directions and evaluation items, not already-delivered features:

- **v2.7.x:** control-scheme and display feedback, tower-type balance, mecha readability and community contributions.
- **v2.4.x follow-up:** UI readability, mobile landscape usability, attribution/license presentation, tower and mode balance.
- **Steam preparation:** store assets, evaluation of achievements and cloud saves, controller/local-co-op validation and Windows signing.
- The game is **not currently on Steam**, and there is no available Steam store page. Release notes and issues will record future progress.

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
