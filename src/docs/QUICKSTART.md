# 🚀 快速启动指南

## ⚡️ 快速启动

### 启动后端服务器

**终端 1 - 后端服务器：**
```bash
pnpm run start:server
# 或
node server.mjs
```

### 启动前端开发服务器

**终端 2 - 前端开发服务器：**
```bash
pnpm run start:dev
# 或
pnpm dev
```

> 💡 **提示**：需要同时保持两个终端运行

## 📝 前置要求

### 1. 获取 DeepSeek API Key

1. 访问 [DeepSeek Platform](https://platform.deepseek.com/)
2. 注册账号并登录
3. 进入 API Keys 页面创建新的 API Key
4. 复制 API Key（格式类似：`sk-xxxxxxxxxxxxxx`）

### 2. 配置环境变量

编辑项目根目录的 `.env` 文件：

```env
DEEPSEEK_API_KEY=sk-your-actual-api-key-here  # 替换为你的实际 API Key
PORT=3000
```

### 3. 安装依赖（如果还没有）

```bash
pnpm install
```

## ✅ 验证运行

启动后，你应该看到：

**后端控制台输出：**
```
🎉 Monacopilot DeepSeek 服务器启动成功!
📡 服务器监听端口: 3000
🔗 健康检查: http://localhost:3000/health
🤖 补全端点: http://localhost:3000/code-completion
💡 AI Provider: DeepSeek Chat
```

**浏览器：**
- 打开 http://localhost:5173
- 看到 Monaco Editor 编辑器
- 顶部状态显示：✅ 服务器已连接

## 🎯 开始使用

1. 在编辑器中输入代码
2. AI 会自动显示补全建议（灰色文字）
3. 按 `Tab` 键接受补全
4. 按 `Esc` 键取消补全

### 示例：
在编辑器中输入：
```javascript
// 创建一个计算斐波那契数列的函数
function fibonacci
```

然后等待几秒，AI 会提供补全建议！

## 🔧 常见问题

### ❌ 后端服务器立即退出（只启动了前端）
**症状**：运行 `pnpm start` 后，后端显示 `pnpm server exited with code 0`

**原因**：缺少后端依赖（express、cors、dotenv）

**解决方案**：
```bash
pnpm add express cors dotenv
```

然后重新运行：
```bash
pnpm start
```

### ❌ 服务器未连接
- 检查 .env 文件中的 API Key 是否正确（需要替换为实际的 DeepSeek API Key）
- 确保后端服务器（port 3000）已启动
- 查看后端控制台是否有错误信息
- 确保已安装所有依赖：`pnpm install`

### ❌ 没有补全提示
- 等待 2-3 秒（首次请求可能较慢）
- 检查浏览器控制台 (F12) 是否有错误
- 检查后端控制台是否显示收到请求
- 确保 API Key 有效且有余额

### ❌ CORS 错误
- 确保后端 server.mjs 中启用了 CORS
- 重启后端服务器

## 📊 监控和调试

### 查看后端日志
后端会输出详细日志：
- 📝 收到补全请求
- ✅ 生成的补全
- ❌ 错误信息（如果有）

### 查看浏览器控制台
打开开发者工具 (F12)：
- 查看网络请求
- 查看补全注册状态
- 查看错误信息

## 🎓 下一步

- 阅读 [README.md](./README.md) 了解详细信息
- 阅读 [DEMO_GUIDE.md](./DEMO_GUIDE.md) 了解技术细节
- 尝试不同的代码补全场景
- 调整 server.mjs 中的模型参数

---

**🎉 祝你使用愉快！如有问题，请查看完整文档。**
