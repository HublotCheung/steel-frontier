# v2.12.0 发布记录

当前状态：2026-12-01 已完成源码推送、正式 Release 发布、附件摘要与 Pages 核对。

- 版本：`v2.12.0`
- 标签代码提交：`094de7532808c605d2fcf83ac3c899edfda99f2f`
- Release：https://github.com/HublotCheung/steel-frontier/releases/tag/v2.12.0
- 在线游玩：https://hublotcheung.github.io/steel-frontier/
- 发布说明：`release/RELEASE_NOTES_v2.12.0.md`
- ZIP：146,813,337 字节
- SHA-256：`3b11a91421630bbb31593ce50a661e66970ea74fa4edee1ff123c8e7bffda8d6`

已验证：

- 实际炮弹非致命伤害、命中点火花与装甲闪光；敌我击毁火团、碎片、烟尘和冲击环。
- 命中三层音效、爆炸分层音效、音效限频和静音；粒子即时 500 上限与过期。
- 七种视口、横竖屏/浏览器栏高度变化、非对称安全区、画面比例/边界和触屏开火。
- Buff 机制与地图 143 项检查，包括十二主题 × 五种模式；源码与混淆入口通过。
- 首页四种尺寸、配乐/音量/语言回归；三种视口的操作布局编辑回归。
- 最终 Windows 混淆入口重复通过战斗反馈与适配检查；ASAR 五个运行文件与已测输入逐字节一致。
- ZIP 完整性、README 版本、SHA-256 校验通过；运行包不包含开发依赖、认证信息或用户数据。
- 排行榜后端 15/15 测试通过。

Windows 包在 macOS 交叉构建，本次未在真实 Windows 环境运行；手机检查使用 Chrome 浏览器设备模拟。GitHub 现有授权保留。

线上核对：

- Release ID `464270118`，正式公开版本；ZIP 与校验文件均为 `uploaded`。
- GitHub ZIP digest 与上述本地 SHA-256 一致；校验文件自身摘要 `bf4495977d07a3fb7db328b9096b66cfb26b02b7a65d4184b38298eddb83044b` 与 GitHub digest 一致。
- Pages 部署 `46573844252` 成功，对应标签代码提交。
- 线上 `index.html`、`i18n-data.js`、`vendor/qrcode.js` 与本地发布源码逐字节一致。
- 后续 main 提交仅补全本记录，不移动标签或替换发布附件。
