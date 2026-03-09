# AI IDE 开发指南

## 项目概述

AI IDE 是一个基于 Electron + React + TypeScript 构建的智能代码编辑器，集成了 AI 辅助编程功能。

## 技术栈

### 核心技术
- **Electron**: 28.0.0 - 跨平台桌面应用框架
- **React**: 18.2.0 - UI 框架
- **TypeScript**: 5.3.3 - 类型安全的 JavaScript
- **Vite**: 5.0.8 - 快速的构建工具

### UI 相关
- **Tailwind CSS**: 3.4.0 - 原子化 CSS 框架
- **Monaco Editor**: 4.6.0 - VS Code 编辑器核心
- **Lucide React**: 0.294.0 - 图标库

### 状态管理
- **Zustand**: 4.4.7 - 轻量级状态管理
- **Zustand Middleware**: persist - 数据持久化

### 其他工具
- **Axios**: 1.6.2 - HTTP 客户端
- **Better SQLite3**: 9.2.2 - 本地数据库（可选）

## 项目结构

```
ai-ide/
├── electron/              # Electron 主进程
│   ├── main.ts           # 主进程入口
│   └── preload.ts        # 预加载脚本
├── src/                  # React 应用源码
│   ├── components/       # React 组件
│   │   ├── AIChat.tsx    # AI 聊天面板
│   │   ├── AIFeatures.tsx # AI 功能列表
│   │   ├── Editor.tsx    # 代码编辑器
│   │   ├── FileTree.tsx  # 文件树
│   │   ├── Sidebar.tsx   # 侧边栏
│   │   ├── Toolbar.tsx   # 工具栏
│   │   └── WelcomePage.tsx # 欢迎页面
│   ├── services/         # 服务层
│   │   └── aiService.ts  # AI 服务
│   ├── store/            # 状态管理
│   │   └── useStore.ts   # Zustand store
│   ├── styles/           # 样式文件
│   │   └── index.css     # 全局样式
│   ├── App.tsx           # 应用根组件
│   ├── main.tsx          # React 入口
│   └── global.d.ts       # TypeScript 类型声明
├── docs/                 # 文档目录
├── dist/                 # 构建输出（前端）
├── dist-electron/        # 构建输出（Electron）
├── package.json          # 项目配置
├── tsconfig.json         # TypeScript 配置
├── tailwind.config.js    # Tailwind 配置
└── vite.config.ts        # Vite 配置
```

## 开发环境设置

### 前置要求
- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
# 启动 Vite 开发服务器
npm run dev

# 在另一个终端启动 Electron
npm run electron:dev
```

### 构建生产版本
```bash
# 构建前端和 Electron
npm run build

# 打包应用
npm run electron:build
```

## 代码规范

### TypeScript 规范
- 使用严格模式
- 所有函数必须有类型注解
- 避免使用 `any` 类型
- 使用接口定义数据结构

### React 规范
- 使用函数组件和 Hooks
- 组件名使用 PascalCase
- Props 接口以组件名 + Props 命名
- 使用 TypeScript 定义 Props 类型

### 样式规范
- 使用 Tailwind CSS 原子类
- 自定义颜色使用 `bg-[#hex]` 格式
- 遵循 IDEA 2024 配色方案
- 避免内联样式

### 文件命名
- 组件文件: PascalCase.tsx
- 工具文件: camelCase.ts
- 样式文件: kebab-case.css

## 配色方案

### IDEA 2024 主题色
```css
/* 背景色 */
--bg-primary: #1e1e1e;      /* 主背景 */
--bg-secondary: #2b2b2b;    /* 次级背景 */
--bg-tertiary: #3c3f41;     /* 三级背景 */

/* 文本色 */
--text-primary: #bcbec4;    /* 主文本 */
--text-secondary: #6c707e;  /* 次要文本 */

/* 强调色 */
--accent-blue: #2675bf;     /* 主强调色 */
--accent-icon: #3592c4;     /* 图标色 */

/* 边框色 */
--border: #2b2b2b;          /* 边框 */
```

## 状态管理

### Zustand Store 结构
```typescript
interface Store {
  // 文件管理
  files: FileTab[];
  currentFile: FileTab | null;
  
  // 项目管理
  currentProject: { path: string; name: string } | null;
  recentProjects: RecentProject[];
  
  // AI 聊天
  messages: Message[];
  
  // UI 状态
  sidebarTab: 'files' | 'ai';
  
  // 操作方法
  addFile: (file) => void;
  setCurrentFile: (id) => void;
  updateFileContent: (id, content) => void;
  closeFile: (id) => void;
  openProject: (project) => void;
  closeProject: () => void;
  addMessage: (message) => void;
  setSidebarTab: (tab) => void;
}
```

## Electron IPC 通信

### 主进程 API
```typescript
// 文件操作
ipcMain.handle('open-file', async () => {...});
ipcMain.handle('save-file', async (_, { path, content }) => {...});
ipcMain.handle('save-file-as', async (_, content) => {...});

// 文件夹操作
ipcMain.handle('open-folder', async (_, folderPath) => {...});
ipcMain.handle('read-directory', async (_, dirPath) => {...});
ipcMain.handle('read-file', async (_, filePath) => {...});
```

### 渲染进程调用
```typescript
// 通过 window.electronAPI 调用
const file = await window.electronAPI.openFile();
const tree = await window.electronAPI.readDirectory(path);
```

## 组件开发指南

### 创建新组件
1. 在 `src/components/` 创建组件文件
2. 定义 Props 接口
3. 实现组件逻辑
4. 添加 TypeScript 类型
5. 使用 Tailwind CSS 样式

### 组件模板
```typescript
import { useState } from 'react';

interface MyComponentProps {
  title: string;
  onAction: () => void;
}

export default function MyComponent({ title, onAction }: MyComponentProps) {
  const [state, setState] = useState('');

  return (
    <div className="p-4 bg-[#1e1e1e]">
      <h2 className="text-[#bcbec4]">{title}</h2>
      <button 
        onClick={onAction}
        className="px-4 py-2 bg-[#2675bf] text-white hover:bg-[#3082c5]"
      >
        Action
      </button>
    </div>
  );
}
```

## 调试技巧

### 开发者工具
- 主进程日志: 查看终端输出
- 渲染进程: Cmd+Option+I (Mac) / Ctrl+Shift+I (Windows)

### 常见问题
1. **热更新不生效**: 重启 Vite 开发服务器
2. **Electron 窗口空白**: 检查控制台错误
3. **IPC 通信失败**: 检查 preload.ts 是否正确暴露 API
4. **样式不生效**: 检查 Tailwind 配置和类名

## 测试

### 运行测试
```bash
npm test
```

### 测试覆盖率
```bash
npm run test:coverage
```

## 性能优化

### 建议
1. 使用 React.memo 优化组件渲染
2. 使用 useMemo 和 useCallback 缓存计算结果
3. 文件树使用虚拟滚动（大型项目）
4. Monaco Editor 按需加载语言支持
5. 图片和资源使用懒加载

## 安全注意事项

1. **永远不要禁用 contextIsolation**
2. **不要在渲染进程中使用 nodeIntegration**
3. **通过 preload 脚本暴露有限的 API**
4. **验证所有用户输入**
5. **使用 Content Security Policy**

## 发布流程

### 版本号管理
遵循语义化版本 (Semantic Versioning):
- MAJOR: 不兼容的 API 变更
- MINOR: 向后兼容的功能新增
- PATCH: 向后兼容的问题修正

### 发布步骤
1. 更新版本号: `npm version [major|minor|patch]`
2. 构建应用: `npm run build`
3. 打包应用: `npm run electron:build`
4. 测试打包后的应用
5. 创建 Git tag
6. 推送到仓库
7. 发布 Release

## 贡献指南

### 提交代码
1. Fork 项目
2. 创建功能分支: `git checkout -b feature/amazing-feature`
3. 提交更改: `git commit -m 'Add amazing feature'`
4. 推送分支: `git push origin feature/amazing-feature`
5. 创建 Pull Request

### Commit 规范
```
<type>(<scope>): <subject>

<body>

<footer>
```

类型 (type):
- feat: 新功能
- fix: 修复 bug
- docs: 文档更新
- style: 代码格式调整
- refactor: 重构
- test: 测试相关
- chore: 构建/工具相关

## 资源链接

- [Electron 文档](https://www.electronjs.org/docs)
- [React 文档](https://react.dev/)
- [TypeScript 文档](https://www.typescriptlang.org/docs/)
- [Tailwind CSS 文档](https://tailwindcss.com/docs)
- [Monaco Editor 文档](https://microsoft.github.io/monaco-editor/)
- [Zustand 文档](https://docs.pmnd.rs/zustand)

## 许可证

MIT License - 详见 LICENSE 文件
