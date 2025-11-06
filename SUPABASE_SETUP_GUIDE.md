# Supabase 配置指南

## 1. 创建 Supabase 项目

1. 访问 [Supabase 官网](https://supabase.com) 并注册/登录
2. 点击 "New Project" 创建新项目
3. 填写项目信息：
   - **Name**: `image2prompt-app` (或你喜欢的名称)
   - **Database Password**: 设置一个安全的密码
   - **Region**: 选择离你最近的区域（如 `ap-southeast-1` 新加坡）
4. 点击 "Create new project"

## 2. 获取环境变量

项目创建完成后，进入项目设置页面：

1. 在左侧菜单点击 **Settings**
2. 选择 **API** 标签页
3. 复制以下信息：

```env
# 在 .env 文件中替换以下值
NEXT_PUBLIC_SUPABASE_URL=你的项目URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon public key
```

- **Project URL**: 在 "Configuration" 部分的 "URL" 字段
- **anon public key**: 在 "Project API keys" 部分的 "anon public" 字段

## 3. 设置数据库表

### 方法一：使用 SQL 编辑器（推荐）

1. 在 Supabase 控制台左侧菜单点击 **SQL Editor**
2. 点击 **New query** 创建新查询
3. 复制并执行 `supabase/migrations/001_create_tables.sql` 文件中的 SQL 代码
4. 点击 "Run" 执行

### 方法二：使用 Table Editor

1. 在左侧菜单点击 **Table Editor**
2. 手动创建以下表：

#### messages 表
- id (uuid, primary key)
- content (text)
- type (text, check: 'user' or 'assistant')
- timestamp (timestamptz)
- image_url (text, nullable)
- user_id (text)
- created_at (timestamptz)

#### user_sessions 表
- user_id (text, primary key)
- last_active (timestamptz)
- created_at (timestamptz)

#### image_analyses 表
- id (uuid, primary key)
- image_hash (text, unique)
- original_prompt (text)
- optimized_prompt (text)
- analysis_result (jsonb)
- user_id (text)
- created_at (timestamptz)

## 4. 配置环境变量

更新你的 `.env` 文件：

```env
# Supabase配置
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# 腾讯混元配置
HUNYUAN_API_KEY=sk-i32FxIYT2jfy2uLwtQDMkW6BYhq4HTCJWwVGEnne8NyVeeWV
HUNYUAN_MODEL=hunyuan-vision
HUNYUAN_MAX_TOKENS=1000
HUNYUAN_TEMPERATURE=0.7

# 其他配置
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 5. 测试连接

运行以下命令测试 Supabase 连接：

```bash
npm run dev
```

访问 http://localhost:3000 并尝试发送消息，检查浏览器控制台是否有错误。

## 6. 验证数据存储

在 Supabase 控制台中：

1. 点击 **Table Editor**
2. 选择 **messages** 表
3. 你应该能看到保存的对话记录

## 7. 安全配置（可选）

### 启用身份验证
1. 在左侧菜单点击 **Authentication**
2. 配置你喜欢的登录方式（Email、Google、GitHub等）

### 配置 Row Level Security (RLS)
SQL 迁移文件已经包含了 RLS 策略，确保用户只能访问自己的数据。

## 8. 故障排除

### 常见问题

1. **环境变量未生效**
   - 重启开发服务器：`npm run dev`
   - 检查 `.env` 文件路径是否正确

2. **数据库连接错误**
   - 检查 Supabase URL 和 API Key 是否正确
   - 确认数据库表已创建

3. **权限错误**
   - 检查 RLS 策略是否正确配置
   - 确认表结构匹配代码中的接口

### 调试技巧

在浏览器控制台检查：
```javascript
// 检查 Supabase 连接
console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
```

## 9. 生产部署

部署到 Vercel 时：

1. 在 Vercel 项目设置中添加环境变量
2. 确保所有 Supabase 环境变量已配置
3. 重新部署项目

## 支持

如果遇到问题：
- 查看 [Supabase 文档](https://supabase.com/docs)
- 检查浏览器控制台错误信息
- 验证数据库表结构和权限