# GitHub MCP 配置指南

## 概述

GitHub MCP 服务器允许 Kiro 直接与 GitHub 交互，包括：
- 搜索仓库
- 读取文件内容
- 创建/更新文件
- 管理 Issues 和 Pull Requests
- 查看提交历史

## 安装步骤

### 1. 确保已安装 uv

GitHub MCP 通过 `uvx` 运行，需要先安装 `uv`：

```bash
# macOS/Linux
curl -LsSf https://astral.sh/uv/install.sh | sh

# 或使用 Homebrew
brew install uv

# 验证安装
uv --version
```

### 2. 创建 GitHub Personal Access Token

1. 访问 GitHub Settings: https://github.com/settings/tokens
2. 点击 "Generate new token" → "Generate new token (classic)"
3. 设置 Token 名称，例如: "Kiro AI IDE"
4. 选择过期时间（建议选择 "No expiration" 或较长时间）
5. 选择以下权限范围 (scopes)：
   - ✅ `repo` - 完整的仓库访问权限
   - ✅ `read:org` - 读取组织信息
   - ✅ `read:user` - 读取用户信息
   - ✅ `user:email` - 读取用户邮箱
6. 点击 "Generate token"
7. **重要**: 复制生成的 token（只会显示一次）

### 3. 配置 MCP

#### 方式 1: 工作区配置（推荐用于项目）

编辑 `.kiro/settings/mcp.json`:

```json
{
  "mcpServers": {
    "github": {
      "command": "uvx",
      "args": ["mcp-server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "ghp_your_token_here"
      },
      "disabled": false,
      "autoApprove": [
        "search_repositories",
        "get_file_contents",
        "list_commits"
      ]
    }
  }
}
```

#### 方式 2: 用户级配置（推荐用于全局）

编辑 `~/.kiro/settings/mcp.json`:

```json
{
  "mcpServers": {
    "github": {
      "command": "uvx",
      "args": ["mcp-server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "ghp_your_token_here"
      },
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

**注意**: 将 `ghp_your_token_here` 替换为你的实际 token。

### 4. 重启 Kiro

配置完成后，重启 Kiro 或使用命令面板中的 "MCP: Reconnect All Servers" 来加载配置。

## 可用功能

### 仓库操作
- `search_repositories` - 搜索 GitHub 仓库
- `create_repository` - 创建新仓库
- `get_repository` - 获取仓库信息
- `list_repositories` - 列出用户/组织的仓库

### 文件操作
- `get_file_contents` - 读取文件内容
- `create_or_update_file` - 创建或更新文件
- `push_files` - 批量推送文件

### 提交和分支
- `list_commits` - 查看提交历史
- `create_branch` - 创建分支
- `list_branches` - 列出分支

### Issues 和 PR
- `create_issue` - 创建 Issue
- `list_issues` - 列出 Issues
- `create_pull_request` - 创建 Pull Request
- `list_pull_requests` - 列出 Pull Requests

## 使用示例

### 在 Kiro 中使用

配置完成后，你可以在 Kiro 中直接使用 GitHub 功能：

```
你: 帮我搜索 React 相关的热门仓库

Kiro: [使用 search_repositories 工具搜索]
找到以下仓库：
1. facebook/react - 用于构建用户界面的 JavaScript 库
2. vercel/next.js - React 框架
...

你: 读取 facebook/react 的 README.md 文件

Kiro: [使用 get_file_contents 工具读取]
这是 React 的 README 内容...
```

## 自动批准工具

为了提高效率，你可以配置自动批准某些工具：

```json
{
  "autoApprove": [
    "search_repositories",
    "get_file_contents",
    "list_commits",
    "list_issues"
  ]
}
```

**注意**: 不建议自动批准写操作（如 `create_or_update_file`），以避免意外修改。

## 安全建议

1. **Token 安全**
   - 不要将 token 提交到 Git 仓库
   - 将 `.kiro/settings/mcp.json` 添加到 `.gitignore`
   - 定期轮换 token

2. **权限最小化**
   - 只授予必要的权限
   - 对于只读操作，可以创建只有读权限的 token

3. **使用环境变量**（可选）
   ```json
   {
     "env": {
       "GITHUB_PERSONAL_ACCESS_TOKEN": "${GITHUB_TOKEN}"
     }
   }
   ```
   然后在系统环境变量中设置 `GITHUB_TOKEN`。

## 故障排除

### 问题 1: uvx 命令未找到 (spawn uvx ENOENT)

这是最常见的问题。解决方法：

#### 方法 1: 使用完整路径（推荐）

```json
{
  "mcpServers": {
    "github": {
      "command": "/Users/你的用户名/.local/bin/uvx",
      "args": ["mcp-server-github"],
      ...
    }
  }
}
```

查找 uvx 的完整路径：
```bash
which uvx
# 或
ls -la ~/.local/bin/uvx
```

#### 方法 2: 添加到 PATH

编辑 `~/.zshrc` 或 `~/.bashrc`：
```bash
export PATH="$HOME/.local/bin:$PATH"
```

然后重启终端或运行：
```bash
source ~/.zshrc  # 或 source ~/.bashrc
```

#### 方法 3: 安装 uv

如果还没有安装 uv：
```bash
# macOS/Linux
curl -LsSf https://astral.sh/uv/install.sh | sh

# 或使用 Homebrew
brew install uv

# 验证安装
uvx --version
```

### 问题 2: Token 无效
- 检查 token 是否正确复制
- 确认 token 没有过期
- 验证 token 权限是否足够

### 问题 3: MCP 服务器无法连接
- 检查 Kiro 的 MCP 日志
- 使用命令面板: "MCP: Show Server Logs"
- 尝试手动运行: `uvx mcp-server-github`

### 问题 4: 权限被拒绝
- 确认 token 有足够的权限
- 检查仓库是否为私有（需要 repo 权限）

## 更新 MCP 服务器

```bash
# 更新到最新版本
uvx --refresh mcp-server-github
```

## 卸载

如果需要移除 GitHub MCP：

1. 在 `mcp.json` 中设置 `"disabled": true`
2. 或删除整个 `github` 配置块
3. 重启 Kiro

## 相关资源

- [GitHub MCP 官方文档](https://github.com/modelcontextprotocol/servers)
- [GitHub Personal Access Tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token)
- [Kiro MCP 文档](https://docs.kiro.ai/mcp)

## 常见用例

### 1. 代码审查
```
你: 查看最近 5 个提交
Kiro: [使用 list_commits]
```

### 2. 问题跟踪
```
你: 列出所有打开的 Issues
Kiro: [使用 list_issues]
```

### 3. 代码搜索
```
你: 在这个仓库中搜索所有使用 useState 的文件
Kiro: [使用 search_code]
```

### 4. 自动化工作流
```
你: 创建一个新分支 feature/new-ui 并更新 README
Kiro: [使用 create_branch 和 create_or_update_file]
```

---

配置完成后，你就可以在 Kiro 中直接使用 GitHub 的强大功能了！
