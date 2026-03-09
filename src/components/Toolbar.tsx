import { FolderOpen, Save, MessageSquare, X } from 'lucide-react';
import { useStore } from '../store/useStore';

interface ToolbarProps {
  onToggleChat: () => void;
  isChatOpen: boolean;
}

export default function Toolbar({ onToggleChat, isChatOpen }: ToolbarProps) {
  const { currentFile, files, setCurrentFile, closeFile } = useStore();

  const handleOpenFile = async () => {
    const file = await window.electronAPI.openFile();
    if (file) {
      useStore.getState().addFile(file);
      console.log(`已打开 ${file.name}`);
    }
  };

  const handleSaveFile = async () => {
    if (!currentFile) {
      console.log('没有打开的文件');
      return;
    }

    if (currentFile.path) {
      await window.electronAPI.saveFile(currentFile.path, currentFile.content);
      console.log('文件已保存');
    } else {
      const result = await window.electronAPI.saveFileAs(currentFile.content);
      if (result) {
        console.log(`已保存为 ${result.name}`);
      }
    }
  };

  return (
    <div className="h-10 bg-[#2b2b2b] border-b border-[#2b2b2b] flex items-center px-2 gap-1">
      {/* 左侧操作按钮 */}
      <div className="flex items-center">
        <button 
          className="p-1.5 text-[#6c707e] hover:bg-[#3c3f41] hover:text-white transition-colors"
          onClick={handleOpenFile} 
          title="打开文件"
        >
          <FolderOpen size={16} />
        </button>
        <button 
          className="p-1.5 text-[#6c707e] hover:bg-[#3c3f41] hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          onClick={handleSaveFile} 
          title="保存"
          disabled={!currentFile}
        >
          <Save size={16} />
        </button>
      </div>
      
      {/* 文件标签页 */}
      <div className="flex-1 flex items-center overflow-x-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent">
        {files.map(file => (
          <div
            key={file.id}
            className={`flex items-center gap-2 px-3 py-1.5 cursor-pointer transition-colors group border-r border-[#2b2b2b] ${
              currentFile?.id === file.id
                ? 'bg-[#1e1e1e] text-white'
                : 'text-[#6c707e] hover:bg-[#3c3f41] hover:text-white'
            }`}
            onClick={() => setCurrentFile(file.id)}
          >
            <span className="text-xs truncate max-w-[120px]">{file.name}</span>
            {file.isDirty && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#3592c4] flex-shrink-0" />
            )}
            <button
              className="p-0.5 hover:bg-[#4c5052] opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
              onClick={(e) => {
                e.stopPropagation();
                closeFile(file.id);
              }}
              title="关闭"
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>

      {/* 右侧 AI 按钮 */}
      <div className="flex items-center">
        <button 
          className={`p-1.5 transition-colors ${
            isChatOpen
              ? 'bg-[#2675bf] text-white'
              : 'text-[#6c707e] hover:bg-[#3c3f41] hover:text-white'
          }`}
          onClick={onToggleChat} 
          title="AI 助手"
        >
          <MessageSquare size={16} />
        </button>
      </div>
    </div>
  );
}
