import { analyzeInputWithOpenAI } from '@/lib/openai'
import { NextResponse } from 'next/server'

export const config = {
  api: {
    bodyParser: false
  }
}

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

    // 6. 返回结果 - 只返回prompt文本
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