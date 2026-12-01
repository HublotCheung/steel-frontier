# v2.11.0 发布记录

当前状态：2026-12-01 已完成源码推送、正式 Release 发布、附件摘要与 Pages 核对。

- 版本：`v2.11.0`
- 标签代码提交：`0dae40fe64106b826279e3c9fab7a6c2d8d3f7fb`
- Release：https://github.com/HublotCheung/steel-frontier/releases/tag/v2.11.0
- 在线游玩：https://hublotcheung.github.io/steel-frontier/
- 发布说明：`release/RELEASE_NOTES_v2.11.0.md`
- ZIP：146,791,721 字节
- SHA-256：`099f3d3333641b8861ea6732e4f2ae3915fc875f967860569ca7772ca8e6d5e4`

已验证：

- 五种 Buff 全部三级真实炮弹效果，吸血有效伤害/过量截断、狂化持续/增伤/射速/冷却、格挡恢复、自愈间隔、连锁归属。
- 普通/重装/首领实际击杀路径的概率边界；五 Buff 共存、三级上限及满级补给，双人背包独立。
- 换波/重生保留、新局清空、存档冷却与计量、消费掉落不重复保存为可拾取物、旧协议存档迁移、暂停冻结。
- 十二种主题 × 五种模式渲染与地图确定性生成。
- 四种首页视口、配乐与音量持久化；三种视口的展开配置、图鉴往返选择保留、双人满 Buff HUD、暂停详情与键盘移动/机甲。
- 十语新增 Buff 与菜单文字；桌面/手机逐按钮尺寸、拖动、保存/取消/重置与命中范围。
- Windows 混淆入口重复通过机制/界面回归，ASAR 中运行文件与测试输入逐字节一致，ZIP 完整性和版本说明通过。
- 排行榜后端 15/15 通过；未在运行包包含开发依赖、认证信息或个人数据。

Windows 包为 macOS 交叉构建，本次无 Windows 实机运行结果。GitHub 现有授权保留。

线上核对：

- Release ID `464218745`，正式公开版本；ZIP 与校验文件均为 `uploaded`。
- GitHub ZIP digest 与上述本地 SHA-256 一致；校验文件自身摘要 `d45182b80c104ff45eb277e1cff1ab6ba4af8bfbd82ceb5c0120822eb7f729ad` 与 GitHub digest 一致。
- Pages 部署 `46564857607` 成功，对应标签代码提交。
- 线上 `index.html`、`i18n-data.js`、`vendor/qrcode.js` 与本地发布源码逐字节一致。
- 后续 main 提交仅补全本记录，不移动标签或替换发布附件。
