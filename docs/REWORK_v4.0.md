# v4.0 装甲攻城 / Ironclash — 方向修正

## 用户反馈与目标

v3.0 的核心方向偏离用户期待：需要线上/线下真人多人对抗、塔防与 Roguelite 融合；当前战场杂乱、图层混淆、缺乏材质体积。此次把融合玩法作为默认入口，旧五模式与存档保留在“经典模式”入口，避免把旧合作模式称为真人对战。

美术参考《合金弹头》的精细像素机械、厚重轮廓、光照和爆炸节奏，保持原创俯视战场，不复制其角色、载具或贴图。“更拟真”落实为可辨认的履带、铆钉、炮管、装甲层、接触阴影和受击反馈，不把像素画描述为照片级写实。

## 实施约定

- 新主玩法：两队各两辆坦克，最多四真人，空位明确显示 AI。单人训练、本地双人分属两队、联机房间共享同一套规则。
- 局内循环：准备/建造 → 坦克对抗与对称中立机械袭击 → 回合间随机三选一 → 下一轮。摧毁对方核心获胜；六轮后比较核心耐久，相同为平局。
- 三类可建造塔：机枪、迫击炮、维修。固定建造位保证通路；零件消费、等级、维修与摧毁在模拟中执行。
- Roguelite：种子控制地图与独立改装候选，火力/防护/工程路线，选择改变实际规则；改装只在本局保留，重新开局清空，不加永久数值优势。
- 联机：PeerJS/WebRTC 数据通道，房主固定步长计算并广播状态；客户端发送输入和建造/改装意图，由房主校验槽位、资源、阶段和冷却。明确处理超时、退出、断线、房满和版本不匹配。
- 默认公共信令仅用于建立连接，不能承诺所有网络可连通。受限 NAT 需要 TURN；提供配置入口与自建信令说明。实际测试必须区分“同机两浏览器真实 WebRTC”与“异地网络测试”。
- 新主模式固定本局主题：工业、荒漠、寒区三套同构调色。地面低对比，掩体可读立面与投影，单位有强轮廓和阵营色条，弹丸/伤害反馈优先。没有满地的大型装饰、永久范围圆、自动换肤。
- UI：主菜单优先“单人训练 / 同屏对战 / 联机房间”，战场仅显示核心/回合及底部简洁操作资源，其他说明折叠；触屏、键盘和本地 P2 均可操作。
- 架构：保留现有 Canvas 平台，新玩法使用独立纯模拟模块、像素绘制模块、输入/DOM 界面和联网模块。源码可直接运行，桌面离线包合并。旧游戏仅通过明确“经典模式”入口启动。

## 实现验证

1. 纯模拟测试：同种子一致、地图可达、真人互伤/友伤规则、核心胜负、塔建造/升级/资源、弹道/掩体、每种改装实际效果、回合与新局重置。
2. 本地真实键盘双人输入，双方都能射击、建造和选择奖励；新局与退出清理输入。
3. 两个以上独立浏览器建立真实网络数据通道；检查远端输入驱动、状态一致、拒绝伪造状态、断线和重进房间。
4. 截图验证工业/荒漠/寒区层级、炮塔/坦克/子弹轮廓、双方交火和低画质；手机横竖屏及中英界面。
5. 保留旧模式回归、离线构建、Windows 交叉构建、完整性与 GitHub 发布/Pages 核验；无实测不声称 Windows/异地网络已通过。

## 已审阅参考

这些是设计原则和 API 参考，不表示照搬示例或依赖未经验证的版本声明。

- SNK《合金弹头》30 周年官方介绍：细致像素、机械与破坏表现。https://www.snk-corp.co.jp/us/anniversary/metalslug30th/
- GitHub awesome-copilot / game-engine：模拟、输入、渲染边界与 WebRTC。https://github.com/github/awesome-copilot/blob/main/skills/game-engine/SKILL.md
- gamedev-skills / roguelike：局内/局外分离、独立种子与公平的成长。https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/genres/roguelike/SKILL.md
- gamedev-skills / godot-multiplayer：只采纳主机权威、输入校验、多实例验证原则；不采用 Godot API 或文档中的版本断言。https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/godot/godot-multiplayer/SKILL.md
- PeerJS 官方文档与网络限制。https://peerjs.com/docs/ · https://peerjs.com/client/faq
- 本地 Game Studio：web-game-foundations / game-ui-frontend / game-playtest，分别指导模块边界、战场保护与真实试玩验证。
