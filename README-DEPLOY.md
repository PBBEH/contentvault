# ContentVault 部署完成

## 项目状态

✅ **前端代码已完成改造** - 支持 Supabase + Mock 双模式
✅ **数据库 Schema 已创建** - `supabase/schema.sql`
✅ **构建成功** - `dist/` 目录已生成

---

## 快速开始（Mock 模式 - 无需数据库）

当前项目已配置为 **Mock 模式**，无需 Supabase 即可运行：

```bash
cd /Users/yaoyi/Desktop/其他/xcloud/app
npm run dev
```

然后访问 http://localhost:5173

演示账号：
- 邮箱：`demo@example.com`
- 密码：`demo123`

---

## 部署到 Vercel（生产环境）

### 步骤 1：创建 Supabase 项目

1. 访问 https://supabase.com 并注册/登录
2. 点击 "New Project" 
3. 填写项目名称，等待创建完成
4. 进入 SQL Editor，运行 `supabase/schema.sql`

### 步骤 2：获取 Supabase 配置

在 Supabase Project Settings → API 中复制：
- `Project URL` 
- `anon public` API Key

### 步骤 3：部署到 Vercel

#### 方式 A：Vercel CLI

```bash
# 1. 安装 Vercel CLI
npm i -g vercel

# 2. 登录
vercel login

# 3. 部署
cd /Users/yaoyi/Desktop/其他/xcloud/app
vercel --prod

# 4. 设置环境变量
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY

# 5. 重新部署以应用环境变量
vercel --prod
```

#### 方式 B：Vercel Web 界面

1. 访问 https://vercel.com/new
2. 导入 GitHub 仓库 或 拖拽上传项目文件夹
3. Framework Preset: **Vite**
4. Build Command: `npm run build`
5. Output Directory: `dist`
6. 添加环境变量：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
7. 点击 Deploy

---

## 项目文件结构

```
app/
├── src/
│   ├── hooks/
│   │   ├── useAuth.ts          # 认证（支持 Supabase + Mock）
│   │   ├── useContent.ts       # 内容管理（支持 Supabase + Mock）
│   │   └── useOrder.ts         # 订单系统（支持 Supabase + Mock）
│   ├── supabase/
│   │   └── client.ts           # Supabase 客户端配置
│   └── ...
├── supabase/
│   └── schema.sql              # 数据库 Schema
├── .env.example                # 环境变量模板
├── DEPLOY.md                   # 详细部署文档
└── vercel.json                 # Vercel 配置
```

---

## 数据库 Schema

包含以下表：
- `profiles` - 用户资料（扩展 auth.users）
- `contents` - 内容列表
- `orders` - 订单记录
- `purchases` - 购买记录
- `sales` - 销售记录

---

## 环境变量

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
```

---

## 功能特性

- [x] 用户注册/登录（Supabase Auth）
- [x] 内容上传/浏览/搜索
- [x] 购买流程（模拟支付）
- [x] 个人中心 - 我的内容
- [x] 个人中心 - 购买记录
- [x] 个人中心 - 销售统计
- [x] 内容过期自动检测
- [x] 访问密钥验证
- [x] IP 绑定下载

---

## 技术栈

- React 19 + TypeScript
- Vite + Tailwind CSS
- shadcn/ui 组件库
- Supabase (Auth + Database)
- Vercel 托管

---

**部署完成后，请将 Vercel 提供的域名发送给用户。**
