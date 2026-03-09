import { FileText, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';
import AIFeatures from './AIFeatures';
import FileTree from './FileTree';

export default function Sidebar() {
  const { sidebarTab, setSidebarTab } = useStore();

  return (
    <div className="w-56 bg-[#1e1e1e] border-r border-[#2b2b2b] flex flex-col">
      {/* macOS 窗口控制按钮占位区域 */}
      <div className="h-8 bg-[#1e1e1e] flex items-center px-3 border-b border-[#2b2b2b]">
        <div className="w-16"></div>
      </div>
      
      {/* 标签切换 */}
      <div className="flex border-b border-[#2b2b2b]">
        <button 
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 text-xs transition-colors ${
            sidebarTab === 'files' 
              ? 'bg-[#2b2b2b] text-white' 
              : 'text-[#6c707e] hover:text-white hover:bg-[#2b2b2b]'
          }`}
          onClick={() => setSidebarTab('files')}
          title="资源管理器"
        >
          <FileText size={16} />
          <span>资源管理器</span>
        </button>
        <button 
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 text-xs transition-colors ${
            sidebarTab === 'ai' 
              ? 'bg-[#2b2b2b] text-white' 
              : 'text-[#6c707e] hover:text-white hover:bg-[#2b2b2b]'
          }`}
          onClick={() => setSidebarTab('ai')}
          title="AI 助手"
        >
          <Zap size={16} />
          <span>AI</span>
        </button>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 overflow-y-auto">
        {sidebarTab === 'files' ? (
          <FileTree />
        ) : (
          <AIFeatures />
        )}
      </div>
    </div>
  );
}
