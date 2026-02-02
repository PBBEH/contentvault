# ContentVault 部署总结

## 完成情况

✅ **1. 安装 Supabase 依赖** - `@supabase/supabase-js` 已安装
✅ **2. 创建 Supabase 客户端** - `src/supabase/client.ts` 已创建
✅ **3. 更新 Hooks** - useAuth, useContent, useOrder 已支持 Supabase
✅ **4. 创建数据库 Schema** - `supabase/schema.sql` 已创建
✅ **5. 配置环境变量** - `.env.example` 已创建
✅ **6. 构建成功** - `dist/` 目录已生成

---

## 项目路径

```
/Users/yaoyi/Desktop/其他/xcloud/app
```

---

## 双模式支持

项目支持两种运行模式：

### 模式 1：Mock 模式（默认，无需配置）
- 数据存储在 localStorage
- 适合本地演示和测试
- 无需 Supabase 账号

### 模式 2：Supabase 模式（生产环境）
- 数据存储在 Supabase 数据库
- 需要配置环境变量
- 适合正式部署

---

## 部署步骤

### 第一步：创建 Supabase 项目

1. 访问 https://supabase.com
2. 点击 "New Project"
3. 设置项目名称和密码
4. 等待项目创建完成

### 第二步：执行数据库 Schema

1. 在 Supabase 项目中，点击左侧 "SQL Editor"
2. 点击 "New Query"
3. 复制以下内容（或复制 `supabase/schema.sql` 文件）：

```sql
-- 启用 UUID 扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 用户资料表
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  username TEXT NOT NULL,
  avatar TEXT,
  balance DECIMAL(10,2) DEFAULT 0,
  total_earned DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 内容表
CREATE TABLE contents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  seller_name TEXT NOT NULL,
  seller_avatar TEXT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  file_type TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2) NOT NULL,
  hosting_months INTEGER NOT NULL CHECK (hosting_months IN (1, 3, 6, 12)),
  total_copies INTEGER NOT NULL,
  sold_copies INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'sold_out', 'expired', 'disabled')),
  access_key TEXT NOT NULL,
  allowed_ips TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  downloads INTEGER DEFAULT 0
);

-- 订单表
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  content_id UUID REFERENCES contents(id) ON DELETE CASCADE NOT NULL,
  content_title TEXT NOT NULL,
  buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  buyer_email TEXT NOT NULL,
  seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  commission DECIMAL(10,2) NOT NULL,
  seller_income DECIMAL(10,2) NOT NULL,
  payment_method TEXT DEFAULT 'alipay' CHECK (payment_method IN ('alipay', 'wechat')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  access_key TEXT NOT NULL,
  buyer_ip TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  paid_at TIMESTAMP WITH TIME ZONE
);

-- 购买记录表
CREATE TABLE purchases (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id TEXT REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  content_id UUID REFERENCES contents(id) ON DELETE CASCADE NOT NULL,
  content_title TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  file_type TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  access_key TEXT NOT NULL,
  buyer_ip TEXT NOT NULL,
  download_count INTEGER DEFAULT 0,
  last_download_at TIMESTAMP WITH TIME ZONE,
  purchased_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL
);

-- 销售记录表
CREATE TABLE sales (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id TEXT REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  content_id UUID REFERENCES contents(id) ON DELETE CASCADE NOT NULL,
  content_title TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  commission DECIMAL(10,2) NOT NULL,
  net_income DECIMAL(10,2) NOT NULL,
  sold_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL
);

-- 创建索引
CREATE INDEX idx_contents_seller ON contents(seller_id);
CREATE INDEX idx_contents_status ON contents(status);
CREATE INDEX idx_orders_buyer ON orders(buyer_id);
CREATE INDEX idx_orders_seller ON orders(seller_id);
CREATE INDEX idx_purchases_buyer ON purchases(buyer_id);
CREATE INDEX idx_sales_seller ON sales(seller_id);

-- 启用 RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE contents ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

-- RLS 策略
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Contents are viewable by everyone" ON contents FOR SELECT USING (true);
CREATE POLICY "Users can insert own contents" ON contents FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "Users can update own contents" ON contents FOR UPDATE USING (auth.uid() = seller_id);

CREATE POLICY "Users can view their own orders" ON orders FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);
CREATE POLICY "Users can create orders" ON orders FOR INSERT WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Users can view their own purchases" ON purchases FOR SELECT USING (auth.uid() = buyer_id);
CREATE POLICY "Users can view their own sales" ON sales FOR SELECT USING (auth.uid() = seller_id);

-- 新用户触发器
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, username, avatar)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    'https://api.dicebear.com/7.x/avataaars/svg?seed=' || NEW.id
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

4. 点击 "Run" 执行

### 第三步：获取 Supabase 配置

1. 在 Supabase 项目页面，点击 "Settings" → "API"
2. 复制以下信息：
   - **Project URL**: `https://xxxx.supabase.co`
   - **anon public**: `eyJhbGciOiJIUzI1NiIs...`

### 第四步：部署到 Vercel

**方式一：命令行部署**

```bash
# 1. 进入项目目录
cd /Users/yaoyi/Desktop/其他/xcloud/app

# 2. 安装 Vercel CLI
npm i -g vercel

# 3. 登录 Vercel
vercel login

# 4. 部署
vercel --prod

# 5. 设置环境变量
vercel env add VITE_SUPABASE_URL
# 输入: https://your-project.supabase.co

vercel env add VITE_SUPABASE_ANON_KEY
# 输入: your-anon-key

# 6. 重新部署以应用环境变量
vercel --prod
```

**方式二：Web 界面部署**

1. 访问 https://vercel.com/new
2. 导入项目或拖拽上传
3. Framework Preset: **Other**
4. Build Command: `npm run build`
5. Output Directory: `dist`
6. 环境变量：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
7. 点击 Deploy

---

## 验证部署

部署完成后，访问 Vercel 提供的域名，测试：
- [ ] 注册新账号
- [ ] 登录
- [ ] 上传内容
- [ ] 浏览市场
- [ ] 购买内容
- [ ] 查看个人中心

---

## 本地预览（无需部署）

```bash
cd /Users/yaoyi/Desktop/其他/xcloud/app
npm run dev
```

访问 http://localhost:5173

演示账号：
- 邮箱：`demo@example.com`
- 密码：`demo123`

---

## 项目文件

已创建/修改的文件：
- ✅ `src/supabase/client.ts` - Supabase 客户端
- ✅ `src/hooks/useAuth.ts` - 认证 Hook
- ✅ `src/hooks/useContent.ts` - 内容 Hook  
- ✅ `src/hooks/useOrder.ts` - 订单 Hook
- ✅ `supabase/schema.sql` - 数据库 Schema
- ✅ `.env.example` - 环境变量模板
- ✅ `vercel.json` - Vercel 配置
- ✅ `.github/workflows/deploy.yml` - GitHub Actions
- ✅ `DEPLOY.md` - 详细部署文档

---

## 下一步操作

请按以下步骤完成部署：

1. **创建 Supabase 项目**（约 5 分钟）
2. **执行数据库 Schema**（约 2 分钟）
3. **复制 Supabase URL 和 Key**
4. **运行 `vercel --prod` 部署**
5. **设置环境变量**
6. **重新部署**

完成后将提供可访问的 Vercel 链接。
