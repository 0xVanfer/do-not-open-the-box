# 盒不扩散条约 · Box Non-Proliferation Treaty

一份**娱乐性质**的在线条约。

前提是：你和对方**已经互相知道了一些事**。签这份字据，是为了让对方答应一件事——**不再把这些说给第三个人听**。
你们之间怎么互通、共享、讨论，**都不在这份条约的范围里**；它只约束「往外说」。多方缔约可以直接在群聊里完成。

条款可勾选、罚则可自填、卡片可生成。**不具任何法律效力**，也不打算有。

> 它约束不了任何人，但能让你们之间多一句可引用的话。

线上地址：**https://bnpt.vanfer.workers.dev**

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
| 导航 | 语言收成**一个地球图标**（可扩展语种），用户相关信息收进**头像下拉**：个人信息 / 我的档案 / 退出。两个下拉都是浮层，不参与布局 |
| 界面语言 | 简体中文 / 繁體中文 / English，服务端渲染 + Cookie 记忆；**接口报错也跟随所选语言** |
| 主题 | 白天 / 黑夜两套配色，跟随系统偏好，可手动切换并记住选择 |
| 缔约方数量 | 只分两种：**2 人（一对一）** 与**多人**。多人可以由发起方选择**是否设固定人数上限**（3–99）；不设的话只受 **99 人硬上限**约束 |
| 条约类型 | 双人与多人**条款不同**：多人多一条「多边效力」核心条款，群聊类条款只出现在多人条约，情侣向条款只出现在双人条约 |
| 条款 | 8 条基本约束（双人）/ 9 条（多人）+ 17 条附加条款（按类型过滤）+ 自填条款 |
| 罚则 | 13 项预设罚则（同样按类型过滤）+ 自填罚则，签署时逐条确认 |
| 多方签署 | 每方独立用印，可对附加条款作出「保留」；签满自动生效，或发起方手动封存 |
| 加入 | 只要**没到人数上限**就可以申请加入（排队中的申请也算占名额）。双人条约人数固定为两人，封存后不再加人；多人条约的申请需**现有全体成员一致同意**，或按该条约的设置自动同意 |
| 条约设置 | 每份条约独立设置，且是声明式的可扩展结构（见 `src/settings.js`），加一项设置只需加一条 |
| 存续 | 每日「今日无扩散」打卡、违约指控 / 认罪 / 申辩、单方退约、档案时间轴 |
| 分享卡片 | 4 种版式 + 二维码 + 防伪指纹 + 朱红印章，上传后生成带 OG 标签的摘要页 |
| 入口 | 公示墙、个人外交档案页、条款范本页、一键复制文案 |

### 双人条约 / 多人条约

|  | 双人（2 人） | 多人 |
| --- | --- | --- |
| 核心条款 | 8 条 | 9 条（多一条**多边效力**：各对缔约方之间的义务彼此独立） |
| 附加条款 | 情侣 / 一对一场景的 13 条 | 群聊 / 小圈子场景的 12 条 |
| 缔约场景 | 私聊把链接给对方 | 可以直接在群聊里发起，几个人依次加入 |
| 人数上限 | 固定 2 人 | 发起方定：设了固定人数就以此为限，没设则只受 99 人硬上限约束 |
| 后续加人 | **不可以**，签满即自动生效 | 没到上限就可以申请，现有成员全部同意后加入 |
| 生效条件 | 两方签满 | 到上限自动生效；没设固定人数时由发起方手动封存 |

> 「人多」这件事上没有别的门槛：不设固定人数的条约，任何人在任何时间都能申请加入，
> 唯一的限制是 99 人的硬上限；设了固定人数的条约，到数就不再收人。没有「空缺席位」这种说法。

### 条约想说什么

- **只管往外说。** 每一方对**第三方**的扩散都在约束之内；缔约各方之间的信息往来完全不受约束。
- **早就知道的也算。** 缔约前互相已知的那部分信息同样受保护——「我早就知道了」不是免责理由。
- **群聊里也能签。** 多方缔约可在缔约各方共同所在的群聊中发起、完成；群成员可见缔约过程，但同样负有沉默义务。
- **沉默不等于同意。** 多人共同在场时，谁也不能拿「他当时也没反对」当作披露的许可。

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

### 当前部署状态（已完成）

| 项 | 值 |
| --- | --- |
| Worker | `bnpt` @ `https://bnpt.vanfer.workers.dev` |
| 账号 | `vanfer`（Account ID `57461f4b5a2bbb0679e57e9453d50f59`） |
| D1 | `bnpt` / `database_id = 9549e6ed-c40a-4fb1-ae4b-9a21624b0d3b`（APAC） |
| KV | `CARDS` / `id = a7257bb1e442416590521d9c194b01be` |

两个 ID 已经写进 `wrangler.toml`，仓库里再跑一次 `npm run deploy` 就是更新线上版本。

### 从一个干净账号重新部署

```bash
npx wrangler login                     # 浏览器 OAuth；CI 里改用 CLOUDFLARE_API_TOKEN
npx wrangler d1 create bnpt            # 记下返回的 database_id
npx wrangler kv namespace create CARDS # 记下返回的 id
```

把两个 ID 填进 `wrangler.toml`：

```toml
[[d1_databases]]
binding = "DB"
database_name = "bnpt"
database_id = "上一步拿到的 database_id"

[[kv_namespaces]]
binding = "CARDS"
id = "上一步拿到的 kv id"
```

然后建表并部署：

```bash
npm run db:init:remote   # 在远端 D1 执行 schema.sql
npm run deploy
```

> ⚠️ `npm run db:init:remote` 里的 `schema.sql` 开头是 `DROP TABLE IF EXISTS`。
> **只在一个全新的库上跑一次**，已经建过库的再执行会清空数据。
> 已有数据的库请改用 `migrations/` 下的脚本升级。

### 非交互环境

`wrangler login` 需要浏览器且要能在本机 `localhost:8976` 接回调。没有图形界面时改用 API Token
（Cloudflare Dashboard → My Profile → API Tokens → Edit Cloudflare Workers 模板，
再补上 D1 与 Workers KV Storage 的 Edit 权限），然后：

```bash
export CLOUDFLARE_API_TOKEN=...
export CLOUDFLARE_ACCOUNT_ID=57461f4b5a2bbb0679e57e9453d50f59
npx wrangler deploy
```

### 自定义域名（可选）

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
  clauses.js    三语条款 / 罚则文本库 + 双人/多人适用范围（内容核心）
  settings.js   条约设置项的声明式定义（加设置只需加一条）
  util.js       条约编号、中文日期、指纹
public/
  css/app.css   双主题样式（所有颜色走 CSS 变量）
  js/core.js    全站共享：i18n、昼夜切换、下拉菜单、请求、提示条、全局动作
  js/auth.js    登录注册
  js/draft.js   起草页：人数上限（2 人 / 多人，多人可选固定人数）、条款按类型过滤与重新编号、实时预览
  js/sign.js    签署仪式
  js/card.js    卡片绘制引擎（Canvas）
  vendor/       二维码库（由 npm run vendor 生成）
schema.sql      数据库结构
migrations/     结构变更脚本（已经建过库的用它升级）
wrangler.toml   Cloudflare 配置
```

## 四、主要接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/register` `/api/login` `/api/logout` | 账号 |
| GET | `/api/check/nickname?value=` | 昵称查重（实时） |
| GET | `/api/library?lang=` | 当前语言的条款 / 罚则库 |
| POST | `/api/treaties` | 起草条约（`capacity`：`2`=双人，`3–99`=多人并设固定人数，`0`=多人且不设固定人数；`settings` 可扩展） |
| POST | `/api/treaties/:code/join` | 加入或提交加入申请 |
| POST | `/api/treaties/:code/vote` | 现有成员对加入申请表决（全员同意后加入） |
| POST | `/api/treaties/:code/settings` | 发起方修改该条约的设置 |
| POST | `/api/treaties/:code/sign` | 用印（提交勾选结果与签名） |
| POST | `/api/treaties/:code/seal` | 手动封存生效 |
| POST | `/api/treaties/:code/checkin` | 存续打卡 |
| POST | `/api/treaties/:code/charge` `/respond` | 违约指控 / 回应 |
| POST | `/api/treaties/:code/exit` | 退约 |
| POST | `/api/treaties/:code/card` | 上传分享卡片 |
| GET | `/card/:token.png` | 分享卡图片（供社交平台抓取） |
| GET | `/lang/:code?next=` | 切换界面语言（写 Cookie 后跳回） |

所有写操作都要求自定义请求头 `x-bnpt: 1`，配合 `SameSite=Lax` Cookie 防御 CSRF。
接口报错按优先级取 `?lang=` → `bnpt_lang` Cookie → `Accept-Language` 返回对应语言的提示。

### 加一项条约设置

打开 `src/settings.js`，在 `TREATY_SETTINGS` 里加一条即可 —— 起草页、条约页的设置卡片、
以及服务端的读写校验都会自动带上它：

```js
{
  key: 'someFlag',        // 存进 treaties.settings JSON 的字段名
  def: true,              // 默认值
  scope: 'multi',         // 仅对多人条约生效；'both' 表示两类都有
  label: 'tp.setting.someFlag',      // i18n key
  desc: 'tp.setting.someFlag.desc',
}
```

记得在 `src/i18n.js` 里补上对应的三语文案。

## 五、适配与可访问性

- 断点：1080 / 900 / 760 / 520 / 380 px，覆盖 320px 窄屏到 1920px 宽屏；
  卡片工坊、起草页在窄屏降为单列，顶栏在 760px 以下折行且导航可横向滑动。
- 所有颜色走 CSS 变量，浅色主题对正文与强调色单独调过对比度。
- 表单控件带 `color-scheme`，深色下原生下拉与滚动条不会刺眼。
- 支持 `prefers-reduced-motion`（关闭过渡）与打印（隐藏导航与操作区）。
- 语言档位说明：`zh-CN` 简体、`zh-TW` 繁體、`en` 英文（英文对术语做了本土化，「盒」译作 **Box**）。

## 六、可以自己改的地方

- **条款文本**：`src/clauses.js`，三种语言各自一份。条款的「双人 / 多人」适用范围写在文件底部的
  `CORE_SCOPE` / `OPTIONAL_SCOPE` / `PENALTY_SCOPE` 三张表里，没列出的默认两类都适用。
- **界面文案**：`src/i18n.js`。
- **条约设置项**：`src/settings.js`，加一条即可（见上一节）。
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
- 99 人硬上限只是防呆，没有为超大缔约方数量做过分页或性能优化。
- 加入申请的全员同意是「一票否决」：任何一位现有成员驳回，申请即被移除，需重新申请。

## 八、免责

本项目的全部文本、条款、罚则、印章与「通缉令」均为**玩笑性质的角色扮演**。
它不构成任何合同、协议、承诺或法律文件，也不能作为任何主张的依据。
如果你真的需要保护个人信息，请去咨询律师，并认真检查你的账号隐私设置。
