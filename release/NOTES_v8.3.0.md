# 钢铁前线 · Steel Frontier v8.3.0

[在线游玩 / Play in browser](https://hublotcheung.github.io/steel-frontier/)

- **机甲动作：** 泰坦重步推进、举盾并承受重炮后坐；工匠伸展机械钳、挥动吊臂并释放电弧；天隼冲刺时展开分翼，飞跃时喷射，落地时收翼缓冲。三款机甲均随位移、射击、受击及变形切换姿态。
- **战场布局：** 参考 v2.11.0 的错落单元阵列，让七张主题地图拥有更多砖墙、草丛、树林、蘑菇与水池或熔岩地貌。在掩体之间保留可通行路线，保留可击碎的砖、泰坦可破坏的合金与永久堡垒。
- **植被侦测：** 距离不超过 112 战场单位时，可以发现植被里的敌车。进入植被后仍可观察整张地图，远处空地上的坦克仍然显示。炮火可以盲射，自动瞄准依然受墙体阻隔。
- **兼容性：** 存档继续保留原有地图，新开对局才生成新版布局。联机双方均需更新到 v8.3.0。

Titan braces and recoils; Artificer swings its crane and extends its arc claw; Falcon spreads its wings, boosts and absorbs landings. All seven biomes have denser, paired terrain formations inspired by v2.11.0. Spot concealed enemies within 112 field units; open ground remains visible. Existing saves retain their geometry. Online players need matching v8.3.0 clients.

验证覆盖 700 个地图样本、机甲与植被侦测规则、离线 Chromium 的五种玩法与十种语言，以及四个浏览器客户端的 WebRTC 状态同步。

Windows x64 便携包在 macOS 交叉构建，未签名，未在 Windows 真机运行；请完整解压后运行 `SteelFrontier.exe`。
