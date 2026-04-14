# 习惯养成小程序 — 项目规划文档

## 项目简介

微信小程序，帮助用户养成良好习惯。核心功能：创建习惯目标、每日打卡、连续天数追踪、历史统计、好友互相鼓励。

**Phase 1（已完成）：** 无后端，全部数据存储在本地（微信小程序 Storage）。
**Phase 2（已完成）：** 后端迁移至 Cloudflare Workers + D1，支持用户登录、数据云同步、好友系统与鼓励功能。

---

## 技术栈

| 层       | 选型                          | 说明                                     |
| -------- | ----------------------------- | ---------------------------------------- |
| 框架     | Taro 4.x (React + TypeScript) | 最成熟的跨端小程序框架                   |
| UI 组件  | NutUI-React                   | 京东出品，专为 Taro 优化，组件丰富       |
| 状态管理 | Zustand                       | 轻量，无样板代码                         |
| 持久化   | Taro.setStorageSync（本地缓存）/ D1 SQLite（云端） | 本地优先，登录后双写云端 |
| 后端     | Cloudflare Workers + Hono     | 免费，无暂停机制，边缘部署               |
| 数据库   | Cloudflare D1（SQLite）       | 5GB 免费，无需自建服务器                 |
| 认证     | 微信 wx.login + JWT           | Worker 换取 openid，签发 7 天 JWT        |
| 样式     | CSS Modules + SCSS            | 作用域隔离，变量复用                     |

---

## 数据模型

```typescript
// 习惯
interface Habit {
  id: string            // uuid
  name: string          // 名称，如"每天读书"
  description?: string  // 描述
  icon: string          // emoji 图标
  color: string         // 主题色（hex）
  frequency: 'daily'    // 当前版本只支持每日
  targetDays: number    // 目标天数，0 = 永久
  createdAt: string     // ISO 日期字符串
  archivedAt?: string   // 归档时间
}

// 打卡记录
interface CheckIn {
  id: string
  habitId: string
  date: string          // 'YYYY-MM-DD'
  createdAt: string
}
```

### 本地存储 Key 规划

| Key                | 内容                        |
| ------------------ | --------------------------- |
| `habits`           | `Habit[]` JSON              |
| `checkins`         | `CheckIn[]` JSON            |

---

## 页面路由

```
pages/
├── index/          # 首页：今日打卡列表（TabBar）
├── stats/          # 整体统计概览（TabBar）
├── friends/
│   ├── index/      # 好友列表 + 待处理请求
│   ├── feed/       # 好友动态 Feed（TabBar）
│   ├── add/        # 添加好友
│   └── profile/    # 好友主页
├── messages/       # 收到的鼓励消息
├── feedback/       # 发送鼓励
└── habit/
    ├── create/     # 创建/编辑习惯
    └── detail/     # 习惯详情 + 统计
```

底部 TabBar：今日 | 好友 | 统计

---

## 功能清单

### 习惯管理
- [x] 创建习惯（名称、描述、图标、颜色、目标天数）
- [x] 编辑习惯
- [x] 删除/归档习惯

### 每日打卡
- [x] 今日习惯列表（区分已打卡/未打卡）
- [x] 一键打卡 / 取消打卡
- [x] 打卡动效（振动 + 视觉反馈）
- [x] 今日完成率进度条

### 统计
- [x] 连续打卡天数（streak）
- [x] 本月打卡日历热力图
- [x] 总打卡次数 / 完成率
- [x] 习惯详情页历史记录
- [x] 本周柱状图总结
- [x] 本月数据总结

### 好友与鼓励（Phase 2）
- [x] 微信登录 / 用户身份
- [x] 数据迁移至云数据库
- [x] 添加 / 管理好友
- [x] 好友今日动态 Feed
- [x] 发送鼓励（emoji + 短文字）
- [x] 收到鼓励消息中心
- [x] 订阅消息推送（云函数就绪，模板 ID 待配置）
- [x] 好友主页 + 隐私控制

### 上线前配置清单
- [ ] `worker/wrangler.toml` 填写 `WX_APPID`、`WX_SECRET`、`JWT_SECRET`
- [ ] 执行 `wrangler d1 create habbit`，将输出的 `database_id` 填入 `wrangler.toml`
- [ ] 执行 `wrangler d1 execute habbit --file=worker/schema.sql` 建表
- [ ] 执行 `wrangler deploy`，将输出的 Worker URL 填入 `src/utils/api.ts` 的 `API_BASE_URL`
- [ ] 微信公众平台 → 开发设置 → request 合法域名 → 添加 Worker URL
- [ ] 订阅消息模板 ID（企业认证后，填入 `worker/src/routes/subscribeMsg.ts`）

---

## 微信云开发说明

### 是什么
微信官方提供的 Serverless 云服务，和小程序天然集成，无需自建服务器。包含三个核心模块：

| 模块 | 用途 | 本项目中的用途 |
|---|---|---|
| **云数据库** | MongoDB 风格的文档数据库 | 存储用户、习惯、打卡、好友关系、鼓励消息 |
| **云函数** | Node.js 函数，运行在云端 | 微信登录（获取 openid）、发送订阅消息 |
| **云存储** | 文件存储（图片/文件） | 用户头像（可选，也可直接用微信头像 URL）|

### 开通条件
1. **已认证的小程序账号**（个人账号也可，但订阅消息需企业认证）
2. 在微信公众平台 → 开发 → 云开发 → 开通，选择环境（每个账号有 2 个免费环境）
3. 微信开发者工具中点击"云开发"控制台，初始化数据库集合

### 免费额度（2024）
| 资源 | 免费额度 |
|---|---|
| 数据库存储 | 2 GB |
| 数据库读次数 | 50万次/天 |
| 数据库写次数 | 30万次/天 |
| 云函数调用 | 20万次/月 |
| 云存储 | 5 GB |

> 小程序早期用量完全够用，超出后按量付费。

### 数据库集合规划（Phase 2）

```
users          { _openid, nickName, avatarUrl, createdAt }
habits         { _openid, ...原有字段, isPublic }
checkins       { _openid, habitId, date, createdAt }
friendships    { fromId, toId, status: pending|accepted, createdAt }
encouragements { fromId, toId, habitId, date, emoji, text, createdAt }
```

### 权限模型
云数据库每个集合可配置四种权限：
- `仅创建者可读写`（habits / checkins 默认）
- `所有用户可读，仅创建者可写`（用于好友查看公开习惯）
- 敏感操作（好友关系、鼓励）通过**云函数**执行，绕过客户端权限限制

### 代码集成方式（Taro）
```typescript
// 初始化（app.tsx）
Taro.cloud.init({ env: 'your-env-id', traceUser: true })

// 读数据库
const db = Taro.cloud.database()
const res = await db.collection('habits').where({ _openid: '{openid}' }).get()

// 调用云函数
const res = await Taro.cloud.callFunction({ name: 'login' })
```

---

## 任务拆分

### Phase 1 — 本地版（已全部完成）

| # | 任务                      | 状态    |
|---|---------------------------|---------|
| 1 | 技术选型与项目初始化       | ✅ 完成 |
| 2 | 数据模型设计               | ✅ 完成 |
| 3 | 习惯管理功能（CRUD）        | ✅ 完成 |
| 4 | 每日打卡功能               | ✅ 完成 |
| 5 | 首页（今日打卡列表）        | ✅ 完成 |
| 6 | 统计与详情页               | ✅ 完成 |
| 7 | 通用组件封装与 UI 细化     | ✅ 完成 |
| 8 | TabBar + 路由 + 真机调试   | ✅ 完成 |

### Phase 2 — Cloudflare Workers + D1 + 好友系统

| #  | 任务                              | 依赖       | 状态    |
|----|-----------------------------------|------------|---------|
| 9  | Cloudflare Workers 环境搭建        | —          | 🔧 代码就绪，需部署（见下方步骤） |
| 10 | 微信登录与用户身份体系             | #9         | ✅ 完成 |
| 11 | 数据层：本地 Storage + D1 双写     | #9 #10     | ✅ 完成 |
| 12 | 好友系统：添加与管理好友           | #10        | ✅ 完成 |
| 13 | 好友动态 Feed 页                  | #11 #12    | ✅ 完成 |
| 14 | 鼓励功能                          | #13        | ✅ 完成 |
| 15 | 订阅消息推送                       | #14        | 🔧 预留接口，需企业认证后配置 |
| 16 | 好友主页与隐私控制                 | #12 #11    | ✅ 完成 |

---

## 目录结构

```
habbit/
├── PLAN.md
├── package.json
├── project.config.json      # 微信小程序配置
├── tsconfig.json
├── config/
│   ├── dev.ts
│   └── prod.ts
├── worker/                  # Cloudflare Workers 后端（Phase 2）
│   ├── package.json
│   ├── wrangler.toml        # D1 绑定 + 环境变量（填写后部署）
│   ├── schema.sql           # D1 建表语句
│   └── src/
│       ├── index.ts         # Hono app 入口
│       ├── types.ts         # Env 类型定义
│       ├── middleware/
│       │   └── auth.ts      # JWT 校验中间件
│       └── routes/
│           ├── auth.ts      # POST /api/auth/login
│           ├── users.ts     # GET/PATCH /api/users/me
│           ├── habits.ts    # CRUD /api/habits
│           ├── checkins.ts  # CRUD /api/checkins
│           ├── friends.ts   # 好友关系 + Feed
│           ├── encouragements.ts  # 鼓励消息
│           └── subscribeMsg.ts    # 预留：订阅消息
└── src/
    ├── app.tsx              # 入口
    ├── app.config.ts        # 路由配置
    ├── app.scss             # 全局样式变量
    ├── store/
    │   ├── habitStore.ts    # 习惯 CRUD
    │   ├── checkinStore.ts  # 打卡逻辑
    │   ├── userStore.ts     # 用户登录与身份（Phase 2）
    │   ├── friendStore.ts   # 好友关系管理（Phase 2）
    │   └── encouragementStore.ts  # 鼓励消息（Phase 2）
    ├── types/
    │   └── index.ts         # 所有类型定义
    ├── utils/
    │   ├── storage.ts       # 本地存储封装
    │   ├── api.ts           # HTTP 请求封装（JWT + fetch）
    │   ├── date.ts          # 日期工具函数
    │   ├── streak.ts        # 连续打卡计算
    │   ├── statusBar.ts     # 状态栏高度适配
    │   └── uuid.ts          # UUID 生成
    ├── components/
    │   ├── HabitCard/       # 习惯卡片组件
    │   ├── ProgressRing/    # 环形进度条
    │   ├── CalendarHeatmap/ # 打卡日历热力图
    │   └── WeekBarChart/    # 本周柱状图
    └── pages/
        ├── index/           # 今日打卡首页（TabBar）
        ├── stats/           # 统计页（TabBar）
        ├── friends/
        │   ├── feed/        # 好友动态 Feed（TabBar）
        │   ├── index/       # 好友列表
        │   ├── add/         # 添加好友
        │   └── profile/     # 好友主页
        ├── messages/        # 收到的鼓励消息
        ├── feedback/        # 发送鼓励
        └── habit/
            ├── create/      # 创建/编辑习惯
            └── detail/      # 习惯详情
```
