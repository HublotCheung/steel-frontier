<div align="center">

**简体中文** · [English](README.en.md)

# 钢铁前线 · Steel Frontier

**v8.0.0 战地地图集｜驾驶你的战车，选择这一局的目标。**

[在线游玩](https://hublotcheung.github.io/steel-frontier/) · [Windows 便携下载](https://github.com/HublotCheung/steel-frontier/releases/tag/v8.0.0) · [版本记录](CHANGELOG.md) · [反馈](https://github.com/HublotCheung/steel-frontier/issues)

![同屏整备台：两辆战车、五种规则与攻城排位徽章](docs/media/v8/menu.png)

Designed & developed by **Hublot Cheung**

</div>

## 开始游戏

选择**单人训练、同屏对战或联机房间**，再选择作战规则。点击整备台内的 P1 或 P2 战车，为当前玩家选择底盘与支援。点击「整备完成」进入地图；单人和同屏可离线游玩。Windows 用户请完整解压 ZIP，再运行 `SteelFrontier.exe`。

| 作战规则 | 如何获胜 |
|---|---|
| 核心攻城 | 击破任一敌方护盾塔，再摧毁 5000 HP 的核心。友军炮火对己方核心无效。 |
| 攻城排位 | 同样以核心决胜；本机积分胜 +22、负 −14。段位与徽章显示在规则卡上。 |
| 团队歼灭 | 率先击毁 20 辆敌方主战车；建筑与增援车队不计分。 |
| 装甲足球 | 用车体推球或用炮弹传射，率先攻入对方球门 2 次。 |
| 占点突围 | 独占中央中继累计 45 秒，争夺期间双方均不计时。 |

## 地形与座驾

七个主题使用随机种子生成局部地貌。沙漠有沙丘与绿洲浅滩，雨林有草丛与沼泽，极地有冰面与深水，熔炉有熔岩池。开局不预置桥梁。浅水可以涉过；深水、熔岩、强化掩体需要绕行或使用技能。

进入草丛后，远处敌人失去对你的视野和自动锁定；你仍能侦测 112 个战场单位内的敌人。隐蔽不会抵消盲射。同屏双方敌对，一方进草时屏幕切成两个观察窗口；同一设备无法对旁边的玩家物理隐藏屏幕。

| 底盘 | 地形技能（Q） | 充满能量后的机甲大招（X） |
|---|---|---|
| 破城者 | 爆破普通岩障、铺设通道 | 震碎附近强化掩体，强化重炮与装甲 |
| 筑垒师 | 在前方架桥 | 穿越强化掩体，以电弧和修复支援推进 |
| 游隼 | 跃向安全落点 | 起跳越障，变形后提高射速与机动性 |

![雨林同屏占点：左侧车长在草丛内的视野](docs/media/v8/brush.png)

## 升级、操作与分享

33 件装备分为火力、生存、工程三条分支，每件最高 **LV5**。普通主战车有 12% 概率掉稀有，精英有 65% 概率掉 1–2 件史诗或传说，Boss 必掉三史诗或两史诗加一传说。满级重复转为零件。

默认 P1 用 WASD 移动、Space 开火、E 建造、R 切塔、C 支援、V 切自动攻击。键盘与手柄按键可重映射，触屏摇杆与按钮可拖动和缩放。P2 使用方向键或第二个手柄。2–4 人联机采用 PeerJS / WebRTC，所有客户端须使用 v8；不支持中途加入或主机迁移。

首页语言菜单支持简体中文、繁體中文、粵語、English、日本語、한국어、Français、Русский、Español、العربية。语言包与二维码生成器随游戏提供。可分享游戏、源码或真实对局战绩，保存 PNG 卡片或二维码；没有系统分享时可复制文字链接。

<details><summary>查看足球战绩卡</summary>

![装甲足球 2:0 战绩卡及分享选项](docs/media/v8/report.png)

</details>

## 开发与许可

浏览器版无需构建：在仓库根目录执行 `python3 -m http.server 8000`，访问 `http://localhost:8000`。运行 `node desktop/scripts/test-mech.cjs` 验证地图、隐蔽、胜负、装备及存档。桌面版构建：`npm ci --prefix desktop`，再执行 `npm run build:win --prefix desktop`。

[v8 发布说明](release/NOTES_v8.0.0.md) · [开发指南](docs/DEVELOPMENT.md) · [贡献指南](CONTRIBUTING.md) · [许可](LICENSE.txt) · [EULA](EULA.md)。源码公开供非商业使用；PeerJS 与二维码库按其独立许可分发。
