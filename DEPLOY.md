# ContentVault 部署指南

## 1. 创建 Supabase 项目

1. 访问 [Supabase](https://supabase.com) 并注册/登录
2. 点击 "New Project" 创建新项目
3. 填写项目名称，设置数据库密码
4. 等待项目创建完成（约 1-2 分钟）

## 2. 设置数据库 Schema

1. 在 Supabase 项目中，点击左侧 "SQL Editor"
2. 点击 "New Query"
3. 复制 `supabase/schema.sql` 文件的全部内容
4. 粘贴到 SQL Editor 并点击 "Run"
5. 数据库表和RLS策略将自动创建

## 3. 获取 Supabase 配置

1. 在 Supabase 项目页面，点击 "Project Settings"
2. 选择 "API" 选项卡
3. 复制以下信息：
   - **Project URL**: `https://your-project.supabase.co`
   - **anon public**: `eyJhbGciOiJIUzI1NiIs...`

## 4. 部署到 Vercel

### 方式一：使用 Vercel CLI

```bash
# 安装 Vercel CLI
npm i -g vercel

# 登录 Vercel
vercel login

# 部署项目
cd /Users/yaoyi/Desktop/其他/xcloud/app
vercel --prod

# 设置环境变量
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY
```

### 方式二：使用 Vercel Web 界面

1. 访问 [Vercel](https://vercel.com) 并登录
2. 点击 "Add New Project"
3. 导入 GitHub 仓库（或手动上传代码）
4. 在 "Environment Variables" 部分添加：
   - `VITE_SUPABASE_URL`: 你的 Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY`: 你的 Supabase Anon Key
5. 点击 "Deploy"

### 方式三：使用 GitHub Actions 自动部署

1. 将代码推送到 GitHub 仓库
2. 在 Vercel 创建项目并获取：
   - **VERCEL_TOKEN**: Vercel 设置 → Tokens
   - **VERCEL_ORG_ID**: 项目设置页面 URL 中的组织 ID
   - **VERCEL_PROJECT_ID**: 项目设置中的 Project ID
3. 在 GitHub 仓库设置 → Secrets and variables → Actions 中添加：
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID`
   - `VERCEL_PROJECT_ID`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. 推送代码到 main 分支将自动触发部署

## 5. 本地开发

```bash
# 安装依赖
npm install

# 创建环境变量文件
cp .env.example .env.local

# 编辑 .env.local，填入你的 Supabase 配置
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# 启动开发服务器
npm run dev
```

## 6. 验证部署

部署完成后，访问 Vercel 提供的域名，测试以下功能：
- [ ] 用户注册/登录
- [ ] 内容上传
- [ ] 内容浏览
- [ ] 购买流程
- [ ] 个人中心

## 项目结构

```
app/
├── src/
│   ├── hooks/
│   │   ├── useAuth.ts      # 认证相关（Supabase Auth）
│   │   ├── useContent.ts   # 内容管理（Supabase DB）
│   │   └── useOrder.ts     # 订单系统（Supabase DB）
│   ├── supabase/
│   │   └── client.ts       # Supabase 客户端配置
│   ├── types/
│   │   └── index.ts        # TypeScript 类型定义
│   └── ...
├── supabase/
│   └── schema.sql          # 数据库 Schema
├── .env.example            # 环境变量模板
└── vercel.json             # Vercel 配置
```

## 数据库表说明

| 表名 | 说明 |
|------|------|
| `profiles` | 用户资料，扩展 auth.users |
| `contents` | 内容列表 |
| `orders` | 订单记录 |
| `purchases` | 购买记录 |
| `sales` | 销售记录 |

## 技术支持

- Supabase 文档: https://supabase.com/docs
- Vercel 文档: https://vercel.com/docs
- React 文档: https://react.dev
