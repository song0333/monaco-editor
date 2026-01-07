# 🎯 Monacopilot + DeepSeek POC 使用演示

## 1. 项目概述

这个 POC 项目演示了如何使用 monacopilot 将 DeepSeek Chat 模型集成到 Monaco Editor 中，实现类似 GitHub Copilot 的 AI 代码补全功能。

## 2. 核心技术分析

### 2.1 Monacopilot 工作原理

```
┌─────────────────┐         ┌──────────────────┐         ┌────────────────┐
│  Monaco Editor  │────────▶│  Monacopilot     │────────▶│  Backend API   │
│  (前端编辑器)     │  触发请求  │  (前端插件)      │  HTTP     │  (Express)     │
└─────────────────┘         └──────────────────┘         └────────────────┘
                                                                  │
                                                                  ▼
                                                          ┌────────────────┐
                                                          │  DeepSeek API  │
                                                          │  (AI 模型)      │
                                                          └────────────────┘
```

### 2.2 关键组件

#### 前端 (MonacoEditorWithCopilot.vue)
- **Monaco Editor**: 提供代码编辑功能
- **registerCompletion()**: 注册 AI 补全功能
- **配置选项**:
  - `language`: 编程语言类型
  - `endpoint`: 后端 API 地址
  - `enableCaching`: 启用缓存优化性能

#### 后端 (server.mjs)
- **CompletionCopilot**: monacopilot 提供的补全处理类
- **自定义模型函数**: 
  - 接收 `prompt` 对象 (context, instruction, fileContent)
  - 调用 DeepSeek API
  - 返回补全结果 `{ text: string }`

### 2.3 Prompt 数据结构

monacopilot 会将编辑器的上下文转换为以下结构：

```typescript
interface PromptData {
  context: string;      // 文件名、语言等上下文信息
  instruction: string;  // AI 模型的补全指令
  fileContent: string;  // 当前文件内容
}
```

## 3. DeepSeek 集成方式

### 3.1 为什么选择自定义模型方式？

Monacopilot 默认只内置了 Codestral 等少数代码专用模型。要集成 DeepSeek，需要使用**自定义模型**功能。

### 3.2 DeepSeek API 调用

```javascript
const copilot = new CompletionCopilot(undefined, {
  model: async (prompt) => {
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',  // 可替换为 deepseek-coder
        messages: [
          { role: 'system', content: prompt.context },
          { role: 'user', content: `${prompt.instruction}\n\n${prompt.fileContent}` }
        ],
        temperature: 0.2,
        max_tokens: 256,
      }),
    });
    
    const data = await response.json();
    return { text: data.choices[0].message.content };
  },
});
```

### 3.3 推荐模型配置

| 参数 | 推荐值 | 说明 |
|------|--------|------|
| model | `deepseek-chat` 或 `deepseek-coder` | deepseek-coder 更适合代码补全 |
| temperature | 0.1 - 0.3 | 较低温度保证代码准确性 |
| max_tokens | 128 - 512 | 根据需求调整，避免过长影响速度 |

## 4. 实际使用场景

### 场景 1: 函数补全

**输入：**
```javascript
// 计算两个数的和
function add
```

**AI 补全建议：**
```javascript
(a, b) {
  return a + b;
}
```

### 场景 2: 根据注释生成代码

**输入：**
```javascript
// 创建一个异步函数，从 API 获取用户数据
async function 
```

**AI 补全建议：**
```javascript
fetchUserData(userId) {
  const response = await fetch(`/api/users/${userId}`);
  return await response.json();
}
```

### 场景 3: React 组件生成

**输入：**
```javascript
// 创建一个显示用户信息的组件
function UserCard
```

**AI 补全建议：**
```javascript
({ name, email, avatar }) {
  return (
    <div className="user-card">
      <img src={avatar} alt={name} />
      <h3>{name}</h3>
      <p>{email}</p>
    </div>
  );
}
```

## 5. 性能优化建议

### 5.1 启用缓存
```typescript
registerCompletion(monaco, editor, {
  enableCaching: true,  // ✅ 启用
});
```

### 5.2 调整请求参数
- **减少 max_tokens**: 更快的响应速度
- **降低 temperature**: 更确定性的输出
- **使用 deepseek-coder**: 代码专用模型

### 5.3 防抖优化
可以在后端添加请求防抖，避免频繁调用 API。

## 6. 扩展方向

### 6.1 支持更多语言
修改 `language` 配置：
```typescript
registerCompletion(monaco, editor, {
  language: 'python',  // 或 'typescript', 'java' 等
});
```

### 6.2 切换到其他 AI 模型

**OpenAI GPT-4:**
```javascript
const response = await fetch('https://api.openai.com/v1/chat/completions', {
  // ... 配置
  body: JSON.stringify({ model: 'gpt-4' })
});
```

**Claude:**
```javascript
import Anthropic from '@anthropic-ai/sdk';
const anthropic = new Anthropic({ apiKey: API_KEY });
// 使用 SDK 调用
```

### 6.3 自定义 Prompt
参考 [Custom Prompt 文档](https://monacopilot.dev/advanced/custom-prompt.html) 优化补全质量。

## 7. 常见问题排查

### 问题 1: 没有补全建议
✅ **检查列表：**
- [ ] 后端服务器是否启动？
- [ ] API Key 是否正确？
- [ ] 浏览器控制台是否有错误？
- [ ] 服务器日志是否显示请求？

### 问题 2: 补全速度慢
✅ **优化方案：**
- 减少 `max_tokens` 到 128
- 启用 `enableCaching`
- 考虑使用本地模型

### 问题 3: CORS 错误
✅ **解决方案：**
确保 server.mjs 启用了 CORS：
```javascript
app.use(cors());
```

## 8. 下一步建议

### 短期优化
- [ ] 添加更多编程语言支持
- [ ] 实现请求队列和限流
- [ ] 添加错误重试机制
- [ ] 优化 Prompt 提升补全质量

### 长期规划
- [ ] 接入 deepseek-coder 专用代码模型
- [ ] 实现多行代码补全
- [ ] 添加用户偏好设置
- [ ] 集成代码片段库

## 9. 总结

### ✅ 已验证
- monacopilot 可以成功集成 DeepSeek Chat 模型
- 自定义模型功能灵活，支持任何 OpenAI 兼容 API
- 代码补全功能基本可用，适合作为 POC 验证

### 🎯 关键发现
1. **自定义模型是关键**: 不局限于内置模型
2. **Prompt 设计重要**: 影响补全质量
3. **性能需要优化**: 缓存、参数调整很重要

### 💡 建议
- 对于生产环境，建议使用 `deepseek-coder` 而非 `deepseek-chat`
- 考虑实现本地缓存和请求优化
- 根据实际使用场景调整 temperature 和 max_tokens

---

**📚 参考资源:**
- [Monacopilot 文档](https://monacopilot.dev/)
- [DeepSeek API](https://platform.deepseek.com/)
- [Monaco Editor API](https://microsoft.github.io/monaco-editor/api/index.html)
