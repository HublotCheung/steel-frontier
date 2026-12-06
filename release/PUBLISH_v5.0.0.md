# v5.0.0 发布核验

- 日期：2026-12-06。
- 发布代码：`d57a090bb069f40ed452e06585665621cb5007ad`。
- 注释标签：`v5.0.0`。
- 正式 Release / latest：https://github.com/HublotCheung/steel-frontier/releases/tag/v5.0.0
- Pages：https://hublotcheung.github.io/steel-frontier/
- Pages 构建 `1436405935`、Actions `47606227502` 均成功，部署提交为上述代码。

## 安装包

`SteelFrontier-Windows-x64-Portable.zip`：146,378,880 字节。GitHub API 返回的资产摘要与本地完全一致：

`eca84ba0a12df860e3a8fbede57cd913c0d5f9c1d08462cff3027e8d341aa944`

同名 `.sha256` 已上传。Windows 包由 macOS 交叉构建、未签名，未执行 Windows 真机测试。合并 HTML 为 83,022 字节，ASAR 七个运行文件。ZIP 完整性和禁网 file:// 测试通过，见 [验收记录](../docs/VERIFICATION_v5.0.md)。

## 正式网页

实际 HTTPS Pages 地址完成 15 个规则/主题组合、真实同屏移动、五模式开火/改装、工程建塔、指挥支援、暂停/刷新/读档、两语言、低画质与手机模拟触控；页面错误 0。

网页发布后首次检查曾启动等待超时；之后诊断中所有脚本均 200 并正常启动。四端正式地址联机检查遇到 `ERR_NETWORK_CHANGED`，一次已连接前三位、第四页资源加载中断，另一次公共 PeerJS ID 请求中断。这些失败未作为通过结果。

本地源码的完整四浏览器公共 PeerJS / WebRTC、规则/座驾同步、伪造槽位/状态、v4 拒绝与断线接管均通过。正式地址 UI 原始结果见 [production-ui.json](../docs/benchmarks/v5.0-production-ui.json)。

随后在正式地址独立完成**双端真实联机对局**：

- 房主选择占点 / 寒区，客端收到同一配置并以侦察型加入。
- WebRTC 状态 `connected`；真实按键令 P2 从 x=480 移到 x=418，房主与客端稳定位置一致。
- 房主退出后客端收到结束通知；页面错误 0，成功这次无需资源加载重试。
- 见 [production-network.json](../docs/benchmarks/v5.0-production-network.json)。正式地址通过范围为双端；不把此前失败的四端尝试算成通过，也不代表异地 NAT/TURN 验证。

## 线上源码一致性

逐文件下载内容与本地发布文件逐字节相同：

| 文件 | SHA-256 |
|---|---|
| index.html | `d690d4570216979a1d53e45667b5a507a4e1a965a7fa9044fa6b6a69d4cb068e` |
| src/boot.js | `a301ab54a45921a87e522024c42af00cd3a4689a096835dba3e4a637b0ef04e7` |
| src/siege-sim.js | `eb94b65691ad55cf00ebbf3f9bc3d81bb6a878cd08cd5c6473ba5c6e56012069` |
| src/siege-render.js | `659c7c7d9529cc1a273669b57a0b9f02f5d42d5d8dda9a112e5ad22c5bbd5916` |
| src/siege-net.js | `20409ce169a7bb6bae4700d0ffd5f433c852f10d3493c4e7e56a2d2c7474ea28` |
| src/siege-app.js | `125783a162f629d1fd16270222c088fbeaf6ecc4b83d1ece14d9f7253957ad99` |
| src/siege-profile.js | `8b8dd4f15adeac42e4f195f38134a9829fe5a127616bed00ad49815878f2c2f2` |
| styles/ironclash.css | `f6d406f522d5da8bd92f6b7588f37b62ba87b2ce994fc121536d6188e61b1acf` |

本记录为发布后证据补充，不修改已打标签的运行代码和安装包。
