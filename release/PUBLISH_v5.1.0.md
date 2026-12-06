# v5.1.0 发布核验

- 游戏提交：`940b305197dd475475a2ad71bbf25d8073cc2368`，已推送 `main`。
- 注释标签：`v5.1.0`，指向上述游戏提交。
- 正式 Release / latest：https://github.com/HublotCheung/steel-frontier/releases/tag/v5.1.0
- 在线试玩：https://hublotcheung.github.io/steel-frontier/
- GitHub Pages 工作流 `47611123517` 成功，Pages API 对上述提交返回 `built`。

## 下载附件

`SteelFrontier-Windows-x64-Portable.zip`：146,380,913 字节，GitHub asset 状态 `uploaded`。

SHA-256：`fe9d82d69809740f46b1ef78f095b569b17593b9b66dbee741929028ea6f3782`

GitHub 服务端 asset digest 与本地 ZIP 摘要一致，105 字节的 `.sha256` 附件同步上传。正式 Release 非草稿、非预发布。Windows 是 macOS 交叉构建、未签名、未执行 Windows 真机测试。

## 正式在线版

对部署地址直接读取 `index.html`、样式、PeerJS 和九个运行模块，共十二个文件；SHA-256 与本地测试版本全部一致。见 [production-hashes.json](../docs/benchmarks/v5.1-production-hashes.json)。

正式地址的独立浏览器测试通过：

- 默认自动攻击无须手动开火即可对敌坦克造成 24 伤害，车身行驶不被自动瞄准改变，Space 手动射击优先。
- 同屏 V / 反斜线 / 点击独立开关，暂停冻结、重载偏好、存档恢复。
- 手机模拟纵横屏触控，底栏开关独立，横屏触控不遮挡底栏。
- 两个独立浏览器上下文，通过公共 PeerJS 信令和真实 WebRTC；房主关闭、客端开启，加载偏好各自独立，客端自动射击在房主模拟产生实际 24 伤害并同步到客端。
- 客端 V 切换同步；伪造 `slot:0` 的自动攻击动作只影响发送者自身槽位；协议 5 握手被拒绝。
- 浏览器运行错误为零。

原始结果见 [production.json](../docs/benchmarks/v5.1-production.json)。本地四端完整回归见 [验收记录](../docs/VERIFICATION_v5.1.md)。正式地址验证为同机双端，不代表异地 NAT/TURN 或实体设备验证。
