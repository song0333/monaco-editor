# 🤖 Monaco Editor + DeepSeek AI Copilot POC

这是一个基于 [monacopilot](https://monacopilot.dev/) 实现的 Monaco Editor 集成 DeepSeek Chat 模型的代码补全功能 POC 验证项目。

> ⚠️ **重要**：本项目使用 `monaco-editor@0.52.0`，不要升级到 0.55.x！  
> Monaco Editor 0.55.x 有破坏性更新，与 monacopilot 1.2.9 不兼容。  
> 详见：[VERSION_COMPATIBILITY.md](./VERSION_COMPATIBILITY.md)

## 📋 功能特性

- ✨ Monaco Editor 集成 AI 代码补全
- 🤖 使用 DeepSeek Coder 模型作为 FIM (Fill-In-the-Middle) Provider
- 🎯 实时智能代码建议
- ⚡️ 自动触发补全
- 💾 补全结果缓存优化
- 🔄 健康检查和状态监控
- 🧠 **智能 Prompt 系统** - 根据上下文（代码/注释）自动优化补全策略
- 📝 **注释感知补全** - 在注释中自动生成文档，在代码中生成代码

## 🏗️ 架构说明

### 前端部分 (Vue 3 + Monaco Editor)
- 使用 `monaco-editor` 提供代码编辑器
- 使用 `monacopilot` 的 `registerCompletion` 函数注册 AI 补全功能
- 实时显示服务器连接状态
- 提供用户友好的界面和操作提示

### 后端部分 (Express + DeepSeek API)
- 使用 `CompletionCopilot` 类的自定义模型功能
- 集成 DeepSeek Chat API (兼容 OpenAI 格式)
- 处理来自编辑器的补全请求
- 提供健康检查端点

## 🚀 快速开始

### 1️⃣ 安装依赖

```bash
# 安装所有前端依赖
pnpm install

# 安装后端依赖（重要！）
pnpm add express cors dotenv
```

> ⚠️ **重要**：后端服务器需要 express、cors、dotenv，请务必安装这些依赖！

### 2️⃣ 配置环境变量

复制 `.env.example` 创建 `.env` 文件：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入你的 DeepSeek API Key：

```env
DEEPSEEK_API_KEY=your_actual_deepseek_api_key
PORT=3000
```

> 💡 获取 DeepSeek API Key：访问 [DeepSeek Platform](https://platform.deepseek.com/) 注册并获取 API Key

### 3️⃣ 启动后端服务器

在一个终端窗口运行：

```bash
node server.mjs
```

你应该看到类似输出：

```
🎉 Monacopilot DeepSeek 服务器启动成功!
📡 服务器监听端口: 3000
🔗 健康检查: http://localhost:3000/health
🤖 补全端点: http://localhost:3000/code-completion
💡 AI Provider: DeepSeek Chat
```

### 4️⃣ 启动前端开发服务器

在另一个终端窗口运行：

```bash
pnpm dev
```

### 5️⃣ 访问应用

打开浏览器访问：`http://localhost:5173/`

## 💻 使用说明

1. **自动补全**：在编辑器中输入代码，AI 会自动提供补全建议
2. **接受补全**：按 `Tab` 键接受当前补全建议
3. **取消补全**：按 `Esc` 键取消补全
4. **手动触发**：按 `Alt + \` 手动触发补全（如果需要）
5. **状态检查**：顶部显示服务器连接状态

## 🔧 技术栈

### 前端
- **Vue 3** - 渐进式 JavaScript 框架
- **TypeScript** - 类型安全的 JavaScript 超集
- **Monaco Editor** - VS Code 使用的代码编辑器
- **Monacopilot** - Monaco Editor AI 补全插件
- **Vite** - 新一代前端构建工具

### 后端
- **Express** - Node.js Web 应用框架
- **Monacopilot** - 提供 CompletionCopilot 类
- **DeepSeek API** - AI 代码补全模型

## 📚 核心代码解析

### 后端：自定义模型集成

```javascript
const copilot = new CompletionCopilot(undefined, {
  model: async (prompt) => {
    // DeepSeek API 调用（兼容 OpenAI 格式）
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: prompt.context },
          { role: 'user', content: `${prompt.instruction}\n\n${prompt.fileContent}` }
        ],
        temperature: 0.2,
        max_tokens: 256,
      }),
    });
    
    const data = await response.json();
    return { text: data.choices?.[0]?.message?.content || null };
  },
});
```

### 前端：注册 AI 补全

```typescript
registerCompletion(monaco, editor, {
  language: 'javascript',
  endpoint: 'http://localhost:3000/code-completion',
  enableCaching: true,
});
```

## 🎯 POC 验证要点

### ✅ 已实现
- [x] Monaco Editor 基础集成
- [x] monacopilot 插件集成
- [x] DeepSeek Chat 作为 FIM Provider
- [x] 自定义模型配置
- [x] 前后端通信
- [x] 代码补全功能
- [x] 服务器健康检查
- [x] 错误处理和日志

### 🔍 测试建议
1. 尝试输入不完整的函数定义，查看 AI 补全
2. 输入注释描述功能，让 AI 生成代码
3. 测试不同编程语言的代码补全
4. 观察补全的准确性和响应速度
5. 查看浏览器控制台和服务器日志

## 📖 参考文档

- [Monacopilot 文档](https://monacopilot.dev/)
- [Monacopilot GitHub](https://github.com/arshad-yaseen/monacopilot)
- [Monaco Editor](https://microsoft.github.io/monaco-editor/)
- [DeepSeek API](https://platform.deepseek.com/)

## 🤔 常见问题

### Q: 为什么选择 DeepSeek Chat 而不是专门的代码模型？
A: Monacopilot 默认支持 Codestral 等代码专用模型，但通过自定义模型功能可以集成任何 LLM。本 POC 使用 DeepSeek Chat 验证自定义模型集成的可行性。DeepSeek 也提供了 `deepseek-coder` 等代码专用模型，可以在 server.mjs 中修改 `model: 'deepseek-chat'` 为 `model: 'deepseek-coder'`。

### Q: 补全速度慢怎么办？
A: 
- 启用了缓存功能 (`enableCaching: true`)
- 可以调整 `max_tokens` 减少生成长度
- 考虑使用更快的模型或部署本地模型

### Q: 如何切换到其他 AI 模型？
A: 修改 `server.mjs` 中的 API 端点和请求格式即可，支持任何兼容 OpenAI 格式的 API。

## 📝 License

MIT

---

**Made with ❤️ for POC validation**
