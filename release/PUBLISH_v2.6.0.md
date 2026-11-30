# v2.6.0 发布记录

> v2.6.0 已于 2026-11-30 发布到 GitHub。

## 发布结果

- Release：https://github.com/HublotCheung/steel-frontier/releases/tag/v2.6.0
- Release 标题：Steel Frontier v2.6.0 — 3V3 战术小队
- 代码 commit：`b4c95cc`
- Tag：`v2.6.0`
- GitHub Pages：https://hublotcheung.github.io/steel-frontier/（已更新到 V2.6.0）
- Release notes：`release/RELEASE_NOTES_v2.6.0.md`

## 发布资产

| 文件 | 大小 | SHA-256 |
| --- | ---: | --- |
| `SteelFrontier-Windows-x64-Portable.zip` | 147,188,709 字节 | `8b43076a3eb8becec87eab02ec95e73e9374dcc839620490587ce5a668dc37b0` |
| `SteelFrontier-Windows-x64-Portable.zip.sha256` | 105 字节 | — |

## 复核命令

```bash
git ls-remote https://github.com/HublotCheung/steel-frontier.git refs/heads/main refs/tags/v2.6.0
gh release view v2.6.0 --json tagName,name,isDraft,assets
gh api repos/HublotCheung/steel-frontier/releases/tags/v2.6.0 --jq '.assets[] | {name,size,digest}'
curl -sS -L https://github.com/HublotCheung/steel-frontier/releases/download/v2.6.0/SteelFrontier-Windows-x64-Portable.zip.sha256
```

## 重新发布（如需）

```bash
cd /Users/bytedance/Documents/Personal/Projects/TRAE/steel-frontier
gh auth login --hostname github.com --git-protocol https --web
git push origin main
git push origin v2.6.0
gh release create v2.6.0 \
  release/SteelFrontier-Windows-x64-Portable.zip \
  release/SteelFrontier-Windows-x64-Portable.zip.sha256 \
  --title "Steel Frontier v2.6.0 — 3V3 战术小队" \
  --notes-file release/RELEASE_NOTES_v2.6.0.md
```

> 若 Release 已存在，请使用 `gh release upload v2.6.0 <文件> --clobber` 更新资产，或在 GitHub 网页中编辑 Release。
