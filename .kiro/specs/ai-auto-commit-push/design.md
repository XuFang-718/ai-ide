# 设计文档: AI 自动化 Git 工作流

## 概述

实现 Kiro AI IDE 与 GitHub MCP 服务器的集成，提供 AI 自动开发 → 自动 commit → 自动 push 的完整自动化工作流。该功能允许 AI 在完成代码开发后，自动将变更提交到本地 Git 仓库并推送到 GitHub 远程仓库，实现端到端的自动化开发流程。

核心价值：
- 减少手动 Git 操作，提升开发效率
- 确保代码变更及时提交和备份
- 提供可追溯的开发历史记录
- 支持自动化 CI/CD 触发

## 系统架构

### 整体架构图

```mermaid
graph TB
    subgraph "Kiro AI IDE"
        AI[AI 开发引擎]
        WF[工作流编排器]
        GM[Git 管理器]
        UI[用户界面]
    end
    
    subgraph "MCP 层"
        MCP[MCP 客户端]
        GH_MCP[GitHub MCP 服务器]
    end
    
    subgraph "外部系统"
        LOCAL_GIT[本地 Git 仓库]
        GITHUB[GitHub 远程仓库]
    end
    
    UI -->|触发工作流| WF
    AI -->|代码变更| WF
    WF -->|Git 操作| GM
    GM -->|commit| LOCAL_GIT
    WF -->|GitHub API| MCP
    MCP -->|MCP 协议| GH_MCP
    GH_MCP -->|push| GITHUB
    LOCAL_GIT -.->|同步| GITHUB
```


### 主要工作流序列图

```mermaid
sequenceDiagram
    participant User as 用户
    participant UI as Kiro UI
    participant WF as 工作流编排器
    participant AI as AI 引擎
    participant GM as Git 管理器
    participant MCP as MCP 客户端
    participant GH as GitHub MCP
    participant Repo as GitHub 仓库
    
    User->>UI: 触发 AI 开发任务
    UI->>WF: 启动自动化工作流
    WF->>AI: 执行代码开发
    AI->>AI: 生成/修改代码
    AI-->>WF: 返回代码变更
    
    WF->>GM: 检查 Git 状态
    GM->>GM: git status
    GM-->>WF: 返回变更文件列表
    
    WF->>AI: 生成 commit 消息
    AI-->>WF: 返回 commit 消息
    
    WF->>GM: 执行 git add
    GM->>GM: git add .
    WF->>GM: 执行 git commit
    GM->>GM: git commit -m "message"
    GM-->>WF: commit 成功
    
    WF->>MCP: 请求 push 到 GitHub
    MCP->>GH: push_files(repo, branch, files)
    GH->>Repo: 推送变更
    Repo-->>GH: 推送成功
    GH-->>MCP: 返回结果
    MCP-->>WF: push 成功
    
    WF-->>UI: 工作流完成
    UI-->>User: 显示成功通知
```

## 组件和接口

### 组件 1: 工作流编排器 (WorkflowOrchestrator)

**目的**: 协调整个自动化工作流的执行，管理各个步骤的顺序和错误处理

**接口**:
```typescript
interface WorkflowOrchestrator {
  // 启动自动化工作流
  startAutoWorkflow(config: WorkflowConfig): Promise<WorkflowResult>
  
  // 暂停工作流
  pauseWorkflow(workflowId: string): Promise<void>
  
  // 恢复工作流
  resumeWorkflow(workflowId: string): Promise<void>
  
  // 取消工作流
  cancelWorkflow(workflowId: string): Promise<void>
  
  // 获取工作流状态
  getWorkflowStatus(workflowId: string): WorkflowStatus
}
```

**职责**:
- 管理工作流生命周期（启动、暂停、恢复、取消）
- 协调 AI 开发、Git 操作、GitHub 推送的执行顺序
- 处理工作流中的错误和异常
- 提供工作流状态查询和监控
- 记录工作流执行日志


### 组件 2: Git 管理器 (GitManager)

**目的**: 封装本地 Git 操作，提供统一的 Git 命令接口

**接口**:
```typescript
interface GitManager {
  // 检查 Git 仓库状态
  getStatus(repoPath: string): Promise<GitStatus>
  
  // 添加文件到暂存区
  addFiles(repoPath: string, files: string[]): Promise<void>
  
  // 提交变更
  commit(repoPath: string, message: string, options?: CommitOptions): Promise<CommitResult>
  
  // 推送到远程仓库
  push(repoPath: string, remote: string, branch: string): Promise<PushResult>
  
  // 获取当前分支
  getCurrentBranch(repoPath: string): Promise<string>
  
  // 检查是否是 Git 仓库
  isGitRepository(path: string): Promise<boolean>
}
```

**职责**:
- 执行本地 Git 命令（status, add, commit, push）
- 验证 Git 仓库状态
- 处理 Git 操作错误
- 提供 Git 配置管理
- 支持多仓库管理

### 组件 3: MCP 客户端 (MCPClient)

**目的**: 与 GitHub MCP 服务器通信，执行 GitHub API 操作

**接口**:
```typescript
interface MCPClient {
  // 连接到 MCP 服务器
  connect(serverConfig: MCPServerConfig): Promise<void>
  
  // 断开连接
  disconnect(): Promise<void>
  
  // 调用 MCP 工具
  callTool(toolName: string, params: Record<string, any>): Promise<any>
  
  // 推送文件到 GitHub
  pushFiles(repo: string, branch: string, files: FileChange[]): Promise<PushResponse>
  
  // 创建 Pull Request
  createPullRequest(repo: string, params: PRParams): Promise<PullRequest>
  
  // 获取仓库信息
  getRepository(owner: string, repo: string): Promise<Repository>
}
```

**职责**:
- 管理与 GitHub MCP 服务器的连接
- 封装 GitHub API 调用
- 处理 MCP 协议通信
- 管理 GitHub 认证令牌
- 处理 API 限流和重试


### 组件 4: AI 提交消息生成器 (AICommitMessageGenerator)

**目的**: 使用 AI 分析代码变更并生成有意义的 commit 消息

**接口**:
```typescript
interface AICommitMessageGenerator {
  // 生成 commit 消息
  generateCommitMessage(changes: FileChange[]): Promise<string>
  
  // 生成详细的 commit 消息（包含 body）
  generateDetailedCommitMessage(changes: FileChange[]): Promise<CommitMessage>
  
  // 验证 commit 消息格式
  validateCommitMessage(message: string): ValidationResult
}
```

**职责**:
- 分析代码变更内容
- 生成符合规范的 commit 消息
- 支持自定义 commit 消息模板
- 遵循 Conventional Commits 规范
- 提供多语言支持

### 组件 5: 工作流配置管理器 (WorkflowConfigManager)

**目的**: 管理工作流配置和用户偏好设置

**接口**:
```typescript
interface WorkflowConfigManager {
  // 获取工作流配置
  getConfig(): WorkflowConfig
  
  // 更新工作流配置
  updateConfig(config: Partial<WorkflowConfig>): Promise<void>
  
  // 重置为默认配置
  resetToDefault(): Promise<void>
  
  // 验证配置
  validateConfig(config: WorkflowConfig): ValidationResult
}
```

**职责**:
- 存储和读取工作流配置
- 管理用户偏好设置
- 提供配置验证
- 支持配置导入导出
- 管理多环境配置

## 数据模型

### 模型 1: WorkflowConfig

```typescript
interface WorkflowConfig {
  // 工作流 ID
  id: string
  
  // 工作流名称
  name: string
  
  // 是否启用自动 commit
  autoCommit: boolean
  
  // 是否启用自动 push
  autoPush: boolean
  
  // Git 配置
  git: {
    // 默认远程仓库名称
    remote: string
    
    // 默认分支
    branch: string
    
    // commit 消息模板
    commitMessageTemplate?: string
    
    // 是否使用 AI 生成 commit 消息
    useAICommitMessage: boolean
  }
  
  // GitHub 配置
  github: {
    // GitHub 用户名
    owner: string
    
    // 仓库名称
    repo: string
    
    // 访问令牌
    token?: string
  }
  
  // MCP 配置
  mcp: {
    // MCP 服务器地址
    serverUrl: string
    
    // 连接超时时间（毫秒）
    timeout: number
  }
  
  // 工作流选项
  options: {
    // 是否在 push 前确认
    confirmBeforePush: boolean
    
    // 是否创建 Pull Request
    createPullRequest: boolean
    
    // 失败时是否回滚
    rollbackOnFailure: boolean
  }
}
```

**验证规则**:
- `id` 必须是唯一的 UUID
- `name` 不能为空
- `git.remote` 默认为 "origin"
- `git.branch` 不能为空
- `github.owner` 和 `github.repo` 必须有效
- `mcp.timeout` 必须大于 0


### 模型 2: WorkflowResult

```typescript
interface WorkflowResult {
  // 工作流 ID
  workflowId: string
  
  // 执行状态
  status: 'success' | 'failed' | 'cancelled' | 'partial'
  
  // 开始时间
  startTime: Date
  
  // 结束时间
  endTime: Date
  
  // 执行步骤结果
  steps: StepResult[]
  
  // 错误信息（如果失败）
  error?: Error
  
  // 生成的 commit 信息
  commit?: {
    hash: string
    message: string
    author: string
    timestamp: Date
  }
  
  // Push 结果
  push?: {
    remote: string
    branch: string
    url: string
  }
}

interface StepResult {
  // 步骤名称
  name: string
  
  // 步骤状态
  status: 'pending' | 'running' | 'success' | 'failed' | 'skipped'
  
  // 开始时间
  startTime: Date
  
  // 结束时间
  endTime?: Date
  
  // 步骤输出
  output?: any
  
  // 错误信息
  error?: Error
}
```

### 模型 3: GitStatus

```typescript
interface GitStatus {
  // 当前分支
  currentBranch: string
  
  // 是否有未提交的变更
  hasChanges: boolean
  
  // 已修改的文件
  modified: string[]
  
  // 新增的文件
  added: string[]
  
  // 删除的文件
  deleted: string[]
  
  // 未跟踪的文件
  untracked: string[]
  
  // 暂存区文件
  staged: string[]
  
  // 是否领先远程分支
  ahead: number
  
  // 是否落后远程分支
  behind: number
}
```

### 模型 4: FileChange

```typescript
interface FileChange {
  // 文件路径
  path: string
  
  // 变更类型
  type: 'added' | 'modified' | 'deleted' | 'renamed'
  
  // 文件内容（新增或修改时）
  content?: string
  
  // 旧文件路径（重命名时）
  oldPath?: string
  
  // 变更摘要
  summary?: string
  
  // 变更行数
  additions?: number
  deletions?: number
}
```


## 算法伪代码

### 主工作流算法

```pascal
ALGORITHM executeAutoWorkflow(config)
INPUT: config of type WorkflowConfig
OUTPUT: result of type WorkflowResult

BEGIN
  // 前置条件验证
  ASSERT config IS NOT NULL
  ASSERT config.git.branch IS NOT EMPTY
  ASSERT isGitRepository(config.projectPath) = TRUE
  
  // 初始化工作流结果
  result ← createWorkflowResult(config.id)
  result.startTime ← getCurrentTime()
  result.status ← 'running'
  
  TRY
    // 步骤 1: AI 开发代码
    step1 ← executeStep('AI Development')
    aiChanges ← aiEngine.developCode(config.task)
    step1.status ← 'success'
    step1.output ← aiChanges
    result.steps.add(step1)
    
    // 步骤 2: 检查 Git 状态
    step2 ← executeStep('Check Git Status')
    gitStatus ← gitManager.getStatus(config.projectPath)
    
    IF gitStatus.hasChanges = FALSE THEN
      step2.status ← 'skipped'
      result.status ← 'success'
      RETURN result
    END IF
    
    step2.status ← 'success'
    step2.output ← gitStatus
    result.steps.add(step2)
    
    // 步骤 3: 生成 commit 消息
    step3 ← executeStep('Generate Commit Message')
    
    IF config.git.useAICommitMessage = TRUE THEN
      commitMessage ← aiCommitGenerator.generateCommitMessage(gitStatus.modified)
    ELSE
      commitMessage ← config.git.commitMessageTemplate
    END IF
    
    step3.status ← 'success'
    step3.output ← commitMessage
    result.steps.add(step3)
    
    // 步骤 4: Git add
    IF config.autoCommit = TRUE THEN
      step4 ← executeStep('Git Add')
      gitManager.addFiles(config.projectPath, gitStatus.modified)
      step4.status ← 'success'
      result.steps.add(step4)
      
      // 步骤 5: Git commit
      step5 ← executeStep('Git Commit')
      commitResult ← gitManager.commit(config.projectPath, commitMessage)
      step5.status ← 'success'
      step5.output ← commitResult
      result.steps.add(step5)
      result.commit ← commitResult
    END IF
    
    // 步骤 6: Push 到 GitHub
    IF config.autoPush = TRUE THEN
      // 确认检查
      IF config.options.confirmBeforePush = TRUE THEN
        confirmed ← askUserConfirmation()
        IF confirmed = FALSE THEN
          result.status ← 'cancelled'
          RETURN result
        END IF
      END IF
      
      step6 ← executeStep('Push to GitHub')
      pushResult ← mcpClient.pushFiles(
        config.github.repo,
        config.git.branch,
        gitStatus.modified
      )
      step6.status ← 'success'
      step6.output ← pushResult
      result.steps.add(step6)
      result.push ← pushResult
    END IF
    
    // 工作流成功完成
    result.status ← 'success'
    result.endTime ← getCurrentTime()
    
  CATCH error
    // 错误处理
    result.status ← 'failed'
    result.error ← error
    result.endTime ← getCurrentTime()
    
    // 回滚逻辑
    IF config.options.rollbackOnFailure = TRUE THEN
      rollbackWorkflow(result)
    END IF
  END TRY
  
  RETURN result
END
```

**前置条件**:
- config 不为空且已验证
- 项目路径是有效的 Git 仓库
- Git 和 MCP 客户端已正确初始化
- 必要的认证凭据已配置

**后置条件**:
- 返回完整的工作流结果对象
- 如果成功，代码已提交并推送到 GitHub
- 所有步骤状态已记录
- 错误情况下，已执行回滚（如果配置）

**循环不变式**: 
- result.steps 中的所有步骤按执行顺序排列
- 每个步骤的状态准确反映其执行结果


### AI Commit 消息生成算法

```pascal
ALGORITHM generateCommitMessage(changes)
INPUT: changes of type FileChange[]
OUTPUT: message of type string

BEGIN
  ASSERT changes IS NOT NULL
  ASSERT changes.length > 0
  
  // 分析变更类型
  changeTypes ← analyzeChangeTypes(changes)
  
  // 确定主要变更类型
  primaryType ← determinePrimaryType(changeTypes)
  
  // 生成变更摘要
  summary ← ""
  
  FOR each change IN changes DO
    fileSummary ← analyzeFileDiff(change)
    summary ← summary + fileSummary + "\n"
  END FOR
  
  // 使用 AI 生成 commit 消息
  prompt ← buildPrompt(primaryType, summary, changes)
  aiResponse ← callAIService(prompt)
  
  // 格式化为 Conventional Commits 格式
  commitMessage ← formatConventionalCommit(
    type: primaryType,
    scope: extractScope(changes),
    description: aiResponse.description,
    body: aiResponse.body
  )
  
  // 验证消息格式
  ASSERT validateCommitMessage(commitMessage) = TRUE
  
  RETURN commitMessage
END
```

**前置条件**:
- changes 数组不为空
- 每个 FileChange 对象包含有效的文件路径和变更类型
- AI 服务可用且已认证

**后置条件**:
- 返回符合 Conventional Commits 规范的 commit 消息
- 消息长度不超过 72 字符（标题行）
- 消息准确描述代码变更内容

### Git 状态检查算法

```pascal
ALGORITHM getGitStatus(repoPath)
INPUT: repoPath of type string
OUTPUT: status of type GitStatus

BEGIN
  ASSERT repoPath IS NOT EMPTY
  ASSERT directoryExists(repoPath) = TRUE
  
  // 检查是否是 Git 仓库
  IF isGitRepository(repoPath) = FALSE THEN
    THROW Error("Not a git repository")
  END IF
  
  // 初始化状态对象
  status ← createGitStatus()
  
  // 获取当前分支
  status.currentBranch ← executeGitCommand("git branch --show-current")
  
  // 获取工作区状态
  statusOutput ← executeGitCommand("git status --porcelain")
  
  // 解析状态输出
  FOR each line IN statusOutput.split("\n") DO
    IF line IS EMPTY THEN
      CONTINUE
    END IF
    
    statusCode ← line.substring(0, 2)
    filePath ← line.substring(3)
    
    // 根据状态码分类文件
    IF statusCode = " M" OR statusCode = "M " THEN
      status.modified.add(filePath)
    ELSE IF statusCode = "A " THEN
      status.added.add(filePath)
    ELSE IF statusCode = " D" OR statusCode = "D " THEN
      status.deleted.add(filePath)
    ELSE IF statusCode = "??" THEN
      status.untracked.add(filePath)
    END IF
  END FOR
  
  // 检查是否有变更
  status.hasChanges ← (
    status.modified.length > 0 OR
    status.added.length > 0 OR
    status.deleted.length > 0 OR
    status.untracked.length > 0
  )
  
  // 获取与远程分支的差异
  revListOutput ← executeGitCommand(
    "git rev-list --left-right --count origin/" + status.currentBranch + "..." + status.currentBranch
  )
  
  IF revListOutput IS NOT EMPTY THEN
    parts ← revListOutput.split("\t")
    status.behind ← parseInt(parts[0])
    status.ahead ← parseInt(parts[1])
  END IF
  
  RETURN status
END
```

**前置条件**:
- repoPath 是有效的目录路径
- 目录是 Git 仓库
- Git 命令行工具可用

**后置条件**:
- 返回完整的 Git 状态信息
- 所有文件变更已正确分类
- 与远程分支的差异已计算


### MCP Push 操作算法

```pascal
ALGORITHM pushToGitHub(repo, branch, files)
INPUT: repo of type string, branch of type string, files of type FileChange[]
OUTPUT: result of type PushResponse

BEGIN
  ASSERT repo IS NOT EMPTY
  ASSERT branch IS NOT EMPTY
  ASSERT files.length > 0
  
  // 连接到 MCP 服务器
  IF mcpClient.isConnected() = FALSE THEN
    mcpClient.connect(mcpConfig)
  END IF
  
  // 准备文件数据
  fileData ← []
  
  FOR each file IN files DO
    IF file.type = 'deleted' THEN
      fileData.add({
        path: file.path,
        content: NULL,
        operation: 'delete'
      })
    ELSE
      content ← readFileContent(file.path)
      fileData.add({
        path: file.path,
        content: encodeBase64(content),
        operation: file.type
      })
    END IF
  END FOR
  
  // 调用 GitHub MCP 工具
  mcpParams ← {
    owner: extractOwner(repo),
    repo: extractRepoName(repo),
    branch: branch,
    files: fileData,
    message: getLastCommitMessage()
  }
  
  // 执行 push 操作（带重试）
  maxRetries ← 3
  retryCount ← 0
  
  WHILE retryCount < maxRetries DO
    TRY
      response ← mcpClient.callTool('push_files', mcpParams)
      
      // 验证响应
      IF response.success = TRUE THEN
        RETURN {
          success: TRUE,
          commitUrl: response.commit.url,
          commitSha: response.commit.sha
        }
      END IF
      
    CATCH error
      retryCount ← retryCount + 1
      
      IF retryCount >= maxRetries THEN
        THROW error
      END IF
      
      // 指数退避
      waitTime ← 1000 * (2 ^ retryCount)
      sleep(waitTime)
    END TRY
  END WHILE
  
  THROW Error("Push failed after maximum retries")
END
```

**前置条件**:
- repo 格式为 "owner/repo-name"
- branch 是有效的分支名称
- files 数组包含有效的文件变更
- MCP 服务器配置正确
- GitHub 访问令牌有效且有推送权限

**后置条件**:
- 文件已成功推送到 GitHub
- 返回包含 commit URL 和 SHA 的响应
- 失败时抛出详细错误信息

**循环不变式**:
- retryCount 始终小于等于 maxRetries
- 每次重试的等待时间呈指数增长


## 关键函数与形式化规范

### 函数 1: startAutoWorkflow()

```typescript
function startAutoWorkflow(config: WorkflowConfig): Promise<WorkflowResult>
```

**前置条件**:
- `config` 不为 null 且已通过验证
- `config.projectPath` 是有效的 Git 仓库路径
- `config.git.branch` 不为空字符串
- 如果 `config.autoPush` 为 true，则 `config.github.token` 必须有效
- Git 和 MCP 客户端已正确初始化

**后置条件**:
- 返回 `WorkflowResult` 对象，包含完整的执行信息
- 如果 `result.status === 'success'`，则所有启用的步骤都已成功执行
- 如果 `config.autoCommit === true` 且成功，则 `result.commit` 不为 null
- 如果 `config.autoPush === true` 且成功，则 `result.push` 不为 null
- `result.steps` 数组按执行顺序包含所有步骤的结果
- 失败时，`result.error` 包含错误详情

**循环不变式**: N/A（函数内部使用顺序执行，无循环）

### 函数 2: generateCommitMessage()

```typescript
function generateCommitMessage(changes: FileChange[]): Promise<string>
```

**前置条件**:
- `changes` 数组不为空（`changes.length > 0`）
- 每个 `FileChange` 对象包含有效的 `path` 和 `type`
- AI 服务可用且已认证

**后置条件**:
- 返回非空字符串
- 返回的消息符合 Conventional Commits 规范
- 消息格式为: `<type>(<scope>): <description>`
- 标题行长度不超过 72 字符
- 消息准确描述 `changes` 中的代码变更

**循环不变式**:
- 在遍历 changes 数组时，所有已处理的文件变更都已添加到摘要中

### 函数 3: getGitStatus()

```typescript
function getGitStatus(repoPath: string): Promise<GitStatus>
```

**前置条件**:
- `repoPath` 不为空字符串
- `repoPath` 指向的目录存在
- 目录是有效的 Git 仓库
- Git 命令行工具可用

**后置条件**:
- 返回 `GitStatus` 对象，包含完整的仓库状态
- `status.currentBranch` 包含当前分支名称
- `status.hasChanges` 准确反映是否有未提交的变更
- 所有文件变更已正确分类到相应数组中
- `status.ahead` 和 `status.behind` 准确反映与远程分支的差异

**循环不变式**:
- 在解析 git status 输出时，所有已处理的行都已正确分类到对应的文件列表中


### 函数 4: pushToGitHub()

```typescript
function pushToGitHub(repo: string, branch: string, files: FileChange[]): Promise<PushResponse>
```

**前置条件**:
- `repo` 格式为 "owner/repo-name"
- `branch` 是有效的分支名称（非空字符串）
- `files` 数组不为空（`files.length > 0`）
- MCP 客户端已连接或可以连接
- GitHub 访问令牌有效且具有推送权限
- 所有文件路径在 `files` 中都是有效的

**后置条件**:
- 返回 `PushResponse` 对象
- 如果 `response.success === true`，则文件已成功推送到 GitHub
- `response.commitUrl` 包含 GitHub commit 的 URL
- `response.commitSha` 包含 commit 的 SHA 哈希值
- 失败时抛出包含详细错误信息的异常

**循环不变式**:
- 在重试循环中，`retryCount` 始终小于等于 `maxRetries`
- 每次重试的等待时间按指数增长（2^retryCount）

### 函数 5: validateConfig()

```typescript
function validateConfig(config: WorkflowConfig): ValidationResult
```

**前置条件**:
- `config` 对象不为 null

**后置条件**:
- 返回 `ValidationResult` 对象
- 如果 `result.valid === true`，则配置通过所有验证规则
- 如果 `result.valid === false`，则 `result.errors` 包含所有验证错误
- 验证规则包括：
  - `config.id` 是有效的 UUID
  - `config.name` 不为空
  - `config.git.branch` 不为空
  - 如果 `config.autoPush === true`，则 `config.github.owner` 和 `config.github.repo` 不为空
  - `config.mcp.timeout` 大于 0

**循环不变式**:
- 在验证多个字段时，所有已检查的字段的验证结果都已记录

## 示例用法

### 示例 1: 基本自动化工作流

```typescript
// 创建工作流配置
const config: WorkflowConfig = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'AI Auto Commit & Push',
  autoCommit: true,
  autoPush: true,
  git: {
    remote: 'origin',
    branch: 'main',
    useAICommitMessage: true
  },
  github: {
    owner: 'username',
    repo: 'my-project',
    token: process.env.GITHUB_TOKEN
  },
  mcp: {
    serverUrl: 'http://localhost:3000',
    timeout: 30000
  },
  options: {
    confirmBeforePush: false,
    createPullRequest: false,
    rollbackOnFailure: true
  }
}

// 启动工作流
const orchestrator = new WorkflowOrchestrator()
const result = await orchestrator.startAutoWorkflow(config)

if (result.status === 'success') {
  console.log('工作流执行成功！')
  console.log('Commit:', result.commit?.hash)
  console.log('Push URL:', result.push?.url)
} else {
  console.error('工作流执行失败:', result.error)
}
```


### 示例 2: 仅自动 Commit（不 Push）

```typescript
const config: WorkflowConfig = {
  id: '550e8400-e29b-41d4-a716-446655440001',
  name: 'AI Auto Commit Only',
  autoCommit: true,
  autoPush: false,  // 禁用自动 push
  git: {
    remote: 'origin',
    branch: 'feature/new-feature',
    useAICommitMessage: true
  },
  github: {
    owner: 'username',
    repo: 'my-project'
  },
  mcp: {
    serverUrl: 'http://localhost:3000',
    timeout: 30000
  },
  options: {
    confirmBeforePush: false,
    createPullRequest: false,
    rollbackOnFailure: true
  }
}

const result = await orchestrator.startAutoWorkflow(config)

// 只会执行 commit，不会 push
console.log('Commit message:', result.commit?.message)
```

### 示例 3: 使用自定义 Commit 消息模板

```typescript
const config: WorkflowConfig = {
  id: '550e8400-e29b-41d4-a716-446655440002',
  name: 'Custom Commit Message',
  autoCommit: true,
  autoPush: true,
  git: {
    remote: 'origin',
    branch: 'main',
    useAICommitMessage: false,  // 不使用 AI 生成
    commitMessageTemplate: 'chore: auto-commit by Kiro AI'
  },
  github: {
    owner: 'username',
    repo: 'my-project',
    token: process.env.GITHUB_TOKEN
  },
  mcp: {
    serverUrl: 'http://localhost:3000',
    timeout: 30000
  },
  options: {
    confirmBeforePush: false,
    createPullRequest: false,
    rollbackOnFailure: true
  }
}

const result = await orchestrator.startAutoWorkflow(config)
```

### 示例 4: 带确认的工作流

```typescript
const config: WorkflowConfig = {
  id: '550e8400-e29b-41d4-a716-446655440003',
  name: 'Confirmed Push Workflow',
  autoCommit: true,
  autoPush: true,
  git: {
    remote: 'origin',
    branch: 'main',
    useAICommitMessage: true
  },
  github: {
    owner: 'username',
    repo: 'my-project',
    token: process.env.GITHUB_TOKEN
  },
  mcp: {
    serverUrl: 'http://localhost:3000',
    timeout: 30000
  },
  options: {
    confirmBeforePush: true,  // 需要用户确认
    createPullRequest: false,
    rollbackOnFailure: true
  }
}

// 工作流会在 push 前暂停，等待用户确认
const result = await orchestrator.startAutoWorkflow(config)
```

### 示例 5: 错误处理

```typescript
try {
  const result = await orchestrator.startAutoWorkflow(config)
  
  if (result.status === 'failed') {
    // 检查哪个步骤失败
    const failedStep = result.steps.find(step => step.status === 'failed')
    console.error(`步骤 "${failedStep?.name}" 失败:`, failedStep?.error)
    
    // 根据失败步骤采取不同的处理
    if (failedStep?.name === 'Git Commit') {
      console.log('Commit 失败，可能是没有变更或 Git 配置问题')
    } else if (failedStep?.name === 'Push to GitHub') {
      console.log('Push 失败，可能是网络问题或权限不足')
    }
  }
} catch (error) {
  console.error('工作流启动失败:', error)
}
```


## 正确性属性

*属性是一个特征或行为，应该在系统的所有有效执行中保持为真——本质上是关于系统应该做什么的形式化陈述。属性是人类可读规范和机器可验证正确性保证之间的桥梁。*

### 属性 1: 工作流原子性

*对于任何*成功的工作流执行，如果 autoCommit 和 autoPush 都启用，则 commit 和 push 必须都成功，或者都不执行。

**验证需求: 需求 1.3, 4.2, 5.1**

### 属性 2: Commit 消息有效性

*对于任何*生成的 commit 消息，该消息必须符合 Conventional Commits 规范且匹配标准格式模式。

**验证需求: 需求 3.1, 3.5**

### 属性 3: Git 状态一致性

*对于任何* Git 仓库路径，返回的 GitStatus 对象的 hasChanges 标志必须准确反映是否存在文件变更。

**验证需求: 需求 2.2, 2.3**

### 属性 4: 步骤执行顺序

*对于任何*工作流执行结果，所有步骤必须按照时间顺序执行，每个步骤的开始时间不晚于下一个步骤的开始时间。

**验证需求: 需求 1.2, 8.5**

### 属性 5: 失败回滚保证

*对于任何*配置了 rollbackOnFailure 的失败工作流，本地仓库状态必须恢复到工作流开始前的状态。

**验证需求: 需求 1.5, 7.5**

### 属性 6: Push 重试机制

*对于任何* push 失败场景，MCP 客户端必须执行最多 3 次重试，每次重试间隔呈指数增长。

**验证需求: 需求 5.4**

### 属性 7: 配置验证完整性

*对于任何*无效的工作流配置，validateConfig 必须检测出错误并返回包含所有验证错误的结果。

**验证需求: 需求 6.1, 6.5**

### 属性 8: Commit 消息长度限制

*对于任何*生成的 commit 消息，标题行长度必须不超过 72 字符。

**验证需求: 需求 3.3**

### 属性 9: 文件路径安全验证

*对于任何*文件路径，验证必须拒绝包含 ".." 或以 "/" 开头的路径以防止路径遍历攻击。

**验证需求: 需求 10.3**

### 属性 10: 敏感信息保护

*对于任何*日志记录操作，日志内容必须不包含敏感信息（如访问令牌、密码）。

**验证需求: 需求 10.2**

### 属性 11: 步骤结果完整性

*对于任何*成功完成的工作流，WorkflowResult 对象必须包含所有执行步骤的完整结果信息。

**验证需求: 需求 1.3, 8.4**

### 属性 12: 错误异常类型正确性

*对于任何*特定错误场景，系统必须抛出对应的正确异常类型（GitRepositoryError、AuthenticationError、NetworkError、MCPConnectionError）。

**验证需求: 需求 2.4, 7.1, 7.2, 7.4, 9.2**

### 属性 13: 条件步骤跳过

*对于任何*配置了 autoCommit 为 false 或 autoPush 为 false 的工作流，对应的步骤必须被跳过。

**验证需求: 需求 6.2, 6.3**

### 属性 14: MCP 连接复用

*对于任何*需要多次调用 GitHub API 的场景，MCP 客户端必须复用现有连接而不是创建新连接。

**验证需求: 需求 9.5**

### 属性 15: Commit 消息清理

*对于任何*包含危险字符（<、>、\x00）的 commit 消息，清理后的消息必须不包含这些字符。

**验证需求: 需求 10.4**


## 错误处理

### 错误场景 1: Git 仓库未初始化

**条件**: 用户尝试在非 Git 仓库的目录中启动工作流

**响应**: 
- 在 `getGitStatus()` 中检测到非 Git 仓库
- 抛出 `GitRepositoryError` 异常
- 工作流状态设置为 'failed'
- 向用户显示错误消息："当前目录不是 Git 仓库，请先初始化 Git"

**恢复**: 
- 提示用户运行 `git init` 初始化仓库
- 或选择其他已初始化的项目目录

### 错误场景 2: GitHub 认证失败

**条件**: GitHub 访问令牌无效或已过期

**响应**:
- MCP 客户端在调用 GitHub API 时收到 401 Unauthorized
- 捕获 `AuthenticationError` 异常
- 工作流在 Push 步骤失败
- 向用户显示错误消息："GitHub 认证失败，请检查访问令牌"

**恢复**:
- 提示用户更新 GitHub 访问令牌
- 提供链接到 GitHub 设置页面生成新令牌
- 允许用户重新配置并重试工作流

### 错误场景 3: 网络连接失败

**条件**: 无法连接到 GitHub 或 MCP 服务器

**响应**:
- 在 `pushToGitHub()` 中检测到网络错误
- 执行重试逻辑（最多 3 次，指数退避）
- 如果所有重试都失败，抛出 `NetworkError` 异常
- 工作流状态设置为 'failed'
- 向用户显示错误消息："网络连接失败，无法推送到 GitHub"

**恢复**:
- 保留本地 commit（已成功）
- 提示用户检查网络连接
- 提供手动重试 push 的选项
- 或稍后自动重试

### 错误场景 4: 没有文件变更

**条件**: Git 工作区没有任何变更

**响应**:
- `getGitStatus()` 返回 `hasChanges: false`
- 工作流跳过 commit 和 push 步骤
- 工作流状态设置为 'success'（但没有实际操作）
- 向用户显示信息消息："没有检测到文件变更，无需提交"

**恢复**:
- 无需恢复，这是正常情况
- 工作流正常结束


### 错误场景 5: Merge 冲突

**条件**: 本地分支与远程分支存在冲突

**响应**:
- `pushToGitHub()` 收到 GitHub API 的冲突错误
- 捕获 `MergeConflictError` 异常
- 工作流状态设置为 'failed'
- 向用户显示错误消息："检测到合并冲突，需要手动解决"

**恢复**:
- 保留本地 commit
- 提示用户先 pull 远程变更
- 提供冲突文件列表
- 引导用户手动解决冲突后重新运行工作流

### 错误场景 6: AI 服务不可用

**条件**: AI 服务宕机或响应超时

**响应**:
- `generateCommitMessage()` 调用 AI 服务失败
- 捕获 `AIServiceError` 异常
- 如果配置了 `commitMessageTemplate`，使用模板作为后备
- 否则使用默认消息："chore: auto-commit"
- 记录警告日志但继续执行工作流

**恢复**:
- 使用后备 commit 消息继续工作流
- 向用户显示警告："AI 服务不可用，使用默认 commit 消息"
- 工作流继续执行

### 错误场景 7: MCP 服务器连接失败

**条件**: 无法连接到 MCP 服务器

**响应**:
- `mcpClient.connect()` 超时或失败
- 捕获 `MCPConnectionError` 异常
- 工作流在 Push 步骤失败
- 向用户显示错误消息："无法连接到 MCP 服务器"

**恢复**:
- 检查 MCP 服务器配置
- 提示用户启动 MCP 服务器
- 提供 MCP 服务器状态检查工具
- 允许用户重新配置 MCP 服务器地址

### 错误场景 8: 文件权限错误

**条件**: 没有权限读取或写入文件

**响应**:
- 文件操作时抛出 `PermissionError`
- 工作流状态设置为 'failed'
- 向用户显示错误消息："文件权限不足: [文件路径]"

**恢复**:
- 提示用户检查文件权限
- 提供修复权限的建议（chmod 命令）
- 允许用户修复后重试


## 测试策略

### 单元测试方法

**测试覆盖目标**: 80% 代码覆盖率

**关键测试用例**:

1. **WorkflowOrchestrator 测试**
   - 测试成功的完整工作流执行
   - 测试仅 commit 不 push 的场景
   - 测试工作流暂停和恢复
   - 测试工作流取消
   - 测试错误处理和回滚

2. **GitManager 测试**
   - 测试 Git 状态检查的准确性
   - 测试文件添加和提交
   - 测试不同类型的文件变更（新增、修改、删除）
   - 测试非 Git 仓库的错误处理
   - 测试分支操作

3. **AICommitMessageGenerator 测试**
   - 测试不同类型变更的消息生成
   - 测试 Conventional Commits 格式验证
   - 测试多语言支持
   - 测试 AI 服务失败时的后备逻辑
   - 测试消息长度限制

4. **MCPClient 测试**
   - 测试 MCP 服务器连接
   - 测试 GitHub API 调用
   - 测试重试逻辑
   - 测试认证错误处理
   - 测试网络超时处理

5. **WorkflowConfigManager 测试**
   - 测试配置验证逻辑
   - 测试配置持久化
   - 测试默认配置
   - 测试配置更新

**测试框架**: Jest + TypeScript

**Mock 策略**:
- Mock Git 命令执行
- Mock MCP 服务器响应
- Mock AI 服务调用
- Mock 文件系统操作

### 属性测试方法

**属性测试库**: fast-check

**关键属性测试**:

1. **Commit 消息生成属性**
   ```typescript
   // 属性: 所有生成的 commit 消息都符合 Conventional Commits 规范
   fc.assert(
     fc.property(
       fc.array(fileChangeArbitrary, { minLength: 1 }),
       async (changes) => {
         const message = await generateCommitMessage(changes)
         const result = validateCommitMessage(message)
         return result.valid === true
       }
     )
   )
   ```

2. **Git 状态一致性属性**
   ```typescript
   // 属性: hasChanges 标志与文件列表一致
   fc.assert(
     fc.property(
       gitStatusArbitrary,
       (status) => {
         const hasFiles = 
           status.modified.length > 0 ||
           status.added.length > 0 ||
           status.deleted.length > 0 ||
           status.untracked.length > 0
         return status.hasChanges === hasFiles
       }
     )
   )
   ```

3. **工作流步骤顺序属性**
   ```typescript
   // 属性: 步骤按时间顺序执行
   fc.assert(
     fc.property(
       workflowResultArbitrary,
       (result) => {
         for (let i = 0; i < result.steps.length - 1; i++) {
           if (result.steps[i].startTime > result.steps[i + 1].startTime) {
             return false
           }
         }
         return true
       }
     )
   )
   ```

4. **配置验证完整性属性**
   ```typescript
   // 属性: 无效配置必须有错误消息
   fc.assert(
     fc.property(
       invalidConfigArbitrary,
       (config) => {
         const result = validateConfig(config)
         return !result.valid && result.errors.length > 0
       }
     )
   )
   ```


### 集成测试方法

**测试环境**: 使用 Docker 容器模拟完整环境

**关键集成测试**:

1. **端到端工作流测试**
   - 设置测试 Git 仓库
   - 模拟 AI 代码生成
   - 执行完整的 commit 和 push 流程
   - 验证 GitHub 上的变更

2. **MCP 集成测试**
   - 启动真实的 GitHub MCP 服务器
   - 测试完整的 MCP 通信流程
   - 验证 GitHub API 调用结果

3. **错误恢复测试**
   - 模拟各种错误场景
   - 验证错误处理逻辑
   - 测试回滚机制

4. **并发工作流测试**
   - 同时运行多个工作流
   - 验证资源隔离
   - 测试并发安全性

**测试数据**:
- 使用测试 GitHub 仓库
- 使用测试 GitHub 令牌（有限权限）
- 自动清理测试数据

## 性能考虑

### 性能目标

- **工作流启动延迟**: < 500ms
- **Git 状态检查**: < 200ms（小型仓库）
- **Commit 消息生成**: < 2s（AI 调用）
- **本地 Commit**: < 500ms
- **GitHub Push**: < 5s（取决于网络和文件大小）
- **完整工作流**: < 10s（正常情况）

### 性能优化策略

1. **并行执行**
   - Git 状态检查和 AI 消息生成可以并行
   - 多文件读取使用并行 I/O

2. **缓存机制**
   - 缓存 Git 仓库信息
   - 缓存 MCP 连接
   - 缓存 AI 服务响应（相同变更）

3. **增量处理**
   - 只处理变更的文件
   - 使用 Git diff 减少数据传输

4. **连接池**
   - 复用 MCP 连接
   - 复用 HTTP 连接

5. **超时控制**
   - 为每个步骤设置合理的超时
   - 避免长时间阻塞

### 性能监控

```typescript
interface PerformanceMetrics {
  // 各步骤耗时
  stepDurations: Map<string, number>
  
  // 总耗时
  totalDuration: number
  
  // 文件数量
  fileCount: number
  
  // 数据传输量
  bytesTransferred: number
  
  // API 调用次数
  apiCalls: number
}
```


## 安全考虑

### 安全威胁模型

1. **凭据泄露风险**
   - GitHub 访问令牌可能被泄露
   - Git 配置中的敏感信息

2. **代码注入风险**
   - AI 生成的 commit 消息可能包含恶意内容
   - 文件路径可能包含特殊字符

3. **权限提升风险**
   - 工作流可能访问未授权的仓库
   - MCP 服务器可能被滥用

4. **数据泄露风险**
   - 敏感代码被推送到公共仓库
   - 日志中包含敏感信息

### 安全措施

1. **凭据管理**
   - 使用系统密钥链存储 GitHub 令牌
   - 不在日志中记录敏感信息
   - 支持环境变量配置
   - 定期轮换访问令牌

   ```typescript
   // 安全的令牌存储
   interface SecureCredentialStore {
     storeToken(key: string, token: string): Promise<void>
     retrieveToken(key: string): Promise<string>
     deleteToken(key: string): Promise<void>
   }
   ```

2. **输入验证**
   - 验证所有用户输入
   - 清理 commit 消息中的特殊字符
   - 验证文件路径防止路径遍历
   - 限制文件大小

   ```typescript
   function sanitizeCommitMessage(message: string): string {
     // 移除危险字符
     return message
       .replace(/[<>]/g, '')
       .replace(/\x00/g, '')
       .trim()
   }
   
   function validateFilePath(path: string): boolean {
     // 防止路径遍历
     return !path.includes('..') && 
            !path.startsWith('/') &&
            path.length < 4096
   }
   ```

3. **权限控制**
   - 最小权限原则
   - GitHub 令牌只授予必要的权限（repo 权限）
   - 验证仓库所有权
   - 限制可访问的分支

4. **审计日志**
   - 记录所有工作流执行
   - 记录所有 Git 操作
   - 记录所有 GitHub API 调用
   - 支持日志导出和分析

   ```typescript
   interface AuditLog {
     timestamp: Date
     workflowId: string
     action: string
     user: string
     repository: string
     result: 'success' | 'failed'
     details: Record<string, any>
   }
   ```

5. **代码审查**
   - 可选的 push 前确认
   - 显示将要推送的文件列表
   - 显示 commit 消息预览
   - 支持取消操作

### 合规性

- **GDPR**: 不收集个人数据，本地处理
- **数据驻留**: 所有数据存储在用户本地
- **开源许可**: 遵循相关开源许可证


## 依赖项

### 核心依赖

1. **simple-git** (v3.x)
   - 用途: Node.js Git 客户端库
   - 功能: 执行 Git 命令
   - 许可证: MIT

2. **@modelcontextprotocol/sdk** (latest)
   - 用途: MCP 协议 SDK
   - 功能: 与 MCP 服务器通信
   - 许可证: MIT

3. **octokit** (v3.x)
   - 用途: GitHub REST API 客户端
   - 功能: 备用 GitHub API 调用
   - 许可证: MIT

4. **zod** (v3.x)
   - 用途: 运行时类型验证
   - 功能: 配置验证
   - 许可证: MIT

5. **uuid** (v9.x)
   - 用途: UUID 生成
   - 功能: 生成工作流 ID
   - 许可证: MIT

### 开发依赖

1. **jest** (v29.x)
   - 用途: 测试框架
   - 许可证: MIT

2. **fast-check** (v3.x)
   - 用途: 属性测试库
   - 许可证: MIT

3. **typescript** (v5.x)
   - 用途: TypeScript 编译器
   - 许可证: Apache-2.0

4. **eslint** (v8.x)
   - 用途: 代码检查
   - 许可证: MIT

### 外部服务依赖

1. **GitHub API**
   - 用途: 推送代码到 GitHub
   - 要求: 有效的访问令牌
   - 限流: 5000 请求/小时（认证用户）

2. **GitHub MCP 服务器**
   - 用途: MCP 协议通信
   - 要求: 本地或远程 MCP 服务器
   - 配置: 服务器地址和端口

3. **AI 服务**
   - 用途: 生成 commit 消息
   - 要求: AI API 密钥
   - 可选: 可以使用模板作为后备

### 系统要求

- **Node.js**: >= 18.0.0
- **Git**: >= 2.20.0
- **操作系统**: macOS, Linux, Windows
- **内存**: >= 512MB 可用内存
- **磁盘**: >= 100MB 可用空间

## 部署和配置

### 安装步骤

```bash
# 1. 安装依赖
npm install

# 2. 配置 MCP 服务器
# 编辑 .kiro/settings/mcp.json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "your_token_here"
      }
    }
  }
}

# 3. 配置工作流
# 在 Kiro UI 中配置工作流参数
```

### 配置文件

**工作流配置文件**: `.kiro/workflows/auto-commit-push.json`

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "AI Auto Commit & Push",
  "autoCommit": true,
  "autoPush": true,
  "git": {
    "remote": "origin",
    "branch": "main",
    "useAICommitMessage": true
  },
  "github": {
    "owner": "username",
    "repo": "my-project"
  },
  "mcp": {
    "serverUrl": "http://localhost:3000",
    "timeout": 30000
  },
  "options": {
    "confirmBeforePush": false,
    "createPullRequest": false,
    "rollbackOnFailure": true
  }
}
```

### 环境变量

```bash
# GitHub 访问令牌
GITHUB_TOKEN=ghp_xxxxxxxxxxxx

# AI 服务配置
AI_API_KEY=sk-xxxxxxxxxxxx
AI_API_URL=https://api.openai.com/v1

# MCP 服务器配置
MCP_SERVER_URL=http://localhost:3000
MCP_TIMEOUT=30000

# 日志级别
LOG_LEVEL=info
```


## 未来扩展

### 短期扩展（1-3 个月）

1. **支持更多 Git 托管平台**
   - GitLab 集成
   - Bitbucket 集成
   - 自托管 Git 服务器

2. **增强的 Commit 消息生成**
   - 支持更多 commit 消息规范（Angular, Karma）
   - 多语言 commit 消息
   - 自定义消息模板

3. **工作流模板**
   - 预定义的工作流模板
   - 团队共享的工作流配置
   - 工作流市场

4. **更好的错误恢复**
   - 自动重试失败的步骤
   - 智能冲突解决建议
   - 部分成功的工作流恢复

### 中期扩展（3-6 个月）

1. **团队协作功能**
   - 多用户工作流
   - 工作流审批流程
   - 团队通知和提醒

2. **高级 Git 操作**
   - 自动创建分支
   - 自动合并 Pull Request
   - 自动标签和发布

3. **CI/CD 集成**
   - 触发 CI/CD 流水线
   - 等待 CI 结果
   - 根据 CI 结果决定是否合并

4. **分析和报告**
   - 工作流执行统计
   - 代码提交频率分析
   - 团队生产力报告

### 长期扩展（6-12 个月）

1. **AI 增强功能**
   - AI 代码审查
   - AI 冲突解决
   - AI 发布说明生成

2. **企业级功能**
   - 单点登录（SSO）
   - 细粒度权限控制
   - 审计和合规报告

3. **插件系统**
   - 自定义工作流步骤
   - 第三方集成
   - 社区插件市场

4. **云服务**
   - 云端工作流执行
   - 跨设备同步
   - 团队协作云平台

## 实现路线图

### 阶段 1: 核心功能（2 周）

- [ ] 实现 GitManager 基础功能
- [ ] 实现 WorkflowOrchestrator 核心逻辑
- [ ] 实现 MCPClient 基础通信
- [ ] 实现基本的错误处理

### 阶段 2: AI 集成（1 周）

- [ ] 实现 AICommitMessageGenerator
- [ ] 集成 AI 服务
- [ ] 实现后备消息机制
- [ ] 添加消息验证

### 阶段 3: UI 集成（1 周）

- [ ] 设计工作流配置界面
- [ ] 实现工作流状态显示
- [ ] 添加用户确认对话框
- [ ] 实现错误提示和通知

### 阶段 4: 测试和优化（1 周）

- [ ] 编写单元测试
- [ ] 编写属性测试
- [ ] 编写集成测试
- [ ] 性能优化和调优

### 阶段 5: 文档和发布（1 周）

- [ ] 编写用户文档
- [ ] 编写开发者文档
- [ ] 准备示例和教程
- [ ] 发布第一个版本

## 总结

本设计文档详细描述了 Kiro AI IDE 的自动化 Git 工作流功能，包括：

- **系统架构**: 清晰的组件划分和交互流程
- **数据模型**: 完整的类型定义和验证规则
- **算法设计**: 详细的伪代码和形式化规范
- **错误处理**: 全面的错误场景和恢复策略
- **测试策略**: 单元测试、属性测试和集成测试
- **性能优化**: 明确的性能目标和优化策略
- **安全考虑**: 完善的安全措施和合规性
- **扩展规划**: 清晰的未来发展路线

该功能将显著提升开发效率，实现真正的 AI 驱动的自动化开发工作流。
