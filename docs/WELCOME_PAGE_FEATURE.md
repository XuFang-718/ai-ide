# 欢迎页面功能说明

## 新增功能

### 1. 启动欢迎页面
- 应用启动时，如果没有打开项目，会显示欢迎页面
- 欢迎页面包含 AI IDE 的 Logo 和介绍

### 2. 打开项目按钮
- 大型渐变色按钮，点击后可以选择文件夹打开项目
- 支持选择任意文件夹作为项目目录

### 3. 最近打开的项目
- 显示最近打开的 5 个项目
- 每个项目显示：
  - 项目名称
  - 完整路径
  - 最后打开时间（今天、昨天、X天前）
- 点击项目卡片可以直接打开该项目
- 项目列表会自动保存到本地存储（使用 zustand persist）

### 4. 功能介绍
- 底部显示三个核心功能：AI 代码生成、智能重构、自动修复

## 技术实现

### 前端
- `src/components/WelcomePage.tsx`: 欢迎页面组件
- `src/store/useStore.ts`: 添加了项目管理状态
  - `currentProject`: 当前打开的项目
  - `recentProjects`: 最近打开的项目列表（最多10个）
  - `openProject()`: 打开项目并更新最近列表
  - `closeProject()`: 关闭项目
- 使用 `zustand/middleware` 的 `persist` 功能持久化最近项目列表

### Electron
- `electron/main.ts`: 添加了 `open-folder` IPC 处理器
  - 支持打开文件夹选择对话框
  - 支持直接打开指定路径的文件夹
  - 验证路径是否存在且为目录
- `electron/preload.ts`: 暴露 `openFolder` API
- `src/global.d.ts`: 添加 TypeScript 类型声明

### 状态管理
- 项目信息保存在 localStorage 中
- 每次打开项目时自动更新最近列表
- 最近列表按时间倒序排列
- 自动限制最多保存 10 个项目

## 使用流程

1. 启动应用 → 显示欢迎页面
2. 点击"打开项目"按钮 → 选择文件夹
3. 项目打开后 → 进入编辑器界面
4. 下次启动 → 可以从"最近的项目"快速打开

## 界面设计

- 深色主题，与整体 IDE 风格一致
- 渐变色按钮和图标，现代化设计
- 卡片式项目列表，悬停效果
- 响应式布局，适配不同屏幕尺寸

## 数据持久化

使用 zustand 的 persist 中间件：
```typescript
persist(
  (set) => ({ /* state */ }),
  {
    name: 'ai-ide-storage',
    partialize: (state) => ({
      recentProjects: state.recentProjects
    })
  }
)
```

只持久化 `recentProjects`，其他状态（如打开的文件）不保存。
