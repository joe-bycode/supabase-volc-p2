# Supabase Basic CRUD

一个极简的 **Next.js** 模板，演示如何使用 **Supabase** 数据库构建一个简单的 **Users CRUD** 界面（列表 / 创建 / 编辑 / 删除）。

该模板由两部分组成：
- **前端**：Next.js 14 静态导出（`output: "export"`），负责展示表格和表单交互。
- **后端**：Pages Functions（`functions/` 目录），作为访问 Supabase 数据库的代理，避免将敏感的数据库密钥暴露给前端。

页面的数据读写路径为：`Browser UI -> /functions/api/supabase -> Supabase Database`。

## 运行环境

- Node.js `>= 18.17`
- npm
- 一个 [Supabase](https://supabase.com/) 项目

## 数据库初始化

1. 从 Pages控制台环境变量中获取您的 Supabase 实例信息：
   - **SUPABASE_PUBLIC_URL**：Supabase Dashboard 公网访问地址
   - **SUPABASE_ACCOUNT_NAME**：Supabase 数据库账户名
   - **SUPABASE_ACCOUNT_PASSWORD**：Supabase 数据库账户密码

2. 在 Supabase 的 SQL Editor 中执行本模板提供的 `user.sql` 文件：
   
   执行该 SQL 后，会创建 `public.users` 表并插入几条示例数据。

## 快速开始（本地开发）

1. 安装依赖

```bash
cd template/supabase-basic
npm install
```

2. 启动前端（UI）

```bash
npm run dev
```

默认打开 `http://localhost:3000`。

3. 配置“访问数据库”的 API 地址

前端页面请求后端函数的地址在 [components/User.tsx](components/User.tsx) 中为相对路径：

- `fetch("/functions/api/supabase", ...)`

本地开发时，由于前端运行在 `3000` 端口，如果你的函数网关跑在别的端口，你需要将代码中的 `/functions/api/supabase` 改为带有实际网关端口的绝对地址，例如：
- `http://localhost:<port>/functions/api/supabase`

## 部署到 Pages

该模板采用“静态站点 + Functions”组合部署：
- `npm run build` 后，静态资源输出到 `out/`
- `functions/` 目录作为 Pages Functions 部署（提供 `/functions/api/supabase`）

```bash
npm run build
```
> **注意**： 该项目目前处于 Beta 阶段。本文档中提到的“自定义Supabse实例/账号名/密码”等能力当前仅作说明，暂未对用户开放自定义配置入口，后续可能会逐步开放，目前所有环境变量均由系统默认生成，用户无法指定。

Pages 会为您自动创建 Supabase 实例，基于[火山引擎/数据库/AI 原生 BaaS 平台 Supabase 版](https://console.volcengine.com/aidap)部署，Pages 平台会为您自动创建 Supabase 资源，Supabase 的连接信息会以上述环境变量的形式注入到函数中，您也可以在 Pages 控制台中查看这些环境变量。

## Supabase 环境变量（Functions 侧）

Functions 会从 **服务端环境变量** 读取访问 Supabase 所需的信息：
- `SUPABASE_PUBLIC_URL`：Supabase Project URL
- `SUPABASE_ANON_KEY`：Supabase `anon` public key

环境变量中还会包含数据库账户名和密码，用于登陆 Supabase Dashboard 使用，未显示提供的情况下由系统默认生成，您也可以在创建项目时通过环境变量自行指定，账户名和密码需要满足[Supabase 数据库账户名和密码要求](https://www.volcengine.com/docs/87275/2227937?lang=zh)：
- `SUPABASE_ACCOUNT_NAME`：数据库账号名
- `SUPABASE_ACCOUNT_PASSWORD`：数据库账号密码

## 使用方式

- 页面加载后会自动展示当前数据库中 `users` 表的列表。
- 顶部提供表单用于创建新的 User。
- 列表每一行右侧包含 `Edit` 和 `Delete` 按钮用于更新和删除。

## Functions API 说明

后端函数入口为 [functions/api/supabase.js](functions/api/supabase.js)，路径为：
- `GET|POST|PUT|DELETE /functions/api/supabase`

请求与返回约定：
- `GET /functions/api/supabase`：返回所有用户
  - 响应：`{ "users": [...] }`
- `GET /functions/api/supabase?id=<identity>`：按 identity 查询单个用户
  - 响应：`{ "user": {...} }`（不存在时返回 404）
- `POST /functions/api/supabase`：创建用户
  - Body：`{ identity, firstName, lastName, email, city, country, occupation }`
  - 响应：`{ "user": {...} }`
- `PUT /functions/api/supabase?id=<identity>`：更新用户（部分字段可选）
  - Body：任意字段 patch（`firstName/lastName/email/city/country/occupation`）
  - 响应：`{ "user": {...} }`
- `DELETE /functions/api/supabase?id=<identity>`：删除用户
  - 响应：`{ "success": true, "id": "<identity>" }`

## 目录结构

- [app/page.tsx](app/page.tsx) & [components/User.tsx](components/User.tsx)：前端 UI 与 CRUD 交互，直接请求后端 Function
- [functions/api/supabase.js](functions/api/supabase.js)：后端 Function，实现 `GET`/`POST`/`PUT`/`DELETE` 路由，并使用 `@supabase/supabase-js` 读写数据库
- [user.sql](user.sql)：数据库 `users` 表的建表语句与示例数据

## 实现细节

- **安全性**：为了保护 `anon` key 等信息，前端不再直接使用 `@supabase/supabase-js` 直连数据库，而是请求自己部署的 Pages Functions，由 Functions 携带鉴权信息读写数据库。
- **跨域与 CORS**：[supabase.js](functions/api/supabase.js) 函数中已经处理了对 `OPTIONS` 请求的响应和统一的跨域头 `Access-Control-Allow-Origin`。

## 安全与注意事项

- `SUPABASE_ANON_KEY` 属于服务端环境变量，不要写到前端。
- 本模板使用的是 Supabase 的 `anon` key。若你的表启用了 RLS，需要确保策略允许该 key 在对应场景下读写（或调整为更严格/更安全的访问方式）。
