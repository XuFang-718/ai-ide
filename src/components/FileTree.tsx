import { useState, useEffect } from 'react';
import { ChevronRight, ChevronDown, Folder, FolderOpen, FileText } from 'lucide-react';
import { useStore } from '../store/useStore';

interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  children?: FileNode[];
}

export default function FileTree() {
  const [fileTree, setFileTree] = useState<FileNode[]>([]);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const { currentProject, currentFile } = useStore();

  useEffect(() => {
    if (currentProject) {
      loadFileTree(currentProject.path);
    }
  }, [currentProject]);

  const loadFileTree = async (dirPath: string) => {
    try {
      const tree = await window.electronAPI.readDirectory(dirPath);
      setFileTree(tree);
      // 默认展开根目录
      setExpandedFolders(new Set([dirPath]));
    } catch (error) {
      console.error('Failed to load file tree:', error);
    }
  };

  const toggleFolder = (path: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  const handleFileClick = async (filePath: string) => {
    try {
      const file = await window.electronAPI.readFile(filePath);
      if (file) {
        useStore.getState().addFile(file);
      }
    } catch (error) {
      console.error('Failed to open file:', error);
    }
  };

  const renderNode = (node: FileNode, level: number = 0) => {
    const isExpanded = expandedFolders.has(node.path);
    const isSelected = currentFile?.path === node.path;
    const paddingLeft = level * 12 + 8;

    if (node.type === 'directory') {
      return (
        <div key={node.path}>
          <button
            className={`w-full flex items-center gap-1 px-2 py-1 text-xs transition-colors hover:bg-[#2b2b2b] ${
              isSelected ? 'bg-[#2675bf] text-white' : 'text-[#bcbec4]'
            }`}
            style={{ paddingLeft: `${paddingLeft}px` }}
            onClick={() => toggleFolder(node.path)}
          >
            {isExpanded ? (
              <ChevronDown size={14} className="flex-shrink-0" />
            ) : (
              <ChevronRight size={14} className="flex-shrink-0" />
            )}
            {isExpanded ? (
              <FolderOpen size={14} className="flex-shrink-0 text-[#3592c4]" />
            ) : (
              <Folder size={14} className="flex-shrink-0 text-[#3592c4]" />
            )}
            <span className="truncate">{node.name}</span>
          </button>
          {isExpanded && node.children && (
            <div>
              {node.children.map(child => renderNode(child, level + 1))}
            </div>
          )}
        </div>
      );
    }

    return (
      <button
        key={node.path}
        className={`w-full flex items-center gap-1 px-2 py-1 text-xs transition-colors hover:bg-[#2b2b2b] ${
          isSelected ? 'bg-[#2675bf] text-white' : 'text-[#bcbec4]'
        }`}
        style={{ paddingLeft: `${paddingLeft + 14}px` }}
        onClick={() => handleFileClick(node.path)}
      >
        <FileText size={14} className="flex-shrink-0 text-[#3592c4]" />
        <span className="truncate">{node.name}</span>
      </button>
    );
  };

  if (!currentProject) {
    return (
      <div className="flex items-center justify-center h-32 text-[#6c707e] text-xs">
        <div className="text-center">
          <p>未打开项目</p>
        </div>
      </div>
    );
  }

  if (fileTree.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-[#6c707e] text-xs">
        <div className="text-center">
          <p>加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-1">
      {fileTree.map(node => renderNode(node))}
    </div>
  );
}
