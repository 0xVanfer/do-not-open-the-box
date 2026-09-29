# 盒不扩散条约 · Box Non-Proliferation Treaty

一份**娱乐性质**的在线条约。

前提是：你和对方**已经互相知道了一些事**。签这份字据，是为了让对方答应一件事——**不再把这些说给第三个人听**。
你们之间怎么互通、共享、讨论，**都不在这份条约的范围里**；它只约束「往外说」。多方缔约可以直接在群聊里完成。

条款可勾选、罚则可自填、卡片可生成。**不具任何法律效力**，也不打算有。

> 它约束不了任何人，但能让你们之间多一句可引用的话。

---

## 预览

**卡片工坊** — 四种版式，1080 × 1350，浏览器端 Canvas 绘制。界面语言为中文 / English 时会输出对应语言的卡片。

| 缔约纪念卡 | 存续打卡卡 |
| --- | --- |
| ![缔约纪念卡](docs/cards/treaty.jpg) | ![存续打卡卡](docs/cards/alive.jpg) |
| **缔约邀请卡** | **违约通缉令** |
| ![缔约邀请卡](docs/cards/invite.jpg) | ![违约通缉令](docs/cards/wanted.jpg) |

**界面** — 条约大厅 / 起草条约 / 签署仪式 / 条约详情（下图左上为浅色主题）

![条约大厅](docs/screenshots/home.png)
![起草条约](docs/screenshots/draft.png)
![签署仪式](docs/screenshots/sign.png)
![条约详情](docs/screenshots/treaty.png)

---

## 功能一览

| 模块 | 说明 |
| --- | --- |
| 账号 | 用户名 + 密码登录，PBKDF2 哈希；**昵称全局唯一**，输入时实时查重 |
| 界面语言 | 简体中文 / 繁體中文 / English，服务端渲染 + Cookie 记忆；**接口报错也跟随所选语言** |
| 主题 | 白天 / 黑夜两套配色，跟随系统偏好，可手动切换并记住选择 |
| 起草 | 密级 / 存续期限 / 缔约方数量（2–8 方或「不限」）/ 加入方式（凭链接 or 需审核）/ 是否公示 |
| 条款 | 8 条基本约束（固定）+ 16 条附加条款（逐条勾选）+ 自填条款 |
| 罚则 | 13 项预设罚则（含金额等参数）+ 自填罚则，签署时逐条确认 |
| 多方签署 | 每方独立用印，可对附加条款作出「保留」（保留的条款不约束自己、仍约束对方）；签满自动生效，或发起方手动封存 |
| 存续 | 每日「今日无扩散」打卡、违约指控 / 认罪 / 申辩、单方退约、档案时间轴 |
| 分享卡片 | 4 种版式 + 二维码 + 防伪指纹 + 朱红印章，上传后生成带 OG 标签的摘要页 |
| 入口 | 公示墙、个人外交档案页、条款范本页、一键复制文案 |

### 条约想说什么

- **只管往外说。** 每一方对**第三方**的扩散都在约束之内；缔约各方之间的信息往来完全不受约束。
- **早就知道的也算。** 缔约前互相已知的那部分信息同样受保护——「我早就知道了」不是免责理由。
- **群聊里也能签。** 多方缔约可在缔约各方共同所在的群聊中发起、完成；群成员可见缔约过程，但同样负有沉默义务。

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

### 4. 自定义域名（可选）

Workers 控制台 → 你的 Worker → Settings → Domains & Routes → Add custom domain。

### 关于自动部署

**本仓库没有配置 CI。** 早期版本里有一个 GitHub Actions 工作流，但它需要仓库里预先配置
`CLOUDFLARE_API_TOKEN` 与 `CLOUDFLARE_ACCOUNT_ID` 两个 Secret，否则一推送就会失败，所以已移除。

如果你确实想要推送即部署，自行加回 `.github/workflows/deploy.yml`，**并在推送前先配好上面两个 Secret**。

---

## 三、目录结构

```
src/
  index.js      页面路由（SSR）+ Worker 入口 + 语言解析
  api.js        JSON API
  auth.js       PBKDF2 密码哈希 + HttpOnly Cookie 会话
  data.js       数据访问层
  views.js      服务端渲染模板
  i18n.js       三语界面字典 + 语言解析
  clauses.js    三语条款 / 罚则文本库（内容核心）
  util.js       条约编号、中文日期、指纹
public/
  css/app.css   双主题样式（所有颜色走 CSS 变量）
  js/core.js    全站共享：i18n、昼夜切换、请求、提示条、全局动作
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
| GET | `/api/library?lang=` | 当前语言的条款 / 罚则库 |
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
| GET | `/lang/:code?next=` | 切换界面语言（写 Cookie 后跳回） |

所有写操作都要求自定义请求头 `x-bnpt: 1`，配合 `SameSite=Lax` Cookie 防御 CSRF。
接口报错按优先级取 `?lang=` → `bnpt_lang` Cookie → `Accept-Language`，返回对应语言的提示。

## 五、适配与可访问性

- 断点：1080 / 900 / 760 / 520 / 380 px，覆盖 320px 窄屏到 1920px 宽屏；
  卡片工坊、起草页在窄屏降为单列，顶栏在 760px 以下折行且导航可横向滑动。
- 所有颜色走 CSS 变量，浅色主题对正文与强调色单独调过对比度。
- 表单控件带 `color-scheme`，深色下原生下拉与滚动条不会刺眼。
- 支持 `prefers-reduced-motion`（关闭过渡）与打印（隐藏导航与操作区）。
- 语言档位说明：`zh-CN` 简体、`zh-TW` 繁體、`en` 英文（英文对术语做了本土化，「盒」译作 **Box**）。

## 六、可以自己改的地方

- **条款文本**：`src/clauses.js`，三种语言各自一份，改完重新部署即可，起草页与范本页会自动同步。
- **界面文案**：`src/i18n.js`。
- **卡片视觉**：`public/js/card.js`。`drawCert()` 是正式卡（深墨蓝 + 烫金），`drawWanted()` 是通缉令（牛皮纸 + 朱红）。
- **配色**：`public/css/app.css` 顶部的 `:root` / `[data-theme='light']` 两组变量。
- **密码强度**：`wrangler.toml` 里的 `PBKDF2_ITERATIONS`。
  默认 25000 是为了适配 Cloudflare **免费版**单次请求约 10ms 的 CPU 上限；
  升级到付费版后建议改成 `100000` 或更高，改完重新 `npm run deploy`。

## 七、已知取舍

- 没有邮箱验证、找回密码、频率限制。这是一个玩票项目，别拿它存敏感信息。
- 「密级 = 绝密」只是隐藏未用印方的昵称，不是真正的加密。
- 「条约指纹」是 `SHA-256` 前 12 位，用于卡片上的仪式感，不是区块链。
- 分享卡由**你的浏览器**渲染后上传，画质取决于你的设备字体；卡片底色固定为深色，不随页面主题变化。
- 用户自填的条款与罚则按填写时的语言原样保存，切换界面语言不会翻译它们。

## 八、免责

本项目的全部文本、条款、罚则、印章与「通缉令」均为**玩笑性质的角色扮演**。
它不构成任何合同、协议、承诺或法律文件，也不能作为任何主张的依据。
如果你真的需要保护个人信息，请去咨询律师，并认真检查你的账号隐私设置。
