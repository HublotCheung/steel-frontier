# 钢铁前线 v7.0 · 机甲边境

**跨越天险，展开机甲，攻破最后的核心。** 多人坦克对抗 × 塔防 × Roguelite。

[在线游玩](https://hublotcheung.github.io/steel-frontier/) · [下载 v7.0.0](https://github.com/HublotCheung/steel-frontier/releases/tag/v7.0.0) · [完整玩法](docs/UNITED_FRONT.md) · [English](README.en.md)

![机甲边境整备首页](docs/media/v7/menu.png)

先选择单人、同屏或联机，再整备座驾与支援。右上角分享、音乐、音量与控制设置集中排列；首页展示本机段位的动态徽章。同屏 P2 可选择独立座驾和支援，展示两辆坦克。

七个主题每局重新随机生成连续河岸、岩障、植被和曲线路径。地图没有可见地形网格；水与熔岩无法直接驶入。找到固定桥梁、摧毁堤坝形成通道，或使用底盘的独特技能。

| 座驾 | 地形技能 | 12 秒人形机甲 |
|---|---|---|
| 破城者 | 爆破岩障、铺设通道 | 泰坦：重炮、40% 减伤 |
| 筑垒师 | 永久架桥 | 工匠：电弧、每秒修复 |
| 游隼 | 飞跃并寻找安全落点 | 天隼：高射速、高机动 |

**摧毁敌方核心是唯一胜利条件。** 双方各有 5000 耐久核心；击破任一护盾塔即可攻击敌方核心。己方炮火不伤己方核心，敌对炮弹会对撞抵消。击杀、占领中继、讨伐 Boss 带来经济、支援和装备，不直接结束对局。普通攻城与本机排位采用同一套规则。

![自然战场](docs/media/v7/jurassic.png)

33 件装备分为火力、生存、工程三条分支，每件最高 **LV5**。12 件通用装备与每主题 3 件特色装备组成该局装备池；分支累计 6/12 级获得额外被动。每三轮出现 Boss，必掉三件史诗或两史诗加一传说；精英有 65% 概率掉 1–2 件史诗/传说；普通敌方坦克有 12% 概率掉稀有。靠近己队战利品拾取，满级重复转为零件。

- 单人训练：1 真人 + 3 AI，默认自动攻击，保留较温和 AI。
- 同屏对战：2 真人敌对 + 2 AI，支持键盘及两个手柄。
- 联机房间：2–4 真人，空位 AI；房主权威、PeerJS 信令与 WebRTC。

默认 P1：`WASD` 移动、`Space` 开火、`Q` 地形技能、`X` 机甲、`E` 建造、`R` 切塔、`C` 支援、`V` 自动攻击。P2：方向键、`Enter`、`/`、单引号、`.`、`,`、`;`、反斜线。战斗按键可以重映射；`P/Esc` 离线暂停。手柄支持浏览器标准布局，提供按钮重映射、轴选择与死区设置。触控摇杆和技能键可拖动、更改尺寸并保存。

开局整备 10 秒、战斗 75 秒、轮间整备 5 秒，持续至核心被摧毁。自动离线存档使用 `sf.siege.save.v7`；旧存档保留但不兼容新地图规则。积分 `sf.rank.v1` 保留，排位为本机记录，不是服务器认证竞技排名。

浏览器运行：项目根目录执行 `python3 -m http.server 8000`。Windows 完整解压 Release ZIP，运行 `SteelFrontier.exe`，单人和同屏无需外网。

联机不支持中途加入、断线重入或主机迁移；受限网络可能需自建 TURN。手柄标准映射已设计覆盖 Xbox、Nintendo、PlayStation，但实体型号/驱动需实机确认。Windows 包为交叉构建，未执行 Windows 真机、实体手机或异地 NAT/TURN 验证。测试证据见 [v7 验收](docs/VERIFICATION_v7.0.md)。

[设计依据与参数](docs/MECH_FRONTIER.md) · [开发与测试](docs/DEVELOPMENT.md) · [版本记录](CHANGELOG.md) · [反馈](https://github.com/HublotCheung/steel-frontier/issues)

Designed & developed by **Hublot Cheung** · [PolyForm Noncommercial 1.0.0](LICENSE.txt) · [EULA](EULA.md)。仅限非商业用途。PeerJS 使用独立 MIT 许可。
