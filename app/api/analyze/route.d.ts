export interface AnalyzeResponse {
  success: boolean
  prompt?: string
  imageType?: string
  fileSize?: number
  error?: string
}

export type AnalyzeRequest = {
  image: File
  language?: 'zh' | 'en'
}

export type AnalyzeRequestFormData = FormData