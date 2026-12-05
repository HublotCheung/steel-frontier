# v3.0.0 游戏素材 · Bilingual gallery

所有素材均由当前 v3.0.0 游戏运行时重新生成。每种语言 **33 张 PNG + 1 段五秒 GIF**，同一战局状态分别切换简体中文与英文；无后期文字覆盖。源代码与素材版权属于 **Hublot Cheung**，适用根目录 PolyForm Noncommercial 1.0.0 许可。

All assets were recaptured from v3.0.0. Each language contains **33 PNGs and one five-second GIF**, rendered from the same simulation state. Text is not replaced afterward. © 2026 Hublot Cheung; noncommercial use only.

## 实机截图 / Runtime screenshots

| 场景 / Scene | 简体中文 | English |
| --- | --- | --- |
| 首页 / Menu | [查看](zh-CN/menu.png) | [View](en/menu.png) |
| 中继与轨道支援 / Relays and orbital support | [查看](zh-CN/frontline.png) | [View](en/frontline.png) |
| 铸造厂 / Foundry | [查看](zh-CN/sector-0.png) | [View](en/sector-0.png) |
| 分流河道 / Spillway | [查看](zh-CN/sector-1.png) | [View](en/sector-1.png) |
| 堡垒街区 / Citadel | [查看](zh-CN/sector-2.png) | [View](en/sector-2.png) |
| 雨林战役 / Rainforest campaign | [查看](zh-CN/battle.png) | [View](en/battle.png) |
| 五种敌方机甲 / Five enemy forms | [查看](zh-CN/enemy-mecha.png) | [View](en/enemy-mecha.png) |
| 磁轨导弹联动 / Rail Missile synergy | [查看](zh-CN/tactical.png) | [View](en/tactical.png) |
| 空袭核心 / Airstrike on enemy core | [查看](zh-CN/air-support.png) | [View](en/air-support.png) |
| 命中与击毁 / Armor hit and destruction | [查看](zh-CN/combat-feedback.png) | [View](en/combat-feedback.png) |
| 蘑菇足球 / Mushroom Brawl Ball | [查看](zh-CN/football.png) | [View](en/football.png) |
| 英雄占点 / Hero Hot Zone | [查看](zh-CN/hot-zone.png) | [View](en/hot-zone.png) |
| 手机横屏 / Phone landscape | [查看](zh-CN/mobile-landscape.png) | [View](en/mobile-landscape.png) |
| 手机首页 / Phone menu | [查看](zh-CN/mobile-menu.png) | [View](en/mobile-menu.png) |
| 手机配置 / Phone configuration | [查看](zh-CN/mobile-menu-config.png) | [View](en/mobile-menu-config.png) |
| 塔身对照 / Tower comparison | [查看](zh-CN/tower-skins.png) | [View](en/tower-skins.png) |
| 技能前摇 / Enemy warning | [查看](zh-CN/enemy-warning.png) | [View](en/enemy-warning.png) |
| 零件支援 / Tower support | [查看](zh-CN/tower-support.png) | [View](en/tower-support.png) |
| 三路改装 / Upgrade routes | [查看](zh-CN/upgrade-routes.png) | [View](en/upgrade-routes.png) |
| 战后复盘 / Battle review | [查看](zh-CN/battle-review.png) | [View](en/battle-review.png) |
| 画质设置 / Graphics settings | [查看](zh-CN/graphics-settings.png) | [View](en/graphics-settings.png) |
| 五秒运行片段 / Five-second simulation | [播放](zh-CN/gameplay.gif) | [Play](en/gameplay.gif) |

## 十二主题 / Twelve environments

| 主题 / Theme | 简体中文 | English |
| --- | --- | --- |
| 工业废墟 / Industrial | [查看](zh-CN/theme-industrial.png) | [View](en/theme-industrial.png) |
| 赤沙油田 / Desert | [查看](zh-CN/theme-desert.png) | [View](en/theme-desert.png) |
| 极寒雪原 / Frostline | [查看](zh-CN/theme-snow.png) | [View](en/theme-snow.png) |
| 熔岩工厂 / Magma | [查看](zh-CN/theme-volcano.png) | [View](en/theme-volcano.png) |
| 霓虹都市 / Neon City | [查看](zh-CN/theme-neon.png) | [View](en/theme-neon.png) |
| 电子赛博 / Cyber District | [查看](zh-CN/theme-cyberpunk.png) | [View](en/theme-cyberpunk.png) |
| 末世废土 / Afterfall | [查看](zh-CN/theme-wasteland.png) | [View](en/theme-wasteland.png) |
| 热带雨林 / Emerald Canopy | [查看](zh-CN/theme-rainforest.png) | [View](en/theme-rainforest.png) |
| 极寒风暴 / Whiteout | [查看](zh-CN/theme-blizzard.png) | [View](en/theme-blizzard.png) |
| 侏罗纪遗境 / Primal Reserve | [查看](zh-CN/theme-jurassic.png) | [View](en/theme-jurassic.png) |
| 蘑菇跃境 / Mushroom Circuit | [查看](zh-CN/theme-mushroom.png) | [View](en/theme-mushroom.png) |
| 英雄集结 / Aegis Initiative | [查看](zh-CN/theme-heroes.png) | [View](en/theme-heroes.png) |

## 采集方式 / Capture method

v3.0 新增三张战区图，保留完整生成地图。中继/支援展示预设双方归属和能量，再调用真实支援函数；GIF 预设 A 点 80% 占领进度并放置玩家，通过模拟完成占领，在第 15 帧呼叫支援。不是未经干预的玩家录像。

The three sector captures preserve their generated maps. The relay/support scene sets ownership and energy, then invokes the actual command function. The GIF starts with A at 80% capture and a player on site, completes capture through simulation, and requests support at frame 15. It is a staged demonstration.

`desktop/scripts/capture-visual.cjs` 在 Chrome 中固定随机种子并停止自动帧循环。截图在暂停的战局上渲染，语言切换不推进模拟。十二主题截图保留生成地图，并将单位放在通过碰撞检查的通行区域。机制展示仅打开中央观察区，通过真实拾取、改装、机甲、战术和伤害函数设置展示状态。不是未干预的玩家战绩录像。

The capture script fixes both the run seed and cosmetic random seed and stops automatic animation frames. Switching languages does not advance the simulation. Theme screenshots retain the generated map and position units on collision-checked ground. Mechanic demonstrations open a central inspection area and invoke real pickup, upgrade, transformation, tactical and damage functions. The battle-review capture uses fixture statistics to demonstrate the report. These are staged demonstrations, not recordings of an unmodified player session.

塔身对照图直接调用游戏绘制函数拼排，不是完整战场截图。手机图使用 Chrome 390×844 / 844×390 视口模拟，未表示真实手机硬件测试。桌面截图 1440×1120；塔身图 1200×780。GIF 从同一段模拟每 100ms 采样一次，中英各 50 帧、800×592、无音轨；通过 `encode-media.py` 与 Pillow 缩放量化编码。

The tower sheet arranges actual game renderer output and is not a full battlefield capture. Phone images use simulated Chrome viewports, not physical phone hardware. Desktop captures are 1440×1120; the tower sheet is 1200×780. Each silent GIF contains 50 frames sampled every 100ms from the same simulation, resized to 800×592 and palette-encoded with Pillow.
