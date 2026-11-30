# v2.8.0 发布记录

当前状态：2026-11-30 已完成 GitHub 推送、正式 Release 发布及 Pages 验证。

- 标签：`v2.8.0`，代码提交 `bffd237f06a958b533c9be26e1de9bd37d736148`
- Release：https://github.com/HublotCheung/steel-frontier/releases/tag/v2.8.0
- 在线游玩：https://hublotcheung.github.io/steel-frontier/
- 发布说明：`release/RELEASE_NOTES_v2.8.0.md`
- ZIP：146,690,800 字节
- SHA-256：`d840cd72fe0ad5a2dbcb89d06f7b18df2b3013c7780aa067afd0294da795b547`

已验证：

- Chrome 的 1440×1000、1024×768、390×844、844×390 视口，首页无横向溢出。
- 首页手势解锁音乐、进入战斗、暂停、返回首页、音量与开关记忆；音频分析器测得非零输出，无页面脚本异常。
- 音乐按钮的 Enter/Space 操作不再触发部署。
- 英语、日语、俄语及阿拉伯语 RTL 首页布局。
- 1400×1000、844×390、667×375 的独立图标大小、拖动、存储、取消、重置及旧统一大小兼容。
- 混淆桌面 HTML 的完整首页/音乐流程及布局大小持久化。
- Windows 构建完成，ZIP 完整性校验通过；未进行 Windows 实机运行验证。
- Release 为公开正式版本，ZIP 与 SHA-256 两项附件均为 `uploaded`；GitHub ZIP digest 与本地一致。
- 校验文件为 105 字节，自身 SHA-256 为 `04d853a5317da3fa0881357c641221169332aa85ac4b53d7226d0173fb534c9e`，GitHub digest 一致。
- Pages 部署任务 `46392114755` 成功；在线 `index.html`、`i18n-data.js`、`vendor/qrcode.js` 与本地发布文件完全一致。
- main 后续追加本发布记录，不移动 `v2.8.0` 标签。

GitHub 授权说明：已重新完成设备登录，本轮按用户要求保留新凭据，供继续开发与测试使用。
