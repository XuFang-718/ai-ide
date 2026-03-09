import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Toolbar from './components/Toolbar';
import Editor from './components/Editor';
import AIChat from './components/AIChat';
import WelcomePage from './components/WelcomePage';
import { useStore } from './store/useStore';

function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { currentFile, currentProject } = useStore();

  // 如果没有打开项目，显示欢迎页面
  if (!currentProject) {
    return <WelcomePage />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#1e1e1e] text-[#bcbec4]">
      {/* 侧边栏 */}
      <Sidebar />
      
      {/* 主内容区 */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* 工具栏 */}
        <Toolbar onToggleChat={() => setIsChatOpen(!isChatOpen)} isChatOpen={isChatOpen} />
        
        {/* 编辑器和聊天区域 */}
        <div className="flex flex-1 min-h-0">
          {/* 编辑器区域 */}
          <div className="flex-1 min-w-0 transition-all duration-300">
            {currentFile ? (
              <Editor />
            ) : (
              <div className="flex items-center justify-center h-full bg-[#1e1e1e]">
                <div className="text-center text-[#6c707e] text-sm">
                  <p>选择一个文件开始编辑</p>
                </div>
              </div>
            )}
          </div>
          
          {/* AI 聊天面板 */}
          {isChatOpen && (
            <div className="w-80">
              <AIChat onClose={() => setIsChatOpen(false)} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
