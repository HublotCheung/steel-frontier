# Steel Frontier v6.0 · Wild Frontiers

**Five rules. One front.** Human tank combat, tower defense and roguelite upgrades now share one battlefield and mechanical pixel art style.

[Play online](https://hublotcheung.github.io/steel-frontier/) · [Download v6.0.0](https://github.com/HublotCheung/steel-frontier/releases/tag/v6.0.0) · [简体中文](README.md)

**v6: an animated armory, seven procedural battlefields and destructible cover.** Select rule badges, chassis and support cards, then deploy from the bottom of the page. New seeds change terrain geometry every match; walls and explosive barrels can be destroyed. Cryo, Tesla and flame towers join the arsenal with themed foundations. Preparation takes 10 seconds initially and 5 seconds between rounds. A tactical sidebar shows minimap, armor, energy, upgrades and tower blueprints. Eco targets 30 FPS; High targets 60 FPS with richer textures and animated surfaces. Actual FPS is displayed. Gentler bots, default auto attack and v5 save compatibility are retained. Online players must all update to v6. [Verification](docs/VERIFICATION_v6.0.md)

![Wild Frontiers deployment](docs/media/v6/menu-en.png)

Amber deploys north, teal south. Three protected lanes connect the bases across Iron Foundry, Dune Outpost, Polar Rift, Primeval Wilds, Mushroom Works, Neon Rain and Dwarven Forge. Unique props, materials and terrain combinations distinguish the biomes. Sand, swamp and water slow tanks; ice accelerates and lava burns. Bridges are safe. All artwork is original procedural Canvas drawing; no assets from other games are used.

| Rule | Objective |
|---|---|
| Core siege | Merges the original core campaign and Ironclash; destroy the enemy core or finish with more core HP |
| Team elimination | First to 20 enemy tank eliminations; structures and neutral raiders do not count |
| Tactical ranked | Elimination rules; local rating +22 / −14, not server-certified ranked play |
| Armored football | Push or shoot the ball into the opposing north/south goal; first to two goals |
| Relay control | Hold the central relay for 45 seconds total; contested control freezes |

All rules share **2v2, six build/combat rounds, six upgradeable tower types, twelve draft upgrades, shared parts and energy**. Assault tanks have more health; engineers build for 20% less; scouts move faster. Strike, repair and EMP support cost 60 energy and resolve after a 1.1-second warning. Holding the relay accelerates energy generation. Non-siege bases are protected.

![Primeval battlefield](docs/media/v6/jurassic.png)

Solo training uses one human and three bots. Local versus uses two rival humans on one keyboard plus two bots. Online rooms support two to four humans with AI filling empty slots. The host selects the rule and theme; guests bring their chosen chassis and support.

Networking uses public PeerJS signaling and host-authoritative WebRTC. Restricted networks may require a custom TURN service. Disconnected guests become AI; host departure ends the match. No host migration, reconnect or mid-match joining.

P1 / online: WASD move, Space fire, Q dash, E build/upgrade/repair, R tower type, C support, 1–3 draft. Local P2: arrows, Enter, `/`, `.`, `,`, `;`, 7–9. P / Esc pauses offline games. Landscape is recommended on touch devices.

**Offline saving is included**: autosave every ten seconds and on pause, exit or visibility change; continue from deployment. `sf.siege.save.v5` preserves the simulation, RNG and upgrades. Old `sf.save.v2` saves remain untouched and require an older version. Existing `sf.rank.v1` rating is retained; each match can settle only once. There is one runtime entry; the old engine is no longer loaded.

Full Chinese and English interface. Serve sources with `python3 -m http.server 8000`; no npm build is needed for browser play. For Windows, extract the complete Release ZIP and run `SteelFrontier.exe`. Solo and local versus need no external connection.

Test coverage: 35 rule/theme combinations, real dual-player controls, four-browser WebRTC, emulated mobile touch, 700 generated maps, deterministic saves and the offline build. Windows is cross-built on macOS. **Physical Windows/mobile devices and cross-network NAT/TURN remain untested.** See [verification](docs/VERIFICATION_v6.0.md).

[Rules (中文)](docs/UNITED_FRONT.md) · [Development](docs/DEVELOPMENT.md) · [Changelog](CHANGELOG.md) · [v4 archive](https://github.com/HublotCheung/steel-frontier/tree/v4.0.0) · [Issues](https://github.com/HublotCheung/steel-frontier/issues)

Designed & developed by **Hublot Cheung** · [PolyForm Noncommercial 1.0.0](LICENSE.txt) · [EULA](EULA.md). Noncommercial use only. PeerJS is separately MIT-licensed.
