# v3.0.0 发布记录

2026-12-05，断层行动 / Faultline 已正式发布。

- 源码与标签：`3da3d6817402b186674ce546f312de8dd51291de` / `v3.0.0`
- [正式 Release](https://github.com/HublotCheung/steel-frontier/releases/tag/v3.0.0)，ID `470129845`，非草稿、非预发布，已设为 Latest
- [在线游玩](https://hublotcheung.github.io/steel-frontier/)
- [Pages 部署成功记录](https://github.com/HublotCheung/steel-frontier/actions/runs/47496125026)
- [双语发布说明](RELEASE_NOTES_v3.0.0.md) · [设计依据](../docs/REDESIGN_v3.0.md) · [验收记录](../docs/VERIFICATION_v3.0.md)

## 附件与线上核验

`SteelFrontier-Windows-x64-Portable.zip`：146,609,743 字节；GitHub 返回的附件摘要与本地校验一致：

```text
966be3c00f5915ead6c69a2a426a031c3c84bf4860aa8d967646d06ddfe17079
```

SHA-256 文件同时上传。ASAR 七个文件经过内容核对；Windows EXE 由 macOS 交叉构建，未进行 Windows 真机测试。

Pages 的 `index.html`、`src/config.js`、`src/frontline.js`、`src/faultline-visual.js`、`src/faultline-i18n.js`、`styles/faultline.css` 与本地发布源码逐字节一致。线上首页显示 `V3.0.0` 与三支援入口。

线上另运行 `test-faultline-ui.cjs`：十语 × 桌面/手机布局与选择、刷新保留、五模式双人点击部署/暂停/保存、三支援键盘/触屏发动及存档继续全部通过，页面错误为空。浏览器工具线上视口返回 0×0，交互核验改由有明确视口的独立 Chrome/Playwright 完成，没有把空视口当作游戏通过证据。

`test-offline.cjs` 在禁止 HTTP(S) 的 `file://` 入口通过语言、支援选择、部署和存档继续，外部请求为零。

私有工作交接文件未加入提交；发布附件仅含运行资源、许可和便携说明。
