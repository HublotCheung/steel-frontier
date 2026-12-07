<div align="center">

**简体中文** · [English](README.en.md)

# 钢铁前线 · Steel Frontier

**驾驶专属战车，守住指挥核心。**

六种座驾 · 人形机甲 · 33 件 LV5 装备 · 五种作战规则 · **七种主题地貌** · **六种防御塔** · 同屏对战 · 2–4 人联机 · **十种语言** · **二维码与战绩卡**

**v9.1.0** · **v2 式上下战场 · 半砖破坏 · 分级装备掉落** · HTML5 Canvas / Web Audio · PolyForm Noncommercial 1.0.0 · Windows x64 · GitHub Pages

[在线游玩](https://hublotcheung.github.io/steel-frontier/) · [下载 v9.1.0](https://github.com/HublotCheung/steel-frontier/releases/tag/v9.1.0) · [玩法手册](#一局战斗如何进行) · [开发与部署](docs/DEVELOPMENT.md) · [版本记录](CHANGELOG.md) · [最终用户许可协议](EULA.md) · [反馈问题](https://github.com/HublotCheung/steel-frontier/issues/new/choose)

![双人战备台与远古雨林预览](docs/media/v9.1/zh-CN/menu.png)

Designed & developed by **Hublot Cheung**

</div>

《钢铁前线》是一款非商业坦克对抗游戏。选择单人、同屏或联机，再决定本局是拆核心、打歼灭、推球还是守点。破城者、筑垒师、游隼和新增的堡垒、工蜂、迅猎均可参战。

恢复 v2.8.0 的 24×24 单元、672×672 方形战场，敌上我下，桌面右侧显示战况。主炮第一发削掉迎弹侧半砖，第二发完全击碎，保留历史锯齿断面与碎屑；钢制堡垒不可摧毁。草丛、树林与蘑菇丛能藏身，靠近至 112 战场单位内即可发现其中的敌车。地图和空地上的敌车始终可见，盲射仍可命中。

游戏画面由 Canvas 本地绘制。两套截图来自同版游戏的实际语言切换，战场使用相同种子。查看[英文版](README.en.md)、[发布说明](release/NOTES_v9.1.0.md)与[许可](LICENSE.txt)。

## 开始游戏

### Windows 便携版

1. 在 [Release](https://github.com/HublotCheung/steel-frontier/releases/tag/v9.1.0) 下载 Windows x64 便携 ZIP。
2. 完整解压到可写目录，保留整个文件夹。
3. 运行 `SteelFrontier.exe`。无需安装 Node.js；更新或迁移前保留旁边的 `SteelFrontierData`。

### 浏览器版

打开[在线游戏](https://hublotcheung.github.io/steel-frontier/)，或在仓库根目录执行：

```bash
python3 -m http.server 8000
```

http://localhost:8000/

### 排行榜服务器（可选）

仓库保留 v2 的[可选后端](server/README.md)。当前排位只在本机结算；联机房间使用 PeerJS / WebRTC。

## 一局战斗如何进行

**选择部署方式 → 作战规则 → 地图与座驾 → 指挥支援 → 出击。** 首轮准备 10 秒，交战 75 秒，轮间整备 5 秒。在坦克附近选空地建塔；击破增援取得装备，按本局目标决定何时推进。

![钢铁铸造厂：阀门井与装甲攻城](docs/media/v9.1/zh-CN/foundry.png)

![远古雨林：同屏攻城、兽脚类化石与机甲](docs/media/v9.1/zh-CN/jurassic.png)

![与掉落共用装备造型、动画和粒子的改装图鉴](docs/media/v9.1/zh-CN/codex.png)

<details>
<summary><strong>查看其他主题、模式与战绩卡</strong></summary>

| 座驾大招 | 机甲预览 | 指挥支援示例（可独立选择） |
|---|---|---|
| 泰坦 · 挺盾重步与开炮后坐 | ![泰坦](docs/media/v9.1/zh-CN/rig-assault.png) | ![轨道打击](docs/media/v9.1/zh-CN/order-strike.png) |
| 工匠 · 吊臂摆动与机械钳放电 | ![工匠](docs/media/v9.1/zh-CN/rig-engineer.png) | ![维修无人机](docs/media/v9.1/zh-CN/order-repair.png) |
| 天隼 · 展翼喷射与落地缓冲 | ![天隼](docs/media/v9.1/zh-CN/rig-scout.png) | ![电磁脉冲](docs/media/v9.1/zh-CN/order-emp.png) |

![三款机甲在化石发掘场交战的两秒实机片段](docs/media/v9.1/zh-CN/gameplay.gif)

![流沙前哨：井架遗迹与团队歼灭](docs/media/v9.1/zh-CN/desert.png)

![极地裂谷：冰封中继站与攻城排位](docs/media/v9.1/zh-CN/frost.png)

![矮人熔炉：锻锤与熔岩池](docs/media/v9.1/zh-CN/dwarf.png)

![蘑菇机械岛：伞盖花园与装甲足球](docs/media/v9.1/zh-CN/arcade.png)

![霓虹雨城：芯片阵列与占点突围](docs/media/v9.1/zh-CN/cyber.png)

![手机竖屏：雨城中继点](docs/media/v9.1/zh-CN/mobile.png)

![联机房间：建房与加入入口](docs/media/v9.1/zh-CN/room.png)

![装甲足球：结算与二维码战绩卡](docs/media/v9.1/zh-CN/report.png)

</details>

## 界面与视觉

首页可以预览地形和座驾。战斗顶部显示比分和时间，右栏显示小地图、车体状态与防御塔。进入植被时，战场不变暗。双人同屏对战中，当一方成功藏身时，两侧各自保留完整战场。

## 多语言与分享 · v2.5.0

### 十种语言

在首页选择语言，下次打开会保留。

| 语言 | 代码 |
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

### 分享传播

首页可分享游戏或源码；对局与结算可分享战绩。面板提供复制链接、保存二维码、保存 PNG 卡片和系统分享。

## 核心系统

### 存档与继续

单人和同屏的 v9.1 对局可从首页继续。旧版存档原件保留，须用对应版本继续；设置和本机段位沿用。联机房间不支持续局或主机迁移。

### 本地双人对战（最多 2 人）

当前为同屏**对战**。点击座驾整备中的 P1 或 P2 分别选择底盘和支援。任一方进草时显示两个观察窗口。

### 双方战术小队

当前对局有四个主战车席位，两队各两辆；空位由 AI 补齐，额外增援车队不占主战席位。

### 操作与画面设置

可改键盘、手柄按钮和轴，调整死区，并拖动或缩放触屏摇杆与技能按钮。精细和省电档分别以 60 与 30 FPS 为目标。

### 核心重建次数

当前攻城核心各有 5000 HP。击毁即结算，没有 v2 的核心重建次数。

### 双方核心与游戏模式限制

普通和排位攻城需先击破一座敌方护盾塔，再攻击核心。己方炮弹不会损伤己方核心。足球、歼灭和占点各按自己的比分获胜。

### 防御塔

每队开局有四座固定塔，前后各两座。真人还可用零件自建两座，每队共享额度。切换塔型后点「选塔位」并选择附近空地，或按 `E` 快速建造。靠近己方塔可维修或升级。

### 阵营识别与装甲

青队在南，用圆徽；金队在北，用棱形徽记。炮弹和装甲色带也区分阵营。敌对炮弹可相消，同阵营炮弹不会相消。

### 五种游戏模式

| 规则 | 胜利条件 |
|---|---|
| 核心攻城 | 击破护盾塔后摧毁核心 |
| 攻城排位 | 同上，胜 +22、负 −14 本机积分 |
| 团队歼灭 | 先击毁 20 辆敌方主战车 |
| 装甲足球 | 先攻入两球 |
| 占点突围 | 独占中继累计 45 秒，争夺时不计分 |

### 座驾职业、人形机甲与战术技能

破城者爆破普通掩体，变形时震碎附近强化掩体；筑垒师铺桥，机甲可穿越掩体；游隼飞跃至安全落点，机甲强化射速和机动。三者均可选择轨道打击、维修或 EMP。

### 核心攻防与敌方 AI

AI 会根据本局目标选择推进、踢球或守点。自动攻击只锁定可侦测、可攻击的敌人，玩家可以手动开火。

### 复活协议

主战车被击毁后等待 5 秒重生；不会因此重置本局比分。

### 改装与组合技

33 件装备均为 LV1–LV5，分火力、生存、工程三条成长分支。每局可用 12 件通用装备与本主题的 3 件特色装备；分支累计到 6 / 12 级获得额外被动。

稀有／史诗／传说掉落分别为 1／2／3 级装备，拾取增加对应等级。相同装备叠加最高 LV5，溢出每级转为 30 零件。装备种类与品质独立；「改装图鉴」可切换三种品质，预览与地面掉落、拾取共用的装备动画和粒子。

### 难度与训练

当前整备台没有 v2 的四档难度选项。单人训练默认辅助射击，可以在设置里关闭。

### 敌军、补给与主题

普通战车有 12% 概率掉稀有；精英有 65% 概率掉 1–2 件史诗或传说；Boss 必掉三史诗或两史诗加一传说。靠近己方战利品拾取。七种主题仍按种子生成水洼、冰面、草丛或熔岩等地貌。

### 线上排行榜

攻城排位卡显示的是当前设备的段位和积分，不是线上全服排行榜。

## 操作方式

| 操作 | P1 默认键 |
|---|---|
| 移动 / 射击 | WASD / Space |
| 地形技能 / 机甲 | Q / X |
| 建造 / 切塔 / 支援 | E / R / C |
| 自动攻击 / 暂停 | V / P 或 Esc |

P2 默认用方向键与 Enter，也可接第二个手柄。

## 本地数据

`sf.siege.save.v10` 保存对局，`sf.rank.v1` 保存本机段位，`sf.input.v7` 保存输入配置。清除站点数据会影响浏览器存档。

## 从源码构建

在仓库根目录验证模拟、构建离线入口与 Windows 目录包：

```bash
node desktop/scripts/test-mech.cjs
npm ci --prefix desktop
npm run build:app --prefix desktop
npm run build:win --prefix desktop
```

`desktop/dist/win-unpacked/SteelFrontier.exe` · [Developer guide](docs/DEVELOPMENT.md)

## 项目结构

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

## 路线图

欢迎反馈地标在不同屏幕上的辨识度、色差和帧率，附主题、种子与截图即可复现。后续计划以项目 Issue 与 Release 为准。

## 参与贡献

欢迎提交 Bug、玩法建议、平衡反馈与代码改进。请先阅读 [贡献指南](CONTRIBUTING.md) 与 [开发指南](docs/DEVELOPMENT.md)。

第三方素材：本项目不包含来源不明的图像、音频或字体。全部画面由 Canvas 程序绘制，音效与音乐由 Web Audio 实时合成。分享二维码使用 **qrcode-generator 1.4.4**（MIT，Copyright © 2009 Kazuhiko Arase），许可证随 `vendor/qrcode.js` 保留；若未来引入其他第三方素材，必须在 PR 中注明来源与许可。

## License · 非商业专有许可

本作品采用 **[PolyForm Noncommercial License 1.0.0](LICENSE.txt)**，并附带项目补充条款与 [EULA.md](EULA.md)。

- **版权**：全部代码、画面、界面、文档、名称与签名水印归 **Hublot Cheung** 所有。Copyright © 2026 Hublot Cheung. All rights reserved.
- **允许**：个人学习、研究、实验、测试、私人娱乐、业余项目与非商业社区活动；欢迎通过 Issue / Pull Request 参与协作。
- **严禁**：销售、付费下载、订阅、广告变现、内购、商业发行、商业托管、付费培训、加密货币/NFT，以及任何将本项目或其实质性部分用于商业产品或服务的行为。
- **署名**：不得删除、遮盖或修改游戏界面、战场、HUD、结算、封面、文档、源码文件头、可执行文件属性与安装包中的作者签名和版权标识。
- **贡献**：提交 PR 即表示同意贡献版权归项目所有者 Hublot Cheung，仅用于本项目非商业用途；详见 [CONTRIBUTING.md](CONTRIBUTING.md)。正式 CLA 建议咨询律师。
- **第三方组件**：Electron、Chromium 及其依赖保留各自许可证，随 Windows 包附带。

商业授权、版权合作或正式 CLA 请联系 **hublot_zhang@163.com**。

---

© 2026 **Hublot Cheung** · Steel Frontier / 钢铁前线 · Noncommercial use only.
