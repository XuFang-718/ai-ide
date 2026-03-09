# AI IDE

一个基于 Electron + React + TypeScript 构建的智能代码编辑器，集成了 AI 辅助编程功能。

![AI IDE](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Electron](https://img.shields.io/badge/Electron-28.0.0-47848F.svg)
![React](https://img.shields.io/badge/React-18.2.0-61DAFB.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3.3-3178C6.svg)

## ✨ 特性

- 🎨 **现代化 UI** - 采用 IntelliJ IDEA 2024 配色方案，简洁专业
- 📁 **文件树管理** - 完整的项目文件树，支持展开/折叠
- ✏️ **代码编辑** - 基于 Monaco Editor，提供 VS Code 级别的编辑体验
- 🤖 **AI 辅助** - 集成 AI 功能，支持代码生成、解释、重构、修复
- 💬 **AI 聊天** - 智能对话助手，理解代码上下文
- 🚀 **快速启动** - 记住最近打开的项目，一键快速打开
- 🎯 **跨平台** - 支持 macOS、Windows、Linux
- ⚡ **AI Auto Commit & Push** - 智能 Git 工作流自动化（新功能！）

### 🆕 AI Auto Commit & Push 功能

完整实现的 AI 驱动 Git 自动化工作流：

- ✅ **智能 Git 管理** - 自动状态检查、文件操作、分支管理
- ✅ **AI Commit 消息生成** - 基于文件变更自动生成符合 Conventional Commits 规范的消息
- ✅ **GitHub 集成** - 通过 MCP 协议与 GitHub 无缝集成
- ✅ **实时状态监控** - 13 种事件类型，完整的工作流可观测性
- ✅ **用户确认机制** - Push 前的智能确认对话框
- ✅ **错误处理和回滚** - 完善的错误处理和自动回滚机制
- ✅ **性能优化** - 并行执行，所有性能目标均已达成
- ✅ **158 个测试** - 100% 测试通过率

**演示功能**:
```bash
npx tsx demo-workflow.ts
```

**详细文档**: 查看 [AI Auto Commit & Push 完整实现总结](src/features/ai-auto-commit-push/FINAL_IMPLEMENTATION_SUMMARY.md)

## 📸 截图

### 欢迎页面
启动界面，显示最近打开的项目列表。

### 代码编辑
完整的代码编辑器，支持语法高亮、代码补全。

### AI 助手
智能 AI 助手，帮助你编写更好的代码。

## 🚀 快速开始

### 前置要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装

```bash
# 克隆项目
git clone https://github.com/yourusername/ai-ide.git

# 进入项目目录
cd ai-ide

# 安装依赖
npm install
```

### 开发

```bash
# 启动开发服务器
npm run dev

# 在另一个终端启动 Electron
npm run electron:dev
```

### 构建

```bash
# 构建应用
npm run build

# 打包应用
npm run electron:build
```

## 📚 文档

完整的开发文档位于 `docs/` 目录：

- [开发指南](./docs/DEVELOPMENT_GUIDE.md) - 详细的开发指南
- [架构设计](./docs/ARCHITECTURE.md) - 系统架构说明
- [UI 设计](./docs/IDEA_COLOR_SCHEME.md) - UI 设计规范
- [功能文档](./docs/) - 各功能模块说明

## 🛠️ 技术栈

### 核心技术
- **Electron** - 跨平台桌面应用框架
- **React** - UI 框架
- **TypeScript** - 类型安全的 JavaScript
- **Vite** - 快速的构建工具

### UI 相关
- **Tailwind CSS** - 原子化 CSS 框架
- **Monaco Editor** - VS Code 编辑器核心
- **Lucide React** - 图标库

### 状态管理
- **Zustand** - 轻量级状态管理

## 📁 项目结构

```
ai-ide/
├── electron/              # Electron 主进程
│   ├── main.ts           # 主进程入口
│   └── preload.ts        # 预加载脚本
├── src/                  # React 应用源码
│   ├── components/       # React 组件
│   ├── services/         # 服务层
│   ├── store/            # 状态管理
│   ├── styles/           # 样式文件
│   └── App.tsx           # 应用根组件
├── docs/                 # 文档目录
├── dist/                 # 构建输出（前端）
├── dist-electron/        # 构建输出（Electron）
└── package.json          # 项目配置
```

## 🎨 设计理念

### 配色方案
采用 IntelliJ IDEA 2024 的现代配色：
- 主背景: `#1e1e1e` - 深黑色
- 次级背景: `#2b2b2b` - 灰色
- 强调色: `#2675bf` - IDEA 蓝
- 文本: `#bcbec4` - 浅灰色

### UI 原则
- **极简主义** - 去除不必要的装饰
- **功能优先** - 清晰的层次结构
- **一致性** - 统一的设计语言
- **专业性** - 开发者友好的界面

## 🤝 贡献

欢迎贡献代码！请查看 [贡献指南](./docs/DEVELOPMENT_GUIDE.md#贡献指南)。

### 贡献步骤
1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📝 开发路线图

### v1.0.0 (当前版本)
- [x] 基础编辑器功能
- [x] 文件树管理
- [x] AI 辅助功能
- [x] 项目管理
- [x] IDEA 风格 UI

### v1.1.0 (计划中)
- [ ] 文件树右键菜单
- [ ] 搜索功能
- [ ] 代码片段
- [ ] 多标签页拖拽

### v2.0.0 (未来)
- [ ] 插件系统
- [ ] Git 集成
- [ ] 终端集成
- [ ] 主题系统

## 🐛 问题反馈

如果你发现了 bug 或有功能建议，请创建 [Issue](https://github.com/yourusername/ai-ide/issues)。

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件。

## 🙏 致谢

- [Electron](https://www.electronjs.org/) - 跨平台桌面应用框架
- [React](https://react.dev/) - UI 框架
- [Monaco Editor](https://microsoft.github.io/monaco-editor/) - 代码编辑器
- [Tailwind CSS](https://tailwindcss.com/) - CSS 框架
- [IntelliJ IDEA](https://www.jetbrains.com/idea/) - UI 设计灵感

## 📧 联系方式

- 作者: Your Name
- Email: your.email@example.com
- GitHub: [@yourusername](https://github.com/yourusername)

---

⭐️ 如果这个项目对你有帮助，请给它一个 Star！
