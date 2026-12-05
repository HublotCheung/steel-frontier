# v2.15 优化与验收 / Optimization and verification

2026-12-05 · © 2026 Hublot Cheung · [开发指南](DEVELOPMENT.md)

本轮按性能基础、视觉统一、结构与玩法、回归发布的顺序实施。保留五模式、本地双人、十语、旧档、45 秒纯外观轮换。未引入在线 PvP、新引擎或独立炮塔瞄准；经典四向操作保持。

## 实施结果

- 发布脚本改为合并模块与 Terser 压缩；移除运行时控制流/字符串重混淆。原页面拆到 19 个职责模块及单独样式表，旧重复绘制被删除。
- 60Hz 固定逻辑、独立战斗随机状态、扫掠子弹空间分区，分别解决刷新率差异、表现消耗随机数、互抵候选全配对成本。
- 当前/下一主题缓存、空闲预热；连续地面与水域、细叶植被、掩体接触阴影和哑光装甲应用到十二主题。
- 火力/控制/生存改装候选与联动提示；共享零件用于附近友塔维修或十秒超载；敌方技能预警与战后统计形成可操作的策略反馈。
- 精细/流畅档只调整装饰开销。每语 29 张实际运行 PNG + 五秒 GIF，展示场景和战报数据的设置方式在素材索引中说明。

## 可复现性能比较

工具：`desktop/scripts/benchmark.cjs`。基线为 v2.14.0 正式合并包，新版为本轮正式合并包。相同种子 215031、相同生成地图和单位 fixture；视口 1440×1120、有效 DPR 1.44，macOS Chrome 152 headless。各主题采样缓存 8 次、render 120 次、update 300 次、save 10 次。记录保留全部 p50/p95/max。

| 主题 | 缓存 p50 旧→新 ms | 绘制 p50 旧→新 ms | 绘制 p95 旧→新 ms |
| --- | --- | --- | --- |
| 工业 | 37.4 → 2.9 | 2.5 → 0.8 | 2.8 → 1.0 |
| 侏罗纪 | 35.8 → 2.7 | 2.5 → 0.8 | 2.9 → 1.6 |
| 暴风雪 | 36.0 → 2.9 | 2.6 → 0.8 | 2.9 → 1.2 |
| 赛博 | 35.3 → 2.6 | 2.4 → 0.7 | 2.9 → 0.9 |

原始数据：[v2.14](benchmarks/v2.14-chrome.json) · [v2.15](benchmarks/v2.15-chrome.json)。

这些是局部函数耗时，不能等同于整机 FPS 或卡顿完全消失。新版绘制样本仍出现最高 12.1ms 的离群值，缓存最高 8.8ms。新版随机流与玩法改变了 live update 轨迹，因此 JSON 中 update 数值仅作描述，不作为同工作量加速比。样式/模块拆分本身不被计作帧率收益。

在同一 100 场随机弹道 fixture 中，旧全配对访问 1,201,204 个候选，新空间查询访问 121,967 个，精确碰撞结果完全一致。该结果说明候选规模减少，不是对全部实战场景的固定性能承诺。

## 回归证据与边界

源码服务器与正式合并包服务器均运行：

| 脚本 | 覆盖 |
| --- | --- |
| `test-visual.cjs` | 150 个模式/主题/场景组合、菜单、外观轮换不修改战局、旧档、改装与技能 |
| `test-engine.cjs` | 30/60/90/120/144Hz 时钟一致、100 场随机弹道精确对照、随机流隔离、存档 |
| `test-strategy.cjs` | 42 项路线/联动、塔成本/距离/超载、技能前摇/冻结/恢复、十语及打开面板时切换语言、英文设置完整性、画质不影响逻辑 |
| `test-display.cjs` | 七种视口、安全区、旋转、触屏射击与塔操作 |

所有测试使用 Chrome 自动化；手机为模拟视口，没有宣称实体手机实测。Windows 包在 macOS 交叉构建，验证 ZIP 完整性、ASAR 文件、版本、离线资源和 SHA-256；尚未在 Windows 10/11 真机启动试玩。排行榜服务未改动，单独运行原有后端测试。

## Reproduction and limits

Run the four browser scripts with `PLAYWRIGHT_MODULE`, `CHROME_PATH` and `SF_TEST_URL` pointing to either source or the generated offline app. Run `benchmark.cjs` against both builds and retain its complete JSON output. Compare cache/render using the same map and unit fixture. Live update timings are descriptive because gameplay trajectories changed.

The measurements above are macOS headless Chrome function timings, not FPS claims for physical phones or Windows PCs. Graphics presets retain identical gameplay in the tested seeded scenario. Windows x64 is cross-built and archive-verified; native Windows play testing remains outstanding.
