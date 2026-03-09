import { useState, useRef, useEffect } from 'react';
import { X, Send, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';
import { chatWithAI } from '../services/aiService';

interface AIChatProps {
  onClose: () => void;
}

export default function AIChat({ onClose }: AIChatProps) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { messages, addMessage, currentFile } = useStore();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    addMessage({ role: 'user', content: userMessage });
    setIsLoading(true);

    try {
      const context = currentFile ? {
        fileName: currentFile.name,
        language: currentFile.language,
        content: currentFile.content
      } : undefined;

      const response = await chatWithAI(userMessage, context);
      addMessage({ role: 'assistant', content: response });
    } catch (error) {
      console.error('AI 响应失败');
      addMessage({ 
        role: 'assistant', 
        content: '抱歉，我遇到了一些问题。请稍后再试。' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-full bg-[#2b2b2b] border-l border-[#2b2b2b] flex flex-col">
      {/* 头部 */}
      <div className="h-10 flex items-center justify-between px-3 border-b border-[#2b2b2b]">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#3592c4]" />
          <span className="text-xs font-medium text-[#bcbec4]">AI 助手</span>
        </div>
        <button 
          className="p-1 text-[#6c707e] hover:bg-[#3c3f41] hover:text-white transition-colors"
          onClick={onClose}
          title="关闭"
        >
          <X size={14} />
        </button>
      </div>

      {/* 消息区域 */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* 欢迎消息 */}
        <div className="flex gap-2">
          <div className="w-6 h-6 rounded bg-[#2675bf] flex items-center justify-center flex-shrink-0">
            <Zap className="w-3 h-3 text-white" />
          </div>
          <div className="flex-1 text-xs text-[#bcbec4] leading-relaxed">
            <p className="mb-2">你好！我是 AI 助手。</p>
            <p className="text-[#6c707e]">我可以帮你生成代码、解释代码、修复错误等。</p>
          </div>
        </div>

        {/* 历史消息 */}
        {messages.map((msg) => (
          <div key={msg.id} className="flex gap-2">
            <div className={`w-6 h-6 rounded flex items-center justify-center flex-shrink-0 text-xs font-semibold ${
              msg.role === 'user'
                ? 'bg-[#3c3f41] text-[#bcbec4]'
                : 'bg-[#2675bf] text-white'
            }`}>
              {msg.role === 'user' ? 'U' : <Zap className="w-3 h-3" />}
            </div>
            <div className="flex-1 text-xs text-[#bcbec4] leading-relaxed whitespace-pre-wrap">
              {msg.content}
            </div>
          </div>
        ))}

        {/* 加载动画 */}
        {isLoading && (
          <div className="flex gap-2">
            <div className="w-6 h-6 rounded bg-[#2675bf] flex items-center justify-center flex-shrink-0">
              <Zap className="w-3 h-3 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex gap-1">
                <span className="w-1 h-1 bg-[#6c707e] rounded-full animate-bounce" />
                <span className="w-1 h-1 bg-[#6c707e] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                <span className="w-1 h-1 bg-[#6c707e] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 输入区域 */}
      <div className="p-3 border-t border-[#2b2b2b]">
        <div className="flex gap-2">
          <textarea
            className="flex-1 bg-[#3c3f41] text-[#bcbec4] text-xs rounded px-2 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-[#2675bf] placeholder-[#6c707e]"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="输入消息..."
            rows={2}
            disabled={isLoading}
          />
          <button 
            className="px-3 bg-[#2675bf] hover:bg-[#3082c5] text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            title="发送"
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

