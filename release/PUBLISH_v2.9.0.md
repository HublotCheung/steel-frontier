# v2.9.0 发布记录

当前状态：2026-11-30 已完成源码推送、正式 Release 发布和 Pages 验证。

- 标签：`v2.9.0`，代码提交 `795ae407ad5b5909022d18c5bdd01bfd36eaa92a`
- Release：https://github.com/HublotCheung/steel-frontier/releases/tag/v2.9.0
- 在线游玩：https://hublotcheung.github.io/steel-frontier/
- 发布说明：`release/RELEASE_NOTES_v2.9.0.md`
- ZIP：146,688,657 字节
- SHA-256：`b4c5a28fb49cac487cd7cccf073ebf7b70403cf6cdbca43ba5250ef864ecb701`
- 音频试听：Daybreak Parade 40 秒、Blue Sky Advance 约 34 秒，单声道 22050Hz PCM WAV。

已验证：

- Chrome 1440×1000、1024×768、390×844、844×390 首页无横向溢出；正式截图 1440×1100。
- 英语、日语、俄语及阿拉伯语 RTL 布局。
- 首页手势解锁、战斗、暂停、返回、独立开关和音量记忆，Enter/Space 操作音乐按钮不误触部署，无页面脚本异常。
- 1400×1000、844×390、667×375 逐图标大小、拖动、存储、取消/重置、旧版迁移与触控范围回归。
- 两首音乐各渲染完整双循环：默认音量输出峰值 0.04687 / 0.05011，RMS 0.00411 / 0.00412，循环接点附近最大相邻样本差 0.00136 / 0.00116，未削波。客观测量不替代个人听感评价。
- 设置、图鉴、分享弹窗与首页白蓝主题截图核对。
- 混淆桌面 HTML 同样通过四视口音乐流程和图标大小持久化。
- Windows x64 构建完成；ASAR 中 HTML、i18n、二维码库、main/preload 与测试构建逐字节一致。
- ZIP 完整性检查通过，包含 v2.9.0 使用说明。未进行 Windows 实机运行验证。

GitHub 授权按用户要求保留。

线上核对：

- Release ID `463188143`，正式公开版本，四项资产均为 `uploaded`。
- ZIP GitHub SHA-256 与上述本地摘要一致。
- 校验文件自身 SHA-256：`40104ec257c38417e42cf90416d17cb90672f067e5369efd7a7ba61e5c43667e`。
- Daybreak Parade：1,764,044 字节，SHA-256 `e0155854de17f9aafe456dbea7d4b51911ab1197e8f6ec2c83db04e7bf99dbc4`。
- Blue Sky Advance：1,512,044 字节，SHA-256 `d9cfe1e480bf57b949a834d4e525d77d6c0770a30ba4f631c516fc3b9d55cbd0`。
- 以上三项资产的 GitHub digest 也全部匹配。
- Pages 部署任务 `46396879124` 成功；线上 `index.html`、`i18n-data.js`、`vendor/qrcode.js` 与本地发布文件逐字节一致。
- main 后续补充本记录，不移动 `v2.9.0` 标签。
