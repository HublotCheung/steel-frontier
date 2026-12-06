钢铁前线 · STEEL FRONTIER
v6.0.0 — 荒野战线 / Wild Frontiers · Windows x64 便携版

五种规则共用多人坦克对抗 + 塔防 + Roguelite：
核心攻城、团队歼灭、战术排位、装甲足球、占点突围。
敌我阵地上下分布，三条安全纵路；七大原创主题，每局随机地形。
两队各两辆坦克；单人 1 真人 + 3 AI，同屏 2 真人敌对 + 2 AI，联机 2–4 真人。
六轮准备/交战/随机改装；六类塔、三座驾、三指挥支援、十二改装。
新增冰霜、电弧、喷火塔；墙体和油桶可破坏，地表影响速度及耐久。
首轮 10 秒准备，轮间 5 秒准备，交战 45 秒。
动画卡片配置完成后，在页面底部选择单人、同屏或联机。
省电 30 FPS / 精细 60 FPS；右侧显示实际帧率、小地图、耐久和能量。
首页、战场、结算支持分享游戏、战绩或源码，欢迎非商业贡献。

开始游戏
1. 完整解压 ZIP，保留整个 SteelFrontier 文件夹。
2. 双击 SteelFrontier.exe；不要只复制 EXE。
3. Windows 10 / 11 x64，无需安装 Node.js。
4. 设置、存档和积分保存于程序旁 SteelFrontierData 目录。
5. 窗口大小可拖动调整并自动保存；F 全屏。

P1 / 联机：WASD 移动，SPACE 开火，Q 冲刺，E 建造升级维修，
R 切换塔，C 支援，1–3 选择改装。
同屏 P2：方向键，ENTER，斜线，句点，逗号，分号，7–9。
P / ESC 暂停离线游戏，M 静音。

默认自动攻击 280 范围内、无遮挡的敌方坦克，炮塔独立瞄准。
SPACE / ENTER 手动射击优先，沿车身方向，可攻击建筑或推动球。
V 切换 P1 自动攻击；反斜线键切换 P2；也可点底栏按钮。
AI 反应、火力、移动与建造节奏下调，中立袭击减缓。
AI 队友为真人保留至少 90 零件，不自动消耗真人队伍的支援能量。
v5.0 / v5.1 离线存档可直接继续，新字段自动补齐；联机需所有人更新至 v6。

离线每 10 秒、暂停、离开和切后台自动保存；首页继续。
新存档 sf.siege.save.v5，原 sf.save.v2 不覆盖，旧档需用旧版本继续。
战术排位仅为本机积分 +22 / −14，同屏计 P1；非服务器认证排位。
联机使用公共 PeerJS 信令和 WebRTC；受限网络可填自建 TURN。
房主离开终止比赛，客端离开由 AI 接管；不支持中途加入、重连或主机迁移。
单人/同屏无需外网，联机对局不保存。

本版只有一套统一入口；历史机甲、旧主题、旧榜单不再并行运行。
中英文界面。完整指南：
https://github.com/HublotCheung/steel-frontier/blob/main/docs/UNITED_FRONT.md
在线游玩：https://hublotcheung.github.io/steel-frontier/

Windows 包为 macOS 交叉构建，未执行 Windows 真机测试，未签名。
已验证正式合并包浏览器离线启动、四浏览器联机、ASAR 内容及 ZIP 完整性。

Designed & developed by Hublot Cheung
Copyright © 2026 Hublot Cheung. All rights reserved.
PolyForm Noncommercial 1.0.0 · 仅限非商业用途，严禁商业使用。
完整条款见 LICENSE.txt 与 EULA.md；Electron/Chromium/PeerJS 许可随包附带。
反馈：hublot_zhang@163.com
