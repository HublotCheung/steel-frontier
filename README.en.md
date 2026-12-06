# Steel Frontier v5.1 · United Front

**Five rules. One front.** Human tank combat, tower defense and roguelite upgrades now share one battlefield and mechanical pixel art style.

[Play online](https://hublotcheung.github.io/steel-frontier/) · [Download v5.1.0](https://github.com/HublotCheung/steel-frontier/releases/tag/v5.1.0) · [简体中文](README.md)

**v5.1: gentler bots and human auto attack enabled by default.** Bots react after 0.65 seconds, deal 18 instead of 24 base damage, reload in 0.9 instead of 0.48 seconds and have aim spread. Movement, building and neutral raids are slower. Allied bots reserve 90 parts and leave support energy to humans. Your turret automatically attacks visible enemy tanks within 280 units without changing your driving direction. Manual fire overrides it; V / local P2 backslash or footer buttons toggle it independently. v5 saves remain compatible; every online player must update to v5.1. [Validation and measurements](docs/VERIFICATION_v5.1.md)

![United Front deployment](docs/media/v5/menu-en.png)

Amber deploys north, teal south. Three vertical lanes connect the bases across foundry, desert and frost themes. Quiet terrain, raised cover, armor, tracks, contact shadows and team markings follow v4's visual direction. All artwork is original procedural Canvas drawing; no *Metal Slug* assets are used.

| Rule | Objective |
|---|---|
| Core siege | Merges the original core campaign and Ironclash; destroy the enemy core or finish with more core HP |
| Team elimination | First to 20 enemy tank eliminations; structures and neutral raiders do not count |
| Tactical ranked | Elimination rules; local rating +22 / −14, not server-certified ranked play |
| Armored football | Push or shoot the ball into the opposing north/south goal; first to two goals |
| Relay control | Hold the central relay for 45 seconds total; contested control freezes |

All rules share **2v2, six build/combat rounds, three upgradeable tower types, twelve draft upgrades, shared parts and energy**. Assault tanks have more health; engineers build for 20% less; scouts move faster. Strike, repair and EMP support cost 60 energy and resolve after a 1.1-second warning. Holding the relay accelerates energy generation. Non-siege bases are protected.

![Foundry battlefield](docs/media/v5/siege-foundry.png)

Solo training uses one human and three bots. Local versus uses two rival humans on one keyboard plus two bots. Online rooms support two to four humans with AI filling empty slots. The host selects the rule and theme; guests bring their chosen chassis and support.

Networking uses public PeerJS signaling and host-authoritative WebRTC. Restricted networks may require a custom TURN service. Disconnected guests become AI; host departure ends the match. No host migration, reconnect or mid-match joining.

P1 / online: WASD move, Space fire, Q dash, E build/upgrade/repair, R tower type, C support, 1–3 draft. Local P2: arrows, Enter, `/`, `.`, `,`, `;`, 7–9. P / Esc pauses offline games. Landscape is recommended on touch devices.

**Offline saving is included**: autosave every ten seconds and on pause, exit or visibility change; continue from deployment. `sf.siege.save.v5` preserves the simulation, RNG and upgrades. Old `sf.save.v2` saves remain untouched and require an older version. Existing `sf.rank.v1` rating is retained; each match can settle only once. There is one runtime entry; the old engine is no longer loaded.

Full Chinese and English interface. Serve sources with `python3 -m http.server 8000`; no npm build is needed for browser play. For Windows, extract the complete Release ZIP and run `SteelFrontier.exe`. Solo and local versus need no external connection.

Validated: fifteen rule/theme combinations, real dual-player controls, four-browser WebRTC, emulated mobile touch, deterministic saves and the offline build. Windows is cross-built on macOS. **Physical Windows/mobile devices and cross-network NAT/TURN remain untested.** See [verification](docs/VERIFICATION_v5.0.md).

[Rules (中文)](docs/UNITED_FRONT.md) · [Development](docs/DEVELOPMENT.md) · [Changelog](CHANGELOG.md) · [v4 archive](https://github.com/HublotCheung/steel-frontier/tree/v4.0.0) · [Issues](https://github.com/HublotCheung/steel-frontier/issues)

Designed & developed by **Hublot Cheung** · [PolyForm Noncommercial 1.0.0](LICENSE.txt) · [EULA](EULA.md). Noncommercial use only. PeerJS is separately MIT-licensed.
