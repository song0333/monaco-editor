<template>
    <div class="monaco-container">
        <div class="header">
            <h2>🤖 Monaco Editor with DeepSeek AI Copilot</h2>
            <div class="status" :class="{ connected: isServerHealthy }">
                <span class="indicator"></span>
                {{ isServerHealthy ? '✅ 服务器已连接' : '❌ 服务器未连接' }}
            </div>
        </div>
        <div class="editor-info">
            <p>
                💡
                <strong>使用提示：</strong>
                开始输入代码，AI 将自动提供智能补全建议
            </p>
            <p>
                ⌨️
                <strong>快捷键：</strong>
                Tab 键接受补全 | Esc 取消补全 | Alt+\ 手动触发补全
            </p>
            <p>
                🎯
                <strong>当前语言：</strong>
                {{ language }}
            </p>
        </div>
        <div ref="editorContainer" class="editor"></div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue';
import * as monaco from 'monaco-editor';
import { registerCompletion } from 'monacopilot';

const editorContainer = ref<HTMLElement | null>(null);
const isServerHealthy = ref(false);
const language = ref('javascript');

let editor: monaco.editor.IStandaloneCodeEditor | null = null;

// 检查服务器健康状态
const checkServerHealth = async () => {
    try {
        const response = await fetch('http://localhost:3000/health');
        const data = await response.json();
        isServerHealthy.value = response.ok && data.status === 'ok';
        console.log('🏥 服务器健康检查:', data);
    } catch (error) {
        isServerHealthy.value = false;
        console.error('❌ 服务器健康检查失败:', error);
    }
};

onMounted(() => {
    if (!editorContainer.value) return;

    // 检查服务器状态
    checkServerHealth();

    // 定时检查服务器状态
    const healthCheckInterval = setInterval(checkServerHealth, 10000);

    // 创建 Monaco Editor 实例
    editor = monaco.editor.create(editorContainer.value, {
        value: `// 欢迎使用 Monaco Editor + DeepSeek AI Copilot!
// 请确保后端服务器已启动: node server.mjs
// 
// 开始输入代码，体验 AI 代码补全功能...

function calculateSum(a, b) {
  // 尝试输入更多代码...
  
}

// 定义一个异步函数获取用户数据
async function fetchUserData

// 创建一个 React 组件
function UserProfile

`,
        language: language.value,
        theme: 'vs-dark',
        fontSize: 14,
        minimap: { enabled: true },
        automaticLayout: true,
        tabSize: 2,
        suggestOnTriggerCharacters: true,
        quickSuggestions: {
            other: true,
            comments: false,
            strings: false,
        },
        wordBasedSuggestions: 'off',
    });

    // 注册 AI 补全功能
    try {
        registerCompletion(monaco, editor, {
            language: language.value,
            endpoint: 'http://localhost:3000/code-completion',
            // 配置补全选项
            enableCaching: true, // 启用缓存
        });

        console.log('✅ AI 补全功能已注册');
    } catch (error) {
        console.error('❌ AI 补全注册失败:', error);
    }

    onBeforeUnmount(() => {
        clearInterval(healthCheckInterval);
        editor?.dispose();
    });
});
</script>

<style scoped>
.monaco-container {
    height: 100vh;
    display: flex;
    flex-direction: column;
    background: #1e1e1e;
    color: #fff;
}

.header {
    padding: 1rem 1.5rem;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.header h2 {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 600;
}

.status {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 20px;
    font-size: 0.9rem;
    font-weight: 500;
    transition: all 0.3s ease;
}

.status.connected {
    background: rgba(76, 175, 80, 0.2);
    border: 1px solid rgba(76, 175, 80, 0.5);
}

.indicator {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #f44336;
    animation: pulse 2s infinite;
}

.status.connected .indicator {
    background: #4caf50;
}

@keyframes pulse {
    0%,
    100% {
        opacity: 1;
    }
    50% {
        opacity: 0.5;
    }
}

.editor-info {
    padding: 1rem 1.5rem;
    background: #252525;
    border-bottom: 1px solid #3e3e3e;
    font-size: 0.9rem;
    line-height: 1.6;
}

.editor-info p {
    margin: 0.3rem 0;
}

.editor-info strong {
    color: #4fc3f7;
}

.editor {
    flex: 1;
    min-height: 0;
}
</style>
