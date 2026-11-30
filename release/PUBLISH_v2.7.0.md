# v2.7.0 发布记录

> v2.7.0 已于 2026-11-30 发布到 GitHub。

## 发布结果

- Release：https://github.com/HublotCheung/steel-frontier/releases/tag/v2.7.0
- 代码 commit：`fd1dbf2dfe78cd0db5ad9d54f71076d3fbed64b5`
- Tag：`v2.7.0`（指向以上代码提交；后续文档提交不移动标签）
- GitHub Pages：https://hublotcheung.github.io/steel-frontier/（已确认 V2.7.0）
- 已核对 Pages 的 `index.html`、`i18n-data.js`、`vendor/qrcode.js` 与本地内容一致。
- Release 为公开正式版本，以下两项附件均为 `uploaded`；GitHub ZIP digest 与本地 SHA-256 一致。
- 浏览器验证覆盖操作设置、布局保存、比赛装甲、四类塔效果与模拟触屏；macOS Electron 已验证窗口调整及重启恢复。Windows 包为交叉构建，尚未在 Windows 实机运行。

## 发布资产

| 文件 | 大小 | SHA-256 |
| --- | ---: | --- |
| `SteelFrontier-Windows-x64-Portable.zip` | 147,235,101 字节 | `5f45b47e9621f2ddeebca9a93b71d74de439f8cc8927577b8f21f32619883f4c` |
| `SteelFrontier-Windows-x64-Portable.zip.sha256` | 105 字节 | `af299f134b38ac8cedc038def27078fa19b8430348547d0282bc268fbddf6730` |

## 复核命令

```bash
git ls-remote https://github.com/HublotCheung/steel-frontier.git refs/heads/main refs/tags/v2.7.0
gh release view v2.7.0 --json tagName,name,isDraft,assets
gh api repos/HublotCheung/steel-frontier/releases/tags/v2.7.0 --jq '.assets[] | {name,size,digest}'
curl -sS -L https://github.com/HublotCheung/steel-frontier/releases/download/v2.7.0/SteelFrontier-Windows-x64-Portable.zip.sha256
```

## 发布命令

```bash
cd /Users/bytedance/Documents/Personal/Projects/TRAE/steel-frontier
gh auth login --hostname github.com --git-protocol https --web
git push origin main
git push origin v2.7.0
gh release create v2.7.0 \
  release/SteelFrontier-Windows-x64-Portable.zip \
  release/SteelFrontier-Windows-x64-Portable.zip.sha256 \
  --title "Steel Frontier v2.7.0 — 敌我识别、四类防御塔与操作自定义" \
  --notes-file release/RELEASE_NOTES_v2.7.0.md
```

> 以上命令为发布过程记录。已发布资产保持不变；后续二进制修复应发布新版本。
