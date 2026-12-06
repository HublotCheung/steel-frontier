# v4.0.0 发布核验

- 发布时间：2026-12-06。
- 代码提交：`8f5b7a0d36398d753c01b764323c931b40ac494e`。
- 注释标签：`v4.0.0`。
- Release：https://github.com/HublotCheung/steel-frontier/releases/tag/v4.0.0 ，正式发布，设为 latest。
- Pages：https://hublotcheung.github.io/steel-frontier/ ，GitHub 构建状态 `built`，部署提交与上述代码一致。

## 安装包

`SteelFrontier-Windows-x64-Portable.zip`，146,654,318 字节。

GitHub Release 资产返回的 SHA-256 与本地一致：

`770ab6848e0286e08890bbd923ed17d89eac45640e3055ecc5d668dbc7f5a705`

同时上传 `.sha256` 文件。该 Windows 包为 macOS 交叉构建、未签名；未执行 Windows 真机测试。ASAR 和 ZIP 完整性见 [验收记录](../docs/VERIFICATION_v4.0.md)。

## Pages 实际试玩

在正式 HTTPS URL 上运行 `playtest-ironclash.cjs`：

- 本地两位真人键盘移动、对射、各自改装选择通过。
- 公共 PeerJS 信令和真实 WebRTC 数据通道 `connected`。
- 客端输入后 P2：x=816 → 723.6，房主与客端稳定状态一致。
- 客端伪造状态消息被忽略，客端离开后 AI 接管。
- 页面运行错误：0。

线上和本地内容 SHA-256 相同：

| 文件 | SHA-256 |
|---|---|
| `src/siege-app.js` | `29d4e5bc8c488397f8e6ecb1b17b9e1c341236acb5611e6d73b04c8f9883130c` |
| `src/siege-sim.js` | `968111d9f3bc751380c3c3fcc105a4e6c5e284f1f4bb4c6b492eef9a208611b6` |
| `styles/ironclash.css` | `61fa157e350e4d8f8e03876a050c0667feec94363afd14addb135e87298ebd8e` |

联机仍属于同机多浏览器验证，不扩张为异地 NAT 或 TURN 验证。本记录为代码发布后的文档补充，不改变已打标签的运行文件和附件。
