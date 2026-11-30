# v2.7.0 发布记录

> v2.7.0 发布后，在此记录实际 commit、tag、资产大小与哈希。

## 发布资产（本地）

| 文件 | 大小 | SHA-256 |
| --- | ---: | --- |
| `SteelFrontier-Windows-x64-Portable.zip` | 147,235,101 字节 | `5f45b47e9621f2ddeebca9a93b71d74de439f8cc8927577b8f21f32619883f4c` |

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

> 若 Release 已存在，请使用 `gh release upload v2.7.0 <文件> --clobber` 更新资产，或在 GitHub 网页中编辑 Release。
