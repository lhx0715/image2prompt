// 国际化语言包
export type Language = 'zh' | 'en';

export interface Translations {
  appTitle: string;
  appDescription: string;
  uploadImage: string;
  startConversation: string;
  uploadImageDescription: string;
  analyzingImage: string;
  sendMessage: string;
  cancel: string;
  inputPlaceholder: string;
  remove: string;
  preview: string;
  noMessages: string;
  uploadImageToStart: string;
  imageAnalysisDescription: string;
  promptSuggestion: string;
  pleaseUploadImage: string;
  timestampFormat: Intl.DateTimeFormatOptions;
}

export const translations: Record<Language, Translations> = {
  zh: {
    appTitle: '图片转Prompt助手',
    appDescription: '上传图片，获取AI生成的prompt描述',
    uploadImage: '上传图片',
    startConversation: '开始对话',
    uploadImageDescription: '上传一张图片开始对话',
    analyzingImage: '正在分析图片...',
    sendMessage: '发送消息',
    cancel: '取消',
    inputPlaceholder: '输入消息或上传图片...',
    remove: '移除',
    preview: '预览',
    noMessages: '暂无消息',
    uploadImageToStart: '上传一张图片开始对话',
    imageAnalysisDescription: '我将为您分析图片并生成对应的prompt描述',
    promptSuggestion: '建议使用以下prompt进行生成：',
    pleaseUploadImage: '请上传一张图片，我将为您生成对应的prompt描述。',
    timestampFormat: {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }
  },
  en: {
    appTitle: 'Image to Prompt Assistant',
    appDescription: 'Upload images and get AI-generated prompt descriptions',
    uploadImage: 'Upload Image',
    startConversation: 'Start Conversation',
    uploadImageDescription: 'Upload an image to start the conversation',
    analyzingImage: 'Analyzing image...',
    sendMessage: 'Send',
    cancel: 'Cancel',
    inputPlaceholder: 'Type a message or upload an image...',
    remove: 'Remove',
    preview: 'Preview',
    noMessages: 'No messages yet',
    uploadImageToStart: 'Upload an image to start the conversation',
    imageAnalysisDescription: 'I will analyze the image and generate corresponding prompt descriptions for you',
    promptSuggestion: 'Suggested prompt for generation:',
    pleaseUploadImage: 'Please upload an image and I will generate the corresponding prompt description for you.',
    timestampFormat: {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }
  }
};

// 本地存储键名
const LANGUAGE_KEY = 'app-language';

// 获取默认语言（从本地存储或浏览器语言）
export const getDefaultLanguage = (): Language => {
  if (typeof window === 'undefined') return 'zh';
  
  const saved = localStorage.getItem(LANGUAGE_KEY);
  if (saved === 'zh' || saved === 'en') {
    return saved;
  }
  
  // 根据浏览器语言设置默认语言
  const browserLang = navigator.language.toLowerCase();
  return browserLang.startsWith('zh') ? 'zh' : 'en';
};

// 保存语言选择到本地存储
export const saveLanguage = (language: Language): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LANGUAGE_KEY, language);
  }
};

// 生成图片分析的prompt描述
export const generateImagePrompt = (imageFile: File, language: Language): string => {
  const isPortrait = imageFile.type.includes('portrait');
  const t = translations[language];
  
  if (language === 'zh') {
    return `这张图片的prompt描述：一张${isPortrait ? '肖像' : '风景'}图片，包含丰富的细节和色彩层次。${t.promptSuggestion}"masterpiece, best quality, detailed ${isPortrait ? 'portrait photography' : 'landscape photography'}, professional lighting, 8k resolution"`;
  } else {
    return `Prompt description for this image: A ${isPortrait ? 'portrait' : 'landscape'} image with rich details and color layers. ${t.promptSuggestion}"masterpiece, best quality, detailed ${isPortrait ? 'portrait photography' : 'landscape photography'}, professional lighting, 8k resolution"`;
  }
};