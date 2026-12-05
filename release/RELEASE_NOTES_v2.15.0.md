# 钢铁前线 · Steel Frontier v2.15.0

本版完成引擎减负、十二主题材质统一和策略反馈升级。

- **运行效率**：移除重混淆，拆分职责模块；60Hz 固定步长、战斗随机流独立、子弹空间分区、下一主题预热。四个固定地图样本的缓存中位耗时约 35–37ms → 2.6–2.9ms，绘制约 2.4–2.6ms → 0.7–0.8ms。
- **画面**：连续地面与水域、细叶植被、掩体接触阴影、哑光装甲与紧凑双人 HUD。精细/流畅画质只影响装饰。
- **策略**：火力/控制/生存三路改装、联动预览；击杀回收零件，靠近友塔按 T 维修或 Y 超载，也可点击 HUD；敌方技能 0.65 秒预警；战后承伤、核心受击和塔支援复盘。
- **兼容**：五模式、本地双人、十语与旧档保留；主题换肤不重置战局。
- **展示**：中英文各 29 张新版截图及五秒 GIF，新增路线、预警、塔管理、复盘和画质画面。

下载 `SteelFrontier-Windows-x64-Portable.zip`，完整解压后运行 `SteelFrontier/SteelFrontier.exe`。附 SHA-256 校验文件。浏览器在线版：https://hublotcheung.github.io/steel-frontier/

验证：源码及正式合并包通过视觉、引擎、策略和显示四组回归。性能为 macOS Chrome 固定场景函数耗时，不代表实际设备帧率。Windows 包完成交叉构建及归档校验，尚未进行 Windows 真机试玩。

---

This release improves runtime cost, terrain materials and tactical feedback.

- **Engine:** standard minification replaces heavy obfuscation; separate source modules, 60Hz simulation, independent battle randomness, spatial bullet queries and next-theme prewarming.
- **Presentation:** continuous ground/water, fine foliage, contact shadows, matte armor and a compact co-op HUD. Detailed/Performance presets change decoration only.
- **Strategy:** Firepower/Control/Survival upgrade routes and synergy previews; salvage-funded tower repair (T) or ten-second overdrive (Y), also available through HUD buttons; 0.65-second enemy ability warnings and post-battle feedback.
- **Compatibility:** five modes, local co-op, ten languages, older saves and cosmetic-only theme rotation remain.
- **Gallery:** 29 fresh screenshots and one five-second GIF per language.

Extract the entire Windows x64 ZIP and run `SteelFrontier/SteelFrontier.exe`. The SHA-256 file is attached. Source and bundled browser builds pass the visual, engine, strategy and display suites. Benchmarks are macOS Chrome function timings; native Windows play testing has not been performed.

© 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0 · Noncommercial use only.
