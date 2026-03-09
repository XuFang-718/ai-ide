# WorkflowOrchestrator Documentation

## Overview

The **WorkflowOrchestrator** is the core component of the AI Auto Commit & Push feature. It coordinates all other components (GitManager, AICommitMessageGenerator, MCPClient, WorkflowConfigManager) to execute the complete automation workflow from code development to GitHub push.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   WorkflowOrchestrator                      │
│                                                             │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ GitManager  │  │ AICommitGen  │  │  MCPClient   │     │
│  └─────────────┘  └──────────────┘  └──────────────┘     │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐  │
│  │         Workflow Lifecycle Management               │  │
│  │  - Start  - Pause  - Resume  - Cancel  - Status    │  │
│  └─────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Workflow Steps

The orchestrator executes 6 steps in sequence:

### 1. AI Development (Placeholder)
- **Purpose**: Trigger AI code generation
- **Status**: Currently a placeholder
- **Output**: Informational message
- **Skippable**: No

### 2. Check Git Status
- **Purpose**: Determine if there are changes to commit
- **Component**: GitManager
- **Output**: GitStatus object with file changes
- **Skippable**: No (but skips remaining steps if no changes)

### 3. Generate Commit Message
- **Purpose**: Create meaningful commit message
- **Component**: AICommitMessageGenerator
- **Output**: Formatted commit message
- **Conditional**: Uses AI if `useAICommitMessage` is true
- **Fallback**: Custom template or default message

### 4. Git Add
- **Purpose**: Stage all changed files
- **Component**: GitManager
- **Output**: Number of files added
- **Conditional**: Only runs if `autoCommit` is true
- **Skippable**: Yes (based on configuration)

### 5. Git Commit
- **Purpose**: Commit staged changes
- **Component**: GitManager
- **Output**: CommitResult with hash and details
- **Conditional**: Only runs if `autoCommit` is true
- **Skippable**: Yes (based on configuration)

### 6. Push to GitHub
- **Purpose**: Push commits to remote repository
- **Component**: MCPClient
- **Output**: PushResponse with commit URL
- **Conditional**: Only runs if `autoPush` is true
- **Confirmation**: Requests user confirmation if `confirmBeforePush` is true
- **Skippable**: Yes (based on configuration)

## API Reference

### Class: WorkflowOrchestrator

#### Methods

##### startAutoWorkflow(config: WorkflowConfig): Promise<WorkflowResult>

Starts the automated workflow with the given configuration.

**Parameters:**
- `config`: WorkflowConfig - Complete workflow configuration

**Returns:**
- `Promise<WorkflowResult>` - Complete workflow execution result

**Throws:**
- `ValidationError` - When configuration is invalid
- `GitRepositoryError` - When not in a Git repository

**Example:**
```typescript
const orchestrator = new WorkflowOrchestrator();
const result = await orchestrator.startAutoWorkflow(config);

if (result.status === 'success') {
  console.log('Workflow completed!');
  console.log('Commit:', result.commit?.hash);
  console.log('Push URL:', result.push?.url);
}
```

##### pauseWorkflow(workflowId: string): Promise<void>

Pauses a running workflow after the current step completes.

**Parameters:**
- `workflowId`: string - Workflow identifier

**Throws:**
- `Error` - When workflow not found or not running

**Example:**
```typescript
await orchestrator.pauseWorkflow(workflowId);
```

##### resumeWorkflow(workflowId: string): Promise<void>

Resumes a paused workflow.

**Parameters:**
- `workflowId`: string - Workflow identifier

**Throws:**
- `Error` - When workflow not found or not paused

**Example:**
```typescript
await orchestrator.resumeWorkflow(workflowId);
```

##### cancelWorkflow(workflowId: string): Promise<void>

Cancels a running or paused workflow.

**Parameters:**
- `workflowId`: string - Workflow identifier

**Throws:**
- `Error` - When workflow not found or already completed

**Example:**
```typescript
await orchestrator.cancelWorkflow(workflowId);
```

##### getWorkflowStatus(workflowId: string): WorkflowStatus

Gets the current status of a workflow.

**Parameters:**
- `workflowId`: string - Workflow identifier

**Returns:**
- `WorkflowStatus` - Current workflow status with metrics

**Throws:**
- `Error` - When workflow not found

**Example:**
```typescript
const status = orchestrator.getWorkflowStatus(workflowId);
console.log('Status:', status.status);
console.log('Completed Steps:', status.completedSteps);
console.log('Execution Time:', status.executionTime, 'ms');
```

##### setConfirmationCallback(callback: ConfirmationCallback): void

Sets a callback function for user confirmation prompts.

**Parameters:**
- `callback`: ConfirmationCallback - Function to call for confirmation

**Callback Signature:**
```typescript
type ConfirmationCallback = (
  message: string,
  details: {
    repository: string;
    branch: string;
    commitMessage: string;
    files: string[];
  }
) => Promise<boolean>;
```

**Example:**
```typescript
orchestrator.setConfirmationCallback(async (message, details) => {
  // Show UI dialog
  return await showConfirmDialog(message, details);
});
```

## Configuration

### WorkflowConfig Structure

```typescript
interface WorkflowConfig {
  id: string;                    // Unique workflow ID
  name: string;                  // Workflow name
  autoCommit: boolean;           // Enable auto commit
  autoPush: boolean;             // Enable auto push
  
  git: {
    remote: string;              // Remote name (default: "origin")
    branch: string;              // Target branch
    commitMessageTemplate?: string;  // Custom message template
    useAICommitMessage: boolean; // Use AI for messages
  };
  
  github: {
    owner: string;               // GitHub username/org
    repo: string;                // Repository name
    token?: string;              // Access token
  };
  
  mcp: {
    serverUrl: string;           // MCP server URL
    timeout: number;             // Connection timeout (ms)
  };
  
  options: {
    confirmBeforePush: boolean;  // Require confirmation
    createPullRequest: boolean;  // Create PR instead of push
    rollbackOnFailure: boolean;  // Rollback on error
  };
}
```

### Configuration Examples

#### Basic Configuration
```typescript
const config: WorkflowConfig = {
  id: uuidv4(),
  name: 'AI Auto Commit & Push',
  autoCommit: true,
  autoPush: true,
  git: {
    remote: 'origin',
    branch: 'main',
    useAICommitMessage: true,
  },
  github: {
    owner: 'username',
    repo: 'my-project',
    token: process.env.GITHUB_TOKEN,
  },
  mcp: {
    serverUrl: 'http://localhost:3000',
    timeout: 30000,
  },
  options: {
    confirmBeforePush: false,
    createPullRequest: false,
    rollbackOnFailure: true,
  },
};
```

#### Commit Only (No Push)
```typescript
const config: WorkflowConfig = {
  // ... other fields
  autoCommit: true,
  autoPush: false,  // Disable push
  // ...
};
```

#### With Confirmation
```typescript
const config: WorkflowConfig = {
  // ... other fields
  options: {
    confirmBeforePush: true,  // Enable confirmation
    createPullRequest: false,
    rollbackOnFailure: true,
  },
};
```

## Workflow Result

### WorkflowResult Structure

```typescript
interface WorkflowResult {
  workflowId: string;
  status: 'success' | 'failed' | 'cancelled' | 'partial';
  startTime: Date;
  endTime: Date;
  steps: StepResult[];
  error?: Error;
  commit?: {
    hash: string;
    message: string;
    author: string;
    timestamp: Date;
  };
  push?: {
    remote: string;
    branch: string;
    url: string;
  };
}
```

### Interpreting Results

#### Success
```typescript
if (result.status === 'success') {
  // All enabled steps completed successfully
  console.log('Commit:', result.commit?.hash);
  console.log('Push URL:', result.push?.url);
}
```

#### Failure
```typescript
if (result.status === 'failed') {
  // Workflow encountered an error
  console.error('Error:', result.error?.message);
  
  // Find failed step
  const failedStep = result.steps.find(s => s.status === 'failed');
  console.error('Failed at:', failedStep?.name);
}
```

#### Cancelled
```typescript
if (result.status === 'cancelled') {
  // User cancelled the workflow
  console.log('Workflow was cancelled');
}
```

## Error Handling

### Error Types

The orchestrator handles various error types:

- **ValidationError**: Invalid configuration
- **GitRepositoryError**: Not a Git repository
- **AuthenticationError**: Invalid GitHub token
- **NetworkError**: Connection failures
- **MCPConnectionError**: MCP server issues
- **MergeConflictError**: Merge conflicts detected

### Rollback Mechanism

When `rollbackOnFailure` is enabled:

1. Initial commit hash is stored at workflow start
2. On failure, repository is reset to initial state
3. Uses `git reset --hard <hash>`
4. Rollback errors are logged but don't throw

**Example:**
```typescript
const config: WorkflowConfig = {
  // ...
  options: {
    rollbackOnFailure: true,  // Enable rollback
    // ...
  },
};

const result = await orchestrator.startAutoWorkflow(config);

if (result.status === 'failed') {
  // Repository has been rolled back to initial state
  console.log('Rollback performed');
}
```

## Lifecycle Management

### Workflow States

- **pending**: Workflow created but not started
- **running**: Workflow is executing
- **paused**: Workflow paused after current step
- **success**: Workflow completed successfully
- **failed**: Workflow failed with error
- **cancelled**: Workflow cancelled by user

### State Transitions

```
pending → running → success
              ↓
              paused → running
              ↓
              failed
              ↓
              cancelled
```

### Pause/Resume Example

```typescript
const orchestrator = new WorkflowOrchestrator();

// Start workflow (async)
const workflowPromise = orchestrator.startAutoWorkflow(config);

// Pause after some time
setTimeout(async () => {
  await orchestrator.pauseWorkflow(workflowId);
  console.log('Workflow paused');
  
  // Resume later
  setTimeout(async () => {
    await orchestrator.resumeWorkflow(workflowId);
    console.log('Workflow resumed');
  }, 5000);
}, 2000);

const result = await workflowPromise;
```

## Best Practices

### 1. Configuration Management

Use WorkflowConfigManager for configuration:

```typescript
const configManager = new WorkflowConfigManager();
const config = await configManager.getConfig();

// Update specific fields
await configManager.updateConfig({
  github: {
    owner: 'new-owner',
    repo: 'new-repo',
  },
});
```

### 2. Error Handling

Always handle errors gracefully:

```typescript
try {
  const result = await orchestrator.startAutoWorkflow(config);
  
  if (result.status === 'failed') {
    // Handle failure
    logError(result.error);
    notifyUser(result.error?.message);
  }
} catch (error) {
  // Handle unexpected errors
  console.error('Unexpected error:', error);
}
```

### 3. User Confirmation

Implement confirmation for important operations:

```typescript
orchestrator.setConfirmationCallback(async (message, details) => {
  // Show modal dialog
  const confirmed = await showModal({
    title: message,
    content: `
      Repository: ${details.repository}
      Branch: ${details.branch}
      Files: ${details.files.length}
      Message: ${details.commitMessage}
    `,
    buttons: ['Confirm', 'Cancel'],
  });
  
  return confirmed;
});
```

### 4. Progress Monitoring

Monitor workflow progress:

```typescript
const result = await orchestrator.startAutoWorkflow(config);

// Check each step
result.steps.forEach(step => {
  console.log(`${step.name}: ${step.status}`);
  
  if (step.status === 'failed') {
    console.error(`Error: ${step.error?.message}`);
  }
});
```

### 5. Rollback Strategy

Enable rollback for safety:

```typescript
const config: WorkflowConfig = {
  // ...
  options: {
    rollbackOnFailure: true,  // Always enable for safety
    // ...
  },
};
```

## Performance Considerations

### Execution Times

Typical execution times for each step:

- AI Development: 0ms (placeholder)
- Check Git Status: 50-200ms
- Generate Commit Message: 500-2000ms (with AI)
- Git Add: 50-200ms
- Git Commit: 50-200ms
- Push to GitHub: 1000-5000ms

Total: ~2-8 seconds for complete workflow

### Optimization Tips

1. **Use Custom Templates**: Skip AI generation for faster commits
2. **Disable Confirmation**: Remove user interaction delay
3. **Connection Reuse**: MCP client reuses connections automatically
4. **Parallel Operations**: Future enhancement for parallel steps

## Troubleshooting

### Common Issues

#### 1. "Not a Git repository"
**Solution**: Ensure you're in a Git repository
```bash
git init
```

#### 2. "Authentication failed"
**Solution**: Check GitHub token
```bash
export GITHUB_TOKEN=your_token_here
```

#### 3. "MCP server connection failed"
**Solution**: Start MCP server
```bash
npx @modelcontextprotocol/server-github
```

#### 4. "No changes to commit"
**Solution**: Make some changes first
```bash
echo "test" > test.txt
```

### Debug Mode

Enable detailed logging:

```typescript
// Add logging to each step
const result = await orchestrator.startAutoWorkflow(config);

result.steps.forEach(step => {
  console.log(`Step: ${step.name}`);
  console.log(`Status: ${step.status}`);
  console.log(`Duration: ${step.endTime - step.startTime}ms`);
  console.log(`Output:`, step.output);
});
```

## Integration Examples

See the examples directory for complete integration examples:

- `workflow-orchestrator-usage.ts` - 7 usage examples
- `complete-workflow-demo.ts` - Full integration demo
- `workflow-integration-example.ts` - Component integration

## Future Enhancements

Planned improvements:

1. **Real-time Progress Events**: EventEmitter for UI updates
2. **Persistent State**: Save/restore workflow state
3. **Parallel Execution**: Run independent steps in parallel
4. **Workflow Templates**: Pre-configured workflow templates
5. **AI Development Integration**: Replace placeholder with real AI
6. **Advanced Rollback**: Selective rollback of specific steps
7. **Workflow History**: Track and replay past workflows
8. **Performance Metrics**: Detailed timing and profiling

## Conclusion

The WorkflowOrchestrator provides a robust, flexible foundation for automating Git workflows. It successfully integrates all components, handles errors gracefully, and provides comprehensive lifecycle management.

For more information, see:
- [Design Document](../design.md)
- [Requirements Document](../requirements.md)
- [Task 9 Summary](./TASK_9_SUMMARY.md)
