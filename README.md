# 拾光集 · 个人二手衣物与珠宝小店

一个单店、多家卖家的小型二手交易站点：注册登录后自己上架、改价、改数量、补说明、下架、删除；访客可以浏览、搜索、按分类筛选、查看详情。

## 技术栈

- Node.js 20+ / Express 4
- PostgreSQL（所有图片以 `bytea` 存在库里，不依赖本地磁盘 —— Render 的文件系统是临时的）
- EJS 模板 + 一套自己写的 CSS（无前端构建步骤）
- express-session + connect-pg-simple（会话存库，重启不掉登录）
- bcryptjs 做密码哈希

## 本地运行

需要本机有一个 PostgreSQL。最短路径（Windows，免安装）：

```powershell
# 1. 起一个只属于本项目的库实例
$pg = "$env:LOCALAPPDATA\pg-portable\pgsql"
& "$pg\bin\initdb.exe" -D "$env:LOCALAPPDATA\pg-portable\data" -U postgres -E UTF8 --locale=C
& "$pg\bin\pg_ctl.exe" -D "$env:LOCALAPPDATA\pg-portable\data" -o "-p 5433" -l "$env:LOCALAPPDATA\pg-portable\pg.log" start
& "$pg\bin\createdb.exe" -h 127.0.0.1 -p 5433 -U postgres secondhand

# 2. 装依赖并配 .env
npm install
Copy-Item .env.example .env      # 然后把 DATABASE_URL 改成 postgres://postgres@127.0.0.1:5433/secondhand

# 3. 启动
npm start        # 打开 http://localhost:3000
```

表结构会在启动时自动建好（`db.js` 里的 `ensureSchema`），不需要手动跑迁移。

## 页面与路由

| 路由 | 说明 |
| --- | --- |
| `GET /` | 首页，在售商品网格，支持 `?q=` 搜索与 `?cat=` 分类 |
| `GET /items/:id` | 商品详情 |
| `GET /register` `POST /register` | 注册 |
| `GET /login` `POST /login` `POST /logout` | 登录 / 退出 |
| `GET /dashboard` | 我的商品（含已下架） |
| `GET /items/new` `POST /items/new` | 上架 |
| `GET /items/:id/edit` `POST /items/:id/edit` | 编辑（标题、分类、价格、数量、说明、换图） |
| `POST /items/:id/toggle` | 上架 / 下架 |
| `POST /items/:id/delete` | 删除 |
| `GET /items/:id/image` | 商品图片（从库里流式返回） |

## 部署到 Render

仓库里已经放了 `render.yaml`，用 Render 的 Blueprint 可以一次把 Web Service + PostgreSQL 建好，并把 `DATABASE_URL` 自动注入。步骤见对话里的部署清单。

关键点：

- 服务监听 `process.env.PORT`，不指定 host，IPv4 与 IPv6 都能连（部分浏览器会把 localhost 解析到 `::1`）
- `NODE_ENV=production` 时会话 Cookie 走 `secure`，所以必须用 Render 的 https 域名
- 免费 Web Service 空闲 15 分钟会休眠，冷启动约 1 分钟
- 免费 PostgreSQL 创建 30 天后过期，长期用要尽早升级到付费实例
