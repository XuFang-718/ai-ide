# 安全指南

## 🔒 保护敏感信息

### GitHub Token 安全

**重要**: 永远不要将 GitHub token 提交到 Git 仓库！

#### 安全使用 Token 的方法

1. **使用环境变量**（推荐）
   ```bash
   # 在 ~/.bashrc 或 ~/.zshrc 中设置
   export GITHUB_TOKEN="your_token_here"
   
   # 或者在运行时设置
   GITHUB_TOKEN="your_token_here" npm run workflow
   ```

2. **使用 .env 文件**（已在 .gitignore 中）
   ```bash
   # 复制示例文件
   cp .env.example .env
   
   # 编辑 .env 文件，添加你的 token
   # 注意: .env 文件已被 .gitignore 忽略，不会被提交
   ```

3. **使用系统密钥链**
   - macOS: Keychain Access
   - Windows: Credential Manager
   - Linux: gnome-keyring 或 KWallet

### 检查是否泄露 Token

如果你担心 token 可能已经泄露，请立即：

1. **撤销旧 token**
   - 访问: https://github.com/settings/tokens
   - 找到并删除可能泄露的 token

2. **创建新 token**
   - 访问: https://github.com/settings/tokens/new
   - 设置适当的权限范围
   - 保存新 token 到安全位置

3. **检查 Git 历史**
   ```bash
   # 检查是否有 token 在历史中
   git log --all --full-history --source --pretty=format:"%H" -- "*" | \
     xargs -I {} git show {} | grep "ghp_"
   ```

4. **如果 token 已提交到 GitHub**
   - 立即撤销该 token
   - 使用 BFG Repo-Cleaner 或 git-filter-branch 清理历史
   - 强制推送清理后的历史（谨慎操作！）

### 当前项目状态

✅ **安全检查通过**:
- `.gitignore` 已配置忽略 `.env` 文件
- 代码中只使用环境变量引用
- 没有硬编码的 token
- Git 历史中没有真实 token

### 最佳实践

1. **永远不要硬编码敏感信息**
   ```typescript
   // ❌ 错误
   const token = "ghp_xxxxxxxxxxxx";
   
   // ✅ 正确
   const token = process.env.GITHUB_TOKEN;
   ```

2. **使用 .env 文件**
   ```bash
   # .env (不要提交到 Git)
   GITHUB_TOKEN=your_real_token
   
   # .env.example (可以提交)
   GITHUB_TOKEN=your_github_token_here
   ```

3. **定期轮换 Token**
   - 每 3-6 个月更换一次
   - 离职或项目结束时立即撤销

4. **使用最小权限原则**
   - 只授予必要的权限
   - 不要使用 admin 权限的 token

5. **监控 Token 使用**
   - 定期检查 GitHub 的 token 使用日志
   - 发现异常立即撤销

### 紧急响应

如果发现 token 泄露：

1. **立即撤销** - 不要等待
2. **检查使用日志** - 查看是否有未授权使用
3. **更改密码** - 如果怀疑账户被入侵
4. **通知团队** - 如果是团队项目
5. **审查代码** - 检查是否有其他泄露

### 报告安全问题

如果发现安全漏洞，请：
- 不要公开披露
- 发送邮件到项目维护者
- 提供详细的漏洞信息

---

## 🛡️ 其他安全建议

### 代码审查
- 审查所有涉及敏感信息的代码
- 使用自动化工具扫描泄露

### 依赖安全
```bash
# 检查依赖漏洞
npm audit

# 修复漏洞
npm audit fix
```

### 访问控制
- 使用 SSH keys 而不是 HTTPS
- 启用 2FA（双因素认证）
- 定期审查仓库访问权限

---

**记住**: 安全是持续的过程，不是一次性的任务！
