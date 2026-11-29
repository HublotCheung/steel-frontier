<div align="center">

# 钢铁前线 · Steel Frontier

**驾驶专属战车，守住指挥核心。**

单人坦克防守游戏 · 无尽波次 · 战场改装 · 五种战场

**v1.2.0** · HTML5 Canvas / Web Audio · Windows x64 便携版

[下载桌面版](https://github.com/HublotCheung/steel-frontier/releases/tag/v1.2.0) · [玩法手册](docs/GAMEPLAY.md) · [开发指南](docs/DEVELOPMENT.md) · [版本记录](CHANGELOG.md) · [反馈问题](https://github.com/HublotCheung/steel-frontier/issues/new/choose)

![钢铁前线主菜单：指挥官代号、四种涂装与四档难度](docs/media/menu.png)

Designed & developed by **Hublot Cheung**

</div>

《钢铁前线》是一款围绕“守住基地、击退敌军、逐波改装”展开的原创单人坦克游戏。它以经典坦克防守玩法为灵感，采用霓虹色彩、程序绘制的战场、合成音效与音乐，加入随机地图、连击积分、清波三选一改装，以及最后关头的复活与核心重建机制。

浏览器版的页面、样式与游戏逻辑都在一个 `index.html` 中；桌面版使用 Electron 封装。游戏运行不依赖在线服务。仓库目前保持**私有**，下方 GitHub 下载与协作入口需要相应访问权限。

## 开始游戏

### Windows 便携版

1. 在 [v1.2.0 Release](https://github.com/HublotCheung/steel-frontier/releases/tag/v1.2.0) 下载 `SteelFrontier-Windows-x64-Portable.zip`。
2. **完整解压**到可写目录，保留整个 `SteelFrontier` 文件夹。
3. 双击 `SteelFrontier.exe`，输入指挥官代号、选择涂装和难度，开始战斗。

适用 Windows 10 / 11 x64，无需安装 Node.js。设置与纪录保存在程序旁的 `SteelFrontierData` 文件夹；迁移时一并复制即可。不要只复制 EXE。

发布包尚未签名；Windows SmartScreen 可能显示未知发布者。请确认下载来源后再运行。Release 同时提供 `.sha256` 文件，可用 PowerShell 的 `Get-FileHash <文件路径> -Algorithm SHA256` 核对 ZIP。

### 浏览器版

取得源码后，在仓库根目录运行：

```bash
python3 -m http.server 8000
```

打开 **http://localhost:8000**。Windows 可使用 `py -m http.server 8000`。也可以直接用浏览器打开 `index.html`；开发时建议使用本地 HTTP 服务，以获得稳定的来源地址和本地存储行为。

浏览器版无需 npm 安装或构建。推荐使用近期版本的 Chrome、Edge、Firefox 或 Safari；移动端提供触屏操作，建议横屏。当前文档素材在 Chromium 中采集，未声明完整跨浏览器兼容认证。

## 一局战斗如何进行

**选择难度与涂装 → 守卫核心、清除敌军 → 三选一改装 → 进入下一波。**

- 每波重新生成 **24 × 24** 格战场；砖墙、钢墙、水域和树林决定进攻路线。
- 战车按四个方向移动、朝车头方向射击。连续击杀可提高得分倍率。
- 核心在每波开始时恢复至当前耐久上限，生命、主炮与已选改装延续到后续波次。
- 每 **5** 波出现指挥坦克；敌军数量、速度和射击压力会随进程提升。
- 战车损毁会消耗生命并降低一级主炮。生命耗尽且没有复活协议，或核心无法重建时，本局结束。

![实际战斗画面：工业废墟、基地核心与右侧战术状态栏](docs/media/battle.png)

<details>
<summary><strong>查看实际游玩动图</strong>（点击展开）</summary>

![简单难度第一波的移动与持续开火录屏](docs/media/gameplay.gif)

素材来自当前源码的真实浏览器游玩，展示简单难度第一波；未修改游戏状态或添加演示道具。GIF 无音轨。

</details>

## 战场内容

### 四档难度

| 难度 | 初始生命 | 核心耐久 | 得分系数 | 战场特点 |
| --- | ---: | ---: | ---: | --- |
| 简单 | 5 | 3 | ×0.8 | 敌军较少、移动较慢，出生护盾更长 |
| 正常 | 3 | 2 | ×1.0 | 标准配置，敌军与补给节奏均衡 |
| 困难 | 2 | 2 | ×1.25 | 普通敌军更耐打，火力手和重装车可提前出现 |
| 地狱 | 1 | 1 | ×1.6 | 更快的敌军与刷兵节奏，初始只有一条生命 |

最高分与最高波次**按难度分别保存**。分数包含击杀、连击、清波与部分补给奖励。

### 五类敌人

| 敌人 | 主要威胁 |
| --- | --- |
| 突击兵 | 基础进攻单位，构成前期主力 |
| 侦察车 | 移动快，容易突破防线 |
| 火力手 | 射击频繁、弹速高 |
| 重装车 | 高耐久，击毁后触发补给生成 |
| 指挥坦克 | 每 5 波登场，生命随波次和难度增长，具备特殊火力 |

### 六种常规补给 + 两种特殊机制

| 补给 | 效果 |
| --- | --- |
| 火力强化 | 主炮提升一级，最高 IV 级；满级转为积分 |
| 能量护盾 | 将当前护盾时间提高到至少 10 秒 |
| 轨道轰炸 | 对场上普通敌军造成致命伤害，对指挥坦克造成 8 点伤害 |
| 装甲储备 | 增加一条生命，上限 9 条 |
| 时间冻结 | 冻结敌军 6 秒 |
| 核心维修 | 修复 1 点核心耐久并重建基地砖环；无法拯救已失联的核心 |
| 复活协议 | 第 3 波起有机会掉落；生命耗尽时自动消耗，获得一次复活 |
| 核心重建模块 | 核心首次被毁时弹出，需在 10 秒内拾取；每局最多成功重建一次 |

复活协议有持有上限、每波掉落限制、使用后的波次冷却与保底机制。核心重建模块不在随机补给池中。具体条件见 [玩法手册](docs/GAMEPLAY.md#特殊生存机制)。

### 十五项清波改装

每波肃清后，从随机三张卡片中选一张。改装在本局内持续生效，受各自等级或资源上限约束。

| 方向 | 可选改装 |
| --- | --- |
| 火力 | 穿甲弹头、速射装置、双联炮管、贯穿弹、弱点分析、冷冻弹、火力改装 |
| 生存 | 护盾电容、反应装甲、备用车体、核心加固 |
| 机动与补给 | 涡轮引擎、补给磁铁、战利品雷达、战地补给 |

改装数值、叠加方式与上限见 [完整改装表](docs/GAMEPLAY.md#清波改装)。

### 五种轮换主题

**工业废墟 → 赤沙油田 → 极寒雪原 → 熔岩工厂 → 霓虹都市 → 循环。**

主题同时改变战场配色、材质绘制和地图生成权重。它们按波次轮换，不是独立的剧情关卡或菜单选图模式。座驾另有极光青、荒野绿、熔金、幻紫四种涂装。

## 操作方式

| 操作 | 键盘 / 界面 |
| --- | --- |
| 移动与转向 | `W A S D` 或方向键 |
| 开火 | `Space`，可按住连发 |
| 开始战斗 | 主菜单 `Enter` / “开始战斗”按钮 |
| 暂停 / 继续 | `P` / `Esc`，或右侧暂停按钮 |
| 静音切换 | `M`，或右侧音效按钮 |
| 全屏切换 | `F`，或右侧全屏按钮（取决于浏览器支持） |
| 选择改装 | `1` / `2` / `3`，或点击对应卡片 |

触屏：在**战场左半区拖动**虚拟摇杆，在**右半区按住**开火；右侧状态栏提供音效、暂停和全屏按钮。鼠标用于菜单、改装和状态栏操作，不提供鼠标瞄准。切换窗口或页面进入后台时会自动暂停。

## 本地数据与当前范围

- 浏览器通过 `localStorage` 保存指挥官代号、涂装、难度、静音设置及分难度纪录。更换浏览器、来源地址或清除站点数据会影响这些纪录。
- 桌面版将用户数据放在 EXE 同级的 `SteelFrontierData`。请放在有写入权限的目录。
- 当前是**本地单人无尽模式**，没有账号登录、在线对战、云存档、在线排行榜或中途续关。
- 游戏内反馈通过 `mailto:` 打开系统邮件客户端，也可复制反馈内容自行发送；不会自动提交到服务器。

## 从源码构建

浏览器开发直接编辑根目录 `index.html`。桌面构建需 Node.js、npm，以及首次安装依赖和下载 Electron 所需的网络。建议使用当前受支持的 Node.js LTS。

```bash
cd desktop
npm install
npm run build:app    # 压缩 HTML/CSS，混淆游戏脚本
npm run build:win    # 生成 Windows x64 目录包
```

Windows 产物位于 `desktop/dist/win-unpacked/`，入口是 `SteelFrontier.exe`。构建脚本**不会自动生成 Release ZIP 或校验文件**；完整打包与发布流程见 [开发指南](docs/DEVELOPMENT.md)。

配置中另有 `npm run build:linux`，生成 Linux x64 目录包；当前 Release 提供的是 Windows 版本。桌面端关闭了 DevTools 和刷新快捷键，调试游戏逻辑请使用浏览器版。

## 项目结构

```text
steel-frontier/
├── index.html                 # 页面、样式、Canvas 游戏与 Web Audio
├── desktop/
│   ├── app/main.js            # Electron 主进程与窗口策略
│   ├── app/icon.png           # 窗口图标
│   ├── build/                 # 打包图标（ICO / PNG）
│   ├── scripts/build-app.js   # HTML 压缩与脚本混淆
│   └── package.json           # 依赖、版本与 electron-builder 配置
├── docs/
│   ├── GAMEPLAY.md            # 详细规则与平衡数值
│   ├── DEVELOPMENT.md         # 开发、验证、构建与发布
│   └── media/                 # 真实游戏截图与动图
├── release/                   # 校验文件；ZIP 附件不进入 Git
├── .github/                   # Issue / PR 模板与代码归属
├── CHANGELOG.md
├── CONTRIBUTING.md
└── LICENSE.txt
```

## 反馈与参与维护

有仓库访问权限的协作者可通过 [Issue 模板](https://github.com/HublotCheung/steel-frontier/issues/new/choose) 报告问题或提出建议。没有访问权限时，可发送邮件至 **[hublot_zhang@163.com](mailto:hublot_zhang@163.com)**，或使用游戏主菜单的“反馈与建议”。

报告问题时请附上版本、操作系统/浏览器、难度与波次、复现步骤、期望与实际表现；截图或短视频更便于定位。不要附带 token、个人资料或完整用户数据目录。

提交修改前请阅读 [贡献指南](CONTRIBUTING.md)。本仓库用于受邀协作者维护，不代表开放源代码许可。

---

© 2026 **Hublot Cheung**. All rights reserved.

本项目为专有软件，使用与分发受 [许可条款](LICENSE.txt) 约束。Electron / Chromium 等第三方组件的许可随桌面发布包附带。
