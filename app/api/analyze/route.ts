import { analyzeInputWithOpenAI } from '@/lib/openai'
import { saveMessage, createUserSession } from '@/lib/supabase'
import { NextResponse } from 'next/server'

// Next.js 14 配置方式
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// 禁用body解析器，使用原生FormData
// Next.js 14 默认支持FormData，无需额外配置

export async function POST(request: Request) {
  if (request.method !== 'POST') {
    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 })
  }

  try {
    // 1. 获取上传的数据
    const formData = await request.formData()
    const imageFile = formData.get('image') as File | null
    const textInput = formData.get('text') as string | null
    const language = formData.get('language') as 'zh' | 'en' || 'zh'

    // 2. 验证输入
    if (!imageFile && !textInput) {
      return NextResponse.json(
        { 
          error: 'No input provided. Please provide either an image file, text description, or both.',
          usage: {
            image: 'Upload an image file to generate AI art prompt based on the image',
            text: 'Provide a text description to generate detailed AI art prompt',
            combined: 'Provide both image and text to generate prompt with image analysis and text adjustments'
          }
        },
        { status: 400 }
      )
    }

    // 3. 验证图片文件（如果提供了图片）
    if (imageFile) {
      if (!imageFile.type.startsWith('image/')) {
        return NextResponse.json(
          { error: 'Only image files are allowed' },
          { status: 400 }
        )
      }

      if (imageFile.size > 5 * 1024 * 1024) { // 5MB限制
        return NextResponse.json(
          { error: 'File size exceeds 5MB limit' },
          { status: 400 }
        )
      }
    }

    // 4. 验证文本输入（如果提供了文本）
    if (textInput && textInput.trim().length === 0) {
      return NextResponse.json(
        { error: 'Text description cannot be empty' },
        { status: 400 }
      )
    }

    // 5. 调用智能分析函数
    const input = {
      image: imageFile || undefined,
      text: textInput?.trim() || undefined
    }

    const prompt = await analyzeInputWithOpenAI(input, language)

    // 6. 保存消息到Supabase数据库（异步执行，不阻塞响应）
    const saveMessageToDB = async () => {
      try {
        // 生成用户ID（这里使用简单的会话ID，实际项目中可以使用认证系统）
        const userId = 'user-' + Date.now().toString()
        
        // 保存用户消息
        if (textInput?.trim()) {
          await saveMessage({
            content: textInput.trim(),
            type: 'user',
            timestamp: new Date(),
            user_id: userId
          })
        }
        
        // 保存AI回复消息
        await saveMessage({
          content: prompt || '分析结果为空',
          type: 'assistant',
          timestamp: new Date(),
          user_id: userId
        })
        
        // 更新用户会话
        await createUserSession(userId)
        
      } catch (error) {
        console.error('保存消息到数据库失败:', error)
        // 不抛出错误，避免影响主要功能
      }
    }
    
    // 异步保存消息，不等待完成
    saveMessageToDB()

    // 7. 返回结果 - 只返回prompt文本
    return new Response(prompt, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8'
      }
    })

  } catch (error) {
    console.error('API Error:', error)
    
    // 提供更详细的错误信息
    let errorMessage = 'Failed to process input'
    if (error instanceof Error) {
      errorMessage = error.message
    }
    
    return NextResponse.json(
      { 
        error: errorMessage,
        suggestion: 'Please check your input and try again. Make sure your image is under 5MB and text description is meaningful.'
      },
      { status: 500 }
    )
  }
}