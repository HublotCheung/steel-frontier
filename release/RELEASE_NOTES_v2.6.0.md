# Steel Frontier v2.6.0 — 3V3 战术小队

《钢铁前线》v2.6.0 将四种比赛模式升级为 3V3 小队作战：单人模式由 2 名 AI 僚机补齐，本地双人由 1 名补齐；核心战役仍保持单人/双人核心攻防。

## 本轮重点

- **3V3 编队**：团队战、排位赛、绿茵足球、占点突围加入 AI 僚机，按玩家职业自动补齐工程型 / 两栖型 / 突击型。
- **独立僚机**：每名僚机拥有生命、护盾、射击冷却与 4.5 秒重构；工程型部署哨戒塔，两栖型穿越水域，突击型射速更快。
- **模式化 AI**：团队战/排位赛寻敌交战，足球争抢足球，占点进入中心区域；被砖墙阻挡时会开火清路。
- **完整对抗接入**：敌方 AI、防御塔与炮弹会把僚机纳入目标；僚机击杀计入我方比分，阵亡给敌方 +1 击杀。
- **小队 HUD**：`SQUAD 2/2`、僚机编号、击杀数与重构倒计时；场内血条与右上角击杀信息流。
- **存档兼容**：对局存档新增 `allies`，旧 v2.2–v2.5 存档可继续读取。
- 修复对局 HUD 顶部 `BUILD 2.4` 陈旧标识，改为 `3V3 SQUAD · v2.6.0`。

## Windows x64 便携版

1. 下载并完整解压 `SteelFrontier-Windows-x64-Portable.zip`，保留整个 `SteelFrontier` 文件夹。
2. 双击 `SteelFrontier.exe`；无需安装 Node.js。
3. 设置、存档与纪录保存在程序旁的 `SteelFrontierData` 文件夹。

发布包未签名，Windows SmartScreen 可能提示未知发布者。可使用随附的 `.sha256` 文件核对 ZIP。

SHA-256：`8b43076a3eb8becec87eab02ec95e73e9374dcc839620490587ce5a668dc37b0  SteelFrontier-Windows-x64-Portable.zip`

## 在线游玩

https://hublotcheung.github.io/steel-frontier/

## 许可

PolyForm Noncommercial License 1.0.0 · 仅限非商业用途。版权归 Hublot Cheung 所有。
