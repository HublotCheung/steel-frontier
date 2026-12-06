# Steel Frontier v7.0 · Mech Frontier

Cross the wilds. Unfold your mech. Break the core.

[Play](https://hublotcheung.github.io/steel-frontier/) · [Download](https://github.com/HublotCheung/steel-frontier/releases/tag/v7.0.0) · [中文](README.md)

Original Canvas tank combat, tower defense and roguelite progression. Choose solo, local versus or a 2–4 player WebRTC room, then configure independent chassis and support loadouts.

Seven seeded biomes use organic riverbanks, irregular rocks and curved routes. Rivers and lava block ground vehicles. The Breaker breaches obstacles, the Architect builds permanent bridges and the Peregrine leaps to safe ground. Each transforms into a distinctive humanoid mech for 12 seconds.

Destroy the enemy 5000-HP core to win. Break either shield generator to expose it. Friendly fire never damages your own core. Opposing shells cancel on collision; allied shells do not. Kills and relay control provide progression rather than alternate victory conditions.

33 items: 12 common plus 3 per biome, every item capped at LV5. Fire, survival and engineering branches gain passive bonuses at 6/12 total levels. Bosses every third round guarantee exactly 3 epic items or 2 epic + 1 legendary. Elites have a 65% chance to drop 1–2 epic/legendary items; ordinary enemy tanks have a 12% rare-item chance.

Keyboard bindings, Gamepad buttons/axes/deadzone and touch button/joystick placement and size are configurable. Xbox, Nintendo and PlayStation controllers use browser-standard physical mappings; nonstandard mappings can be configured. Hardware-specific compatibility has not been physically tested.

P1 defaults: WASD move, Space fire, Q traversal, X mech, E build, R tower, C support, V auto attack. P2: arrows, Enter, slash, quote, period, comma, semicolon, backslash. P/Esc pauses offline play.

10-second opening, 75-second combat rounds, 5-second intermissions, continuing until core destruction. Save format v7 preserves the new terrain, loot and mech state; older match saves are retained but not loaded. Local rating survives upgrades.

Run `python3 -m http.server 8000` in the project root. Windows: extract the complete portable ZIP and launch `SteelFrontier.exe`. Solo/local play works offline. Windows packages are cross-built, not Windows-device tested.

Host-authoritative WebRTC; restricted networks may need TURN. No mid-match join, host migration or reconnect. See [verification](docs/VERIFICATION_v7.0.md) and [design references](docs/MECH_FRONTIER.md).

© 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0 · Noncommercial use only.
