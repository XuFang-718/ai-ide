import { FolderOpen, Folder } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function WelcomePage() {
  const { recentProjects, openProject } = useStore();

  const handleOpenProject = async () => {
    const result = await window.electronAPI.openFolder();
    if (result) {
      openProject(result);
    }
  };

  const handleOpenRecentProject = async (projectPath: string) => {
    const result = await window.electronAPI.openFolder(projectPath);
    if (result) {
      openProject(result);
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return '今天';
    if (days === 1) return '昨天';
    if (days < 7) return `${days} 天前`;
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <div className="h-full bg-[#1e1e1e] flex">
      {/* 左侧区域 */}
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-md px-8">
          <h1 className="text-2xl font-light text-[#bcbec4] mb-8">AI IDE</h1>
          
          <div className="space-y-3">
            <button
              onClick={handleOpenProject}
              className="w-full px-4 py-3 bg-[#2675bf] hover:bg-[#3082c5] text-white text-sm text-left transition-colors flex items-center gap-3"
            >
              <FolderOpen size={16} />
              <span>打开文件夹...</span>
            </button>
          </div>
        </div>
      </div>

      {/* 右侧区域 - 最近项目 */}
      <div className="w-[400px] bg-[#2b2b2b] border-l border-[#2b2b2b] p-6 overflow-y-auto">
        <h2 className="text-xs font-semibold text-[#6c707e] uppercase tracking-wider mb-4">
          最近
        </h2>
        
        {recentProjects.length > 0 ? (
          <div className="space-y-1">
            {recentProjects.slice(0, 5).map((project) => (
              <button
                key={project.path}
                onClick={() => handleOpenRecentProject(project.path)}
                className="w-full px-3 py-2 hover:bg-[#3c3f41] text-left transition-colors group"
              >
                <div className="flex items-start gap-3">
                  <Folder size={16} className="text-[#3592c4] mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-[#bcbec4] truncate">
                      {project.name}
                    </div>
                    <div className="text-xs text-[#6c707e] truncate mt-0.5">
                      {project.path}
                    </div>
                  </div>
                  <div className="text-xs text-[#6c707e] flex-shrink-0">
                    {formatDate(project.lastOpened)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="text-sm text-[#6c707e]">
            暂无最近打开的项目
          </div>
        )}
      </div>
    </div>
  );
}
