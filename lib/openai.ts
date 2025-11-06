import OpenAI from 'openai'

// 初始化混元客户端 - 根据官方文档配置
const openai = new OpenAI({
  apiKey: process.env.HUNYUAN_API_KEY, // 混元 APIKey
  baseURL: "https://api.hunyuan.cloud.tencent.com/v1", // 混元 endpoint
})

// 图片分析prompt模板 - 优化版
const IMAGE_PROMPT_TEMPLATES = {
  zh: `你是一个专业的AI绘画prompt工程师。请分析这张图片，生成一个高质量、可直接用于主流AI绘画软件（如Midjourney、Stable Diffusion、DALL-E）的英文prompt。

要求：
1. 使用标准的AI绘画prompt格式：主体描述 + 风格 + 细节 + 质量参数
2. 包含具体的关键词：如艺术风格、材质、光线、构图等
3. 添加技术参数：如4K、ultra detailed、best quality等
4. 避免模糊描述，使用具体、可量化的词汇
5. 保持prompt简洁但信息完整

请生成一个专业级的AI绘画prompt。`,
  
  en: `You are a professional AI art prompt engineer. Analyze this image and generate a high-quality English prompt that can be directly used in mainstream AI art software (like Midjourney, Stable Diffusion, DALL-E).

Requirements:
1. Use standard AI art prompt format: subject description + style + details + quality parameters
2. Include specific keywords: art style, materials, lighting, composition, etc.
3. Add technical parameters: 4K, ultra detailed, best quality, etc.
4. Avoid vague descriptions, use specific and quantifiable vocabulary
5. Keep the prompt concise but informationally complete

Generate a professional-level AI art prompt.`
}

// 文本转prompt模板 - 优化版
const TEXT_PROMPT_TEMPLATES = {
  zh: `你是一个专业的AI绘画prompt工程师。用户提供了一个粗略的图片描述，请将其转化为一个高质量、可直接用于AI绘画软件的英文prompt。

请按照以下结构优化：
1. **主体描述**：明确主体、动作、表情
2. **环境背景**：具体场景、时间、天气
3. **艺术风格**：具体风格（如photorealistic, anime style, oil painting）
4. **技术细节**：构图、光线、色彩、材质
5. **质量参数**：4K, ultra detailed, best quality, masterpiece
6. **负面提示**：避免模糊、低质量等

示例格式：
"A [主体描述], [环境背景], [艺术风格], [技术细节], [质量参数] --no [负面提示]"

请生成专业级的AI绘画prompt。`,
  
  en: `You are a professional AI art prompt engineer. Transform the user's rough description into a high-quality English prompt that can be directly used in AI art software.

Optimize using this structure:
1. **Subject description**: clear subject, action, expression
2. **Environment background**: specific scene, time, weather
3. **Art style**: specific style (photorealistic, anime style, oil painting)
4. **Technical details**: composition, lighting, colors, materials
5. **Quality parameters**: 4K, ultra detailed, best quality, masterpiece
6. **Negative prompts**: avoid blurry, low quality, etc.

Example format:
"A [subject description], [environment], [art style], [technical details], [quality parameters] --no [negative prompts]"

Generate a professional-level AI art prompt.`
}

// 图片+文本组合prompt模板 - 强化版
const COMBINED_PROMPT_TEMPLATES = {
  zh: `你是一个专业的AI绘画prompt工程师。请分析这张图片，并严格按照用户的文本描述要求进行修改，生成一个高质量、可直接用于AI绘画软件的英文prompt。

重要指令：
1. **用户要求优先**：用户的文本描述是必须执行的修改指令，不是建议
2. **精确替换**：如果用户要求替换某个元素（如"将汽车换成三轮车"），必须完全替换，不能保留原元素
3. **图片分析**：识别图片的原始内容，但要以用户要求为准进行修改
4. **智能调整**：在满足用户要求的前提下，保持图片的整体风格和构图协调

处理流程：
- 首先分析图片的原始内容
- 然后严格按照用户描述进行修改
- 确保修改后的prompt完全反映用户意图
- 最后添加专业的技术参数

请生成一个完全符合用户要求的专业级AI绘画prompt。`,
  
  en: `You are a professional AI art prompt engineer. Analyze this image and strictly follow the user's text description to modify it, generating a high-quality English prompt for AI art software.

Important instructions:
1. **User requirements first**: The user's text description is a mandatory modification instruction, not a suggestion
2. **Precise replacement**: If the user requests to replace an element (e.g., "replace car with tricycle"), it must be completely replaced, not kept
3. **Image analysis**: Identify the original content of the image, but modify it according to user requirements
4. **Smart adjustment**: While meeting user requirements, maintain the overall style and composition harmony

Processing flow:
- First analyze the original content of the image
- Then strictly modify according to user description
- Ensure the modified prompt fully reflects user intent
- Finally add professional technical parameters

Generate a professional-level AI art prompt that fully meets user requirements.`
}

// 分析图片并生成prompt
export const analyzeImageWithOpenAI = async (imageUrl: string, language: 'zh' | 'en' = 'zh', userText?: string) => {
  try {
    const promptTemplate = userText ? COMBINED_PROMPT_TEMPLATES[language] : IMAGE_PROMPT_TEMPLATES[language]
    const userContent = userText ? `${promptTemplate}

用户描述: ${userText}` : promptTemplate
    
    const response = await openai.chat.completions.create({
      model: process.env.HUNYUAN_MODEL || 'hunyuan-vision',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: userContent
            },
            {
              type: 'image_url',
              image_url: {
                url: imageUrl
              }
            }
          ]
        }
      ],
      max_tokens: parseInt(process.env.HUNYUAN_MAX_TOKENS || '1000'),
      temperature: parseFloat(process.env.HUNYUAN_TEMPERATURE || '0.7')
    })

    return response.choices[0].message.content
  } catch (error) {
    console.error('混元 API Error:', error)
    throw new Error('Failed to analyze image with 混元')
  }
}

// 文本转AI绘画prompt
export const analyzeTextWithOpenAI = async (text: string, language: 'zh' | 'en' = 'zh') => {
  try {
    const response = await openai.chat.completions.create({
      model: process.env.HUNYUAN_MODEL || 'hunyuan-vision',
      messages: [{
        role: 'user',
        content: [{ 
          type: 'text', 
          text: `${TEXT_PROMPT_TEMPLATES[language]}

用户描述: ${text}` 
        }]
      }],
      max_tokens: parseInt(process.env.HUNYUAN_MAX_TOKENS || '800'),
      temperature: parseFloat(process.env.HUNYUAN_TEMPERATURE || '0.7')
    })
    return response.choices[0].message.content
  } catch (error) {
    console.error('混元文本 API Error:', error)
    throw new Error('Failed to generate prompt from text with 混元')
  }
}

// 智能输入处理函数
export const analyzeInputWithOpenAI = async (input: { image?: File, text?: string }, language: 'zh' | 'en' = 'zh') => {
  if (input.image && input.text) {
    // 图片+文本模式：文本作为图片的补充描述
    const buffer = await input.image.arrayBuffer()
    const base64Data = Buffer.from(buffer).toString('base64')
    const imageUrl = `data:${input.image.type};base64,${base64Data}`
    return await analyzeImageWithOpenAI(imageUrl, language, input.text)
  } else if (input.image) {
    // 纯图片模式
    const buffer = await input.image.arrayBuffer()
    const base64Data = Buffer.from(buffer).toString('base64')
    const imageUrl = `data:${input.image.type};base64,${base64Data}`
    return await analyzeImageWithOpenAI(imageUrl, language)
  } else if (input.text) {
    // 纯文本模式：将粗略描述转化为详细prompt
    return await analyzeTextWithOpenAI(input.text, language)
  } else {
    throw new Error('No valid input provided. Please provide either an image, text, or both.')
  }
}

// 导出配置检查函数
export const checkHunyuanConfig = () => {
  if (!process.env.HUNYUAN_API_KEY) {
    throw new Error('HUNYUAN_API_KEY is not configured')
  }
  return {
    model: process.env.HUNYUAN_MODEL || 'hunyuan-vision',
    maxTokens: parseInt(process.env.HUNYUAN_MAX_TOKENS || '1000'),
    temperature: parseFloat(process.env.HUNYUAN_TEMPERATURE || '0.7')
  }
}