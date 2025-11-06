'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Image, Loader2, Languages } from 'lucide-react'
import { translations, getDefaultLanguage, saveLanguage, generateImagePrompt, type Language } from '../lib/i18n'

interface Message {
  id: string
  content: string
  type: 'user' | 'assistant'
  timestamp: Date
  imageUrl?: string
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamedContent, setStreamedContent] = useState('')
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [language, setLanguage] = useState<Language>('zh')
  const abortControllerRef = useRef<AbortController | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 初始化语言设置和欢迎消息
  useEffect(() => {
    const defaultLanguage = getDefaultLanguage()
    setLanguage(defaultLanguage)
    
    // 添加欢迎消息
    const welcomeMessage: Message = {
      id: 'welcome',
      content: language === 'zh' ? 
        `👋 欢迎使用AI绘画Prompt生成器！

🎯 **三大核心功能：**
1. **纯图片分析** - 上传图片，AI自动分析并生成专业绘画prompt
2. **纯文本描述** - 输入粗略想法，AI转化为详细绘画指令
3. **图片+文本优化** - 上传参考图并描述修改需求，AI智能调整

💡 **使用建议：**
• 上传风景照 + "把天空改成黄昏" → 优化图片风格
• 输入"科幻城市夜景" → 生成详细绘画描述
• 上传人物照 + "换成动漫风格" → 风格转换

📝 **示例指令：**
• "将汽车换成三轮车"
• "把背景改成海滩"
• "添加彩虹和飞鸟"

开始体验吧！上传图片或输入描述即可～` :
        `👋 Welcome to AI Art Prompt Generator!

🎯 **Three Core Features:**
1. **Image Analysis** - Upload an image, AI analyzes and generates professional art prompts
2. **Text Description** - Input rough ideas, AI transforms them into detailed painting instructions
3. **Image + Text Optimization** - Upload reference image with modification requests, AI intelligently adjusts

💡 **Usage Tips:**
• Upload landscape photo + "change sky to sunset" → Optimize image style
• Input "sci-fi city night scene" → Generate detailed painting description
• Upload portrait + "convert to anime style" → Style conversion

📝 **Example Commands:**
• "Replace car with tricycle"
• "Change background to beach"
• "Add rainbow and flying birds"

Start exploring! Upload an image or enter a description～`,
      type: 'assistant',
      timestamp: new Date()
    }
    
    setMessages([welcomeMessage])
  }, [language])

  // 切换语言
  const toggleLanguage = () => {
    const newLanguage = language === 'zh' ? 'en' : 'zh'
    setLanguage(newLanguage)
    saveLanguage(newLanguage)
  }

  const t = translations[language]

  const handleSendMessage = async () => {
    if ((!input.trim() && !selectedImage) || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      type: 'user',
      timestamp: new Date(),
      imageUrl: selectedImage ? URL.createObjectURL(selectedImage) : undefined
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setSelectedImage(null)
    setIsLoading(true)

    try {
      // 初始化流式内容
      setStreamedContent('')
      setIsStreaming(true)
      
      // 创建可取消的请求
      abortControllerRef.current = new AbortController()
      
      const formData = new FormData()
      if (selectedImage) {
        formData.append('image', selectedImage)
      }
      if (input.trim()) {
        formData.append('text', input.trim())
      }
      formData.append('language', language)
      
      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
        signal: abortControllerRef.current.signal
      })

      if (!response.ok) {
        throw new Error(await response.text())
      }

      // 处理流式响应
      const reader = response.body?.getReader()
      let fullContent = ''
      
      while (reader) {
        const { done, value } = await reader.read()
        if (done) break
        
        const text = new TextDecoder().decode(value)
        fullContent += text
        setStreamedContent(fullContent)
      }
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: fullContent || t.pleaseUploadImage,
        type: 'assistant',
        timestamp: new Date()
      }
      
      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error('API调用失败:', error)
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: t.analyzingImage + ' (Error)',
          type: 'assistant',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, errorMessage])
      }
    } finally {
      setIsLoading(false)
      setIsStreaming(false)
      setUploadProgress(0)
      abortControllerRef.current = null
    }
  }

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedImage(file)
    }
  }

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* 头部 */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 relative">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-semibold text-gray-800">{t.appTitle}</h1>
            <p className="text-sm text-gray-600">{t.appDescription}</p>
          </div>
          {/* 语言切换按钮 */}
          <button
            onClick={toggleLanguage}
            className="flex items-center space-x-2 px-3 py-2 rounded-lg border border-gray-300 hover:border-gray-400 transition-colors bg-white text-gray-700 hover:text-gray-900"
            title={language === 'zh' ? 'Switch to English' : '切换到中文'}
          >
            <Languages className="w-4 h-4" />
            <span className="text-sm font-medium">{language === 'zh' ? 'EN' : '中文'}</span>
          </button>
        </div>
      </header>

      {/* 消息区域 */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <Image className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg">{t.uploadImageToStart}</p>
            <p className="text-sm mt-2">{t.imageAnalysisDescription}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] rounded-lg px-4 py-3 ${
                    message.type === 'user'
                      ? 'bg-blue-500 text-white'
                      : 'bg-white border border-gray-200 text-gray-800'
                  }`}
                >
                  {message.imageUrl && (
                    <div className="mb-3">
                      <img
                        src={message.imageUrl}
                        alt="上传的图片"
                        className="max-w-full max-h-64 rounded object-cover"
                      />
                    </div>
                  )}
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  <span className="text-xs opacity-70 block mt-2">
                    {message.timestamp.toLocaleTimeString(language === 'zh' ? 'zh-CN' : 'en-US', t.timestampFormat)}
                  </span>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-lg px-4 py-3">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t.analyzingImage}</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* 输入区域 */}
      <div className="border-t border-gray-200 bg-white px-4 py-4">
        <div className="flex items-end space-x-3">
          {/* 图片上传按钮 */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex-shrink-0 p-2 text-gray-500 hover:text-gray-700 transition-colors"
            title={t.uploadImage}
          >
            <Image className="w-5 h-5" />
          </button>

          {/* 输入框 */}
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={t.inputPlaceholder}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-12 resize-none focus:outline-none focus:border-blue-500"
              rows={1}
              style={{ minHeight: '48px', maxHeight: '120px' }}
            />
            
            {/* 选中的图片预览 */}
            {selectedImage && (
              <div className="absolute bottom-12 left-0 bg-white border border-gray-200 rounded-lg p-2 shadow-lg">
                <div className="flex items-center space-x-2">
                  <img
                    src={URL.createObjectURL(selectedImage)}
                    alt="预览"
                    className="w-8 h-8 object-cover rounded"
                  />
                  <span className="text-sm text-gray-600 max-w-32 truncate">
                    {selectedImage.name}
                  </span>
                  <button
                    onClick={() => setSelectedImage(null)}
                    className="text-red-500 hover:text-red-700 text-xs"
                  >
                    {t.remove}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 发送/取消按钮 */}
          <button
            onClick={() => {
              if (isLoading && abortControllerRef.current) {
                abortControllerRef.current.abort()
              } else {
                handleSendMessage()
              }
            }}
            disabled={!input.trim() && !selectedImage}
            className={`flex-shrink-0 p-3 rounded-lg transition-colors ${
              isLoading
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
            title={isLoading ? t.cancel : t.sendMessage}
          >
            {isLoading ? (
              <span className="flex items-center">
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                {uploadProgress > 0 ? `${uploadProgress}%` : ''}
              </span>
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* 隐藏的文件输入 */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageSelect}
          className="hidden"
        />
      </div>
    </div>
  )
}