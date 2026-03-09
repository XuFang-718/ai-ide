# 需求文档

## 简介

本文档定义了 Kiro AI IDE 自动化 Git 工作流功能的需求。该功能实现 AI 自动开发 → 自动 commit → 自动 push 的完整自动化工作流，允许 AI 在完成代码开发后自动将变更提交到本地 Git 仓库并推送到 GitHub 远程仓库。

核心价值：
- 减少手动 Git 操作，提升开发效率
- 确保代码变更及时提交和备份
- 提供可追溯的开发历史记录
- 支持自动化 CI/CD 触发

## 术语表

- **Workflow_Orchestrator**: 工作流编排器，负责协调整个自动化工作流的执行
- **Git_Manager**: Git 管理器，封装本地 Git 操作的组件
- **MCP_Client**: MCP 客户端，与 GitHub MCP 服务器通信的组件
- **AI_Commit_Generator**: AI 提交消息生成器，使用 AI 分析代码变更并生成 commit 消息
- **GitHub_MCP_Server**: GitHub MCP 服务器，提供 GitHub API 访问的 MCP 服务
- **Workflow_Config**: 工作流配置，定义工作流行为的配置对象
- **Commit_Message**: 提交消息，描述代码变更的文本
- **Git_Status**: Git 状态，表示 Git 仓库当前状态的对象
- **File_Change**: 文件变更，表示单个文件变更的对象
- **Conventional_Commits**: 约定式提交规范，一种标准化的 commit 消息格式

## 需求

### 需求 1: 自动化工作流执行

**用户故事**: 作为开发者，我希望能够启动一个自动化工作流，以便 AI 完成代码开发后自动提交和推送变更。

#### 验收标准

1. WHEN 用户触发自动化工作流 THEN THE Workflow_Orchestrator SHALL 启动工作流并返回工作流 ID
2. WHEN 工作流执行时 THEN THE Workflow_Orchestrator SHALL 按顺序执行 AI 开发、Git 状态检查、commit 消息生成、Git add、Git commit 和 GitHub push 步骤
3. WHEN 工作流成功完成 THEN THE Workflow_Orchestrator SHALL 返回包含所有步骤结果的 WorkflowResult 对象
4. WHEN 工作流执行失败 THEN THE Workflow_Orchestrator SHALL 记录错误信息并返回失败状态
5. WHERE 配置了 rollbackOnFailure THEN THE Workflow_Orchestrator SHALL 在失败时回滚本地仓库到工作流开始前的状态

### 需求 2: Git 仓库状态管理

**用户故事**: 作为开发者，我希望系统能够准确检测 Git 仓库状态，以便确定是否需要提交变更。

#### 验收标准

1. WHEN 检查 Git 状态时 THEN THE Git_Manager SHALL 返回包含当前分支、已修改文件、新增文件、删除文件和未跟踪文件的 GitStatus 对象
2. WHEN Git 仓库有未提交的变更 THEN THE Git_Manager SHALL 设置 hasChanges 标志为 true
3. WHEN Git 仓库没有任何变更 THEN THE Git_Manager SHALL 设置 hasChanges 标志为 false
4. WHEN 检查的目录不是 Git 仓库 THEN THE Git_Manager SHALL 抛出 GitRepositoryError 异常
5. WHEN 获取 Git 状态时 THEN THE Git_Manager SHALL 计算本地分支与远程分支的领先和落后提交数

### 需求 3: AI 生成 Commit 消息

**用户故事**: 作为开发者，我希望 AI 能够分析代码变更并生成有意义的 commit 消息，以便节省编写 commit 消息的时间。

#### 验收标准

1. WHEN 提供文件变更列表时 THEN THE AI_Commit_Generator SHALL 生成符合 Conventional_Commits 规范的 commit 消息
2. WHEN 生成 commit 消息时 THEN THE AI_Commit_Generator SHALL 分析变更类型并确定合适的 type（feat、fix、docs、style、refactor、test、chore）
3. WHEN 生成的 commit 消息时 THEN THE AI_Commit_Generator SHALL 确保标题行长度不超过 72 字符
4. WHEN AI 服务不可用时 THEN THE AI_Commit_Generator SHALL 使用配置的模板消息或默认消息作为后备
5. WHEN 验证 commit 消息时 THEN THE AI_Commit_Generator SHALL 检查消息是否符合 Conventional_Commits 格式

### 需求 4: 本地 Git 操作

**用户故事**: 作为开发者，我希望系统能够自动执行 Git add 和 commit 操作，以便将代码变更提交到本地仓库。

#### 验收标准

1. WHERE autoCommit 配置为 true WHEN 检测到文件变更时 THEN THE Git_Manager SHALL 将所有变更的文件添加到暂存区
2. WHEN 文件添加到暂存区后 THEN THE Git_Manager SHALL 使用生成的 commit 消息执行 git commit
3. WHEN commit 成功时 THEN THE Git_Manager SHALL 返回包含 commit hash、消息、作者和时间戳的 CommitResult 对象
4. WHEN commit 失败时 THEN THE Git_Manager SHALL 抛出包含详细错误信息的异常
5. WHEN 没有文件变更时 THEN THE Git_Manager SHALL 跳过 commit 操作并返回成功状态

### 需求 5: GitHub 远程推送

**用户故事**: 作为开发者，我希望系统能够自动将本地 commit 推送到 GitHub，以便代码变更及时备份到远程仓库。

#### 验收标准

1. WHERE autoPush 配置为 true WHEN 本地 commit 成功后 THEN THE MCP_Client SHALL 通过 GitHub_MCP_Server 推送变更到 GitHub
2. WHEN 推送到 GitHub 时 THEN THE MCP_Client SHALL 使用配置的仓库名称、分支名称和文件变更列表
3. WHEN 推送成功时 THEN THE MCP_Client SHALL 返回包含 commit URL 和 commit SHA 的 PushResponse 对象
4. WHEN 推送失败时 THEN THE MCP_Client SHALL 执行最多 3 次重试，每次重试间隔呈指数增长
5. IF 所有重试都失败 THEN THE MCP_Client SHALL 抛出 NetworkError 异常并保留本地 commit

### 需求 6: 工作流配置管理

**用户故事**: 作为开发者，我希望能够配置工作流的行为，以便根据不同项目和场景调整自动化程度。

#### 验收标准

1. WHEN 创建工作流配置时 THEN THE Workflow_Config_Manager SHALL 验证所有必需字段（id、name、git.branch、github.owner、github.repo）
2. WHERE autoCommit 配置为 false THEN THE Workflow_Orchestrator SHALL 跳过 Git add 和 commit 步骤
3. WHERE autoPush 配置为 false THEN THE Workflow_Orchestrator SHALL 跳过 GitHub push 步骤
4. WHERE confirmBeforePush 配置为 true THEN THE Workflow_Orchestrator SHALL 在推送前请求用户确认
5. WHEN 配置验证失败时 THEN THE Workflow_Config_Manager SHALL 返回包含所有验证错误的 ValidationResult 对象

### 需求 7: 错误处理和恢复

**用户故事**: 作为开发者，我希望系统能够妥善处理各种错误情况，以便在出现问题时能够恢复或获得清晰的错误提示。

#### 验收标准

1. IF GitHub 访问令牌无效或过期 THEN THE MCP_Client SHALL 抛出 AuthenticationError 异常并提示用户更新令牌
2. IF 网络连接失败 THEN THE MCP_Client SHALL 执行重试逻辑并在所有重试失败后抛出 NetworkError 异常
3. IF 检测到 merge 冲突 THEN THE Workflow_Orchestrator SHALL 停止工作流并提示用户手动解决冲突
4. IF 目录不是 Git 仓库 THEN THE Git_Manager SHALL 抛出 GitRepositoryError 异常并提示用户初始化 Git
5. IF 工作流执行失败且 rollbackOnFailure 为 true THEN THE Workflow_Orchestrator SHALL 回滚本地仓库到工作流开始前的状态

### 需求 8: 工作流生命周期管理

**用户故事**: 作为开发者，我希望能够控制工作流的执行，以便在需要时暂停、恢复或取消工作流。

#### 验收标准

1. WHEN 用户请求暂停工作流时 THEN THE Workflow_Orchestrator SHALL 在当前步骤完成后暂停执行
2. WHEN 用户请求恢复工作流时 THEN THE Workflow_Orchestrator SHALL 从暂停点继续执行剩余步骤
3. WHEN 用户请求取消工作流时 THEN THE Workflow_Orchestrator SHALL 立即停止执行并设置状态为 cancelled
4. WHEN 查询工作流状态时 THEN THE Workflow_Orchestrator SHALL 返回包含当前状态、已完成步骤和执行时间的 WorkflowStatus 对象
5. WHEN 工作流执行时 THEN THE Workflow_Orchestrator SHALL 记录每个步骤的开始时间、结束时间和执行结果

### 需求 9: MCP 协议通信

**用户故事**: 作为开发者，我希望系统能够通过 MCP 协议与 GitHub MCP 服务器通信，以便使用标准化的方式访问 GitHub API。

#### 验收标准

1. WHEN 首次调用 GitHub API 时 THEN THE MCP_Client SHALL 连接到配置的 MCP 服务器
2. WHEN MCP 服务器连接失败时 THEN THE MCP_Client SHALL 抛出 MCPConnectionError 异常并提示用户检查服务器配置
3. WHEN 调用 MCP 工具时 THEN THE MCP_Client SHALL 使用 MCP 协议格式发送请求并解析响应
4. WHEN MCP 连接空闲超过配置的超时时间时 THEN THE MCP_Client SHALL 自动断开连接
5. WHEN 需要多次调用 GitHub API 时 THEN THE MCP_Client SHALL 复用现有连接以提高性能

### 需求 10: 安全和凭据管理

**用户故事**: 作为开发者，我希望系统能够安全地管理 GitHub 访问令牌和其他敏感信息，以便保护我的账户安全。

#### 验收标准

1. WHEN 存储 GitHub 访问令牌时 THEN THE Secure_Credential_Store SHALL 使用系统密钥链加密存储
2. WHEN 记录日志时 THEN THE Workflow_Orchestrator SHALL 确保不记录任何敏感信息（令牌、密码）
3. WHEN 验证文件路径时 THEN THE Git_Manager SHALL 检查路径不包含 ".." 且不以 "/" 开头以防止路径遍历攻击
4. WHEN 清理 commit 消息时 THEN THE AI_Commit_Generator SHALL 移除危险字符（<、>、\x00）
5. WHEN 执行工作流时 THEN THE Workflow_Orchestrator SHALL 记录审计日志包含时间戳、工作流 ID、操作、用户、仓库和结果

### 需求 11: 性能优化

**用户故事**: 作为开发者，我希望工作流能够快速执行，以便不影响开发效率。

#### 验收标准

1. WHEN 启动工作流时 THEN THE Workflow_Orchestrator SHALL 在 500 毫秒内完成初始化
2. WHEN 检查 Git 状态时 THEN THE Git_Manager SHALL 在 200 毫秒内完成（对于小型仓库）
3. WHEN 生成 commit 消息时 THEN THE AI_Commit_Generator SHALL 在 2 秒内完成 AI 调用
4. WHEN 执行完整工作流时 THEN THE Workflow_Orchestrator SHALL 在 10 秒内完成（正常情况下）
5. WHEN 多次调用 MCP 服务时 THEN THE MCP_Client SHALL 复用连接以减少连接开销

### 需求 12: 用户界面集成

**用户故事**: 作为开发者，我希望能够通过 Kiro UI 配置和监控工作流，以便直观地管理自动化流程。

#### 验收标准

1. WHEN 用户打开工作流配置界面时 THEN THE UI SHALL 显示所有可配置选项（autoCommit、autoPush、confirmBeforePush 等）
2. WHEN 工作流执行时 THEN THE UI SHALL 实时显示当前执行步骤和进度
3. WHEN 工作流完成时 THEN THE UI SHALL 显示成功通知包含 commit hash 和 GitHub URL
4. WHEN 工作流失败时 THEN THE UI SHALL 显示错误消息和失败步骤的详细信息
5. WHERE confirmBeforePush 为 true WHEN 准备推送时 THEN THE UI SHALL 显示确认对话框包含将要推送的文件列表和 commit 消息预览
