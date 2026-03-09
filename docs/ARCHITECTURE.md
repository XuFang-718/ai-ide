# AI IDE 架构设计文档

## 系统架构

### 整体架构
```
┌─────────────────────────────────────────────────────────┐
│                    Electron 主进程                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  窗口管理     │  │  文件系统     │  │  IPC 通信     │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                            ↕ IPC
┌─────────────────────────────────────────────────────────┐
│                   Electron 渲染进程                       │
│  ┌──────────────────────────────────────────────────┐  │
│  │                  React 应用                        │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐  │  │
│  │  │  UI 组件    │  │  状态管理   │  │  服务层     │  │  │
│  │  └────────────┘  └────────────┘  └────────────┘  │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## 模块设计

### 1. Electron 主进程 (electron/main.ts)

#### 职责
- 创建和管理应用窗口
- 处理文件系统操作
- 提供 IPC 通信接口
- 管理应用生命周期

#### 核心功能
```typescript
// 窗口管理
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#1e1e1e',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
}

// 文件操作
ipcMain.handle('open-file', async () => {...});
ipcMain.handle('save-file', async (_, { path, content }) => {...});
ipcMain.handle('read-directory', async (_, dirPath) => {...});
```

### 2. 预加载脚本 (electron/preload.ts)

#### 职责
- 安全地暴露 Electron API 给渲染进程
- 作为主进程和渲染进程的桥梁

#### API 设计
```typescript
contextBridge.exposeInMainWorld('electronAPI', {
  // 文件操作
  openFile: () => ipcRenderer.invoke('open-file'),
  saveFile: (path, content) => ipcRenderer.invoke('save-file', { path, content }),
  saveFileAs: (content) => ipcRenderer.invoke('save-file-as', content),
  
  // 文件夹操作
  openFolder: (folderPath) => ipcRenderer.invoke('open-folder', folderPath),
  readDirectory: (dirPath) => ipcRenderer.invoke('read-directory', dirPath),
  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath)
});
```

### 3. React 应用 (src/)

#### 3.1 应用入口 (App.tsx)
```typescript
function App() {
  const { currentProject } = useStore();
  
  // 路由逻辑
  if (!currentProject) {
    return <WelcomePage />;
  }
  
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1">
        <Toolbar />
        <Editor />
      </div>
      {isChatOpen && <AIChat />}
    </div>
  );
}
```

#### 3.2 组件层次
```
App
├── WelcomePage (未打开项目时)
└── 主界面 (已打开项目时)
    ├── Sidebar
    │   ├── FileTree (文件树)
    │   └── AIFeatures (AI 功能)
    ├── Toolbar (工具栏)
    ├── Editor (Monaco 编辑器)
    └── AIChat (AI 聊天面板)
```

### 4. 状态管理 (store/useStore.ts)

#### 状态结构
```typescript
interface Store {
  // 文件状态
  files: FileTab[];              // 打开的文件列表
  currentFile: FileTab | null;   // 当前编辑的文件
  
  // 项目状态
  currentProject: Project | null;     // 当前项目
  recentProjects: RecentProject[];    // 最近项目列表
  
  // AI 状态
  messages: Message[];           // 聊天消息
  
  // UI 状态
  sidebarTab: 'files' | 'ai';   // 侧边栏标签
}
```

#### 数据流
```
用户操作 → Action → Store 更新 → 组件重新渲染
```

### 5. 服务层 (services/)

#### AI 服务 (aiService.ts)
```typescript
// AI 功能接口
export async function chatWithAI(message: string, context?: FileContext): Promise<string>
export async function generateCode(prompt: string, language: string): Promise<string>
export async function explainCode(code: string): Promise<string>
export async function refactorCode(code: string): Promise<string>
export async function fixCode(code: string): Promise<string>
export async function generateTests(code: string, language: string): Promise<string>
```

## 数据流设计

### 1. 文件操作流程
```
用户点击"打开文件"
  ↓
Toolbar 组件调用 window.electronAPI.openFile()
  ↓
主进程显示文件选择对话框
  ↓
读取文件内容并返回
  ↓
渲染进程调用 useStore.addFile()
  ↓
Store 更新 files 和 currentFile
  ↓
Editor 组件重新渲染显示文件内容
```

### 2. 项目打开流程
```
用户点击"打开项目"
  ↓
WelcomePage 调用 window.electronAPI.openFolder()
  ↓
主进程显示文件夹选择对话框
  ↓
返回项目路径
  ↓
调用 useStore.openProject()
  ↓
Store 更新 currentProject 和 recentProjects
  ↓
App 组件切换到主界面
  ↓
FileTree 调用 window.electronAPI.readDirectory()
  ↓
主进程递归读取目录结构
  ↓
FileTree 渲染文件树
```

### 3. AI 聊天流程
```
用户输入消息
  ↓
AIChat 组件调用 useStore.addMessage()
  ↓
调用 aiService.chatWithAI()
  ↓
发送 HTTP 请求到 AI API
  ↓
接收 AI 响应
  ↓
调用 useStore.addMessage() 添加 AI 回复
  ↓
AIChat 组件更新显示
```

## 安全架构

### 1. 进程隔离
- 主进程和渲染进程完全隔离
- 通过 IPC 通信
- 渲染进程无法直接访问 Node.js API

### 2. Context Isolation
```typescript
webPreferences: {
  contextIsolation: true,    // 启用上下文隔离
  nodeIntegration: false,    // 禁用 Node 集成
  preload: path.join(__dirname, 'preload.js')
}
```

### 3. API 白名单
- 只暴露必要的 API
- 所有 API 都经过 preload 脚本
- 验证所有输入参数

## 性能优化

### 1. 组件优化
- 使用 React.memo 避免不必要的重渲染
- 使用 useMemo 缓存计算结果
- 使用 useCallback 缓存回调函数

### 2. 文件树优化
- 限制递归深度（默认 3 层）
- 过滤不必要的文件和文件夹
- 懒加载子目录（未来实现）

### 3. Monaco Editor 优化
- 按需加载语言支持
- 使用 Web Worker 进行语法高亮
- 限制最大文件大小

### 4. 状态管理优化
- 使用 Zustand 的 persist 中间件持久化数据
- 只持久化必要的状态（如最近项目）
- 避免在 Store 中存储大量数据

## 扩展性设计

### 1. 插件系统（未来）
```typescript
interface Plugin {
  name: string;
  version: string;
  activate: (context: PluginContext) => void;
  deactivate: () => void;
}
```

### 2. 主题系统（未来）
```typescript
interface Theme {
  name: string;
  colors: ColorScheme;
  apply: () => void;
}
```

### 3. 语言支持扩展
- 通过 Monaco Editor 的语言注册机制
- 支持自定义语法高亮
- 支持自定义代码补全

## 错误处理

### 1. 主进程错误
```typescript
try {
  const content = await fs.readFile(filePath, 'utf-8');
  return content;
} catch (error) {
  console.error('Error reading file:', error);
  return null;
}
```

### 2. 渲染进程错误
```typescript
try {
  const file = await window.electronAPI.openFile();
  if (file) {
    useStore.getState().addFile(file);
  }
} catch (error) {
  console.error('Failed to open file:', error);
  alert('打开文件失败');
}
```

### 3. AI 服务错误
```typescript
try {
  const response = await chatWithAI(message, context);
  addMessage({ role: 'assistant', content: response });
} catch (error) {
  console.error('AI 响应失败');
  addMessage({ 
    role: 'assistant', 
    content: '抱歉，我遇到了一些问题。请稍后再试。' 
  });
}
```

## 测试策略

### 1. 单元测试
- 测试纯函数和工具函数
- 测试 Store 的 actions
- 测试组件的渲染逻辑

### 2. 集成测试
- 测试 IPC 通信
- 测试文件操作流程
- 测试 AI 服务集成

### 3. E2E 测试
- 测试完整的用户流程
- 使用 Spectron 或 Playwright

## 部署架构

### 1. 开发环境
```
Vite Dev Server (http://localhost:5173)
  ↓
Electron 加载开发服务器
  ↓
热更新支持
```

### 2. 生产环境
```
构建前端 (npm run build)
  ↓
构建 Electron (tsc -p tsconfig.node.json)
  ↓
打包应用 (electron-builder)
  ↓
生成安装包 (.dmg, .exe, .AppImage)
```

## 未来规划

### 短期目标
- [ ] 完善文件树功能（右键菜单、拖拽）
- [ ] 添加搜索功能
- [ ] 优化 AI 响应速度
- [ ] 添加代码片段功能

### 中期目标
- [ ] 插件系统
- [ ] 主题系统
- [ ] Git 集成
- [ ] 终端集成

### 长期目标
- [ ] 多人协作
- [ ] 云同步
- [ ] 移动端支持
- [ ] Web 版本
