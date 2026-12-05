# Steel Frontier 3.0 — 断层行动 / Faultline

设计与调研日期：2026-12-05。基线：v2.15.0 / main `2691519`。

## 目标与边界

把“随机方块地图上的核心防守”推进为“争夺前线设施、选择支援时机、突破核心”的短局装甲战术游戏。用可读路线、真实机制和统一美术改变体验。保留五模式、本地双人、十语言、原存档键、离线包、版权及非商业许可。

参考作品的事实来自下列官方资料；本文对钢铁前线的取舍属于设计判断，不代表经过玩家研究证明的留存或商业提升。没有使用竞品素材、关卡文件、商标或代码。SYNTHETIK 2 的资料为已上线 Early Access 更新，不把它描述为已正式结束抢先体验。

## 设计依据

采用产品设计比较，比较维度为战斗决策、地图组织、信息呈现、工程适配。没有可靠统一口径的性能、销量或玩家留存数据，因此不做评分榜或市场份额推断。

| 作品 / 资料时间 | 官方确认的机制 | 本项目采用的设计原则 | 适配边界 |
| --- | --- | --- | --- |
| The Riftbreaker / 官网于 2026-12-05 读取 | 动作战斗、基地建设、资源采集、前哨站、设施防卫 [cite:1] | 争夺设施产生资源，离开基地获得收益也承担防线压力 | 不加入长链工厂经营；用中继站形成一局内循环 |
| SYNTHETIK 2 / 2025-06-26 更新，于 2026-12-05 读取 | 重排掩体与遭遇；Directives 改变敌人与玩法；菜单及美术重做 [cite:2] | 地图先组织路线和交战空间；局前支援选择应改变操作决策 | 资料超过半年，仅用于已发布设计案例，不声称是其最新版本 |
| Brigador / 官方 press kit，于 2026-12-05 读取 | 装甲载具、可破坏环境、预制关卡、短而激烈的游玩 [cite:3] | 用有身份的战区、体积阴影、可破坏掩体塑造装甲战场 | 不宣称实现其全场景破坏或等轴物理；钢铁前线保留俯视碰撞 |

现版源码和截图提供的内部证据：`src/map.js` 随机镜像布块，`src/render.js` 浅色 HUD，`src/strategy.js` 塔维修与超载，`src/engine.js` 固定步长及空间查询。已有引擎足以支持新循环；迁移引擎不会直接改善这些体验问题。

## GitHub skill 审阅与落地

用户已委托设计判断。审阅远程 SKILL.md 的相关设计原则，未运行远程安装脚本，也未把框架专属示例直接加入游戏。

| 技能 | 采用内容 | 本项目落实方式 |
| --- | --- | --- |
| GitHub awesome-copilot / game-engine [cite:4] | 分离输入、模拟、渲染；固定更新；碰撞与发布验证 | 新机制使用现有 60Hz 模拟与独立战斗随机流，保持离线构建 |
| awesome-gamedev-agent-skills / game-ui-ux [cite:5] | 信息分层、安全区域、焦点、文字与形状辅助颜色 | 菜单响应式、明确选中状态、雷达与 A/B 标记、原生按钮 |
| 同库 / game-feel [cite:6] | 事件驱动反馈、预警先于伤害、控制震动强度 | 支援落点与延时预警，视觉反馈不修改物理位置 |
| 同库 / create-game-assets [cite:7] | 统一透视、材质、色彩角色、真实尺寸验证、来源记录 | 原创 Canvas 战区设施与机库场景；截图、低画质和主题可读性验证 |

这些 community skills 作为实践参考，非独立证明来源；不采纳其中与本项目无关或未经独立验证的引擎版本信息。新程序绘图沿用项目许可，不引入第三方竞品美术。

## 实施设计

### 地图与战术

- 三个战区原型：铸造厂、分流河道、堡垒街区。用通路、侧翼、中央交火带、掩体组建立差异，主题仍独立轮换。
- 战役新增 A/B 前线中继站：真实坦克进入区域占领；敌我共存时争夺停滞；敌军可夺回。占领逐步产生指挥能量与回收零件。
- 三种指挥支援：轨道打击、战地维护、电磁压制。局前选择；战役中蓄能后按 C 或 HUD 支援按钮发动。支援的范围、目标、资源消耗、反馈必须清晰。F 保留原全屏快捷键。
- 敌军部分单位以中继站为目标，其他单位继续威胁核心。不能让争夺站点替代核心胜负条件。
- 新机制保存占领进度、资源与进行中的支援状态；旧存档缺省迁移，不重置地图、波次或单位。
- 团队、排位、足球、占点继续使用各自胜负规则；不给竞技模式偷偷叠加战役经济。

### 视觉与交互

- 色彩：深石墨主底、骨白文字、琥珀指令、青绿友方、朱红敌方。用 A/B、图形和文本同时编码归属。
- 菜单：军事行动简报与原创机库场景；部署按钮有明确视觉优先级，保留直接可见的模式与职业配置。
- HUD：操作目标、核心状态、玩家技能、微型战术雷达与支援；缩减低价值装饰与空白，双人状态完整可见。
- 战场：道路与设施在同一地图坐标中；新中继站实体、地面导线、边界灯、掩体高度、危险范围与来袭方向。
- 保留主题辨识度及 45 秒外观轮换，不改变碰撞、单位状态或战斗随机流。

## 验证与发布门槛

1. 地图多种种子/主题的核心、出生点、中继站可达性。
2. 中继占领、争夺、敌军夺回、资源上限、支援消耗/效果/冷却、暂停与存档往返。
3. 既有 engine / strategy / visual / display 测试与服务器测试按改动范围运行。
4. 五模式、双人、十语言、移动横竖屏、低/高画质和离线压缩包检查；实际 UI 部署、操作和返回菜单。
5. 真实新版双语截图与动图、README、玩法与版本记录同步。
6. Windows 交叉构建校验；不能把跨平台构建当作 Windows 真机实测。
7. 提交、推送、版本标签、GitHub Release、Pages 部署与线上内容核验。

## Sources

<a id="cite-1"></a>[cite:1] EXOR Studios, The Riftbreaker official website. https://www.riftbreaker.com/

<a id="cite-2"></a>[cite:2] Flow Fire Games, SYNTHETIK 2 — Grand Operations Mega Update, 2025-06-26. https://www.synthetik2.com/game-updates/grand-operations-mega-update

<a id="cite-3"></a>[cite:3] Stellar Jockeys, Brigador official press kit. https://stellarjockeys.com/presskit/sheet.php?p=brigador

<a id="cite-4"></a>[cite:4] GitHub awesome-copilot, game-engine SKILL.md. https://github.com/github/awesome-copilot/blob/main/skills/game-engine/SKILL.md

<a id="cite-5"></a>[cite:5] gamedev-skills, game-ui-ux SKILL.md. https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/game-ui-ux/SKILL.md

<a id="cite-6"></a>[cite:6] gamedev-skills, game-feel SKILL.md. https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/game-feel/SKILL.md

<a id="cite-7"></a>[cite:7] gamedev-skills, create-game-assets SKILL.md. https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/create-game-assets/SKILL.md
