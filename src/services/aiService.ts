// AI 服务 - 这里可以集成真实的 AI API（如 OpenAI, Claude 等）
// 目前使用模拟实现

interface ChatContext {
  fileName: string;
  language: string;
  content: string;
}

// 模拟 AI 响应延迟
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function chatWithAI(message: string, context?: ChatContext): Promise<string> {
  await delay(1000);

  // 这里应该调用真实的 AI API
  // 例如: const response = await fetch('https://api.openai.com/v1/chat/completions', {...})
  
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('生成') || lowerMessage.includes('创建') || lowerMessage.includes('写')) {
    return generateCodeResponse(message, context);
  } else if (lowerMessage.includes('解释') || lowerMessage.includes('说明')) {
    return explainCodeResponse(context);
  } else if (lowerMessage.includes('优化') || lowerMessage.includes('重构')) {
    return refactorCodeResponse(context);
  } else if (lowerMessage.includes('修复') || lowerMessage.includes('错误') || lowerMessage.includes('bug')) {
    return fixCodeResponse(context);
  } else if (lowerMessage.includes('测试')) {
    return generateTestResponse(context);
  }

  return `我理解你想要: "${message}"\n\n${context ? `当前文件: ${context.fileName}\n语言: ${context.language}\n\n` : ''}我可以帮你生成代码、解释代码、优化代码或修复错误。请告诉我具体需要什么帮助？`;
}

function generateCodeResponse(message: string, context?: ChatContext): string {
  const lang = context?.language || 'javascript';
  
  if (lang === 'javascript' || lang === 'typescript') {
    return `好的，我为你生成了一个示例函数：

\`\`\`${lang}
// 根据你的需求生成的代码
function processData(data) {
  // 数据处理逻辑
  return data.map(item => ({
    ...item,
    processed: true,
    timestamp: Date.now()
  }));
}

// 使用示例
const result = processData([
  { id: 1, name: 'Item 1' },
  { id: 2, name: 'Item 2' }
]);
\`\`\`

这段代码实现了基本的数据处理功能。你可以根据具体需求进行调整。`;
  }

  return `我已经为你生成了 ${lang} 代码。请根据实际需求调整。`;
}

function explainCodeResponse(context?: ChatContext): string {
  if (!context) {
    return '请先选择要解释的代码。';
  }

  return `让我解释一下这段 ${context.language} 代码：

**文件**: ${context.fileName}

这段代码的主要功能是：
1. 定义了数据结构和类型
2. 实现了核心业务逻辑
3. 处理了边界情况和错误

代码结构清晰，遵循了 ${context.language} 的最佳实践。`;
}

function refactorCodeResponse(context?: ChatContext): string {
  if (!context) {
    return '请先选择要重构的代码。';
  }

  return `我建议对这段代码进行以下优化：

\`\`\`${context.language}
// 优化后的代码
// 1. 提取重复逻辑
// 2. 改进命名
// 3. 增强可读性
// 4. 优化性能

${context.content.split('\n').slice(0, 10).join('\n')}
// ... 优化后的实现
\`\`\`

主要改进：
- 更清晰的变量命名
- 减少代码重复
- 提高可维护性`;
}

function fixCodeResponse(context?: ChatContext): string {
  if (!context) {
    return '请先选择要修复的代码。';
  }

  return `我检查了代码，发现以下可能的问题：

1. **类型安全**: 建议添加类型检查
2. **错误处理**: 需要添加 try-catch
3. **边界情况**: 处理空值和异常输入

修复建议：
\`\`\`${context.language}
// 添加错误处理
try {
  // 原有逻辑
  // 添加输入验证
  if (!data) {
    throw new Error('Invalid input');
  }
} catch (error) {
  console.error('Error:', error);
  // 错误处理逻辑
}
\`\`\``;
}

function generateTestResponse(context?: ChatContext): string {
  if (!context) {
    return '请先选择要测试的代码。';
  }

  const lang = context.language;
  
  return `我为你生成了测试代码：

\`\`\`${lang}
import { describe, it, expect } from '@jest/globals';

describe('${context.fileName}', () => {
  it('should handle normal input', () => {
    const input = { test: 'data' };
    const result = processData(input);
    expect(result).toBeDefined();
  });

  it('should handle edge cases', () => {
    expect(() => processData(null)).toThrow();
  });

  it('should return correct output', () => {
    const result = processData({ id: 1 });
    expect(result.processed).toBe(true);
  });
});
\`\`\`

这些测试覆盖了主要功能和边界情况。`;
}

export async function generateCode(prompt: string, language: string): Promise<string> {
  await delay(800);
  return `// ${language} 代码\n// 根据提示生成: ${prompt}\n\nfunction example() {\n  // 实现逻辑\n  return true;\n}`;
}

export async function explainCode(code: string): Promise<string> {
  await delay(600);
  return `这段代码的功能是...\n\n主要步骤：\n1. 初始化\n2. 处理数据\n3. 返回结果`;
}

export async function refactorCode(code: string): Promise<string> {
  await delay(1000);
  return code.replace(/var /g, 'const ').replace(/function /g, 'const ');
}

export async function fixCode(code: string): Promise<string> {
  await delay(900);
  return `// 修复后的代码\n${code}\n// 已添加错误处理`;
}

export async function generateTests(code: string, language: string): Promise<string> {
  await delay(1200);
  return `describe('Test Suite', () => {\n  it('should work', () => {\n    expect(true).toBe(true);\n  });\n});`;
}
