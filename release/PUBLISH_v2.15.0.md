# v2.15.0 发布记录

2026-12-05：源码、v2.15.0 标签、双语素材、正式 Release 与 GitHub Pages 均已发布，线上文件和附件摘要核对通过。

- 标签代码提交：`fae70392e60ecdd579e243089e1c7da80051ca8b`
- 在线游玩：https://hublotcheung.github.io/steel-frontier/
- Release：https://github.com/HublotCheung/steel-frontier/releases/tag/v2.15.0

- 发布说明：[RELEASE_NOTES_v2.15.0.md](RELEASE_NOTES_v2.15.0.md)
- Windows ZIP：146,600,204 字节
- ZIP SHA-256：`c80be168af736f360919c46be6b95148a072526255efdd0fd573740625ad8141`
- 正式 HTML：439,551 字节；v2.14 对照包为 2,958,032 字节，入口体积减少约 85%。这不包含另附词典、二维码库与 Electron 运行时。
- ASAR：版本 2.15.0；七个运行文件与构建输入逐字节相同，资源均离线可用，无用户数据或凭据。
- ZIP 完整性、随包许可证/说明、SHA-256 通过。
- 四组浏览器回归已在源码与正式包运行；最终翻译修复后，策略 42 项和七视口/触屏显示复测通过。排行榜后端 15 项测试通过。
- 中文、英文各 29 张 PNG 和一段 50 帧/五秒 GIF；文件名、尺寸匹配，语言图像不同；文档链接检查通过。
- [性能原始记录与测试边界](../docs/OPTIMIZATION_v2.15.md)。

Windows 为 macOS 交叉构建，未在 Windows 真机试玩；手机图为 Chrome 视口模拟。

## 线上核验

- Release ID `470108193`，公开正式版本，已标记为 Latest；ZIP 和校验文件状态均为 `uploaded`。
- GitHub ZIP digest 与本地 SHA-256 一致；校验文件 SHA-256 为 `b57047e19dbaa83c11e3199ec61492b70dbffb32d7d427ebf9c051b02257888d`，与 GitHub digest 一致。
- Pages 部署 `47492719888` 成功，部署代码为上述标签提交。
- 线上入口、19 个运行模块、CSS、词典、二维码库、中英文 README、素材索引及六张中英文样板截图，共 32 个文件，均与本地逐字节一致。
- 实际访问在线首页显示 V2.15.0；通过界面进入核心战役、暂停并继续，浏览器控制台无消息。完整玩法回归结果见前文。
- 本记录的后续提交只更新发布证据，不移动版本标签或替换附件。
