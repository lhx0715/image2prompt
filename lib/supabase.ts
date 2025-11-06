import { createClient } from '@supabase/supabase-js'

// 创建Supabase客户端
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const supabaseConfig = {
  url: supabaseUrl,
  anonKey: supabaseAnonKey
}

// 消息存储接口
export interface Message {
  id: string
  content: string
  type: 'user' | 'assistant'
  timestamp: Date
  image_url?: string
  user_id?: string
}

// 保存消息到数据库
export const saveMessage = async (message: Omit<Message, 'id'>): Promise<string | null> => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .insert([
        {
          content: message.content,
          type: message.type,
          timestamp: message.timestamp.toISOString(),
          image_url: message.image_url,
          user_id: message.user_id
        }
      ])
      .select('id')
      .single()

    if (error) throw error
    return data.id
  } catch (error) {
    console.error('保存消息失败:', error)
    return null
  }
}

// 获取对话历史
export const getConversationHistory = async (userId: string, limit = 50): Promise<Message[]> => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('user_id', userId)
      .order('timestamp', { ascending: false })
      .limit(limit)

    if (error) throw error

    return data.map(item => ({
      id: item.id,
      content: item.content,
      type: item.type,
      timestamp: new Date(item.timestamp),
      image_url: item.image_url,
      user_id: item.user_id
    }))
  } catch (error) {
    console.error('获取对话历史失败:', error)
    return []
  }
}

// 创建用户会话
export const createUserSession = async (userId: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('user_sessions')
      .upsert([
        {
          user_id: userId,
          last_active: new Date().toISOString()
        }
      ])

    if (error) throw error
  } catch (error) {
    console.error('创建用户会话失败:', error)
  }
}

// 检查Supabase连接状态
export const checkSupabaseConnection = async (): Promise<boolean> => {
  try {
    const { data, error } = await supabase.from('messages').select('count').limit(1)
    return !error
  } catch (error) {
    console.error('Supabase连接检查失败:', error)
    return false
  }
}