-- 创建消息表
CREATE TABLE IF NOT EXISTS messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    content TEXT NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('user', 'assistant')),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    image_url TEXT,
    user_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建用户会话表
CREATE TABLE IF NOT EXISTS user_sessions (
    user_id VARCHAR(255) PRIMARY KEY,
    last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建图片分析记录表
CREATE TABLE IF NOT EXISTS image_analyses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    image_hash VARCHAR(64) UNIQUE,
    original_prompt TEXT,
    optimized_prompt TEXT,
    analysis_result JSONB,
    user_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 为消息表创建索引
CREATE INDEX IF NOT EXISTS idx_messages_user_id ON messages(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON messages(timestamp);
CREATE INDEX IF NOT EXISTS idx_messages_type ON messages(type);

-- 为用户会话表创建索引
CREATE INDEX IF NOT EXISTS idx_user_sessions_last_active ON user_sessions(last_active);

-- 为图片分析记录表创建索引
CREATE INDEX IF NOT EXISTS idx_image_analyses_user_id ON image_analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_image_analyses_created_at ON image_analyses(created_at);

-- 启用行级安全策略
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE image_analyses ENABLE ROW LEVEL SECURITY;

-- 创建策略：允许所有用户读取和写入数据（简化版本，不依赖认证）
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

-- 注释说明
COMMENT ON TABLE messages IS '存储用户和AI助手的对话消息';
COMMENT ON TABLE user_sessions IS '存储用户会话信息';
COMMENT ON TABLE image_analyses IS '存储图片分析记录和优化结果';

-- 插入示例数据（可选）
-- INSERT INTO messages (content, type, user_id) VALUES 
-- ('欢迎使用AI绘画Prompt生成器！', 'assistant', 'demo-user');