# 开发与发布指南

[返回项目首页](../README.md) · [贡献指南](../CONTRIBUTING.md) · 当前版本 **v9.1.0**

## v9.1.0 经典战场与分级掉落

对照 `v2.8.0:index.html` 的 `FIELD`、`drawBrickTile` 与 `destroyBrick`：恢复 24×24 个 28px 单元和 672×672 战场。`SiegeWorld.brickShape` 使用历史锯齿多边形，按炮弹方向保留远端半块；与 v2 相同，残砖在第二次命中前仍占据整个碰撞格。

品质是实例属性，`LOOT_LEVELS` 统一定义 1／2／3 级强化，`upgrade` 处理多级加成与跨分支阈值；拾取循环将 LV5 以外的强化兑换成零件。`ArmoryArt.equipment` 统一图鉴、掉落和拾取，底座品质色与等级刻度共用同一份定义，装备主体按效果类型绘制。`test-classic-equipment.cjs` 覆盖 99 种品质／装备组合、半砖四向轮廓、溢出、阈值和存档；`playtest-classic.cjs` 验证真实页面渲染与拾取。

状态和存档版本 10、联机协议 13；旧档不转换坐标也不覆盖，本机段位和输入设置沿用。

## v9.0.0 纵向战线

世界坐标为 576×864，固定塔位与北南两侧的基地镜像布局；附加塔位由房主模拟统一校验真人席位、距离、碰撞、零件和在役数量。`test-frontiers.cjs` 验证七主题地图和两发拆砖，`test-mech.cjs` 覆盖战术和改装触发。`playtest-atlas.cjs` 验证鼠标坐标逆变换和图鉴动态预览。图鉴与实际战斗共用 `ArmoryArt.gear`。存档版本 9，联机协议 12。

v8.1 地图绘制：`siege-landmarks.js` 提供原项目地标画法，`siege-scenery.js` 编排主题、车辙附近地表和液体材质；不写入模拟。使用本地服务器和 `desktop/scripts/capture-field-atlas.cjs` 重采双语画廊；可选 `SF_FRAME_DIR` 输出动图帧。

## v8 当前验证入口

`src/siege-world.js` 定义主题地貌、视野和碰撞；新战场的地表和墙体以单元索引查询。`src/siege-sim.js` 提供统一计分接口及机甲动作事件；主战场、小地图和射击逻辑使用同一隐蔽判断。`src/siege-locales.js` 是离线语言表，`src/siege-share.js` 使用随包的 `vendor/qrcode.js` 绘制 PNG。桌面包使用与浏览器相同的入口顺序。存档版本 8，联机协议 11。

在根目录运行 `node desktop/scripts/test-mech.cjs`。启动静态服务器后，设置 `SF_TEST_URL` 为服务器地址，运行 `node desktop/scripts/playtest-atlas.cjs` 和 `node desktop/scripts/playtest-mech.cjs`；浏览器自动化需要 Playwright 与 Chrome。`playtest-atlas.cjs` 支持通过 `CHROME_PATH` 指定 Chrome。旧版本测试记录与指令保留在下方，历史规则不适用于 v8。

## v7 历史验证入口

新增 `siege-controls.js` 管理键盘、Gamepad、触控布局与设置。模拟状态版本 7、联机协议 8。地图为连续多边形，AI 导航采样不可见；两种规则均以核心摧毁结算。装备、掉落、机甲与地形使用房主权威状态。

```sh
python3 -m http.server 8000
node desktop/scripts/test-mech.cjs
SF_TEST_URL=http://127.0.0.1:8000/ node desktop/scripts/playtest-mech.cjs
npm ci --prefix desktop
npm run build:app --prefix desktop
SF_TEST_URL=file:///absolute/project/desktop/app/index.html node desktop/scripts/playtest-mech.cjs
npm run build:win --prefix desktop
node desktop/scripts/package-portable.cjs
node desktop/scripts/verify-deployment.cjs
```

`PLAYWRIGHT_MODULE` 可指向已有 Playwright。`SF_SKIP_NET=1` 跳过联机；`SF_ONLY_NET=1` 只验证联机。Gamepad 使用明确标记的模拟 API fixture。截图与结果写入 `SF_TEST_OUT`（默认系统临时目录）。旧版本脚本在对应 Git 标签运行。

## v6 历史构建与验证

`index.html` 仅加载 utils、engine（固定步长）、siege-profile、audio、siege-world/sim/render/net/app、boot 与本地 PeerJS。旧 Game/Input/UI/地图与翻译文件留作历史源码，不进入新版运行时。

- `siege-sim.js`：五规则、上下阵地、24px 网格寻路、座驾、塔、改装、中继支援、球、计分；DOM-free CommonJS 测试接口。
- `siege-profile.js`：画质、新版离线存档、旧积分沿用及结算幂等。保存状态、RNG 和 nextId；不存输入按键和网络连接。
- `siege-net.js`：协议 7，房主规则/主题，连接白名单座驾/支援/自动攻击开关，60Hz 模拟与 15Hz 快照。新塔选择只接受连接绑定槽位。
- `siege-world.js`：七主题元数据、独立种子生成器、对称地形、受保护主路/塔位/出生点及脚下地表查询。
- `siege-render.js`：七主题程序化美术、独立静态缓存、按 y 遮挡、墙体纹理裁切；不会修改模拟或消耗随机流。30/60 FPS 调度在 app，与固定模拟解耦。
- `test-united.cjs`：13 组纯模拟契约，包括 12 改装、三塔、五模式 AI、完整恢复与本地积分。
- `test-frontiers.cjs`：700 个地图的确定性/对称/通路/塔位与出生点、七主题随机覆盖、炮弹破坏/油桶、地表效果、六塔和状态、10/5 秒回合、旧档迁移。
- `playtest-frontiers.cjs`：35 组合真实同屏输入、建造支援/破坏存档/改装、实测 30/60 FPS、分享回退、双语、手机触控、四端随机地图/破坏/选塔同步、满员/版本拒绝/槽位校验/断线。
- `playtest-united.cjs`：v5 旧下拉菜单回归，请在相应标签执行；v6 使用 frontiers。
- `test-assist.cjs`：9 组自动攻击、手动优先、AI 反应/经济、存档迁移回归。
- `playtest-assist.cjs`：真实键鼠/触控开关、自动造成伤害、手动优先、暂停/偏好/存档、双端真实 WebRTC；受控场景通过浏览器注入。
- `benchmark-assist.cjs`：20 种子与 v5.0.0 标签对比，隔离 AI 射击压力；不是真人胜率测试。

```sh
python3 -m http.server 8000
node desktop/scripts/test-united.cjs
node desktop/scripts/test-assist.cjs
node desktop/scripts/test-frontiers.cjs
# 在另一个终端运行；PLAYWRIGHT_MODULE / CHROME_PATH 可指定本机安装。
SF_TEST_URL=http://127.0.0.1:8000/ node desktop/scripts/playtest-frontiers.cjs
SF_TEST_URL=http://127.0.0.1:8000/ node desktop/scripts/playtest-assist.cjs
npm ci --prefix desktop
npm run build:app --prefix desktop
SF_TEST_URL=file:///absolute/project/desktop/app/index.html node desktop/scripts/playtest-frontiers.cjs
npm run build:win --prefix desktop
node desktop/scripts/package-portable.cjs
node desktop/scripts/verify-deployment.cjs
```

`SF_TEST_OUT` 指定截图/JSON 目录，默认在系统临时目录。`SF_SKIP_NET=1` 只跳过联机测试。file:// 检查拦截所有 HTTP(S) 并要求零外部请求。

打包只允许七个 ASAR 文件（package.json、main/preload/index、图标、PeerJS 和许可），删除旧构建生成的翻译/二维码库。Windows 在其他平台可交叉构建，但不能据此声称 Windows 真机测试。发布检查见 [v6 验收](VERIFICATION_v6.0.md)。

以下章节为历史架构，旧回归脚本应在相应版本标签执行；不能用它们测试 v5 的新入口。

## v4.0 装甲攻城模块

- `src/siege-sim.js`：无 DOM 的确定性模拟，可直接 Node require；输入、碰撞、伤害、三塔、经济、改装、回合与 AI。
- `src/siege-render.js`：原创 Canvas 像素渲染、三主题缓存、按纵坐标遮挡、短时效果。画质不写模拟。
- `src/siege-net.js`：PeerJS 房间与版本协议、连接绑定槽位、消息限额、快照序号、断线清理；供应商库与许可位于 `vendor/`。
- `src/siege-app.js` / `styles/ironclash.css`：独立默认入口、键盘/触控、HUD、双人改装、大厅与经典入口。`boot.js` 同一时刻只推进所选游戏。
- 60Hz 权威模拟，15Hz 快照；客端渲染插值。房主不是可信反作弊服务器，房间不提供竞技排位。
- `test-ironclash.cjs`：纯模拟九组契约、全部改装效果与完整对局确定性。
- `playtest-ironclash.cjs`：双人键盘、双人选卡、真实公共信令与双端状态一致。
- `qa-ironclash.cjs`：四人真实连接、满员/槽位/房主退出、三主题、低画质、十语入口、手机触控、经典入口。
- 测试使用 `PLAYWRIGHT_MODULE` 指向安装好的 Playwright，`SF_TEST_URL` 指向源码或正式合并包，可用 `CHROME_PATH` 指定浏览器。
- `npm ci --prefix desktop` 后运行 `npm run build:app --prefix desktop`，构建会内联全部 `src/` 脚本与样式，并复制 PeerJS 及许可。离线测试通过 `node desktop/scripts/test-offline.cjs` 执行。
- 自建网络配置和能力边界见 [IRONCLASH.md](IRONCLASH.md)。新增模式不复用经典存档格式。

## v3.0 断层行动模块

- `src/frontline.js`：战役中继状态机、收益、指挥支援、旧档迁移。由固定更新步长推进；主题渲染不写战斗状态。
- `src/faultline-visual.js`：道路标记、中继实体与进度、支援预警、雷达及新版 HUD，在通用绘制模块之后加载。
- `src/faultline-i18n.js`：十语新增词条，在翻译运行时初始化之前合并；`styles/faultline.css` 为新版菜单样式。
- `src/map.js`：三大战区及种子掩体；`flowTo` 缓存最多 16 个目标，以 `mapVersion` 统一失效，避免中继敌人来回重建流场。
- 新存档的 `frontline` 字段保存战区、支援、能量、设施及待执行前摇。旧档保留原地图，只在可达地块建立中继，继续使用 `sf.save.v2`。
- 新回归为 `test-frontline.cjs` 与 `test-faultline-ui.cjs`。与原四组测试均支持源码和合并包 URL。设计及验证见 [REDESIGN_v3.0.md](REDESIGN_v3.0.md) / [VERIFICATION_v3.0.md](VERIFICATION_v3.0.md)。

## v2.15 模块架构与稳定模拟

`index.html` 按依赖顺序加载 classic scripts；共享 lexical scope 保留旧函数契约，不依赖前端框架。离线构建按相同顺序合并到私有 IIFE，并用 Terser 压缩；移除控制流/字符串重混淆及其依赖。新增模块时同步 HTML 引用即可。

| 文件 | 职责 |
| --- | --- |
| `src/engine.js` | `FixedStepClock`、`BattleRandom`、`BulletGrid` |
| `src/config.js` / `content.js` / `entities.js` | 常量、主题、改装、车辆与敌人配置 |
| `src/game.js` / `strategy.js` | 战斗模拟、三路改装、塔资源与技能预警 |
| `src/persistence.js` | 保存、恢复、缺失字段兼容 |
| `src/map.js` / `terrain.js` | 地图生成、连续地表/水域、细叶与接触阴影 |
| `src/render.js` / `sprites.js` | 场景缓存、实体、特效与 HUD |
| `src/input.js` / `settings.js` | 操作、触屏、画质与本地配置 |
| `src/i18n.js` / `ui.js` | 翻译运行时、v2.15 十语词条与 DOM 界面 |
| `src/audio.js` / `leaderboard.js` / `utils.js` / `boot.js` | 音频、排行榜、工具、启动及主循环 |
| `styles/game.css` | 全部页面样式与响应式布局 |

- `FixedStepClock` 固定 1/60 秒、每帧最多追赶 6 步，页面隐藏后重置累计时间，避免补算后台战斗。
- `BattleRandom` 只供战斗和地图使用；特效使用独立随机流。新存档记录种子和状态，旧档补默认值。渲染或画质变化不消耗战斗随机数。
- `BulletGrid` 用扫掠 AABB 查候选，按原数组顺序排序，再运行原精确相交检测；保留高速弹、穿透与互抵判定顺序。
- 主题缓存只保留当前与下一主题；空闲时预热下一主题，地图身份或画质变化后重建。墙体接触阴影在动态层读取当前地图，销毁不留下旧阴影。
- 流畅档限制 DPR ≤ 1、缓存 1×、粒子 180、履带痕迹 80、天气取 1/3；精细档保留原上限。两档都运行完整 60Hz 逻辑。
- `strategy.js` 集中管理三路改装、联动预览、零件开销、塔操作与敌方预警绘制；`persistence.js` 保存对应资源、战报、超载和技能前摇。

回归入口为 `desktop/scripts/test-{visual,engine,strategy,display}.cjs`，共同接受 `PLAYWRIGHT_MODULE`、`CHROME_PATH` 和 `SF_TEST_URL`。分别在源码服务器与正式合并包服务器运行；性能方法、原始 JSON 和验证边界见 [OPTIMIZATION_v2.15.md](OPTIMIZATION_v2.15.md)。

v2.14 场景由 `drawEnvironmentProp` 的十二主题独立造型库和 `drawThemeProps` 的确定性选址组成。地标/副地标各一处，其余四种陈设至多两处。选址只读地图和塔位置；缓存按主题与地图对象身份更新，砖块损伤不会触发每帧重建。所有造型均为 Canvas 程序图形，无新增图片依赖。设计说明见 [ENVIRONMENT_v2.14.md](ENVIRONMENT_v2.14.md)。

双语采集：设置 `SF_TEST_URL`、`PLAYWRIGHT_MODULE`，运行 `node desktop/scripts/capture-visual.cjs`。该脚本固定随机种子、暂停自动帧循环，通过游戏原有函数设置展示场景；同一状态切换 `zh-CN`/`en` 后分别截图，输出到 `docs/media/<语言>/`。GIF 帧临时保存到系统临时目录，用 `python3 desktop/scripts/encode-media.py <帧目录>`（需要 Pillow）编码。两份 README 分别引用对应语言，素材索引记录截图与对照表区别。

## v2.13 战斗识别与纯外观轮换

- `rotateVisualTheme()` 仅更新 `theme`、`themeCache`、`themeCacheId` 和提示时长。不能调用地图/波次/核心/塔的初始化路径。`updateVisuals(dt)` 只在有效战斗中减少 `themeRemaining`，默认 45 秒，固定主题停用；新局重置、换波延续、存档恢复。
- `MODULE_VISUALS` 记录图形类别和图鉴说明，`drawModule` 绘制弹芯/引擎/装甲/磁铁/雷达/冰晶/无人机等实体轮廓。`moduleEvent` 对接获取、有效命中、治疗、格挡、组合与技能，限制 24 个特效并对重复提示限频；`drawModuleEffects` 绘制车体设备、实际触发动画与收束轨迹。
- `drawPowerup` 复用对应实体轮廓，使用浮动、摆动、机械运动、阴影与过期闪烁；`drawLoadoutRibbon` 在场地下方 706–740 区域显示轮播改装，避免占用双人 HUD。
- `drawTowerSkin` 包含十二种主题装饰与材料，红/蓝底条标识阵营，武器形状仍由原塔类型决定；塔残骸也保留主题材质。
- `drawThemeProps` 的最终地表重绘后增加确定性颗粒；坦克车体改银灰/棕灰金属色，阵营边框保持。细叶植被按主题缓存最多 32 张精灵再绘制摆动，不逐帧重画叶片。`groundMarks` 最多 240 个、18–25 秒过期，换波和读档清空；不进入战局存档。
- `stripMatchArena` 同步清理 map/mask/brickHp/brickSide，非核心模式恢复旧档也调用。核心战役的新波次规则保持，不能用换波模拟换肤。
- 首页移除关键配置的 details 容器，`UI.drawHangarTank` 使用原创正交投影几何，参考来源与逐项视觉覆盖见 [设计说明](VISUAL_UPGRADE_v2.13.md)。
- 可复现浏览器回归：启动根目录 HTTP 服务后运行 `PLAYWRIGHT_MODULE=/path/to/playwright SF_TEST_URL=http://127.0.0.1:8000/ node desktop/scripts/test-visual.cjs`。可通过 `CHROME_PATH` 指定 Chrome。测试包含五模式十二主题状态深比较、暂停/存档计时、旧档清理、真实改装/拾取/技能与不同视口。

## v2.12 打击反馈与视口适配

- `armorImpact(t, hit, heavy)` 接入 `damageEnemy`、`damagePlayer`、`damageAlly`；主炮传入碰撞点与方向。新增 `ember`、`impact`、`fireball` 粒子，`explode` 增加金属碎片与烟尘；`addParticle` 入队即限制 500 个，`updateParticles` 负责衰减/扩散/过期。
- `Sound.armorImpact` 组合噪声、低频三角波和金属余音，间隔至少 45ms；`Sound.explode` 组合爆裂、主体、低频与尾声，间隔至少 55ms。静音/音频尚未解锁时不调度；音源结束后断开临时音频节点。原配乐保持。
- `resizeCanvas` 读取 `visualViewport`（回退 innerWidth/Height）并扣除 body 的 safe-area padding，按 `min(width/1000,height/740)` 计算 `--battle-width/height`。CSS 同比例应用既有 `--stage-zoom`。window/visualViewport resize、orientationchange、body ResizeObserver 覆盖视口变化。
- Canvas backing store 按显示尺寸与设备像素比采样，倍率限制 .5–2；输入仍按实际 Canvas DOMRect 映射 1000×740，不改变场内坐标或触控命中契约。
- `UI.drawHangarTank` 使用 1440×720 backing store 绘制大幅斜视战车，CSS 分桌面/手机竖屏/横屏布局，图形等比例展示。
- 对应回归验证真实炮弹命中特效坐标、敌我击毁、音频调度/静音/限频、粒子上限/过期；七种视口、非对称安全区、横竖屏变化与触屏射击。

## v2.11 掉落增强、简约界面与主题材质

- `BUFFS` 定义五种增强；`killEnemy` 独立进行 22% / 40% / 100% 掉落判定，`POWERUPS` 注册 `buff_*`，普通补给池在注册前固定。`spawnPowerup` 避免补给重叠，`applyPowerup` 将拾取者等级提升至 3，满级转治疗与积分；保存前将道具 life 清零。
- `buffLoadouts[2]` 保存本局双人等级，玩家 `buffs` 引用对应背包；新局重置，换波与出生保留。`protocolHit` / `updateProtocol` 保留旧方法名但按各 Buff 等级独立运算；铜墙铁壁拥有独立 `fortressCd`，不与狂化共享。
- 存档仍用 `sf.save.v2`，保存 `buffLoadouts`、玩家 `buffMeters`、冷却与 `themeChoice`；旧 `protocolId` 仅在继续旧局时转换为一级 Buff，保留 hp/maxHp。首页不再读写协议选择。
- `WORLD_PALETTES` 给 12 种主题定义地面、砖、植被与陈设类型。`drawThemeProps` 在缓存阶段绘制路径、地表颗粒、骨骼、蕨叶、冰晶、花丛、电路等；砖材质、钢墙和动态植被按主题分支，河岸仅绘制水域外缘。所有资产为本地 Canvas 程序绘制。
- `UI.drawHangarTank` 为蓝白圆角简约坦克；首页配置折叠，`drawHUD` 优先目标/核心/比分/HP/技能/Buff，完整构筑与防御塔计数移至暂停详情。图鉴新增 Buff 页。触屏命中区域契约不变。
- `__SF_DATA` 暴露 `BUFFS`、`POWERUPS`、`buffLevel` 与地图调试数据；回归覆盖真实炮弹、三级数值、掉落阈值、共存/双人/存档/重生/旧档与 12×5 渲染。

## v2.9 白色科技界面与新配乐

- `#stage.menu-open` 仅在首页使用全窗口尺寸；`UI.hideAll` 恢复原战斗比例，设置中的游戏画面缩放仍适用于战斗。
- `Sound.setMusicScene(menu/battle/none)` 创建独立增益总线做交叉淡化，旧总线 1.8 秒后断开；结束的振荡器与增益节点主动释放。主循环调度 220ms 音符窗口。
- 首页由横向标题区与三栏配置组成；白色基底、荧光蓝线条和蓝图装甲，弹窗及布局编辑工具栏同步更新。880px 以下配置为两栏，520px 以下单栏，保留 RTL 和长标题适配。
- `Sound.scores` 存放两套八小节旋律及和弦，后八小节降八度回应，完整循环 16 小节。Daybreak Parade：G 大调、96 BPM；Blue Sky Advance：C 大调、112 BPM。使用短三角波主旋律、短和弦、根音/轻军鼓，无长垫音、延迟回声、失谐或声像移动，保留 2.8kHz 低通。
- 新用户音量默认 40%，音乐总线增益系数 .65，保留已存音量。短音包络 18ms 内起音，指数衰减，每个音符完成后断开节点。
- `sf.music.enabled` / `sf.music.volume` 保存独立配乐设置；`sf.muted` 仍控制全部声音。用户手势初始化 AudioContext，隐藏页面 suspend，返回 resume；暂停、结算和回首页沿用明确的场景切换。
- 调试入口 `__SF_DATA.Sound` 可检查场景、调度步数与音频上下文状态。

## 技术边界

- `index.html` 是浏览器版的页面入口，按依赖顺序引用 `styles/game.css` 与 `src/*.js`。
- `i18n-data.js` 保存十语词典、简繁映射、动态数字模板与语言元数据；`vendor/qrcode.js` 为分享二维码库。
- 游戏单机运行不需要外部图像、字体、音频服务或后端。
- `server/` 是独立的 Express + SQLite 排行榜服务，可由同一个 Node 进程同时托管根目录游戏。
- `desktop/app/main.js` 负责 Electron 窗口、单实例、数据目录、窗口尺寸持久化、`sf:resize` / `sf:fullscreen` IPC 与外部邮件链接；`desktop/app/preload.js` 通过 `contextBridge` 暴露受限的 `window.sfDesktop`。
- `desktop/scripts/build-app.js` 从根目录读取 HTML 及其引用的本地模块，将样式与 JS 合并压缩到 `desktop/app/index.html`，并复制 `i18n-data.js` 与 `vendor/qrcode.js`。
- `desktop/app/index.html` 是生成物，不应手工修改或提交。
- 所有源码文件头、HTML meta、package 元数据与可执行文件属性必须保留 `Hublot Cheung` 版权信息；不得删除界面/战场/HUD/文档签名。

代码按职责分文件，没有前端框架。浏览器直接加载源码模块，桌面构建使用项目内的小型合并器。新增功能遵循模块边界，改动后同时检查源码与合并构建。

## 环境与运行

浏览器开发需要现代浏览器和一个静态文件服务器：

```bash
git clone https://github.com/HublotCheung/steel-frontier.git
cd steel-frontier
python3 -m http.server 8000
```

打开 `http://localhost:8000`。Windows 上可将 `python3` 换为 `py`。切换端口或协议会改变站点来源，可能看到不同的 `localStorage` 纪录与存档。

排行榜后端：

```bash
cd server
npm install
cp .env.example .env
npm start        # 默认 http://localhost:8080，同时托管根目录游戏
npm test         # Node 内置测试，使用临时数据库
```

## 源码导航

可在 `src/` 中搜索以下标识，不必依赖易变化的行号：

| 标识 | 负责内容 |
| --- | --- |
| `LANG` / `tr()` / `applyTranslations` | 十语运行时、DOM 文本/属性翻译、Canvas 文本拦截、RTL 与 `sf.lang.v1` |
| `SHARE` / `UI.openShare` / `buildScoreCard` | 分享链接、Web Share、二维码、战绩卡片与 GitHub 入口 |
| `VERSION` / `SAVE_KEY` | 版本号与存档键 `sf.save.v2` |
| `DIFFICULTIES` | 四档难度参数、双方核心重建次数、防御塔数量与敌方核心耐久 |
| `GAME_MODES` / `GAME_MODE_ORDER` | 五种游戏模式、时长、击杀/进球/占点目标与模式主题索引 |
| `RANK_TIERS` / `RANK_KEY` / `RankStore` | 排位段位、RP 增减、`sf.rank.v1` 本地存储 |
| `PLAYER_CLASSES` / `TACTICAL_SKILLS` / `SKILL_COMBOS` / `TACTICAL_COMBOS` | 座驾职业、主动技能、战术技能、人形机甲、技能/战术联动与敌方机甲 |
| `ENEMY_FORMS` / `AI_TUNING` | 敌方机甲形态、持续时间与四档 AI 反应/闪避/协同参数 |
| `THEMES` / `themeForWave` | 主题配色、地面陈设与轮换 |
| `UPGRADES` / `COMBOS` / `defaultMods` | 改装、组合技、上限与生效逻辑 |
| `WEAPON` / `ENEMY_TYPES` / `POWERUPS` | 武器、敌人和补给配置 |
| `Store` | 本地设置、纪录、存档与排行榜地址读写 |
| `Sound` | Web Audio 音乐与音效 |
| `Input` | 键盘、P1/P2、指针和触屏输入 |
| `generateMap` | 地图生成 |
| `startWave` / `startMatch` / `stripMatchArena` / `makeQueue` / `resetPlayers` | 战役波次、比赛模式开始、模式地图裁剪、敌军编排与出生 |
| `updateMatch` / `updateBall` / `checkFootballGoal` / `updateZone` / `endMatch` | 团队/排位比分、足球、占点、计时与模式结算 |
| `squadSize` / `spawnSquad` / `spawnAlly` / `updateAllies` | 3V3 小队编成、僚机出生、AI 更新与独立重构 |
| `allyPickTarget` / `chooseAllyDir` / `allyFlowTo` / `allyWantsFire` / `allyFire` | 僚机目标选择、寻路、绕障、对齐射击与开火 |
| `damageAlly` / `killAlly` / `hitAllyFromTower` | 僚机受伤、阵亡计分与防御塔伤害 |
| `drawAllyBars` / `drawKillFeed` | 场内僚机血条与右上角击杀信息流 |
| `buildDefenseTowers` / `updateDefenseTowers` / `defenseTowerHit` | 双方防御塔生成、索敌、光束、受损与重构 |
| `TOWER_TYPE_ORDER` / `TOWER_TYPES` / `repairTowerPulse` / `towerSplash` / `towerFrost` | 四种防御塔（哨戒/冰霜/重炮/维修）的射程、间隔、伤害、耐久与特殊行为 |
| `PLAYER_MATCH_HP` / `damagePlayer` / `towerKillCredit` | 比赛模式玩家 3 点装甲、受击无敌与塔补刀归属 |
| `CONTROLS_KEY` / `CONTROLS_DEFAULTS` / `CONTROL_POS` / `Controls` | `sf.controls.v1` 操作配置、归一化按钮坐标、显示比例与布局持久化 |
| `startJoystick` / `dpadDirAt` / `drawTouchControls` / `drawLayoutEditor` | 摇杆、D-Pad、动态按钮绘制与自定义布局编辑 |
| `openSettings` / `syncSettingsUI` / `beginLayoutDrag` | 操作与画面设置面板、布局拖动与保存 |
| `--stage-zoom` / `#stage` / `settingsScreen` | 浏览器画面尺寸、dvh/安全区与手机端舞台缩放 |
| `useSkill` / `useTransform` / `useTactical` / `deployTurret` | 玩家技能、机甲、战术技能、哨戒塔与地形改造 |
| `updateTactical` / `spawnMissile` / `airBombImpact` / `drawTacticalFields` | 导弹、磁场、空袭及其渲染 |
| `drawMecha` / `drawMatchField` / `drawDefenseTowers` / `drawMatchHUD` | 人形机甲、模式场地、防御塔与比赛 HUD |
| `hudShell` / `hudHeader` / `hudCard` / `hudCommander` / `drawHudButtons` | v2.4 玻璃 HUD 面板、标题、卡片、指挥官信息与底部工具按钮 |
| `bootScreen` / `.panel-cols` / `.panel-mode` | 启动加载页、双列战备配置与全宽模式选择 |
| `damageEnemyBase` / `repairEnemyRing` / `win` | 敌方核心攻防、重建与胜利 |
| `updateEnemies` / `useEnemySkill` / `transformEnemy` / `revertEnemyForm` | 敌方技能、机甲变形与限时解体 |
| `rebuildFlows` / `buildFlow` / `flowTo` / `chooseEnemyDir` / `tryEnemyDodge` | 三路流场、模式目标流场、走位闪避与协同 |
| `killPlayer` / `killEnemy` / `rollPowerupType` | 双人死亡/复活、击杀计分与掉落条件 |
| `damageBase` / `repairBaseRing` | 核心重建次数、基地砖环与防御塔修复 |
| `saveGame` / `restoreSave` / `readSave` | 自动存档、继续与损坏检测 |
| `applyPowerup` / `chooseReward` / `refreshCombos` | 补给、改装与组合技 |
| `Leaderboard` | 真实排行榜 HTTP 客户端 |
| `UI` | 菜单、模式选择、段位徽章、暂停、图鉴、排行榜、结算与反馈界面 |

## v2.7.1 布局编辑器内独立图标大小

- `custom[id]` 扩展为 `{x,y,size}`；`Controls.size(id, custom)` 读取该按钮大小，缺少时回退旧 `data.size`，因此旧存储无需改键。`scale`、`radius`、命中检测与渲染都读取同一尺寸。
- `layoutSelected` 表示选中按钮；`syncLayoutEditor` 同步顶部下拉框、滑块与百分比。点击 Canvas 图标或从下拉框选中后调整，其他按钮保持原大小；拖动保留 `size`。
- 编辑器使用独立 `layoutCustom` 草稿，打开时逐项复制位置与尺寸；保存时写入 `sf.controls.v1`，取消和重置均不提前写入存储。
- 验证覆盖旧统一尺寸、不同按钮独立大小、拖动后尺寸保留、保存后刷新恢复、重置后取消、触控半径，以及 1400×1000、844×390、667×375 界面。

## v2.7 阵营描边、四类防御塔与操作设置

- **阵营描边**：`drawTank()` 与 `drawMecha()` 根据 `team` / `isAlly` / `isPlayer` 计算 `edge` 颜色（玩家 `#5cf0ff`、僚机 `#8ee85a`、敌军 `#ff4d5e`），在受击白闪之后绘制外描边与 glow；机甲额外绘制脚下阵营环。不要用主炮颜色表示阵营，涂装与改装会改变炮口颜色。
- **玩家装甲**：`spawnPlayer()` 在比赛模式设置 `matchHp = PLAYER_MATCH_HP (3)`；`damagePlayer(p, dmg, byTower)` 统一扣甲、设置 0.65 秒 `invuln`，归零后调用 `killPlayer()`。战役仍保持 `matchHp = 1` 的一击损毁。存档写入 `hp/maxHp/slowTime`，恢复旧档时补齐。
- **防御塔类型**：`TOWER_TYPES` 定义 gatling / frost / cannon / repair 的 `range/cd/dmg/hp`；`buildDefenseTowers()` 按塔索引分配类型，`updateDefenseTowers()` 按类型处理索敌、冰霜减速/冻结、重炮范围伤害与维修塔修复/补盾。`towerKillCredit` 保证塔击杀不误记给最后命中者。存档写入 `typeId`，旧档按索引补齐。
- **操作配置**：`Controls.load()/save()` 读写 `sf.controls.v1`；`CONTROL_POS` 保存归一化默认坐标，`Controls.pos(id, custom)` 支持自定义坐标与左手镜像，`Controls.hitAny()` 处理按钮/摇杆命中。指针事件在布局编辑时优先进入拖动逻辑，其次才是移动与开火。
- **布局编辑**：`Game.beginLayoutDrag/moveLayoutDrag/endLayoutDrag` 在画布上拖动五个控制；`UI.openLayoutEditor` 填充当前布局草稿，保存后写入 `custom` 并立即重绘。v2.7.1 起重置只还原草稿中的位置与大小，取消不写入。
- **画面尺寸**：`--stage-zoom` 控制 `#stage` 宽度；`Controls.displayZoom()` 返回 1 / 0.82 / 0.92，`applyDisplay()` 写入 CSS 变量。移动端使用 `dvh`、`viewport-fit=cover` 与 safe-area padding。
- **桌面窗口**：`desktop/app/preload.js` 通过 `contextBridge` 暴露 `sfDesktop.resize()` 与 `toggleFullscreen()`；`main.js` 用 `ipcMain.handle('sf:resize'/'sf:fullscreen')` 校验尺寸、调用 `setContentSize` 并写入 `window-state.json`。浏览器中 `window.sfDesktop` 不存在，设置面板自动隐藏桌面窗口选项。

## v2.6 3V3 战术小队

- **编队**：`squadSize()` 在四种比赛模式返回 2（单人）或 1（本地双人）；`allyClassList()` 从三种座驾中剔除玩家已选职业，`spawnSquad()` 按剩余职业生成僚机。核心战役不生成僚机。
- **状态**：僚机存放在独立的 `game.allies` 数组，使用 `Tank` 渲染与地图碰撞，但不进入 `game.players`，因此不会读取键盘/触屏输入、不消耗玩家生命，也不会触发玩家的改装与技能逻辑。
- **AI**：`updateAllies()` 处理出生倒计时、护盾、冷却、工程型哨戒塔与每帧移动/射击。`allyPickTarget()` 依据模式选择最近敌军、足球或中心区域；`chooseAllyDir()` 在近距离使用直线追踪、远距离使用 `allyFlowTo()` 的独立流场缓存；`allyWantsFire()` 只允许对齐且路径无钢墙时开火，被砖墙卡住时允许清路。
- **伤害与计分**：敌方炮弹、敌方防御塔和敌方 AI 目标列表均已接入 `allies`；`damageAlly()` 处理护盾与受伤，`killAlly()` 设置 4.5 秒重构并在团队战/排位赛给敌方 +1 击杀。`killEnemy()` 通过 `e.lastHitBy` 识别僚机击杀并计入我方比分；防御塔补刀会清空 `lastHitBy`，不计入击杀目标。
- **模式联动**：`updateZone()`、`updateBall()` 与足球推球逻辑均包含僚机；`updateAiFocus()` 与 `targetPlayer()` 会把僚机纳入敌方目标，权重略低于玩家，避免玩家被完全忽略。
- **存档**：`saveGame()` 写入 `allies` 数组（位置、生命、职业、护盾、重构计时、击杀数等）；`restoreSave()` 在比赛模式按当前编队重建并恢复。旧 v2.2–v2.5 存档缺少该字段时会生成新的满血僚机。
- **HUD**：`drawMatchHUD()` 显示 `SQUAD` 行；`drawAllyBars()` 绘制僚机血条；`drawKillFeed()` 绘制 `S-01 ELIMINATED` / `DOWN` / `ONLINE`、`P1 DOWN`、`BOSS DOWN` 等事件。比赛 HUD 顶部的版本标识由 `VERSION` 动态生成。

## v2.5 多语言、分享与 GitHub Pages

- `i18n-data.js` 通过 `window.SF_I18N` 暴露 `languages`、`tables`、`patterns`、`patternsPost`、`s2t`；`src/i18n.js` 构建 `tr()`、短语表与正则模板。
- 中文源文本作为键；`tables[lang]` 直接保存译文的完整映射。繁體中文由 OpenCC 全文转换，粵語额外做用词替换。
- DOM 文本节点首次出现时记录原文，语言切换时重新翻译；动态插入的节点由 `MutationObserver` 捕获。`placeholder`、`title`、`aria-label`、`alt` 同步翻译。
- Canvas 通过包装 `fillText`、`strokeText`、`measureText` 翻译所有绘制文本；`spacedText` 会先翻译整句再逐字绘制。
- 动态数字文案使用 `patterns`（先于短语替换，如波次/排名/上传状态）与 `patternsPost`（后置量词，如秒/级/次/名）两阶段正则模板。
- 阿拉伯语设置 `document.documentElement.dir='rtl'`，RTL 样式集中在 `html[dir="rtl"]` 区块；Canvas 在 `lang==='ar'` 时设置 `direction='rtl'`。
- 分享面板写入 `UI.openShare()`；二维码使用 `qrcode-generator` 生成；战绩卡片使用 1200×630 Canvas 绘制，支持下载或 Web Share 文件。
- GitHub Pages 使用 **main 分支根目录**，公开地址 `https://hublotcheung.github.io/steel-frontier/`。发布后需确认 `index.html`、全部 `src/*.js`、`styles/game.css`、`i18n-data.js` 与 `vendor/qrcode.js` 均可公网访问。

## 桌面构建

建议使用受支持的 Node.js LTS 和 npm。首次安装需要联网获取 npm 依赖与 Electron；配置中固定 `electronVersion` 为 `45.5.0`，下载镜像见 `desktop/package.json` 的 `electronDownload.mirror`。

```bash
cd desktop
npm install
npm run build:app
```

`build:app` 会输出 `desktop/app/index.html`。v2.15 使用合并与标准压缩，不再重混淆；本项目源码以 PolyForm Noncommercial 1.0.0 非商业专有许可公开，严禁商业用途。

### Windows x64

```bash
npm run build:win
```

该命令先运行 `build:app`，再调用 electron-builder 的 `--win --x64 --dir`。结果在 `desktop/dist/win-unpacked/`；它是需要保留完整目录的便携应用，不是安装器。

在 Linux / macOS 交叉构建 Windows 产物时，图标和可执行资源处理可能需要额外平台工具（例如 Wine）。如有工具链问题，优先在 Windows 上复现。

### Linux x64

```bash
npm run build:linux
```

输出 `desktop/dist/linux-unpacked/`，入口为 `steelfrontier`。

### 桌面行为

Electron 启用了 `contextIsolation`、沙箱与 `webSecurity`，关闭 Node 集成及开发者工具；禁用刷新和相关快捷键，只允许通过指定处理逻辑打开 `mailto:` 外部链接。

正式包的数据目录为 EXE 同级 `SteelFrontierData`。如果目录不可写，可能影响启动或存档；建议在用户可写目录解压。窗口尺寸保存在 `SteelFrontierData/window-state.json`，窗口拖动/缩放后 350ms 防抖写入，启动时恢复。修改窗口策略、存储或外部链接时，应同时检查 `main.js`、`preload.js` 与浏览器版行为。

## 存档与排行榜开发约束

- 修改存档字段时提升 `v` 或保持向后兼容；提交前必须测试“保存 → 刷新 → 继续”。损坏存档必须被 `readSave()` 拒绝，不能让页面白屏。
- v2.4.0 保持 `sf.save.v2` 键并扩展可选字段；读取 v2.2 / v2.1 / v2.0 旧档时会补齐游戏模式、核心摧毁计数、防御塔、比赛/足球/占点、排位结果字段。旧档默认按核心战役继续。不要删除这段迁移逻辑。
- 不把临时导弹、炸弹、空袭标记、炮弹、粒子和 UI 状态写入存档；游戏模式、双方核心耐久/次数/摧毁计数、防御塔、比赛比分/计时/足球/占点、玩家职业与技能、战术冷却、机甲剩余时间、敌军变形与时限、哨戒塔、波次队列和改装必须完整。
- 战术技能持续效果不随存档恢复，只保留冷却；继续游戏时从当前局势重新开始。
- 排位数据单独保存到 `sf.rank.v1`，不写入对局存档；清档、失败或主动放弃对局不得误删段位。
- 新模式上线时必须检查比赛状态机（开始、计时、目标达成、时间到、平局、结算、重试、继续）与核心战役互不干扰。
- 排行榜客户端不得内置假数据；服务器不可达时显示失败状态，而不是演示榜单。当前 API 仅接受 `solo|coop` 与核心战役成绩，新模式成绩只保存在本地。
- API 地址读取顺序：`window.SF_LEADERBOARD_API_BASE` → `window.SF_API_BASE` → `localStorage.sf.apiBase` → 同源。
- 服务端契约见 `server/README.md`；修改字段时同步更新客户端、校验、测试与文档。

## 手工验证

目前没有自动化游戏回归套件。按改动范围记录实际执行的检查，不要把未执行的平台写成通过：

| 范围 | 建议检查 |
| --- | --- |
| 基础输入 | 名字、涂装、四档难度、五种游戏模式、单人/双人；移动、持续开火、暂停/继续、静音、全屏 |
| 模式规则 | 团队战 20 击杀、排位 RP 增减与段位显示、足球进球/重新开球、占点守卫/争夺、时间到判定、平局、重试保留模式 |
| 游戏模式 UI | 模式按钮选中态、模式说明、段位徽章、结算统计标签、排位结算条、比赛模式隐藏排行榜上传 |
| 防御塔 | 四档数量、双方位置、四种类型（哨戒/冰霜/重炮/维修）、射程/伤害/耐久、冰霜减速与冻结、重炮范围伤害、维修塔补盾、砖墙阻挡、18 秒重构、塔击杀不计团队目标、核心重建修复、存档类型恢复 |
| 阵营与装甲 | 玩家青 / 僚机绿 / 敌军红描边、机甲阵营环、比赛模式 3 点装甲、0.65 秒受击无敌、三次命中后阵亡、战役一击损毁、HUD 血量 |
| 操作与画面 | 摇杆/方向键切换、按钮 70%–130%、左右手布局、自定义拖动与保存/重置/取消、画面尺寸四档、手机横竖屏与安全区、桌面窗口尺寸/全屏/持久化 |
| 座驾 / 技能 | 三种职业的被动、主动技能、战术技能、人形机甲、冷却/时限、技能与战术联动、HUD 提示 |
| 机甲 | 三职业机甲外观差异、8–9 秒时限、38–40 秒冷却、机甲中 E 联动、死亡中断、存档恢复 |
| 双人 | 两名玩家同时移动开火、共享生命、队友阵亡后继续、复活倒计时、补给拾取、职业/HUD |
| 敌方核心 | 敌核耐久/重建次数、砖环、敌方炮弹不误伤己核、胜利结算与排行榜提交 |
| 敌方 AI | 三路流场攻核、模式目标（玩家/足球/占点）、走位闪避、集火/回防、协同护盾/指挥增益、技能与限时机甲、四档难度差异 |
| 战术技能 | 导弹锁敌/攻核、磁场减速/牵引/消弹、空袭标记/炸弹、磁轨导弹/引力空袭/饱和打击 |
| 生命周期 | 返回菜单、重新开局、自动暂停、结算后重试、比赛模式重新开始 |
| 存档 | 10 秒自动保存、暂停保存退出、继续位置/波次/模式/比分/计时/足球/占点/防御塔/改装/职业/技能/战术冷却/机甲时限/炮塔/敌核/AI 编队、清波阶段保存、损坏存档、v2.2/v2.1/v2.0 旧档迁移、失败/胜利后清档、段位不被清档影响 |
| 波次 | 清波奖励、三选一改装、组合技激活、图鉴、下一波地图和主题、每 5 波首领 |
| 生存规则 | 普通死亡与主炮降级、复活协议、核心维修、双方核心次数、按次数自动重建、次数耗尽后失败/胜利 |
| 既有机制 | 半砖方向、炮弹互抵、树林视野、树林内敌军可命中 |
| 排行榜 | 空库、真实提交、难度/模式筛选、429 限流、服务器不可达提示、同源与跨域、非核心战役隐藏上传 |
| 移动端 | 横屏布局、菜单模式选择与滚动、摇杆、右半区持续开火、触点释放 |
| 发布包 | 解压后运行、音效、可写数据目录、关闭重开、附带 LICENSE.txt、EULA.md 与校验 |

发布前建议同时运行 `cd server && npm test`，并对浏览器版执行一次完整回归。

## 制作 Windows 便携 ZIP

使用 `node desktop/scripts/package-portable.cjs /absolute/staged/project`。先在指定目录完成 `desktop` 的 Windows 构建；脚本核对 ASAR 的允许文件、版本及内容，附带许可证与说明，生成并校验 ZIP，输出到当前仓库 `release/`。需要系统 `zip` / `unzip`。v3.0 正式入口为 465,992 字节，不含词典、二维码库或 Electron 本体。

构建完成后，将 `desktop/dist/win-unpacked/` 整个目录放入 `SteelFrontier/` 顶层，附带 LICENSE.txt、EULA.md 与便携说明，再压缩。Linux 环境可使用 `zip`：

```bash
rm -rf /tmp/sf-stage
mkdir -p /tmp/sf-stage/SteelFrontier
cp -a desktop/dist/win-unpacked/. /tmp/sf-stage/SteelFrontier/
cp LICENSE.txt /tmp/sf-stage/SteelFrontier/LICENSE.txt
cp EULA.md /tmp/sf-stage/SteelFrontier/EULA.md
cp docs/PORTABLE-README.txt /tmp/sf-stage/SteelFrontier/README.txt
mkdir -p release
cd /tmp/sf-stage
zip -rq "$OLDPWD/release/SteelFrontier-Windows-x64-Portable.zip" SteelFrontier
cd "$OLDPWD"
sha256sum release/SteelFrontier-Windows-x64-Portable.zip | sed 's#release/##' > release/SteelFrontier-Windows-x64-Portable.zip.sha256
```

请保留 Electron / Chromium 随包生成的许可证文件，不要把本机 `SteelFrontierData`、`node_modules` 或 token 放进发布包。

## 发布约定

1. 同步版本号：`src/config.js` 的 `VERSION`、`index.html` 签名、`desktop/package.json` 与 lockfile、README、CHANGELOG 与便携说明；Electron 从包元数据读取版本，确认 LICENSE/EULA 与包元数据一致。
2. 执行相关手工检查，在目标系统验证桌面包；运行后端测试。
3. 创建 ZIP 和 SHA-256 文件。ZIP 作为 Release 附件上传，不纳入 Git；校验文件保存在 `release/`。
4. 将源码、文档和校验文件提交并推送到 `main`；不要强推。
5. 创建 `vX.Y.Z` Release，附加 ZIP 与 `.sha256`，核对上传文件大小、哈希与 Release 状态。

```bash
gh release create vX.Y.Z \
  release/SteelFrontier-Windows-x64-Portable.zip \
  release/SteelFrontier-Windows-x64-Portable.zip.sha256 \
  --repo HublotCheung/steel-frontier \
  --target main \
  --title "钢铁前线 · Steel Frontier vX.Y.Z" \
  --notes-file /path/to/release-notes.md
```

不要为文档更新重建已有标签或替换已验证的历史发布包。桌面依赖已锁定版本时，优先使用 `npm ci` 复现构建环境。

## 文档素材

`docs/media/` 的 PNG 来自真实运行画面，不是概念图。截图不要暴露个人信息、浏览器账号或本机路径；更新时同步 [素材说明](media/README.md)，保留能说明实际版本与采集方式的信息。

## v2.4 界面系统

- CSS 变量集中在 `:root`：近黑背景、冰蓝/薄荷强调、银灰文本、玻璃面板与 10/14/22px 圆角；新增样式统一追加在 `v2.4 interface system` 区块。
- 菜单使用 `.panel-cols` 双列配置与 `.panel-mode` 全宽模式行；移动端断点改为单列并允许菜单滚动。
- Canvas HUD 使用 `hudShell` / `hudHeader` / `hudCard` / `hudCommander` / `drawHudButtons` 等辅助方法；战役与比赛 HUD 共享同一视觉层级。
- `#bootScreen` 为启动/加载页，自动淡出且不拦截点击；所有屏幕保留 Hublot Cheung 签名或版权行。
- 修改界面时保持 `prefers-reduced-motion`、移动端滚动、双列/单列切换与 HUD 264px 宽度约束；不要删除签名、版权或非商业标识。

---

© 2026 **Hublot Cheung** · Steel Frontier / 钢铁前线 · PolyForm Noncommercial 1.0.0 · 严禁商业用途。
