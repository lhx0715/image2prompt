# Supabase 数据库修复指南

## 问题描述
你的Supabase数据库仍然存在行级安全策略（RLS）问题，导致无法保存消息到数据库。

## 解决方案

### 方案1：重新执行迁移脚本（推荐）

1. **登录到Supabase控制台**
   - 访问 [Supabase Dashboard](https://supabase.com/dashboard)
   - 选择你的项目

2. **执行SQL脚本**
   - 进入 **SQL Editor**
   - 复制并执行以下SQL命令来删除现有策略并重新创建：

```sql
-- 删除现有的策略
DROP POLICY IF EXISTS "允许用户读取自己的消息" ON messages;
DROP POLICY IF EXISTS "允许用户管理自己的会话" ON user_sessions;
DROP POLICY IF EXISTS "允许用户读取自己的图片分析" ON image_analyses;

-- 创建新的策略
CREATE POLICY "允许所有用户插入消息" ON messages
    FOR INSERT WITH CHECK (true);

CREATE POLICY "允许所有用户读取消息" ON messages
    FOR SELECT USING (true);

CREATE POLICY "允许所有用户插入会话" ON user_sessions
    FOR INSERT WITH CHECK (true);

CREATE POLICY "允许所有用户读取会话" ON user_sessions
    FOR SELECT USING (true);

CREATE POLICY "允许所有用户插入图片分析" ON image_analyses
    FOR INSERT WITH CHECK (true);

CREATE POLICY "允许所有用户读取图片分析" ON image_analyses
    FOR SELECT USING (true);
```

### 方案2：临时禁用RLS（快速测试）

如果你只是想快速测试功能，可以临时禁用行级安全策略：

```sql
-- 临时禁用RLS
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE image_analyses DISABLE ROW LEVEL SECURITY;
```

### 方案3：创建修复脚本

我已经创建了一个修复脚本，你可以直接在Supabase SQL编辑器中运行：

```sql
-- Supabase RLS 修复脚本
-- 这个脚本会修复行级安全策略问题

-- 1. 检查现有策略
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check 
FROM pg_policies 
WHERE tablename IN ('messages', 'user_sessions', 'image_analyses');

-- 2. 删除所有现有策略
DO $$ 
BEGIN
    -- 删除messages表的所有策略
    DROP POLICY IF EXISTS "允许用户读取自己的消息" ON messages;
    DROP POLICY IF EXISTS "允许所有用户插入消息" ON messages;
    DROP POLICY IF EXISTS "允许所有用户读取消息" ON messages;
    
    -- 删除user_sessions表的所有策略
    DROP POLICY IF EXISTS "允许用户管理自己的会话" ON user_sessions;
    DROP POLICY IF EXISTS "允许所有用户插入会话" ON user_sessions;
    DROP POLICY IF EXISTS "允许所有用户读取会话" ON user_sessions;
    
    -- 删除image_analyses表的所有策略
    DROP POLICY IF EXISTS "允许用户读取自己的图片分析" ON image_analyses;
    DROP POLICY IF EXISTS "允许所有用户插入图片分析" ON image_analyses;
    DROP POLICY IF EXISTS "允许所有用户读取图片分析" ON image_analyses;
END $$;

-- 3. 重新创建正确的策略
CREATE POLICY "允许所有用户插入消息" ON messages
    FOR INSERT WITH CHECK (true);

CREATE POLICY "允许所有用户读取消息" ON messages
    FOR SELECT USING (true);

CREATE POLICY "允许所有用户插入会话" ON user_sessions
    FOR INSERT WITH CHECK (true);

CREATE POLICY "允许所有用户读取会话" ON user_sessions
    FOR SELECT USING (true);

CREATE POLICY "允许所有用户插入图片分析" ON image_analyses
    FOR INSERT WITH CHECK (true);

CREATE POLICY "允许所有用户读取图片分析" ON image_analyses
    FOR SELECT USING (true);

-- 4. 验证策略已创建
SELECT schemaname, tablename, policyname, cmd 
FROM pg_policies 
WHERE tablename IN ('messages', 'user_sessions', 'image_analyses');
```

## 验证修复

运行修复脚本后，测试你的应用：

1. 启动开发服务器：`npm run dev`
2. 上传图片或发送消息
3. 检查Supabase数据库中的messages表是否开始保存数据

## 如果问题仍然存在

如果执行上述步骤后问题仍然存在，可能是以下原因：

1. **数据库连接问题**：检查 `.env` 文件中的Supabase配置是否正确
2. **表结构问题**：可能需要重新创建表
3. **权限问题**：确保API密钥有正确的权限

## 紧急解决方案

作为最后的手段，你可以创建一个不使用RLS的简化版本：

```sql
-- 紧急修复：禁用RLS
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE image_analyses DISABLE ROW LEVEL SECURITY;
```

这个解决方案会禁用所有安全策略，但可以让你的应用立即工作。