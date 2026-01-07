# ⚠️ 重要兼容性说明

## Monaco Editor 版本限制

**当前项目使用的版本：**
- `monaco-editor`: `0.52.0`
- `monacopilot`: `1.2.9`

## 为什么不使用最新的 Monaco Editor 0.55.x？

Monaco Editor 从 0.55.0 开始引入了**破坏性更新**，与 monacopilot 1.2.9 不兼容，会导致以下问题：

### 问题表现：
1. ❌ **控制台错误**：`this.provider.disposeInlineCompletions is not a function`
2. ❌ **编辑器布局错误**：光标位置和代码渲染位置不一致
3. ❌ **输入异常**：每次按键都会触发错误

### Monaco Editor 0.55.x 的破坏性变更：
- 命名空间重构（嵌套命名空间移到顶层）
- AMD 构建弃用，迁移到 ESM
- Worker 解析机制变更
- 内部 API 变化

### 解决方案：

**选项 1：使用兼容版本（当前采用）**
```json
{
  "monaco-editor": "0.52.0"  // ✅ 与 monacopilot 1.2.9 完全兼容
}
```

**选项 2：等待 monacopilot 更新**
- 关注 [GitHub Issue #145](https://github.com/arshad-yaseen/monacopilot/issues/145)
- 等待 monacopilot 发布兼容 0.55.x 的新版本

**选项 3：降级到更早版本**
```bash
pnpm add monaco-editor@0.50.0  # 或其他 0.52.x 以下的稳定版本
```

## 版本兼容性表

| Monaco Editor | monacopilot | 状态 | 说明 |
|---------------|-------------|------|------|
| 0.55.x | 1.2.9 | ❌ 不兼容 | 破坏性更新 |
| 0.52.x | 1.2.9 | ✅ 兼容 | **推荐** |
| 0.50.x | 1.2.9 | ✅ 兼容 | 稳定 |
| 0.48.x | 1.2.9 | ✅ 兼容 | 稳定 |

## 如果不小心升级到 0.55.x 怎么办？

执行以下命令降级：

```bash
pnpm add monaco-editor@0.52.0
```

然后重启开发服务器：

```bash
# 终端 1
pnpm run start:server

# 终端 2  
pnpm run start:dev
```

## 参考资料

- [Monaco Editor 0.55.0 Release Notes](https://github.com/microsoft/monaco-editor/releases/tag/v0.55.0)
- [Monacopilot Issue #145](https://github.com/arshad-yaseen/monacopilot/issues/145)
- [Breaking Changes in Monaco Editor](https://github.com/microsoft/monaco-editor/blob/main/CHANGELOG.md)

---

**最后更新**：2026-01-07  
**维护者提示**：在 monacopilot 发布新版本支持 Monaco Editor 0.55.x 之前，请保持 monaco-editor 在 `0.52.x` 版本。
