# v2.14.0 发布记录

状态：2026-12-01 源码、标签、双语素材、正式 Release 和 Pages 均已发布，线上文件与附件摘要核对通过。

- 标签代码提交：`579dfca4b6530a65ce46d22c08ac78e576cdb23a`
- 在线游玩：https://hublotcheung.github.io/steel-frontier/
- Release：https://github.com/HublotCheung/steel-frontier/releases/tag/v2.14.0
- 发布说明：`release/RELEASE_NOTES_v2.14.0.md`
- ZIP：146,892,878 字节
- SHA-256：`e77e1ac23967f61d64f1cb031bd7f757e4b3b900dd6463b9a47b963beb73840b`

已验证：

- 十二主题 × 六种陈设，共 72 种不同渲染结果；每图 10 处陈设，主/副地标各一处，每图覆盖六种造型。
- 十二主题缓存绘制不修改地图、砖块耐久、防御塔及核心状态；新地图对象重建缓存，砖块损坏复用地面缓存。
- 本机 Chrome 采样：源码缓存创建约 3.5–13.4ms；混淆入口约 30.3–47ms。此操作仅发生在换图/换肤，不代表真实手机或 Windows 帧率。
- 原有 150 项视觉机制回归在源码和混淆入口通过，包含五模式 × 十二主题战局深比较、45 秒时序、暂停/奖励、存档、改装/掉落/技能/塔身。
- 混淆入口通过既有 143 项 Buff/地图检查，以及实际伤害、命中/击毁音效与粒子、七种视口比例/触控和安全区检查。
- ASAR 运行文件与已测混淆输入一致，版本 2.14.0，未包含用户数据或凭据。
- ZIP 完整性、内置说明版本和 SHA-256 通过。
- 中英文各 24 张 PNG、1 段 50 帧五秒 GIF；文件名与尺寸一一对应，语言图像不同，索引/README 链接全部存在。
- 十二主题全场景和手机/机制素材已作图像检查；敌方机甲采集在变形完成后，战术截图展示磁轨导弹联动。
- 英文哨戒技能图标补为 `S`，相关截图和 GIF 已重采集；最终包重新通过 150 项视觉回归、ASAR 对照和 ZIP 完整性检查。
- 旧根目录 12 张截图及 1 段 GIF 已移除；当前两份 README 均使用对应语言的 v2.14 素材。

Windows 为 macOS 交叉构建，未在真实 Windows 硬件运行；手机图为 Chrome 视口模拟。现有 GitHub 授权保留。

线上核对：

- Release ID `464523332`，正式公开版本；ZIP 与 SHA-256 文件状态均为 `uploaded`。
- GitHub ZIP digest 与上述本地 SHA-256 一致；校验文件 digest 为 `cd508bccd34d591c4b02ca61f1fcd920837a8088744704d80c6757389313c729`，同样匹配本地文件。
- Pages 部署 `46615003502` 成功，对应标签代码提交。
- 线上 `index.html`、`i18n-data.js`、`vendor/qrcode.js` 以及 `docs/media/en/theme-jurassic.png`、`docs/media/zh-CN/theme-jurassic.png` 均与本地发布文件逐字节一致。
- 后续 main 提交仅补全本发布记录，不移动标签、不替换附件。
