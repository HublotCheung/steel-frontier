# 装甲攻城 / Ironclash — v4.0

《钢铁前线》的新默认玩法：真人坦克对抗、塔防、局内随机改装组成一场连续的攻城战。旧五模式和存档从“经典模式”进入。

## 一局怎么打

1. **部署**：单人训练为 1 真人 + 3 AI；同屏对战为 2 真人分属敌对阵营 + 2 AI；联机支持 2–4 真人，空位明确显示 AI。双方各 2 辆坦克。
2. **建造**：首轮准备 18 秒；靠近己方 `+` 建造位，花费队伍零件建塔。准备阶段不能开火。
3. **交战**：每轮 45 秒，可射击、冲刺、建造与维修。中立机械单位对称进攻两队，不能只顾攻击对方而放弃守核。
4. **改装**：从第二轮起，每次准备 15 秒；每人独立随机三选一。超时默认选第一张。效果在本局累积，新局清空。
5. **胜负**：任一核心被摧毁立即结束；最多 6 轮，最终核心剩余耐久较多者获胜，相同为平局。坦克阵亡 5 秒后重生。

首轮每队 180 零件，轮间补给 100。击毁坦克或塔得到 28，中立机械 18。零件由队友共享；没有永久数值成长，也不接入经典排行榜。

## 操作

| 操作 | P1 / 每位联机玩家 | 本地 P2 |
|---|---|---|
| 移动和转向 | WASD | 方向键 |
| 开火 | Space | Enter |
| 冲刺 | Q | / |
| 建造 / 升级 / 维修 | E | . |
| 切换待建塔 | R | , |
| 选择改装 | 1 / 2 / 3 | 7 / 8 / 9 |
| 离线暂停 | P / Esc 或顶部按钮 | 同左 |

炮口跟随移动朝向，开火不自动瞄准。联机各端都使用 P1 按键，HUD 显示实际槽位。手机提供方向键、开火及操作按钮，推荐横屏；同屏双人需要键盘。联机不能暂停。

## 塔防

每队 6 个建造位位于通路旁；建筑有耐久，炮弹能摧毁它们，坦克不能穿入建筑。

| 塔 | 初始成本 | 作用 |
|---|---:|---|
| 机枪塔 | 65 | 近中距离快速直射，受掩体阻挡 |
| 迫击炮 | 95 | 慢速范围轰炸，可越过掩体；攻击瞄准时的位置 |
| 维修塔 | 75 | 每秒修复范围内友方坦克、塔和核心 |

靠近现有塔再次执行建造：低于 85% 耐久时花费基础 30 零件修满；否则花费初始成本的 80% 升级，最高 3 级。升级增加耐久和效能。满级且耐久充足时不收费。模块装配降低你执行的建造、升级与维修成本。

## 12 项改装

| 路线 | 改装 | 实际作用 |
|---|---|---|
| 火力 | 钨芯弹 | 伤害 ×1.25 |
| 火力 | 自动装填 | 射击间隔 ×0.82，最低 0.12 秒 |
| 火力 | 战地回收 | 命中回复实际伤害的 12% |
| 火力 | 破片弹头 | 爆炸半径 +28，周边目标承受 55% 伤害 |
| 防护 | 复合装甲 | 最大耐久 +45 并修满 |
| 防护 | 自修纳米机 | 每秒回复 2 耐久 |
| 防护 | 增压引擎 | 移速 ×1.18 |
| 防护 | 冷却回路 | 冲刺冷却 ×0.7 |
| 工程 | 火控网络 | 全队攻击塔伤害 +20% |
| 工程 | 模块装配 | 个人建造、升级、维修成本 ×0.8 |
| 工程 | 补给合同 | 立即增加 90 队伍零件 |
| 工程 | 维修阵列 | 全队维修塔效率 +35% |

抽取由本局种子、轮次和槽位决定；每次三张互不重复。火力、速度和折扣可按乘法累积，其余按效果叠加。没有付费属性或局外升级。

## 组建联机房间

房主点“联机房间 → 创建房间”，复制完整房间码给朋友。朋友在同一版本中粘贴并加入。至少两人才能开始；加入顺序为青 P1（房主）、金 P2、青 P3、金 P4。开始后不接受新玩家。

房主以 60Hz 计算战斗，约 15Hz 广播状态；客端发送输入并对显示位置插值，不自行判定伤害、金钱或胜负。房主检查槽位、动作、阶段、资源、冷却和消息大小；输入丢失超过 750ms 即清空。普通客端离开由 AI 接管；房主离开结束该局，暂不支持主机迁移或断线重入。主机标签页应保持可见，后台浏览器可能节流。

PeerJS **1.5.5** 已固定并附带 MIT 许可，单人和同屏对战无需外网。公共信令只负责建立连接，不是托管游戏服务器；对局使用 WebRTC。受限 NAT / 企业网络可能需要 TURN。联网是休闲房主权威模式，不能防止房主修改自己运行的游戏，不作为公平排位系统。

在“网络设置与连接说明”中可给所有参与者填写相同的自建 PeerJS 设置，并按各自网络配置 TURN：

```json
{
  "host": "peer.example.com",
  "port": 443,
  "path": "/peerjs",
  "secure": true,
  "config": {
    "iceServers": [
      {"urls": "stun:stun.example.com:3478"},
      {
        "urls": "turns:turn.example.com:5349",
        "username": "temporary-user",
        "credential": "temporary-credential"
      }
    ]
  }
}
```

这些是示例地址，需替换为自己实际部署的服务。游戏不保存 TURN 凭据，不提供免费 TURN 承诺。页面 HTTPS 时信令也应使用 HTTPS/WSS。

## 画面与兼容性

工业、荒漠、寒区保持同一局固定主题；低对比地面、抬高的掩体立面与接触阴影、强轮廓坦克、阵营条和高亮炮弹区分信息层级。原创程序像素绘制参考《合金弹头》的机械细节和材料表现，没有复制 SNK 素材。

新增玩法完整说明和操作文案提供简体中文/英文；繁体/粤语目前使用中文说明，其他语言的入口已翻译、详细说明暂回退英文。经典模式保留原十语内容与存档。新模式暂不提供中途存档、按键重绑定或四人同屏。

## English quick guide

Choose **Solo training**, **Local versus**, or **Online room**. Each team has two tanks; empty positions are labeled AI. Build on allied `+` pads, fight for 45 seconds, then draft one of three upgrades. Destroy the opposing core or finish six rounds with more core HP.

WASD moves and aims; Space fires; Q dashes; E builds/upgrades/repairs; R cycles towers. Local P2 uses arrows, Enter, `/`, `.`, `,`, and `7–9` to draft. Online players each use the P1 controls. Kills and between-round supplies fund the shared team budget. Upgrades only last for the current match.

The host shares the full room code, waits for at least one friend, then starts. There is no mid-match joining or host migration. Public PeerJS signaling and a real WebRTC data channel are used; restricted networks may require your own TURN server. Same-machine multi-browser tests do not establish connectivity across separate networks.
