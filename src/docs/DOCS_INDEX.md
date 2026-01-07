# 📚 文档导航

欢迎！这里是 Monaco Editor + DeepSeek AI Copilot POC 项目的文档中心。

## 🚀 快速开始

如果你是第一次使用本项目，建议按以下顺序阅读文档：

0. **[VERSION_COMPATIBILITY.md](./VERSION_COMPATIBILITY.md)** - ⚠️ **必读** 版本兼容性说明
   - Monaco Editor 版本限制
   - 为什么不能使用 0.55.x
   - 版本兼容性表
   - 降级指南

1. **[QUICKSTART.md](./QUICKSTART.md)** - ⚡️ 快速启动指南
   - 5 分钟快速上手
   - 前置要求和环境配置
   - 一键启动命令
   - 常见问题排查

2. **[README.md](./README.md)** - 📖 项目概览
   - 功能特性介绍
   - 完整的使用说明
   - 技术栈详解
   - 核心代码解析

## 📊 深入了解

想要深入理解项目的技术细节？请阅读：

3. **[TECHNICAL_ANALYSIS.md](./TECHNICAL_ANALYSIS.md)** - 🔬 技术分析报告
   - Monacopilot 工作原理
   - DeepSeek 集成方案详解
   - POC 验证结果
   - 性能测试数据
   - 优缺点分析
   - 生产化建议

4. **[DEMO_GUIDE.md](./DEMO_GUIDE.md)** - 💡 使用演示指南
   - 实际使用场景示例
   - 性能优化建议
   - 扩展方向指引
   - 问题排查清单

5. **[PROMPT_OPTIMIZATION.md](./PROMPT_OPTIMIZATION.md)** - 🎯 **新增** Prompt 优化指南
   - 智能 Prompt 系统设计
   - 注释检测逻辑
   - 双重补全策略（代码 vs 注释）
   - DeepSeek 参数优化
   - 效果对比和最佳实践

## 🏗️ 项目结构

了解项目的文件组织和架构：

5. **[PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)** - 📁 项目结构说明
   - 完整的目录结构
   - 每个文件的作用说明
   - 数据流程图
   - 开发建议

## 📑 文档概览表

| 文档 | 主要内容 | 适合人群 | 预计阅读时间 |
|------|---------|---------|------------|
| [QUICKSTART.md](./QUICKSTART.md) | 快速启动 | 所有人 | 5 分钟 |
| [README.md](./README.md) | 项目说明 | 开发者 | 10 分钟 |
| [TECHNICAL_ANALYSIS.md](./TECHNICAL_ANALYSIS.md) | 技术分析 | 技术决策者 | 20 分钟 |
| [DEMO_GUIDE.md](./DEMO_GUIDE.md) | 使用指南 | 开发者 | 15 分钟 |
| [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) | 项目结构 | 贡献者 | 10 分钟 |

## 🎯 按需求查找

### 我想快速运行项目
👉 [QUICKSTART.md](./QUICKSTART.md)

### 我想了解项目功能
👉 [README.md](./README.md)

### 我想知道技术细节
👉 [TECHNICAL_ANALYSIS.md](./TECHNICAL_ANALYSIS.md)

### 我想看使用示例
👉 [DEMO_GUIDE.md](./DEMO_GUIDE.md)

### 我想参与开发
👉 [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)

### 我遇到了问题
👉 [QUICKSTART.md#常见问题](./QUICKSTART.md#-常见问题)  
👉 [DEMO_GUIDE.md#常见问题排查](./DEMO_GUIDE.md#7-常见问题排查)

## 🔍 关键主题索引

### Monacopilot 相关
- [什么是 Monacopilot？](./TECHNICAL_ANALYSIS.md#11-什么是-monacopilot)
- [Monacopilot 工作原理](./TECHNICAL_ANALYSIS.md#21-架构图)
- [如何使用 Monacopilot](./TECHNICAL_ANALYSIS.md#3️⃣-monacopilot-使用方式)
- [自定义模型集成](./TECHNICAL_ANALYSIS.md#方式-2-使用自定义模型本-poc-采用)

### DeepSeek 集成
- [为什么选择 DeepSeek](./TECHNICAL_ANALYSIS.md#41-为什么选择-deepseek)
- [DeepSeek API 调用](./TECHNICAL_ANALYSIS.md#42-deepseek-api-调用)
- [集成实现代码](./TECHNICAL_ANALYSIS.md#43-本-poc-的集成实现)
- [切换到 deepseek-coder](./DEMO_GUIDE.md#32-调整请求参数)

### 性能优化
- [启用缓存](./DEMO_GUIDE.md#51-启用缓存)
- [调整参数](./DEMO_GUIDE.md#52-调整请求参数)
- [防抖优化](./DEMO_GUIDE.md#53-防抖优化)
- [生产化建议](./TECHNICAL_ANALYSIS.md#7️⃣-生产化建议)

### 代码示例
- [前端集成代码](./TECHNICAL_ANALYSIS.md#31-前端集成)
- [后端集成代码](./TECHNICAL_ANALYSIS.md#32-后端集成)
- [完整示例](./README.md#-核心代码解析)

## 📖 外部资源

- [Monacopilot 官方文档](https://monacopilot.dev/)
- [Monacopilot GitHub](https://github.com/arshad-yaseen/monacopilot)
- [DeepSeek Platform](https://platform.deepseek.com/)
- [Monaco Editor 文档](https://microsoft.github.io/monaco-editor/)

## 🆘 获取帮助

遇到问题？可以：

1. 查看 [常见问题](#) 章节
2. 检查 [Issue 列表](https://github.com/arshad-yaseen/monacopilot/issues)
3. 查阅 [技术分析报告](./TECHNICAL_ANALYSIS.md)

## 📝 贡献文档

发现文档有误或需要改进？欢迎：

- 提交 Issue 报告问题
- 提交 Pull Request 改进文档
- 分享你的使用经验

---

**💡 提示**: 建议先阅读 [QUICKSTART.md](./QUICKSTART.md) 快速体验项目，再根据需要深入阅读其他文档。
