# v7.0.0 发布核验

- 游戏提交：`1c0c1680af774a290952324050580eab3256081e`，已推送 `main`。
- 标签：`v7.0.0`，指向上述游戏提交；后续验收记录为独立文档提交。
- 正式 Release：https://github.com/HublotCheung/steel-frontier/releases/tag/v7.0.0
- 在线试玩：https://hublotcheung.github.io/steel-frontier/
- GitHub Pages 工作流 `47620196411` 成功；Pages API 对游戏提交返回 `built`。

## 下载附件

`SteelFrontier-Windows-x64-Portable.zip`：146,400,862 字节，GitHub asset 状态 `uploaded`。

SHA-256：`611ac22d745646b819d35b6af86b07873628edc1b7216716a50c5a09cac00718`

GitHub 服务端 digest 与本地 ZIP 相同，105 字节的 `.sha256` 附件同步上传。Release 非草稿、非预发布。Windows 为 macOS 交叉构建，未执行 Windows 真机测试。

## 线上文件与试玩

部署完成后，正式网址的入口、CSS、PeerJS 和十一个运行模块，共 14 个文件逐一比较 SHA-256，与本地测试源码完全一致。见 [生产哈希](../docs/media/v7/production-hashes.json)。

正式网址再次通过七主题新局随机种子、P2 独立座驾、键盘重映射及持久化、三种机甲变身、存档恢复、模拟 Gamepad 和断连槽位、触控布局保存、手机横竖屏与摇杆移动检查。省电/精细画质本机测得 30/61 FPS，浏览器运行错误为零。见 [生产试玩结果](../docs/media/v7/production-results.json)。

四端真实 WebRTC 已在同机本地服务完成，包含超过 16 KB 的真实地图状态、移动、机甲、地形破坏和断连接管；此次正式网址复测未重复联网套件。完整记录见 [验收文档](../docs/VERIFICATION_v7.0.md)。

实体 Xbox/Nintendo/PlayStation 手柄、实体手机、Windows 真机及异地 NAT/TURN 尚未验证。模拟映射不作为实体设备认证；本机帧率不保证所有设备相同。
