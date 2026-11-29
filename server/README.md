# 钢铁前线 / Steel Frontier · 在线排行榜服务

生产可用的排行榜后端，供《钢铁前线》网页版、Electron 版和本地双人模式在游戏结束时提交成绩。服务基于 **Node.js 20/22 + Express + SQLite（better-sqlite3）**，不依赖外部数据库，可本地运行，也可通过 Docker 部署到 Render / Railway / Fly.io / VPS。

> 数据库首次启动时只有表结构，**没有任何预置或伪造的排行榜数据**。`GET /api/leaderboard` 初始返回 `{"entries":[],"total":0}`。

## 功能

- 健康检查、排行榜查询、成绩提交三个精确接口
- 服务端严格校验成绩字段，并做基础一致性检查
- 按 IP 限流：10 秒 1 次、每天 120 次，返回 `429` 与 `retryAfter`
- SQLite WAL 模式、参数化 SQL、自动迁移
- 数据库只保存 IP 的 HMAC-SHA256 哈希，不落原始 IP
- CORS 允许所有来源（含 Electron 的 `Origin: null`），支持 OPTIONS 预检
- 可选静态托管：设置 `PUBLIC_DIR` 后可在同一个域名下同时提供游戏与 API
- Docker 镜像支持持久化卷，启动时自动修正卷权限并降权运行
- 中文错误信息与完整部署文档

## 目录结构

```text
server/
├── src/
│   ├── server.js        # 启动入口、优雅关闭
│   ├── app.js           # Express 应用、路由、CORS、静态托管
│   ├── config.js        # 环境变量解析
│   ├── db.js            # SQLite 打开、WAL、迁移执行
│   ├── store.js         # 参数化查询、排序、rank 计算
│   ├── validation.js    # 请求体与查询参数校验
│   └── limiter.js       # 内存限流器、IP 哈希
├── migrations/
│   └── 001_init.sql     # scores 表与索引
├── test/server.test.js  # Node 内置测试（15 项）
├── Dockerfile
├── docker-entrypoint.sh
├── .env.example
└── README.md
```

## 快速开始

要求 Node.js **20 或 22**（推荐 22 LTS）。

```bash
cd server
npm install
cp .env.example .env
# 编辑 .env，至少把 IP_SALT 换成随机值：
# openssl rand -hex 32
npm start
```

启动后：

- 本地 API Base：`http://localhost:8080`
- 健康检查：`curl -s http://localhost:8080/health`
- 数据库：`server/data/leaderboard.db`（首次启动自动创建，0 条记录）
- 默认还会托管上一级目录的游戏：打开 `http://localhost:8080/` 即为游戏页面；目录不存在时自动跳过静态托管

运行测试：

```bash
npm test
```

测试使用临时数据库与随机端口，不会污染本地数据。

## 环境变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `8080` | 监听端口；平台自动注入时无需设置 |
| `HOST` | `0.0.0.0` | 监听地址 |
| `DB_PATH` | `./data/leaderboard.db` | SQLite 文件路径；相对路径以 `server/` 为基准；支持 `:memory:` |
| `PUBLIC_DIR` | `../` | 静态托管目录；默认指向仓库根目录；不存在则跳过 |
| `IP_SALT` | 每进程随机 | IP 哈希盐。生产环境建议固定随机长字符串；轮换盐是安全的，只会让新旧哈希无法关联 |
| `TRUST_PROXY` | `0` | 反向代理层数。Nginx/Cloudflare/平台代理后设为 `1`；直连时保持 `0`，否则 `X-Forwarded-For` 可伪造 |
| `NODE_ENV` | `development` | 仅作运行环境标记 |

> 说明：`DB_PATH` 和 `PUBLIC_DIR` 的相对路径都以 `server/` 目录为基准，而不是进程当前目录。

## API

所有响应均为 JSON。API 路由优先于静态文件，`/api` 与 `/health` 不会被 `PUBLIC_DIR` 中的同名文件遮蔽。

### `GET /health`

```bash
curl -s http://localhost:8080/health
```

```json
{"ok":true,"service":"steel-frontier-leaderboard","time":"2026-11-29T02:00:00.000Z"}
```

### `GET /api/leaderboard`

查询参数（全部可选）：

| 参数 | 取值 | 默认 | 说明 |
| --- | --- | --- | --- |
| `difficulty` | `easy` / `normal` / `hard` / `hell` / `all` | `all` | 难度筛选 |
| `mode` | `solo` / `coop` / `all` | `all` | 单人或双人模式 |
| `limit` | 整数 `1..100` | `50` | 返回条数 |

排序固定为：`score` 降序 → `wave` 降序 → `createdAt` 升序。`total` 是当前筛选条件下的总条数，不受 `limit` 影响。

```bash
curl -s 'http://localhost:8080/api/leaderboard?difficulty=normal&mode=solo&limit=10'
```

```json
{
  "entries": [
    {
      "id": 1,
      "name": "ACE",
      "score": 54321,
      "wave": 20,
      "difficulty": "normal",
      "mode": "solo",
      "kills": 500,
      "accuracy": 87.5,
      "durationSec": 600,
      "createdAt": "2026-11-29T02:00:00.000Z"
    }
  ],
  "total": 1
}
```

首次部署且尚未有人提交时，`entries` 为空数组、`total` 为 `0`。上例仅展示字段结构，不代表数据库预置了数据。

参数非法（如 `difficulty=insane`、`limit=101`）返回 `400 {"error":"..."}`。

### `POST /api/scores`

```bash
curl -s -X POST http://localhost:8080/api/scores \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "ACE",
    "score": 54321,
    "wave": 20,
    "difficulty": "normal",
    "mode": "solo",
    "kills": 500,
    "accuracy": 87.456,
    "durationSec": 600,
    "version": "2.0.0",
    "clientId": "electron-optional-client-id"
  }'
```

成功返回 `201`：

```json
{
  "entry": {
    "id": 1,
    "name": "ACE",
    "score": 54321,
    "wave": 20,
    "difficulty": "normal",
    "mode": "solo",
    "kills": 500,
    "accuracy": 87.5,
    "durationSec": 600,
    "createdAt": "2026-11-29T02:00:00.000Z"
  },
  "rank": 1
}
```

`rank` 是该成绩在 **同难度 + 同模式** 分组内的名次（从 1 开始），排序规则与排行榜查询一致。

字段校验规则：

| 字段 | 规则 |
| --- | --- |
| `name` | 字符串；去掉控制字符和 `<` `>` 后 trim，长度 1–16 个字符 |
| `score` | 整数，0–5,000,000 |
| `wave` | 整数，1–300 |
| `difficulty` | `easy` / `normal` / `hard` / `hell` |
| `mode` | `solo` / `coop` |
| `kills` | 整数，0–50,000 |
| `accuracy` | 数字；限制在 0–100 并四舍五入到 1 位小数 |
| `durationSec` | 整数，10–86,400（10 秒 – 24 小时） |
| `version` | 字符串，1–20 个字符 |
| `clientId` | 可选字符串，≤64 个字符 |

基础一致性检查（明显不可能的成绩会被拒绝，不针对正常玩家）：

- `kills <= durationSec * 40 + 200`
- `wave <= durationSec / 5 + 50`

错误约定：

| 状态码 | 场景 | 响应 |
| --- | --- | --- |
| `400` | 字段非法、畸形 JSON | `{"error":"..."}` |
| `413` | 请求体超过 16KB | `{"error":"请求体超过 16KB 限制"}` |
| `429` | 超过频率限制 | `{"error":"...","retryAfter":9}`，同时带 `Retry-After` 头 |
| `500` | 未预期错误 | `{"error":"服务器内部错误"}` |

限流按 IP：**10 秒内最多 1 次，每天最多 120 次**（UTC 自然日）。限流状态在内存中，单实例有效；服务重启会清空。多实例部署时各实例独立计数。

### CORS

响应统一带有：

```text
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, HEAD, POST, OPTIONS
Access-Control-Allow-Headers: <预检请求声明的头，缺省 Content-Type>
Access-Control-Max-Age: 86400
```

`*` 同样适用于 `file://` 页面发出的 `Origin: null`，因此 Electron 可直接提交。OPTIONS 预检返回 `204`。

## 数据库

`migrations/001_init.sql` 创建 `scores` 表：

| 列 | 类型 | 说明 |
| --- | --- | --- |
| `id` | INTEGER PK | 自增主键 |
| `name` | TEXT | 已清洗昵称 |
| `score` | INTEGER | 分数 |
| `wave` | INTEGER | 波次 |
| `difficulty` | TEXT | easy / normal / hard / hell |
| `mode` | TEXT | solo / coop |
| `kills` | INTEGER | 击杀数 |
| `accuracy` | REAL | 0–100，1 位小数 |
| `duration_sec` | INTEGER | 时长（秒） |
| `version` | TEXT | 客户端版本 |
| `client_id` | TEXT | 可选客户端标识 |
| `ip_hash` | TEXT | IP 的 HMAC-SHA256，永不保存原始 IP |
| `created_at` | TEXT | ISO 8601 UTC 时间 |

- 启动时自动执行未应用的迁移，版本记录在 `schema_migrations`
- 数据库启用 `journal_mode=WAL`、`synchronous=NORMAL`、`busy_timeout=5000`
- 已为 `(difficulty, mode, score DESC, wave DESC, created_at ASC)` 建立联合索引
- 生产库初始为空；需要重置时停止服务并删除 `leaderboard.db`、`leaderboard.db-wal`、`leaderboard.db-shm`，重启即可得到空库
- 备份示例（在数据库文件所在机器执行）：

```bash
sqlite3 data/leaderboard.db "PRAGMA wal_checkpoint(TRUNCATE);"
sqlite3 data/leaderboard.db ".backup '/backup/leaderboard.db'"
```

### IP 与隐私

- 通过 `HMAC-SHA256(IP_SALT, normalized_ip)` 计算 `ip_hash`，只存 64 位十六进制摘要
- `IP_SALT` 未设置时每次启动随机生成；轮换盐不会影响已存数据，只是历史哈希不再与新哈希关联
- 反向代理后务必正确设置 `TRUST_PROXY`，否则所有请求会共享代理 IP，导致限流误伤

## 客户端 API Base 配置

客户端已内置可配置的排行榜地址，读取顺序如下：

```js
const API_BASE =
  window.SF_LEADERBOARD_API_BASE ||
  window.SF_API_BASE ||
  localStorage.getItem('sf.apiBase') ||
  (location.protocol === 'file:' ? '' : location.origin);
```

游戏内“线上排行榜”面板也可以直接填写 API 地址，保存到 `localStorage` 的 `sf.apiBase`。

- 游戏由本服务托管时，同源 `location.origin` 即可，无需填写地址
- Electron 的 `file://` 页面没有可用 origin，需要在发布前注入绝对地址（例如 `window.SF_API_BASE = 'https://sf-leaderboard.onrender.com'`），或让玩家在排行榜面板中填写
- `localStorage` 便于测试环境或玩家自行切换服务器；后端 CORS 允许任意来源，无需为每个来源单独配置
- 部署多个环境时，API Base 可随构建产物切换，服务端无需改动

## 静态托管（可选）

设置 `PUBLIC_DIR` 后，服务会在 API 之后挂载静态目录：

- 默认 `../`，即仓库根目录，可直接访问 `http://localhost:8080/` 打开游戏
- `/health` 与 `/api/*` 始终优先，不会被静态文件遮蔽
- 目录不存在或不是目录时自动跳过，只提供 API
- 为安全起见，静态服务会拒绝 `/server/`、`/node_modules/`、`/.git` 以及 `.db`、`.db-wal`、`.db-shm`、`.env` 后缀，避免误暴露源码、数据库或密钥
- `index.html` 使用 `Cache-Control: no-cache`，其他资源默认缓存 5 分钟

因此 VPS 上可以让同一个 Node 进程同时提供游戏与排行榜，客户端使用同源相对路径即可。

## Docker

在 `server/` 目录构建（构建上下文是 `server/`，镜像默认只含 API）：

```bash
docker build -t steel-frontier-leaderboard .

docker run -d --name sf-leaderboard \
  -p 8080:8080 \
  -v sf-leaderboard-data:/data \
  -e IP_SALT="$(openssl rand -hex 32)" \
  -e TRUST_PROXY=1 \
  --restart unless-stopped \
  steel-frontier-leaderboard
```

- 数据卷必须挂到 `/data`（镜像默认 `DB_PATH=/data/leaderboard.db`）
- 容器以 root 启动，入口脚本修正 `/data` 权限后自动降权为 `node` 用户运行
- 镜像内置 `HEALTHCHECK`，请求 `/health`
- 健康检查：`curl -s http://localhost:8080/health`

如果希望容器同时托管游戏：

```bash
docker run -d --name sf-leaderboard \
  -p 8080:8080 \
  -v sf-leaderboard-data:/data \
  -v /path/to/steel-frontier:/srv/game:ro \
  -e PUBLIC_DIR=/srv/game \
  -e IP_SALT="$(openssl rand -hex 32)" \
  -e TRUST_PROXY=1 \
  steel-frontier-leaderboard
```

游戏目录需要可被容器内 `node` 用户读取。镜像内的 `/app/public` 默认为空目录，因此不设置 `PUBLIC_DIR` 时只会跳过静态托管。

## 部署

### Render

1. 把仓库推送到 GitHub，在 Render 新建 **Web Service → Docker**。
2. **Root Directory** 填 `server`，**Dockerfile Path** 填 `Dockerfile`（构建上下文必须是 `server/`）。
3. 添加 **Persistent Disk**：Mount Path 填 `/data`，大小按需选择。SQLite 依赖该磁盘；免费实例不支持持久磁盘，实例重启后数据会丢失。
4. 环境变量：
   - `DB_PATH=/data/leaderboard.db`
   - `IP_SALT=<openssl rand -hex 32 生成的值>`
   - `TRUST_PROXY=1`
   - `PORT` 由 Render 注入，无需设置
5. Health Check Path 填 `/health`。
6. 部署完成后，API Base 形如 `https://<service>.onrender.com`。

Render 宿主机默认通过反向代理访问容器，故 `TRUST_PROXY=1`。如果还要在 Render 上托管游戏，因构建上下文限制，建议把 `index.html` 单独部署为 Render Static Site，并将客户端的 API Base 指向本服务；或者按 VPS / 自定义镜像方式把游戏文件放进 `/app/public`。

### Railway

1. 从 GitHub 新建项目，Root Directory 设为 `server`。
2. 添加 Volume，挂载路径 `/data`。
3. Variables 设置 `DB_PATH=/data/leaderboard.db`、`IP_SALT=<随机值>`、`TRUST_PROXY=1`。
4. Railway 会自动注入 `PORT`，健康检查填 `/health`。

### Fly.io

```bash
cd server
fly launch --no-deploy          # 选择 Dockerfile 部署
fly volumes create sf_data --size 1
fly secrets set IP_SALT="$(openssl rand -hex 32)" DB_PATH=/data/leaderboard.db TRUST_PROXY=1
fly deploy
```

`fly.toml` 中确保：

```toml
[http_service]
  internal_port = 8080
  force_https = true

[[mounts]]
  source = "sf_data"
  destination = "/data"
```

单机 SQLite 适合 1 个实例；不要同时扩多个挂载同一卷的实例。需要横向扩容时请改用外部数据库。

### VPS（systemd + Nginx）

```bash
cd /opt/steel-frontier/server
npm ci --omit=dev
cp .env.example .env
# 编辑 .env：IP_SALT、TRUST_PROXY=1、DB_PATH、PUBLIC_DIR=/opt/steel-frontier
mkdir -p /opt/steel-frontier/server/data
sudo chown -R steel:steel /opt/steel-frontier/server/data
```

systemd 示例 `/etc/systemd/system/sf-leaderboard.service`：

```ini
[Unit]
Description=Steel Frontier Leaderboard
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/steel-frontier/server
EnvironmentFile=/opt/steel-frontier/server/.env
ExecStart=/usr/bin/node src/server.js
Restart=always
RestartSec=3
User=steel

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now sf-leaderboard
```

Nginx 反向代理：

```nginx
location / {
    proxy_pass http://127.0.0.1:8080;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

由于经过一层 Nginx，需设置 `TRUST_PROXY=1`。如果前面还有 Cloudflare 等代理，请按实际代理层数调整。配置 HTTPS（Caddy 或 certbot）后，客户端使用 `https://你的域名` 作为 API Base。若 `PUBLIC_DIR=/opt/steel-frontier`，同一个域名下可直接打开游戏，前端使用同源接口。

## 测试

```bash
npm test
```

使用 Node 内置 `node:test`，启动随机端口、临时数据库，共 15 项测试，覆盖：

- `/health` 响应结构与 CORS
- 初始数据库为空，排行榜无任何假数据
- OPTIONS 预检（`Origin: null`）
- 字段校验、畸形 JSON、16KB 体积限制
- 合法提交、昵称清洗、accuracy 取整/截断、IP 哈希不落明文
- 排序、筛选、limit、total
- 同难度同模式的 `rank` 名次
- 同 IP 10 秒限流与 `Retry-After`
- 每日上限逻辑（假时钟）
- 静态托管、静态文件不遮蔽 API、敏感路径拦截、`PUBLIC_DIR` 缺失时跳过

## 安全与反作弊边界

- 成绩由客户端计算并提交，服务端只能做格式与基础一致性校验，**无法阻止修改客户端内存或直接构造请求的作弊者**。当前一致性阈值刻意宽松，避免误伤高水平玩家。
- 当前没有账号、签名或回放校验。若排行榜进入正式运营，建议增加：客户端版本签名、对局回放/关键事件摘要、服务端复算关键指标、账号体系、人工复核 Top N。
- 限流是单进程内存实现，重启会重置；多实例之间不共享。需要强限流时可在 Nginx/Cloudflare 再加一层，或改用 Redis。
- CORS 为兼容浏览器与 Electron 对所有来源开放，这本身不构成鉴权。不要依赖 CORS 保护写接口。
- 生产环境请通过 HTTPS 访问，并正确设置 `TRUST_PROXY`，防止伪造 `X-Forwarded-For` 绕过按 IP 限流。
- Helmet 已启用基础安全头；为兼容单文件游戏的内联脚本/样式，CSP 被显式关闭。若只托管 API，可按需开启严格 CSP。
- 数据库不保存原始 IP，只保存带盐哈希；请妥善保管 `IP_SALT`，不要提交到 Git。

## 版本

- `1.0.0`：首个生产可用的排行榜服务，包含 API、SQLite 迁移、限流、Docker 与部署文档。

## 许可

服务端代码随《钢铁前线》仓库一起发布，采用 PolyForm Noncommercial License 1.0.0，仅限非商业用途；完整条款见仓库根目录 [LICENSE.txt](../LICENSE.txt) 与 [EULA.md](../EULA.md)。

---

© 2026 **Hublot Cheung** · Steel Frontier / 钢铁前线 · PolyForm Noncommercial 1.0.0 · 严禁商业用途。
