# AI Auto Commit & Push Feature

This feature implements an automated Git workflow that enables AI-driven development with automatic commit and push to GitHub.

## Directory Structure

```
src/features/ai-auto-commit-push/
├── README.md                 # This file
├── types/                    # TypeScript type definitions
│   ├── index.ts             # Core types (WorkflowConfig, GitStatus, etc.)
│   └── errors.ts            # Custom error types
├── constants/               # Constants and configuration
│   └── index.ts            # Default values, limits, patterns
├── core/                    # Core business logic (to be implemented)
│   ├── WorkflowOrchestrator.ts
│   ├── GitManager.ts
│   ├── MCPClient.ts
│   └── AICommitMessageGenerator.ts
├── utils/                   # Utility functions (to be implemented)
│   ├── validation.ts
│   ├── sanitization.ts
│   └── formatting.ts
└── __tests__/              # Test files (to be implemented)
    ├── types.test.ts
    ├── validation.test.ts
    └── integration.test.ts
```

## Core Types

### WorkflowConfig
Configuration object defining workflow behavior with validation for all required fields:
- `id`: Unique workflow identifier (UUID)
- `name`: Workflow name
- `git`: Git configuration (branch, remote, commit message settings)
- `github`: GitHub configuration (owner, repo, token)
- `mcp`: MCP server configuration
- `options`: Workflow options (confirmBeforePush, rollbackOnFailure, etc.)

### WorkflowResult
Complete execution information tracking:
- Workflow status (success, failed, cancelled, partial)
- Step-by-step execution results
- Commit and push results
- Error information

### GitStatus
Current Git repository state:
- Current branch
- File changes (modified, added, deleted, untracked)
- Remote tracking (ahead/behind commits)

### FileChange
Individual file change representation:
- File path and change type
- Content and diff information
- Change summary

## Dependencies

### Production Dependencies
- **simple-git** (v3.x): Node.js Git client library
- **@modelcontextprotocol/sdk** (latest): MCP protocol SDK for GitHub integration
- **zod** (v3.x): Runtime type validation for configuration
- **uuid** (v9.x): UUID generation for workflow IDs

### Development Dependencies
- **@types/uuid**: TypeScript definitions for uuid
- **jest**: Testing framework
- **typescript**: TypeScript compiler

## Installation

```bash
npm install
```

This will install all required dependencies including:
- simple-git
- @modelcontextprotocol/sdk
- zod
- uuid

## Usage

```typescript
import { WorkflowConfig, GitStatus, FileChange } from './types';
import { DEFAULT_WORKFLOW_CONFIG, COMMIT_TYPES } from './constants';

// Create workflow configuration
const config: WorkflowConfig = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'My Workflow',
  ...DEFAULT_WORKFLOW_CONFIG,
  git: {
    ...DEFAULT_WORKFLOW_CONFIG.git,
    branch: 'main',
  },
  github: {
    owner: 'username',
    repo: 'my-repo',
  },
};
```

## Error Handling

Custom error types for different failure scenarios:
- `GitRepositoryError`: Not a Git repository
- `AuthenticationError`: Invalid GitHub token
- `NetworkError`: Network connection failed
- `MCPConnectionError`: MCP server connection failed
- `MergeConflictError`: Merge conflicts detected
- `AIServiceError`: AI service unavailable
- `PermissionError`: File permission issues
- `ValidationError`: Configuration validation failed
- `TimeoutError`: Operation timeout

## Constants

### Default Configuration
- Auto commit: enabled
- Auto push: enabled
- Git remote: "origin"
- MCP timeout: 30 seconds
- Rollback on failure: enabled

### Performance Targets
- Workflow startup: < 500ms
- Git status check: < 200ms
- Commit message generation: < 2s
- Complete workflow: < 10s

### Validation Limits
- Commit message max length: 72 characters
- File path max length: 4096 characters
- Max file size: 10MB

## Next Steps

Task 1 (Current): ✅ Project foundation and core types
Task 2: Implement Git Manager
Task 3: Implement MCP Client
Task 4: Implement AI Commit Message Generator
Task 5: Implement Workflow Orchestrator
Task 6: Add validation and utilities
Task 7: Write tests
Task 8: UI integration

## Requirements Validation

This implementation validates:
- **Requirement 6.1**: WorkflowConfig with validation for all required fields (id, name, git.branch, github.owner, github.repo)
- **Requirement 8.4**: WorkflowResult tracking workflow execution status and steps

## License

MIT
