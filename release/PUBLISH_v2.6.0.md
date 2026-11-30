# 发布 v2.6.0（本地命令）

> 当前仓库已完成 v2.6.0 代码、文档、Windows ZIP 与 SHA-256；因沙箱凭据安全策略，GitHub 推送尚未执行。以下命令需在已登录 GitHub 的终端中运行。

## 1. 确认本地状态

```bash
cd /Users/bytedance/Documents/Personal/Projects/TRAE/steel-frontier
git log --oneline -3
git tag --points-at HEAD
ls -lh release/SteelFrontier-Windows-x64-Portable.zip
```

## 2. 登录 GitHub CLI（任选其一）

```bash
gh auth login --hostname github.com --git-protocol https --web
# 或使用已配置的 SSH key
```

## 3. 推送代码与 tag

```bash
git push origin main
git push origin v2.6.0
```

## 4. 创建 Release 并上传资产

```bash
gh release create v2.6.0 \
  release/SteelFrontier-Windows-x64-Portable.zip \
  release/SteelFrontier-Windows-x64-Portable.zip.sha256 \
  --title "Steel Frontier v2.6.0 — 3V3 战术小队" \
  --notes-file release/RELEASE_NOTES_v2.6.0.md \
  --verify-tag
```

## 5. 发布后核对

```bash
gh release view v2.6.0 --json tagName,name,isDraft,assets
```

- Release notes：`release/RELEASE_NOTES_v2.6.0.md`
- ZIP：`release/SteelFrontier-Windows-x64-Portable.zip`（约 140 MB）
- SHA-256：`8b43076a3eb8becec87eab02ec95e73e9374dcc839620490587ce5a668dc37b0`
- 校验文件：`release/SteelFrontier-Windows-x64-Portable.zip.sha256`

> 若使用 GitHub 网页创建 Release，请选择已有 tag `v2.6.0`，上传上述 ZIP 与 `.sha256`，并把 `release/RELEASE_NOTES_v2.6.0.md` 的内容粘贴到发布说明。
