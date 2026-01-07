# 🎯 Prompt 优化指南

本文档说明了项目中应用的 Prompt 优化策略，这些优化基于 [GitHub Issue #112](https://github.com/arshad-yaseen/monacopilot/issues/112) 和最佳实践。

## 📋 优化概览

我们实现了**上下文感知的智能 Prompt 系统**，能够根据光标位置（代码 vs 注释）自动调整补全策略。

### ✨ 核心优化点

1. **🔍 注释检测** - 自动识别光标是否在注释中
2. **🎭 双重策略** - 代码补全 vs 注释补全使用不同的 Prompt
3. **🎨 精确指令** - 明确告诉 AI 应该生成什么，不应该生成什么
4. **🧹 结果清理** - 自动移除 Markdown 代码块等无关内容
5. **⚙️ 参数优化** - 使用最佳温度、token 长度等参数

---

## 1️⃣ 注释检测逻辑

### 单行注释检测 (`//`)

```javascript
// 检测当前行是否以 // 开头
if (currentLine.trim().startsWith('//')) {
  return { isComment: true, type: 'line' };
}
```

### 块注释检测 (`/* */`, `/** */`)

```javascript
// 检查最近的 /* 是否未闭合
const lastBlockStart = textBeforeCursor.lastIndexOf('/*');
const lastBlockEnd = textBeforeCursor.lastIndexOf('*/');
if (lastBlockStart > lastBlockEnd) {
  return { isComment: true, type: 'block' };
}
```

---

## 2️⃣ 双重 Prompt 策略

### 📝 策略 1：注释补全

当光标在注释中时，使用专门的注释补全 Prompt：

#### 块注释（文档注释）

```
You are writing a documentation comment. Complete the comment with clear, concise explanation. 

Focus on:
- Describing what the code does
- Explaining parameters and return values
- Adding usage examples if appropriate

DO NOT generate code. Only complete the comment text.
```

**效果对比：**

❌ **优化前**（会生成代码）：
```javascript
const foo = 'bar'; // foo is <const baz = foo;>
```

✅ **优化后**（只生成注释）：
```javascript
const foo = 'bar'; // foo is <a string variable containing 'bar'>
```

#### 单行注释

```
You are writing an inline comment. Complete the comment with a brief, clear explanation.

Focus on explaining WHY this code exists, not WHAT it does.
Keep it concise and on a single line.

DO NOT generate code. Only complete the comment text.
```

**效果对比：**

❌ **优化前**：
```javascript
const API_KEY = 'xxx'; // API<_KEY.toUpperCase();>
```

✅ **优化后**：
```javascript
const API_KEY = 'xxx'; // API< key for authentication with third-party service>
```

### 💻 策略 2：代码补全

当光标在代码中时，使用专门的代码补全 Prompt：

```
Complete the code after the cursor position.

Rules:
1. Follow {language} best practices and modern syntax
2. Match the existing code style exactly
3. Generate only the necessary code to complete the current statement or block
4. Ensure proper indentation and formatting
5. DO NOT include explanatory comments unless they were already in the pattern
6. If completing a function, include the full implementation
7. Return ONLY the completion code, no additional text
```

**效果：**

✅ **清晰的代码补全**：
```javascript
function calculateSum(a, b) {
  <return a + b;>
}
```

✅ **遵循现有风格**：
```javascript
const users = [
  { name: 'Alice', age: 25 },
  { name: 'Bob', <age: 30 },>
];
```

---

## 3️⃣ System Prompt 优化

在所有补全请求中添加了严格的系统指令：

```javascript
const systemPrompt = `${context}

You are an AI code completion assistant. Your task is to provide accurate, concise code completions.

CRITICAL RULES:
1. Return ONLY the code/text that should be inserted at the cursor position
2. DO NOT repeat any code that already exists before the cursor
3. DO NOT include markdown code blocks or language tags
4. DO NOT add explanations or comments unless explicitly requested
5. Match the exact indentation and style of the existing code
6. Keep completions focused and minimal - only what's needed`;
```

### 为什么这些规则很重要？

| 规则 | 问题 | 解决方案 |
|------|------|----------|
| 不重复已有代码 | AI 可能重新生成整个函数 | 明确告知只补全缺失部分 |
| 不使用 Markdown | AI 返回 ````javascript` 代码块 | 禁止使用代码块标记 |
| 不添加注释 | 生成过多解释性文字 | 明确禁止除非必要 |
| 匹配现有风格 | 代码风格不统一 | 要求严格匹配 |

---

## 4️⃣ DeepSeek API 参数优化

### 模型选择

```javascript
// ✅ 推荐：使用专门的代码模型
model: 'deepseek-coder'

// ⚠️ 备选：通用聊天模型
// model: 'deepseek-chat'
```

**为什么选择 `deepseek-coder`？**
- 专门针对代码补全训练
- 更理解代码上下文
- 生成的代码质量更高
- 更少的无关输出

### Temperature 优化

```javascript
// 降低 temperature 以获得更确定的输出
temperature: 0.1  // ✅ 之前是 0.2
```

| Temperature | 效果 | 适用场景 |
|-------------|------|----------|
| 0.1 | 高度确定，重复性强 | ✅ 代码补全 |
| 0.5 | 平衡创造性和确定性 | 一般对话 |
| 0.8+ | 高度创造性，变化大 | 创意写作 |

### Max Tokens 优化

```javascript
// 增加 max_tokens 以支持更长的补全
max_tokens: 512  // ✅ 之前是 256
```

**为什么增加？**
- 支持完整函数的生成
- 允许多行补全
- 减少被截断的情况

### Stop 序列

```javascript
stop: ['\n\n\n', '```', 'function ', 'const ', 'let ', 'var ', 'class ']
```

**作用**：防止 AI 生成过多不相关的内容

---

## 5️⃣ 结果清理

### 移除 Markdown 代码块

```javascript
// 移除可能的 markdown 代码块标记
completionText = completionText
  .replace(/^```[\w]*\n?/, '')  // 开头的 ```javascript
  .replace(/\n?```$/, '');       // 结尾的 ```
```

### 去除多余空白

```javascript
// 移除前后空行
completionText = completionText.trim();
```

---

## 6️⃣ 效果对比

### 场景 1：函数补全

**输入：**
```javascript
function calculateArea
```

**优化前：**
```javascript
function calculateArea() {
```javascript  // ❌ 包含 Markdown 标记
  return Math.PI * radius * radius;
}
​```
```

**优化后：**
```javascript
function calculateArea(radius) {
  return Math.PI * radius * radius;
}  // ✅ 干净的代码
```

### 场景 2：注释补全

**输入：**
```javascript
const API_URL = 'https://api.example.com'; // API
```

**优化前：**
```javascript
const API_URL = 'https://api.example.com'; // API_URL = 'test';  // ❌ 生成了代码
```

**优化后：**
```javascript
const API_URL = 'https://api.example.com'; // API base URL for all requests  // ✅ 生成了注释
```

### 场景 3：多行代码块

**输入：**
```javascript
const users = [
  { name: 'Alice', age: 25 },
  { name: 'Bob',
```

**优化前：**
```javascript
const users = [
  { name: 'Alice', age: 25 },
  { name: 'Bob', age  // ❌ 不完整
```

**优化后**（max_tokens=512）：
```javascript
const users = [
  { name: 'Alice', age: 25 },
  { name: 'Bob', age: 30 },  // ✅ 完整补全
  { name: 'Charlie', age: 35 }
];
```

---

## 7️⃣ 使用建议

### 获得最佳补全效果的技巧

1. **提供足够的上下文**
   - 保留相关的导入语句
   - 保留类型定义
   - 保留相关函数

2. **使用描述性注释**
   ```javascript
   // 创建一个函数，计算数组的平均值
   function calculateAverage
   ```

3. **保持代码风格一致**
   - AI 会尝试匹配现有代码风格
   - 统一的风格产生更好的补全

4. **适时使用注释触发**
   ```javascript
   /** 
    * 用户认证服务
    * 
   ```
   AI 会自动补全 JSDoc 格式的文档

### 性能优化建议

1. **限制文件大小**
   - 当前实现会发送整个文件内容
   - 大文件会增加 token 消耗
   - 考虑只发送光标周围的代码

2. **启用缓存**
   ```javascript
   registerCompletion(monaco, editor, {
     enableCaching: true,  // ✅ 已启用
   });
   ```

3. **监控 Token 使用**
   - 服务器日志会显示每次请求的 token 消耗
   - 根据实际情况调整 `max_tokens`

---

## 8️⃣ 进一步优化方向

### 短期优化（可立即实现）

- [ ] 添加对 Python、TypeScript 等其他语言的注释检测
- [ ] 实现基于项目上下文的自定义 technologies
- [ ] 添加用户自定义 Prompt 模板功能

### 中期优化（需要更多开发）

- [ ] 实现智能上下文窗口（只发送相关代码片段）
- [ ] 添加补全质量评分和反馈机制
- [ ] 支持多模型并行比较

### 长期优化（需要深入研究）

- [ ] 基于代码语义的智能补全触发
- [ ] 项目级别的上下文理解
- [ ] 自适应学习用户编码习惯

---

## 📚 参考资料

- [GitHub Issue #112 - 注释补全优化](https://github.com/arshad-yaseen/monacopilot/issues/112)
- [Monacopilot Custom Prompt 文档](https://monacopilot.dev/advanced/custom-prompt.html)
- [DeepSeek API 文档](https://platform.deepseek.com/api-docs/)
- [GitHub Copilot 最佳实践](https://github.blog/2023-06-20-how-to-write-better-prompts-for-github-copilot/)

---

**最后更新**：2026-01-07  
**维护者**：根据 Issue #112 和社区最佳实践持续优化
