import { Zap, BookOpen, Wrench, Bug, TestTube } from 'lucide-react';
import { useStore } from '../store/useStore';
import { generateCode, explainCode, refactorCode, fixCode, generateTests } from '../services/aiService';

export default function AIFeatures() {
  const { currentFile, updateFileContent, addMessage } = useStore();

  const handleAIAction = async (action: string) => {
    if (!currentFile) {
      alert('请先打开一个文件');
      return;
    }

    let result = '';
    const selection = currentFile.content;

    switch (action) {
      case 'generate':
        const prompt = window.prompt('描述你想要生成的代码：');
        if (prompt) {
          result = await generateCode(prompt, currentFile.language);
          addMessage({ role: 'user', content: `生成代码: ${prompt}` });
          addMessage({ role: 'assistant', content: result });
        }
        break;
      case 'explain':
        result = await explainCode(selection);
        addMessage({ role: 'user', content: '解释这段代码' });
        addMessage({ role: 'assistant', content: result });
        break;
      case 'refactor':
        result = await refactorCode(selection);
        updateFileContent(currentFile.id, result);
        addMessage({ role: 'assistant', content: '代码已重构优化' });
        break;
      case 'fix':
        result = await fixCode(selection);
        updateFileContent(currentFile.id, result);
        addMessage({ role: 'assistant', content: '已尝试修复代码错误' });
        break;
      case 'test':
        result = await generateTests(selection, currentFile.language);
        addMessage({ role: 'assistant', content: `生成的测试代码:\n\n${result}` });
        break;
    }
  };

  const features = [
    { id: 'generate', icon: Zap, label: '生成代码' },
    { id: 'explain', icon: BookOpen, label: '解释代码' },
    { id: 'refactor', icon: Wrench, label: '重构代码' },
    { id: 'fix', icon: Bug, label: '修复错误' },
    { id: 'test', icon: TestTube, label: '生成测试' }
  ];

  return (
    <div className="p-3">
      <div className="space-y-1">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <button
              key={feature.id}
              onClick={() => handleAIAction(feature.id)}
              className="w-full px-3 py-2 hover:bg-[#2b2b2b] transition-colors text-left flex items-center gap-3"
            >
              <Icon className="w-4 h-4 text-[#3592c4]" />
              <span className="text-xs text-[#bcbec4]">{feature.label}</span>
            </button>
          );
        })}
      </div>

      {!currentFile && (
        <div className="mt-4 p-3 bg-[#2b2b2b] text-xs text-[#6c707e]">
          打开文件后可使用 AI 功能
        </div>
      )}
    </div>
  );
}
