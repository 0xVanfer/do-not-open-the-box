# 盒不扩散条约 · Box Non-Proliferation Treaty

一份**娱乐性质**的在线条约：在已知晓对方个人信息的前提下，双方（或多方）自愿签署，承诺不向任何第三方扩散对方的「盒」。
条款可勾选、罚则可自填、卡片可传播。**不具任何法律效力**，也不打算有。

> 它约束不了任何人，但能让你们俩都笑一下。

## 预览

**卡片工坊** — 四种版式，1080 × 1350，浏览器端 Canvas 直接绘制。下方四张即项目自带演示数据生成的原图。

| 缔约纪念卡 | 存续打卡卡 |
| --- | --- |
| ![缔约纪念卡](docs/cards/treaty.jpg) | ![存续打卡卡](docs/cards/alive.jpg) |
| **围观邀请卡** | **违约通缉令** |
| ![围观邀请卡](docs/cards/invite.jpg) | ![违约通缉令](docs/cards/wanted.jpg) |

**界面** — 条约大厅 / 起草条约 / 签署仪式 / 条约详情

![条约大厅](docs/screenshots/home.png)
![起草条约](docs/screenshots/draft.png)
![签署仪式](docs/screenshots/sign.png)
![条约详情](docs/screenshots/treaty.png)

---

## 功能一览

| 模块 | 说明 |
| --- | --- |
| 账号 | 用户名 + 密码登录，PBKDF2 哈希；**昵称全局唯一**，可实时查重 |
| 起草 | 密级 / 存续期限 / 缔约方数量（2–N 方，或「不限」）/ 是否公示 / 加入方式（凭链接 or 需审核）|
| 条款 | 7 条基本约束（固定）+ 14 条附加条款（逐条勾选）+ 自填条款 |
| 罚则 | 12 项预设罚则（含可填金额等参数）+ 自填罚则，签署时逐条确认 |
| 多方签署 | 每方独立勾选、独立用印、可作出「条款保留」（保留的条款不约束自己，仍约束对方）|
| 生效 | 席位签满自动生效；「不限方数」时由发起方手动封存 |
| 存续 | 每日打卡「今日无扩散」、违约指控 / 认罪 / 申辩、单方退约、档案时间轴 |
| 分享卡片 | 4 种版式（缔约纪念 / 存续打卡 / 围观邀请 / 违约通缉令），1080×1350，Canvas 生成，带二维码与防伪指纹 |
| 传播 | 分享图上传后生成 OG 卡片页，微信 / QQ / X 抓取封面；一键复制文案；公示墙；个人外交档案页 |

## 技术栈

- **Cloudflare Workers** — 运行时（`src/`，Hono 路由）
- **Cloudflare D1** — SQLite 数据库（用户、条约、缔约方、事件）
- **Cloudflare KV** — 存放分享卡片图片
- **Workers Static Assets** — `public/` 下的 CSS / JS / 二维码库直接由边缘返回
- 前端零构建：原生 ES Module + Canvas，无框架、无打包步骤

---

## 一、本地运行

```bash
npm install
npm run vendor          # 把二维码库拷到 public/vendor/
npm run db:init         # 在本地 D1 建表
npm run dev             # http://localhost:8787
```

本地不需要任何 Cloudflare 账号，D1 / KV 都会用本地模拟（数据存在 `.wrangler/`）。

想重置本地数据：删掉 `.wrangler/state` 再跑一次 `npm run db:init`。

## 二、部署到 Cloudflare

### 1. 创建资源

```bash
npx wrangler login                     # 或在 CI 里用 API Token
npx wrangler d1 create bnpt            # 记下返回的 database_id
npx wrangler kv namespace create CARDS # 记下返回的 id
```

### 2. 填入 `wrangler.toml`

```toml
[[d1_databases]]
binding = "DB"
database_name = "bnpt"
database_id = "上一步拿到的 database_id"

[[kv_namespaces]]
binding = "CARDS"
id = "上一步拿到的 kv id"
```

### 3. 建表并部署

```bash
npm run db:init:remote   # 在远端 D1 执行 schema.sql
npm run deploy
```

部署完成后会得到一个 `https://bnpt.<你的子域>.workers.dev` 地址。

> ⚠️ `npm run db:init:remote` 里的 `schema.sql` 开头是 `DROP TABLE IF EXISTS`。
> 首次部署没问题，**之后不要重复执行**，否则会清空数据。

### 4. 绑定自定义域名（可选）

Workers 控制台 → 你的 Worker → Settings → Domains & Routes → Add custom domain。

### 5. GitHub Actions 自动部署（可选）

仓库里已带 `.github/workflows/deploy.yml`。在 GitHub 仓库的
Settings → Secrets and variables → Actions 添加两个 secret：

- `CLOUDFLARE_API_TOKEN`（权限：Workers Scripts:Edit、D1:Edit、Workers KV Storage:Edit）
- `CLOUDFLARE_ACCOUNT_ID`

之后推送到 `main` 即自动部署。

---

## 三、目录结构

```
src/
  index.js      页面路由（SSR）+ Worker 入口
  api.js        JSON API
  auth.js       PBKDF2 密码哈希 + HttpOnly Cookie 会话
  data.js       数据访问层
  views.js      服务端渲染模板
  clauses.js    条款 / 罚则文本库（内容核心）
  util.js       条约编号、中文日期、指纹
public/
  css/app.css   机密档案风格样式
  js/core.js    全站共享：请求、提示条、弹层、全局动作
  js/auth.js    登录注册
  js/draft.js   起草页实时预览
  js/sign.js    签署仪式
  js/card.js    卡片绘制引擎（Canvas）
  vendor/       二维码库（由 npm run vendor 生成）
schema.sql      数据库结构
wrangler.toml   Cloudflare 配置
```

## 四、主要接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/register` `/api/login` `/api/logout` | 账号 |
| GET | `/api/check/nickname?value=` | 昵称查重（实时） |
| POST | `/api/treaties` | 起草条约 |
| POST | `/api/treaties/:code/join` | 加入缔约 |
| POST | `/api/treaties/:code/approve` | 发起方处理加入申请 |
| POST | `/api/treaties/:code/sign` | 用印（提交勾选结果与签名） |
| POST | `/api/treaties/:code/seal` | 手动封存生效 |
| POST | `/api/treaties/:code/checkin` | 存续打卡 |
| POST | `/api/treaties/:code/charge` `/respond` | 违约指控 / 回应 |
| POST | `/api/treaties/:code/exit` | 退约 |
| POST | `/api/treaties/:code/card` | 上传分享卡片 |
| GET | `/card/:token.png` | 分享卡图片（供社交平台抓取） |
| GET | `/share/:token` | 带 OG 标签的分享落地页 |

所有写操作都要求自定义请求头 `x-bnpt: 1`，配合 `SameSite=Lax` Cookie 防御 CSRF。

## 五、可以自己改的地方

- **条款文本**：全部在 `src/clauses.js`，改完重新部署即可，起草页与范本页会自动同步。
- **卡片视觉**：`public/js/card.js`。`drawCert()` 是正式卡（深墨蓝 + 烫金），`drawWanted()` 是通缉令（牛皮纸 + 朱红）。
- **配色**：`public/css/app.css` 顶部的 CSS 变量。
- **密码强度**：`wrangler.toml` 里的 `PBKDF2_ITERATIONS`。
  默认 25000 是为了适配 Cloudflare **免费版**单次请求约 10ms 的 CPU 上限；
  升级到付费版后建议改成 `100000` 或更高，改完重新 `npm run deploy`。

## 六、已知取舍

- 没有邮箱验证、找回密码、频率限制。这是一个玩票项目，别拿它存敏感信息。
- 「密级 = 绝密」只是隐藏未签署方的昵称，不是真正的加密。
- 「条约指纹」是 `SHA-256` 前 12 位，用于卡片上的仪式感，不是区块链。
- 分享卡由**你的浏览器**渲染后上传，画质取决于你的设备字体。

## 七、免责

本项目的全部文本、条款、罚则、印章与「通缉令」均为**玩笑性质的角色扮演**。
它不构成任何合同、协议、承诺或法律文件，也不能作为任何主张的依据。
如果你真的需要保护个人信息，请去咨询律师，并认真检查你的账号隐私设置。
