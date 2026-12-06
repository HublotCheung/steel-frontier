# 钢铁前线 v5.1 · 统一战线

**五种交锋，一条战线。** 多人坦克对抗、塔防与 Roguelite 共用同一个战场、成长系统和机械像素画风。

[在线游玩](https://hublotcheung.github.io/steel-frontier/) · [下载 v5.1.0](https://github.com/HublotCheung/steel-frontier/releases/tag/v5.1.0) · [完整玩法](docs/UNITED_FRONT.md) · [English](README.en.md)

**v5.1：AI 难度下调，真人默认自动攻击。** AI 反应延迟 0.65 秒、基础伤害 24 → 18、射击间隔 0.48 → 0.9 秒，并加入瞄准误差；推进、建造与中立袭击也放缓。AI 队友保留 90 零件、不消耗真人队伍支援。真人炮塔自动锁定 280 范围内无遮挡敌方坦克，不改变驾驶方向；手动开火优先。`V` / P2 `\` 或底栏按钮独立切换，设置与 v5 离线存档保留。联机所有人需使用 v5.1。[本版验证与测量](docs/VERIFICATION_v5.1.md)

![统一战线首页](docs/media/v5.1/menu.png)

金队在上、青队在下；三条纵向通路连接双方阵地。工业铸造厂、荒漠前哨、寒区基地沿用 v4 的低对比地面、抬高掩体、履带装甲、接触阴影与阵营标识。原创 Canvas 像素图形，不使用《合金弹头》的素材。

| 作战规则 | 胜负条件 |
|---|---|
| 核心攻城 | 原核心战役与装甲攻城合并；摧毁敌方核心，超时比较耐久 |
| 团队歼灭 | 先击毁 20 辆敌方坦克；建筑与中立机械不计人头 |
| 战术排位 | 团队歼灭规则；本机积分胜 +22 / 负 −14，非服务器认证排位 |
| 装甲足球 | 车体/炮弹推动球，攻入敌方上下球门；先得 2 分 |
| 占点突围 | 独占中央中继累计 45 秒；争夺时冻结计时 |

全模式共用 **2v2、六轮准备/交战、三类可升级防御塔、十二项随机改装、共享零件和能量**。三种座驾：突击型更耐打，工程型建造便宜 20%，侦察型更快。三种指挥支援：轨道打击、战地维护、电磁压制；60 能量、1.1 秒预警，独占中央中继加速充能。非攻城模式的后方基地受保护。

![上下阵地与工业战场](docs/media/v5/siege-foundry.png)

| 部署方式 | 真人与 AI |
|---|---|
| 单人训练 | 1 真人 + 3 AI |
| 同屏对战 | 2 真人敌对 + 2 AI，共用键盘 |
| 联机房间 | 2–4 真人，空位 AI；公共 PeerJS 信令与真实 WebRTC |

联机采用房主权威模拟，房主决定规则和主题，每人带入自己的座驾与支援。受限网络可能需要自建 TURN；房主离开结束对局，客端离开由 AI 接管。不支持中途加入、断线重入或主机迁移。

P1 / 联机：`WASD` 移动、`Space` 开火、`Q` 冲刺、`E` 建造/升级/维修、`R` 切塔、`C` 支援、`1–3` 改装。P2：方向键、`Enter`、`/`、`.`、`,`、`;`、`7–9`。离线 `P / Esc` 暂停；手机推荐横屏。

**离线存档已支持**：每 10 秒、暂停、退出和切后台保存，首页继续。新档使用 `sf.siege.save.v5`；原 `sf.save.v2` 不覆盖，旧战局可用旧版本继续。积分保留 `sf.rank.v1`，重复载入同一结算不会重复加分。新版只有一套入口，旧引擎不再加载。

中文/英文界面。浏览器源码无需 npm 构建：在项目根运行 `python3 -m http.server 8000`。Windows 完整解压 Release ZIP 后运行 `SteelFrontier.exe`；单人和同屏无需外网。

已验证 15 组规则/主题、双人真实输入、四浏览器 WebRTC、手机模拟触控、确定性存档及正式离线构建。Windows 包为 macOS 交叉构建；**未执行 Windows 真机、实体手机和异地 NAT/TURN 测试**。完整范围见 [验收记录](docs/VERIFICATION_v5.0.md)。

[实施设计](docs/UNIFICATION_v5.0.md) · [开发与测试](docs/DEVELOPMENT.md) · [版本记录](CHANGELOG.md) · [v4 历史版本](https://github.com/HublotCheung/steel-frontier/tree/v4.0.0) · [反馈](https://github.com/HublotCheung/steel-frontier/issues)

Designed & developed by **Hublot Cheung** · [PolyForm Noncommercial 1.0.0](LICENSE.txt) · [EULA](EULA.md)。仅限非商业用途。PeerJS 使用独立 MIT 许可。
