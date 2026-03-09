import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface FileTab {
  id: string;
  name: string;
  path: string;
  content: string;
  language: string;
  isDirty: boolean;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

interface RecentProject {
  path: string;
  name: string;
  lastOpened: number;
}

interface Store {
  files: FileTab[];
  currentFile: FileTab | null;
  messages: Message[];
  sidebarTab: 'files' | 'ai';
  currentProject: { path: string; name: string } | null;
  recentProjects: RecentProject[];
  
  addFile: (file: Omit<FileTab, 'id' | 'isDirty'>) => void;
  setCurrentFile: (id: string) => void;
  updateFileContent: (id: string, content: string) => void;
  closeFile: (id: string) => void;
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void;
  setSidebarTab: (tab: 'files' | 'ai') => void;
  openProject: (project: { path: string; name: string }) => void;
  closeProject: () => void;
}

export const useStore = create<Store>()(
  persist(
    (set) => ({
      files: [],
      currentFile: null,
      messages: [],
      sidebarTab: 'files',
      currentProject: null,
      recentProjects: [],
      
      addFile: (file) => set((state) => {
        const id = Date.now().toString();
        const newFile = { ...file, id, isDirty: false };
        return {
          files: [...state.files, newFile],
          currentFile: newFile
        };
      }),
      
      setCurrentFile: (id) => set((state) => ({
        currentFile: state.files.find(f => f.id === id) || null
      })),
      
      updateFileContent: (id, content) => set((state) => ({
        files: state.files.map(f => 
          f.id === id ? { ...f, content, isDirty: true } : f
        ),
        currentFile: state.currentFile?.id === id 
          ? { ...state.currentFile, content, isDirty: true }
          : state.currentFile
      })),
      
      closeFile: (id) => set((state) => {
        const newFiles = state.files.filter(f => f.id !== id);
        const newCurrent = state.currentFile?.id === id
          ? newFiles[newFiles.length - 1] || null
          : state.currentFile;
        return { files: newFiles, currentFile: newCurrent };
      }),
      
      addMessage: (message) => set((state) => ({
        messages: [...state.messages, {
          ...message,
          id: Date.now().toString(),
          timestamp: Date.now()
        }]
      })),
      
      setSidebarTab: (tab) => set({ sidebarTab: tab }),
      
      openProject: (project) => set((state) => {
        // 更新最近项目列表
        const existingIndex = state.recentProjects.findIndex(p => p.path === project.path);
        let newRecentProjects = [...state.recentProjects];
        
        if (existingIndex >= 0) {
          // 如果已存在，移除旧的
          newRecentProjects.splice(existingIndex, 1);
        }
        
        // 添加到列表开头
        newRecentProjects.unshift({
          ...project,
          lastOpened: Date.now()
        });
        
        // 只保留最近 10 个项目
        newRecentProjects = newRecentProjects.slice(0, 10);
        
        return {
          currentProject: project,
          recentProjects: newRecentProjects
        };
      }),
      
      closeProject: () => set({
        currentProject: null,
        files: [],
        currentFile: null
      })
    }),
    {
      name: 'ai-ide-storage',
      partialize: (state) => ({
        recentProjects: state.recentProjects
      })
    }
  )
);
