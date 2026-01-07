# 📁 项目结构说明

```
monaco-editor/
├── 📄 server.mjs                          # 后端服务器（Express + DeepSeek API）
├── 📄 .env                                # 环境变量配置（API Key）
├── 📄 .env.example                        # 环境变量示例
├── 📄 package.json                        # 项目依赖和脚本
├── 📄 README.md                           # 项目说明文档
├── 📄 QUICKSTART.md                       # 快速启动指南
├── 📄 DEMO_GUIDE.md                       # 详细演示指南
├── 📄 PROJECT_STRUCTURE.md                # 本文件
│
├── 📂 src/
│   ├── 📄 App.vue                         # Vue 应用入口
│   ├── 📄 main.ts                         # 应用启动文件
│   └── 📂 components/
│       └── 📄 MonacoEditorWithCopilot.vue # Monaco 编辑器组件（核心）
│
├── 📂 public/                             # 静态资源
├── 📂 node_modules/                       # 依赖包
└── 📂 dist/                               # 构建输出（不在版本控制）
```

## 📝 核心文件说明

### 🔧 后端相关

#### `server.mjs`
- **作用**: 提供代码补全 API 服务
- **核心功能**:
  - 集成 `CompletionCopilot` 类
  - 配置 DeepSeek Chat 作为自定义模型
  - 处理 `/code-completion` 端点请求
  - 提供健康检查端点 `/health`
- **关键代码**:
  ```javascript
  const copilot = new CompletionCopilot(undefined, {
    model: async (prompt) => {
      // 调用 DeepSeek API
    }
  });
  ```

#### `.env`
- **作用**: 存储敏感配置信息
- **包含**:
  - `DEEPSEEK_API_KEY`: DeepSeek API 密钥
  - `PORT`: 服务器端口号
- **注意**: 此文件已加入 `.gitignore`，不会被提交到版本控制

#### `.env.example`
- **作用**: 环境变量模板
- **用途**: 新用户可以复制此文件并重命名为 `.env`

---

### 🎨 前端相关

#### `src/App.vue`
- **作用**: Vue 应用的根组件
- **功能**: 引入并渲染 `MonacoEditorWithCopilot` 组件
- **样式**: 设置全局样式（重置默认样式、字体等）

#### `src/components/MonacoEditorWithCopilot.vue`
- **作用**: 核心编辑器组件
- **核心功能**:
  1. 创建 Monaco Editor 实例
  2. 使用 `registerCompletion()` 注册 AI 补全
  3. 服务器健康检查
  4. 用户界面展示
- **关键代码**:
  ```typescript
  // 创建编辑器
  editor = monaco.editor.create(container, { ... });
  
  // 注册补全
  registerCompletion(monaco, editor, {
    language: 'javascript',
    endpoint: 'http://localhost:3000/code-completion',
    enableCaching: true,
  });
  ```

#### `src/main.ts`
- **作用**: Vue 应用启动入口
- **功能**: 挂载 Vue 应用到 DOM

---

### 📚 文档文件

#### `README.md`
- **内容**: 项目总览、功能特性、快速开始、技术栈、核心代码解析
- **适合**: 首次了解项目的用户

#### `QUICKSTART.md`
- **内容**: 快速启动步骤、前置要求、常见问题
- **适合**: 想要快速运行项目的用户

#### `DEMO_GUIDE.md`
- **内容**: 技术分析、使用场景、性能优化、扩展方向
- **适合**: 深入了解实现细节的开发者

#### `PROJECT_STRUCTURE.md`
- **内容**: 项目结构和文件说明（本文件）
- **适合**: 需要了解项目组织方式的开发者

---

## 🔄 数据流程

```
┌──────────────────────────────────────────────────────────────┐
│                     用户输入代码                              │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────┐
│  MonacoEditorWithCopilot.vue                                 │
│  - Monaco Editor 监听输入变化                                │
│  - Monacopilot 插件触发补全请求                              │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         │ HTTP POST
                         │ http://localhost:3000/code-completion
                         ▼
┌──────────────────────────────────────────────────────────────┐
│  server.mjs                                                  │
│  - Express 接收请求                                          │
│  - CompletionCopilot 处理                                    │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         │ API Call
                         │ https://api.deepseek.com/v1/chat/completions
                         ▼
┌──────────────────────────────────────────────────────────────┐
│  DeepSeek API                                                │
│  - 接收 prompt (context, instruction, fileContent)          │
│  - 生成代码补全                                              │
│  - 返回补全结果                                              │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         │ Response
                         ▼
┌──────────────────────────────────────────────────────────────┐
│  server.mjs                                                  │
│  - 提取补全文本                                              │
│  - 返回 { text: "..." }                                     │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         │ JSON Response
                         ▼
┌──────────────────────────────────────────────────────────────┐
│  MonacoEditorWithCopilot.vue                                 │
│  - Monacopilot 接收补全                                      │
│  - Monaco Editor 显示补全建议（灰色文字）                    │
└──────────────────────────────────────────────────────────────┘
                         │
                         ▼
              用户按 Tab 接受补全
```

---

## 🛠️ 关键依赖

### 前端依赖
| 包名 | 版本 | 用途 |
|------|------|------|
| `vue` | ^3.5.24 | 前端框架 |
| `monaco-editor` | ^0.55.1 | 代码编辑器 |
| `monacopilot` | ^1.2.9 | AI 补全插件 |

### 后端依赖（开发依赖）
| 包名 | 版本 | 用途 |
|------|------|------|
| `express` | latest | Web 服务器框架 |
| `cors` | latest | 跨域支持 |
| `dotenv` | latest | 环境变量加载 |
| `@types/express` | latest | Express TypeScript 类型 |
| `@types/cors` | latest | CORS TypeScript 类型 |
| `concurrently` | latest | 同时运行多个命令 |

---

## 📜 脚本命令

### `pnpm dev`
- **作用**: 启动前端 Vite 开发服务器
- **端口**: 5173
- **热重载**: 支持

### `pnpm server`
- **作用**: 启动后端 Express 服务器
- **端口**: 3000
- **功能**: 提供代码补全 API

### `pnpm start`
- **作用**: 同时启动前后端服务器
- **实现**: 使用 `concurrently` 并行运行
- **推荐**: ✅ 开发时使用此命令

### `pnpm build`
- **作用**: 构建生产环境版本
- **输出**: `dist/` 目录

### `pnpm preview`
- **作用**: 预览生产环境构建结果

---

## 🎯 开发建议

### 修改前端
1. 编辑 `src/components/MonacoEditorWithCopilot.vue`
2. Vite 会自动热重载
3. 浏览器刷新查看效果

### 修改后端
1. 编辑 `server.mjs`
2. 手动重启后端服务器（Ctrl+C 后重新运行 `pnpm server`）
3. 或使用 `nodemon` 实现自动重启

### 修改模型配置
- 在 `server.mjs` 中修改：
  - `model`: 切换模型（如 `deepseek-coder`）
  - `temperature`: 调整随机性
  - `max_tokens`: 调整输出长度

### 修改编辑器配置
- 在 `MonacoEditorWithCopilot.vue` 中修改：
  - `language`: 切换编程语言
  - `theme`: 切换主题
  - Monaco Editor 其他选项

---

## 🔒 安全注意事项

1. **永远不要提交 `.env` 文件**
   - 已添加到 `.gitignore`
   - 包含敏感的 API Key

2. **API Key 保护**
   - 仅在服务器端使用
   - 不要暴露到前端代码

3. **CORS 配置**
   - 生产环境应限制允许的域名
   - 当前配置允许所有域名（仅用于开发）

---

## 📈 扩展建议

### 短期优化
- [ ] 添加 `nodemon` 实现后端自动重启
- [ ] 添加请求日志中间件
- [ ] 实现错误重试机制
- [ ] 添加单元测试

### 长期规划
- [ ] 支持多语言切换
- [ ] 实现用户设置持久化
- [ ] 添加补全历史记录
- [ ] 集成更多 AI 模型

---

**📌 提示**: 建议先阅读 `QUICKSTART.md` 快速启动，再阅读本文件了解项目结构。
