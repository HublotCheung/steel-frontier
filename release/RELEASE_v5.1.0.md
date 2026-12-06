# 钢铁前线 v5.1.0 · 难度回调与自动攻击

降低 AI 的压制力，让真人有更多时间走位、建塔与选择改装；真人坦克默认自动瞄准并攻击近处敌方坦克。

- AI 基础伤害 24 → 18，射击间隔 0.48 → 0.9 秒，新增 0.65 秒反应延迟和瞄准误差，减慢推进与建造。
- AI 队友保留 90 零件，不自动消耗真人队伍的支援能量；中立袭击也放缓。
- 自动攻击默认开启，范围 280，仅锁定无遮挡敌方坦克；炮塔与驾驶方向独立，Space / Enter 手动射击优先。
- P1 / 联机按 V，同屏 P2 按反斜线键，或点击底栏按钮独立切换。首页偏好和离线存档保存设置。
- v5.0 离线存档直接继续；联机协议更新，请所有玩家升级至 v5.1。
- 修复手机横屏触控遮挡状态栏。

[在线游玩](https://hublotcheung.github.io/steel-frontier/) · [玩法指南](https://github.com/HublotCheung/steel-frontier/blob/main/docs/UNITED_FRONT.md) · [测试与平衡测量](https://github.com/HublotCheung/steel-frontier/blob/main/docs/VERIFICATION_v5.1.md)

Windows 用户完整解压 ZIP 后运行 `SteelFrontier.exe`，无需安装 Node.js。SHA-256 校验文件随附件提供。

已验证 22 组模拟回归、15 组规则/主题、四浏览器 WebRTC、自动攻击双端同步、手机模拟触控及禁网离线正式包。Windows 是 macOS 交叉构建，未签名，未进行 Windows 真机、实体手机或异地 NAT/TURN 测试。

© 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0，仅限非商业用途。
