# v6.0.0 发布核验

- 游戏提交：`fe1f17e05ac44d42d364905182fa281bc47ac691`，已推送 `main`。
- 注释标签：`v6.0.0`，指向上述游戏提交。
- 正式 Release / latest：https://github.com/HublotCheung/steel-frontier/releases/tag/v6.0.0
- 在线试玩：https://hublotcheung.github.io/steel-frontier/
- GitHub Pages 工作流 `47614983084` 成功；Pages API 对游戏提交返回 `built`。

## 下载附件

`SteelFrontier-Windows-x64-Portable.zip`：146,389,999 字节；GitHub asset 状态 `uploaded`。

SHA-256：`dfa235a438ad8d3c3cd494045b6fc006b60bfd7beff9a65d56233cc71d7aed0d`

GitHub 服务端 digest 与本地 ZIP 相同，105 字节的 `.sha256` 附件同步上传。Release 非草稿、非预发布，并标记 latest。Windows 为 macOS 交叉构建，未签名，未执行 Windows 真机测试。

## 在线运行文件

正式网址的入口、CSS、PeerJS 和十个运行模块，共 13 个文件逐一 SHA-256 比较，与本地测试源文件完全一致。见 [生产哈希](../docs/benchmarks/v6-production-hashes.json)。

可复验命令：`node desktop/scripts/verify-deployment.cjs`。完整测试范围与实体设备 / NAT 限制见 [验收记录](../docs/VERIFICATION_v6.0.md)。

## 正式网址试玩

发布后通过正式网址再次完成 35 组主题 / 规则、35 个不同新局种子、双人键盘移动、选塔建造 / 支援 / 存档 / 改装、30/60 FPS 实测、分享回退、中英文、手机纵横屏触控检查。

四个独立上下文以公共 PeerJS 与真实 WebRTC 连接；随机地图逐字段一致、墙体破坏同步至所有客端、远程选塔和槽位校验通过；旧协议、第五玩家被拒绝，离开由 AI 接管，房主离开客端收到提示。浏览器运行错误为零。

原始结果：[v6-production.json](../docs/benchmarks/v6-production.json)。本次仍是同机多浏览器验证，不代表异地 NAT/TURN 或实体设备实测。
