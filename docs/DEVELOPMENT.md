# 开发与发布指南

[返回项目首页](../README.md) · [贡献指南](../CONTRIBUTING.md)

## 技术边界

- `index.html` 是浏览器版的唯一运行入口，包含内联 CSS、Canvas 2D 游戏逻辑、Web Audio 合成音乐与音效。
- 游戏运行不需要外部图像、字体、音频服务或后端。
- `desktop/app/main.js` 负责 Electron 窗口、单实例、数据目录和外部邮件链接。
- `desktop/scripts/build-app.js` 从根目录读取 HTML，压缩样式并混淆脚本，写入 `desktop/app/index.html`。
- `desktop/app/index.html` 是生成物，不应手工修改或提交。

代码采用单文件游戏实现，没有前端框架、模块打包器或数据库。新增功能优先遵循现有区块划分，避免为了目录结构而重写运行逻辑。

## 环境与运行

浏览器开发需要现代浏览器和一个静态文件服务器。以下示例使用 Python 3：

```bash
git clone https://github.com/HublotCheung/steel-frontier.git
cd steel-frontier
python3 -m http.server 8000
```

私有仓库克隆需要已授权的 GitHub 账号。请使用凭据管理器或 `gh auth`，不要把 token 写在 remote URL、代码或提交信息中。

Windows 上可将 `python3` 换为 `py`。打开 `http://localhost:8000` 后使用浏览器开发者工具调试。切换端口或协议会改变站点来源，可能看到不同的 `localStorage` 纪录。

## 源码导航

可在 `index.html` 中搜索以下标识，不必依赖易变化的行号：

| 标识 | 负责内容 |
| --- | --- |
| `DIFFICULTIES` | 四档难度参数 |
| `THEMES` / `themeForWave` | 主题配色与轮换 |
| `UPGRADES` / `defaultMods` | 改装候选、上限与生效逻辑 |
| `WEAPON` / `ENEMY_TYPES` / `POWERUPS` | 武器、敌人和补给配置 |
| `Store` | 本地设置与纪录读写 |
| `Sound` | Web Audio 音乐与音效 |
| `Input` | 键盘、指针和触屏输入 |
| `generateMap` | 地图生成 |
| `startWave` / `makeQueue` | 波次与敌军编排 |
| `killPlayer` / `rollPowerupType` | 复活与掉落条件 |
| `startCoreCrisis` / `updateCoreCrisis` | 核心重建倒计时 |
| `applyPowerup` / `chooseReward` | 补给拾取与改装选择 |
| `UI` | 菜单、结算、反馈与改装界面 |

## 桌面构建

建议使用受支持的 Node.js LTS 和 npm。首次安装需要联网获取 npm 依赖与 Electron；配置中固定 `electronVersion` 为 `45.5.0`，下载镜像见 `desktop/package.json` 的 `electronDownload.mirror`。

```bash
cd desktop
npm install
npm run build:app
```

`build:app` 会输出 `desktop/app/index.html`。混淆用于发布加工，不是安全边界或源码保密承诺。

### Windows x64

建议在 Windows x64 构建和验收：

```bash
npm run build:win
```

该命令先运行 `build:app`，再调用 electron-builder 的 `--win --x64 --dir`。结果在 `desktop/dist/win-unpacked/`；它是需要保留完整目录的便携应用，不是安装器。

在 Linux / macOS 交叉构建 Windows 产物时，图标和可执行资源处理可能需要额外平台工具（例如 Wine）。如有工具链问题，优先在 Windows 上复现，不要把构建成功等同于 Windows 运行验证。

### Linux x64

```bash
npm run build:linux
```

配置输出 `desktop/dist/linux-unpacked/`，入口为 `steelfrontier`。当前公开给仓库协作者下载的 v1.2.0 Release 仅包含 Windows 包；Linux 构建脚本的存在不表示已有 Linux 发布验收。

### 桌面行为

Electron 启用了 `contextIsolation`、沙箱与 `webSecurity`，关闭 Node 集成及开发者工具；禁用刷新和相关快捷键，只允许通过指定处理逻辑打开 `mailto:` 外部链接。

正式包的数据目录为 EXE 同级 `SteelFrontierData`。如果目录不可写，可能影响启动或保存；建议在用户可写目录解压。修改窗口策略、存储或外部链接时，应同时检查 `main.js` 与浏览器版行为。

## 手工验证

目前没有自动化游戏回归套件。按改动范围记录实际执行的检查，不要把未执行的平台写成通过：

| 范围 | 建议检查 |
| --- | --- |
| 基础输入 | 名字、涂装、四档难度；移动、持续开火、暂停/继续、静音、全屏 |
| 生命周期 | 返回菜单、重新开局、切换窗口自动暂停、结算后重试 |
| 波次 | 清波奖励、三选一改装、下一波地图和主题、每 5 波首领 |
| 生存规则 | 普通死亡与主炮降级、复活协议、核心维修、10 秒重建成功/超时、第二次核心被毁 |
| 数据 | 刷新后保留设置与分难度纪录，不保留当前对局 |
| 移动端 | 横屏布局、摇杆、右半区持续开火、触点释放 |
| 发布包 | 解压后运行、音效、可写数据目录、关闭重开、附带许可与校验 |

本次文档素材采集中，已在 Chromium 实际操作菜单、移动、开火、暂停与继续，未出现页面脚本错误；这不替代完整玩法或 Windows EXE 验收。

## 制作 Windows 便携 ZIP

从仓库根目录执行下面的 **PowerShell** 示例。前提是已运行 `npm run build:win`。步骤会新建一个临时打包目录，并将整个应用放在 `SteelFrontier/` 顶层目录中。

```powershell
$stage = Join-Path $env:TEMP ("SteelFrontier-" + [guid]::NewGuid())
$app = Join-Path $stage "SteelFrontier"
New-Item -ItemType Directory -Path $app -Force | Out-Null
Copy-Item ".\desktop\dist\win-unpacked\*" $app -Recurse
Copy-Item ".\LICENSE.txt" (Join-Path $app "EULA.txt")
Copy-Item ".\docs\PORTABLE-README.txt" (Join-Path $app "README.txt")
New-Item -ItemType Directory -Path ".\release" -Force | Out-Null
$zip = Join-Path (Resolve-Path ".\release").Path "SteelFrontier-Windows-x64-Portable.zip"
Compress-Archive -Path $app -DestinationPath $zip -Force
$hash = (Get-FileHash $zip -Algorithm SHA256).Hash.ToLowerInvariant()
$line = "$hash  SteelFrontier-Windows-x64-Portable.zip"
[IO.File]::WriteAllText("$zip.sha256", "$line`n", [Text.Encoding]::ASCII)
Remove-Item $stage -Recurse -Force
```

请保留 Electron / Chromium 随包生成的许可证文件，不要把本机 `SteelFrontierData` 或 token 放进发布包。`Compress-Archive` 的压缩参数可能与旧包不同，因此相同源码重打包后的 ZIP 哈希不一定相同。

## 发布约定

1. 更新 `desktop/package.json` 版本、`desktop/app/main.js` 中 About 版本及游戏反馈文本中的版本号；同步 `CHANGELOG.md`、便携说明和 README。
2. 执行相关手工检查，在目标系统验证桌面包。
3. 创建 ZIP 和 SHA-256 文件。ZIP 作为 Release 附件上传，不纳入 Git；校验文件保存在 `release/`。
4. 将源码、文档和对应校验文件提交到审核后的目标分支。为本次提交创建 `vX.Y.Z` Release。
5. 附加 ZIP 与 `.sha256`，核对上传文件大小、哈希和 Release 状态。仓库保持私有。

使用 GitHub CLI 时，先通过用户自己的凭据管理方式认证。以下是**新版本**发布示例；把版本替换为实际待发布版本，确认标签尚未存在：

```bash
gh release create vX.Y.Z \
  release/SteelFrontier-Windows-x64-Portable.zip \
  release/SteelFrontier-Windows-x64-Portable.zip.sha256 \
  --repo HublotCheung/steel-frontier \
  --target main \
  --title "钢铁前线 · Steel Frontier vX.Y.Z" \
  --notes-file /path/to/release-notes.md
```

不要为文档更新重建已有 `v1.2.0` 标签或替换已验证的历史发布包。当前 npm 依赖使用版本范围，仓库尚无锁文件；重新安装不保证依赖树与原始发行构建完全一致。如需要严格可重复构建，应在实际构建验证后引入并维护锁文件。

## 文档素材

`docs/media/` 的 PNG 和 GIF 来自真实运行画面，不是概念图。截图不要暴露个人信息、浏览器账号或本机路径；更新时同步 [素材说明](media/README.md)，保留能说明实际版本与采集方式的信息。
