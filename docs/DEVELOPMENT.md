# 开发与发布指南

[返回项目首页](../README.md) · [贡献指南](../CONTRIBUTING.md) · 对应版本 **v2.2.0**

## 技术边界

- `index.html` 是浏览器版的唯一运行入口，包含内联 CSS、Canvas 2D 游戏逻辑、存档、排行榜客户端、Web Audio 合成音乐与音效。
- 游戏单机运行不需要外部图像、字体、音频服务或后端。
- `server/` 是独立的 Express + SQLite 排行榜服务，可由同一个 Node 进程同时托管根目录游戏。
- `desktop/app/main.js` 负责 Electron 窗口、单实例、数据目录和外部邮件链接。
- `desktop/scripts/build-app.js` 从根目录读取 HTML，压缩样式并混淆脚本，写入 `desktop/app/index.html`。
- `desktop/app/index.html` 是生成物，不应手工修改或提交。

代码采用单文件游戏实现，没有前端框架或模块打包器。新增功能优先遵循现有区块划分，避免为了目录结构而重写运行逻辑。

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

可在 `index.html` 中搜索以下标识，不必依赖易变化的行号：

| 标识 | 负责内容 |
| --- | --- |
| `VERSION` / `SAVE_KEY` | 版本号与存档键 `sf.save.v2` |
| `DIFFICULTIES` | 四档难度参数、玩家核心重建次数与敌方核心耐久 |
| `PLAYER_CLASSES` / `TACTICAL_SKILLS` / `SKILL_COMBOS` / `TACTICAL_COMBOS` | 座驾职业、主动技能、战术技能、人形机甲、技能/战术联动与敌方机甲 |
| `ENEMY_FORMS` / `AI_TUNING` | 敌方机甲形态、持续时间与四档 AI 反应/闪避/协同参数 |
| `THEMES` / `themeForWave` | 主题配色、地面陈设与轮换 |
| `UPGRADES` / `COMBOS` / `defaultMods` | 改装、组合技、上限与生效逻辑 |
| `WEAPON` / `ENEMY_TYPES` / `POWERUPS` | 武器、敌人和补给配置 |
| `Store` | 本地设置、纪录、存档与排行榜地址读写 |
| `Sound` | Web Audio 音乐与音效 |
| `Input` | 键盘、P1/P2、指针和触屏输入 |
| `generateMap` | 地图生成 |
| `startWave` / `makeQueue` / `resetPlayers` / `freePointNear` | 波次、敌军编排、玩家出生与安全落点 |
| `useSkill` / `useTransform` / `useTactical` / `deployTurret` | 玩家技能、机甲、战术技能、哨戒塔与地形改造 |
| `updateTactical` / `spawnMissile` / `airBombImpact` / `drawTacticalFields` | 导弹、磁场、空袭及其渲染 |
| `drawMecha` | 玩家/敌方人形机甲骨架、步行动画、职业与兵种差异 |
| `damageEnemyBase` / `repairEnemyRing` / `win` | 敌方核心攻防、重建与胜利 |
| `updateEnemies` / `useEnemySkill` / `transformEnemy` / `revertEnemyForm` | 敌方技能、机甲变形与限时解体 |
| `rebuildFlows` / `buildFlow` / `chooseEnemyDir` / `tryEnemyDodge` | 三路流场、核心推进、走位闪避与协同 |
| `killPlayer` / `rollPowerupType` | 双人死亡、复活与掉落条件 |
| `damageBase` / `repairBaseRing` | 核心重建次数与基地砖环 |
| `saveGame` / `restoreSave` / `readSave` | 自动存档、继续与损坏检测 |
| `applyPowerup` / `chooseReward` / `refreshCombos` | 补给、改装与组合技 |
| `Leaderboard` | 真实排行榜 HTTP 客户端 |
| `UI` | 菜单、暂停、图鉴、排行榜、结算与反馈界面 |

## 桌面构建

建议使用受支持的 Node.js LTS 和 npm。首次安装需要联网获取 npm 依赖与 Electron；配置中固定 `electronVersion` 为 `45.5.0`，下载镜像见 `desktop/package.json` 的 `electronDownload.mirror`。

```bash
cd desktop
npm install
npm run build:app
```

`build:app` 会输出 `desktop/app/index.html`。混淆用于发布加工，不是安全边界或源码保密承诺；本项目源码以 MIT 许可公开。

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

正式包的数据目录为 EXE 同级 `SteelFrontierData`。如果目录不可写，可能影响启动或存档；建议在用户可写目录解压。修改窗口策略、存储或外部链接时，应同时检查 `main.js` 与浏览器版行为。

## 存档与排行榜开发约束

- 修改存档字段时提升 `v` 或保持向后兼容；提交前必须测试“保存 → 刷新 → 继续”。损坏存档必须被 `readSave()` 拒绝，不能让页面白屏。
- v2.2.0 保持 `sf.save.v2` 键并扩展可选字段；读取 v2.1 / v2.0 旧档时会补齐战术冷却、人形机甲时限、敌方 AI 编队、敌方机甲剩余时间、敌方核心与哨戒塔。不要删除这段迁移逻辑。
- 不把临时导弹、炸弹、空袭标记、炮弹、粒子和 UI 状态写入存档；双方核心耐久/次数、玩家职业与技能、战术冷却、机甲剩余时间、敌军变形与时限、哨戒塔、波次队列和改装必须完整。
- 战术技能持续效果不随存档恢复，只保留冷却；继续游戏时从当前局势重新开始。
- 排行榜客户端不得内置假数据；服务器不可达时显示失败状态，而不是演示榜单。
- API 地址读取顺序：`window.SF_LEADERBOARD_API_BASE` → `window.SF_API_BASE` → `localStorage.sf.apiBase` → 同源。
- 服务端契约见 `server/README.md`；修改字段时同步更新客户端、校验、测试与文档。

## 手工验证

目前没有自动化游戏回归套件。按改动范围记录实际执行的检查，不要把未执行的平台写成通过：

| 范围 | 建议检查 |
| --- | --- |
| 基础输入 | 名字、涂装、四档难度、单人/双人；移动、持续开火、暂停/继续、静音、全屏 |
| 座驾 / 技能 | 三种职业的被动、主动技能、战术技能、人形机甲、冷却/时限、技能与战术联动、HUD 提示 |
| 机甲 | 三职业机甲外观差异、8–9 秒时限、38–40 秒冷却、机甲中 E 联动、死亡中断、存档恢复 |
| 双人 | 两名玩家同时移动开火、共享生命、队友阵亡后继续、复活倒计时、补给拾取、职业/HUD |
| 敌方核心 | 敌核耐久/重建次数、砖环、敌方炮弹不误伤己核、胜利结算与排行榜提交 |
| 敌方 AI | 三路流场攻核、走位闪避、集火/回防、技能与限时机甲、四档难度差异、避免聚团 |
| 战术技能 | 导弹锁敌/攻核、磁场减速/牵引/消弹、空袭标记/炸弹、磁轨导弹/引力空袭/饱和打击 |
| 生命周期 | 返回菜单、重新开局、自动暂停、结算后重试 |
| 存档 | 10 秒自动保存、暂停保存退出、继续位置/波次/改装/职业/技能/战术冷却/机甲时限/炮塔/敌核/AI 编队、清波阶段保存、损坏存档、v2.1 与 v2.0 旧档迁移、失败/胜利后清档 |
| 波次 | 清波奖励、三选一改装、组合技激活、图鉴、下一波地图和主题、每 5 波首领 |
| 生存规则 | 普通死亡与主炮降级、复活协议、核心维修、双方核心次数、按次数自动重建、次数耗尽后失败/胜利 |
| 既有机制 | 半砖方向、炮弹互抵、树林视野、树林内敌军可命中 |
| 排行榜 | 空库、真实提交、难度/模式筛选、429 限流、服务器不可达提示、同源与跨域 |
| 移动端 | 横屏布局、摇杆、右半区持续开火、触点释放 |
| 发布包 | 解压后运行、音效、可写数据目录、关闭重开、附带 MIT 许可与校验 |

发布前建议同时运行 `cd server && npm test`，并对浏览器版执行一次完整回归。

## 制作 Windows 便携 ZIP

构建完成后，将 `desktop/dist/win-unpacked/` 整个目录放入 `SteelFrontier/` 顶层，附带 MIT 许可与便携说明，再压缩。Linux 环境可使用 `zip`：

```bash
rm -rf /tmp/sf-stage
mkdir -p /tmp/sf-stage/SteelFrontier
cp -a desktop/dist/win-unpacked/. /tmp/sf-stage/SteelFrontier/
cp LICENSE.txt /tmp/sf-stage/SteelFrontier/LICENSE.txt
cp docs/PORTABLE-README.txt /tmp/sf-stage/SteelFrontier/README.txt
mkdir -p release
cd /tmp/sf-stage
zip -rq "$OLDPWD/release/SteelFrontier-Windows-x64-Portable.zip" SteelFrontier
cd "$OLDPWD"
sha256sum release/SteelFrontier-Windows-x64-Portable.zip | sed 's#release/##' > release/SteelFrontier-Windows-x64-Portable.zip.sha256
```

请保留 Electron / Chromium 随包生成的许可证文件，不要把本机 `SteelFrontierData`、`node_modules` 或 token 放进发布包。

## 发布约定

1. 同步版本号：`index.html` 的 `VERSION`、`desktop/package.json`、`desktop/app/main.js` 的 About 版本、README、CHANGELOG 与便携说明。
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
