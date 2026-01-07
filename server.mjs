import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { CompletionCopilot } from 'monacopilot';

const app = express();

// 中间件
app.use(cors());
app.use(express.json());

// 创建自定义模型配置，集成 DeepSeek Chat API
const copilot = new CompletionCopilot(undefined, {
  model: async (prompt) => {
    try {
      console.log('📝 收到补全请求');
      console.log('📍 Context:', prompt.context.substring(0, 100) + '...');
      console.log('📋 Instruction:', prompt.instruction.substring(0, 100) + '...');
      console.log('📄 File content length:', prompt.fileContent.length);

      // 构建优化的 Prompt
      const systemPrompt = `${prompt.context}

You are an AI code completion assistant. Your task is to provide accurate, concise code completions.

CRITICAL RULES:
1. Return ONLY the code/text that should be inserted at the cursor position
2. DO NOT repeat any code that already exists before the cursor
3. DO NOT include markdown code blocks or language tags
4. DO NOT add explanations or comments unless explicitly requested
5. Match the exact indentation and style of the existing code
6. Keep completions focused and minimal - only what's needed`;

      const userPrompt = `${prompt.instruction}

File content (cursor position marked with [CURSOR]):
${prompt.fileContent}

Complete the code/text at the [CURSOR] position. Return ONLY the completion text.`;

      // DeepSeek API 兼容 OpenAI 格式
      // 建议使用 deepseek-coder 获得更好的代码补全效果
      const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          // 使用 deepseek-coder 模型以获得更好的代码补全
          // 如果要使用 deepseek-chat，取消注释下面一行
          model: 'deepseek-coder',  
          // model: 'deepseek-chat',
          
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            {
              role: 'user',
              content: userPrompt
            }
          ],
          
          // 降低 temperature 以获得更确定的输出
          temperature: 0.1,
          
          // 增加 max_tokens 以支持更长的补全
          max_tokens: 512,
          
          // 不使用流式输出
          stream: false,
          
          // 添加 stop 序列以避免生成过多内容
          stop: ['\n\n\n', '```', 'function ', 'const ', 'let ', 'var ', 'class ']
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ DeepSeek API 错误:', errorText);
        throw new Error(`DeepSeek API error: ${response.status} ${errorText}`);
      }

      const data = await response.json();
      let completionText = data.choices?.[0]?.message?.content || null;
      
      // 清理补全文本
      if (completionText) {
        // 移除可能的 markdown 代码块标记
        completionText = completionText.replace(/^```[\w]*\n?/, '').replace(/\n?```$/, '');
        // 移除前后空行
        completionText = completionText.trim();
      }
      
      console.log('✅ 生成的补全:', completionText?.substring(0, 200) || 'null');
      console.log('📊 使用的 tokens:', data.usage?.total_tokens || 'unknown');

      return {
        text: completionText,
      };
    } catch (error) {
      console.error('❌ 补全请求失败:', error);
      return {
        text: null,
      };
    }
  },
});

/**
 * 检测光标是否在注释中
 */
function isInComment(textBeforeCursor) {
  const trimmed = textBeforeCursor.trim();
  
  // 单行注释 //
  if (trimmed.includes('//')) {
    const lastLineBreak = textBeforeCursor.lastIndexOf('\n');
    const currentLine = textBeforeCursor.substring(lastLineBreak + 1);
    if (currentLine.trim().startsWith('//')) {
      return { isComment: true, type: 'line' };
    }
  }
  
  // 块注释 /* */ 或 /** */
  const lastBlockStart = textBeforeCursor.lastIndexOf('/*');
  const lastBlockEnd = textBeforeCursor.lastIndexOf('*/');
  if (lastBlockStart > lastBlockEnd) {
    return { isComment: true, type: 'block' };
  }
  
  return { isComment: false, type: null };
}

/**
 * 创建智能 Prompt，根据上下文优化补全
 */
function createSmartPrompt(completionMetadata) {
  const {
    textBeforeCursor = '',
    textAfterCursor = '',
    language = 'javascript',
    filename,
    technologies = []
  } = completionMetadata;

  const commentStatus = isInComment(textBeforeCursor);
  
  // 基础上下文
  let context = `You are an expert ${language} developer.`;
  
  if (filename) {
    context += ` Currently editing file: ${filename}`;
  }
  
  if (technologies.length > 0) {
    context += ` Technologies: ${technologies.join(', ')}`;
  }

  // 根据是否在注释中使用不同的 instruction
  let instruction;
  
  if (commentStatus.isComment) {
    // 在注释中：生成注释内容
    if (commentStatus.type === 'block') {
      instruction = `You are writing a documentation comment. Complete the comment with clear, concise explanation. 
Focus on:
- Describing what the code does
- Explaining parameters and return values
- Adding usage examples if appropriate
DO NOT generate code. Only complete the comment text.`;
    } else {
      instruction = `You are writing an inline comment. Complete the comment with a brief, clear explanation.
Focus on explaining WHY this code exists, not WHAT it does.
Keep it concise and on a single line.
DO NOT generate code. Only complete the comment text.`;
    }
  } else {
    // 在代码中：生成代码补全
    instruction = `Complete the code after the cursor position.
Rules:
1. Follow ${language} best practices and modern syntax
2. Match the existing code style exactly
3. Generate only the necessary code to complete the current statement or block
4. Ensure proper indentation and formatting
5. DO NOT include explanatory comments unless they were already in the pattern
6. If completing a function, include the full implementation
7. Return ONLY the completion code, no additional text`;
  }

  // 文件内容，使用 [CURSOR] 标记光标位置
  const fileContent = `${textBeforeCursor}[CURSOR]${textAfterCursor}`;

  return {
    context,
    instruction,
    fileContent
  };
}

// API 端点
app.post('/code-completion', async (req, res) => {
  try {
    console.log('\n🚀 处理代码补全请求...');
    
    // 使用自定义 Prompt
    const completion = await copilot.complete({ 
      body: req.body,
      options: {
        customPrompt: createSmartPrompt
      }
    });
    
    res.json(completion);
  } catch (error) {
    console.error('❌ 服务器错误:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

// 健康检查端点
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Monacopilot DeepSeek server is running',
    provider: 'deepseek-chat'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('🎉 Monacopilot DeepSeek 服务器启动成功!');
  console.log(`📡 服务器监听端口: ${PORT}`);
  console.log(`🔗 健康检查: http://localhost:${PORT}/health`);
  console.log(`🤖 补全端点: http://localhost:${PORT}/code-completion`);
  console.log(`💡 AI Provider: DeepSeek Chat`);
});
