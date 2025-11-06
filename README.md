# 图片转Prompt对话助手

一个基于Next.js + Vercel + Supabase技术栈的AI对话应用，支持上传图片并获取AI生成的prompt描述。

## 功能特性

- 🖼️ 图片上传功能
- 💬 ChatGPT风格对话界面
- 🤖 AI生成prompt描述
- 🌐 中英文语言切换
- 💾 本地存储记忆语言选择
- 📱 响应式设计
- 🚀 一键部署到Vercel

## 技术栈

- **前端**: Next.js 14, React, TypeScript, Tailwind CSS
- **部署**: Vercel
- **版本控制**: GitHub
- **后端**: Supabase (预留集成)

## 快速开始

### 本地开发

1. 安装依赖：
```bash
npm install
```

2. 启动开发服务器：
```bash
npm run dev
```

3. 打开 [http://localhost:3000](http://localhost:3000) 查看应用

### 部署到Vercel

1. 将代码推送到GitHub仓库
2. 在Vercel中导入项目
3. 配置环境变量（如果需要）
4. 自动部署完成

## 项目结构

```
my-fullstack-app/
├── app/                 # Next.js App Router
│   ├── globals.css      # 全局样式
│   ├── layout.tsx       # 根布局
│   └── page.tsx         # 首页
├── public/              # 静态资源
├── .github/             # GitHub Actions
├── .gitignore           # Git忽略文件
├── next.config.js       # Next.js配置
├── package.json         # 项目依赖
├── tailwind.config.js   # Tailwind配置
└── tsconfig.json        # TypeScript配置
```

## 功能说明

### 核心功能

1. **图片上传**: 支持拖拽或点击上传图片
2. **对话界面**: 类似ChatGPT的消息交互
3. **Prompt生成**: AI分析图片并生成描述性prompt
4. **响应式设计**: 适配桌面和移动设备

### 界面特点

- 简约现代的ChatGPT风格设计
- 实时消息显示
- 图片预览功能
- 加载状态指示
- 时间戳显示
- 右上角语言切换按钮（中文/英文）

## 开发计划

- [x] 实现中英文语言切换功能
- [ ] 集成Supabase后端
- [ ] 实现真实的AI图片分析
- [ ] 添加用户认证
- [ ] 支持多轮对话历史
- [ ] 添加prompt模板库

## 贡献指南

欢迎提交Issue和Pull Request来改进项目！

## 许可证

MIT License