/**
 * Core TypeScript types for AI Auto Commit & Push feature
 * 
 * **Validates: Requirements 6.1, 8.4**
 */

/**
 * Workflow configuration defining workflow behavior
 */
export interface WorkflowConfig {
  /** Unique workflow identifier */
  id: string;
  
  /** Workflow name */
  name: string;
  
  /** Enable automatic commit */
  autoCommit: boolean;
  
  /** Enable automatic push */
  autoPush: boolean;
  
  /** Git configuration */
  git: {
    /** Remote repository name (default: "origin") */
    remote: string;
    
    /** Target branch */
    branch: string;
    
    /** Custom commit message template */
    commitMessageTemplate?: string;
    
    /** Use AI to generate commit messages */
    useAICommitMessage: boolean;
  };
  
  /** GitHub configuration */
  github: {
    /** GitHub username/organization */
    owner: string;
    
    /** Repository name */
    repo: string;
    
    /** GitHub access token (optional, can be from env) */
    token?: string;
  };
  
  /** MCP server configuration */
  mcp: {
    /** MCP server URL */
    serverUrl: string;
    
    /** Connection timeout in milliseconds */
    timeout: number;
  };
  
  /** Workflow options */
  options: {
    /** Request user confirmation before push */
    confirmBeforePush: boolean;
    
    /** Create pull request instead of direct push */
    createPullRequest: boolean;
    
    /** Rollback on failure */
    rollbackOnFailure: boolean;
  };
}

/**
 * Complete workflow execution result
 */
export interface WorkflowResult {
  /** Workflow identifier */
  workflowId: string;
  
  /** Execution status */
  status: 'success' | 'failed' | 'cancelled' | 'partial';
  
  /** Start timestamp */
  startTime: Date;
  
  /** End timestamp */
  endTime: Date;
  
  /** Execution steps results */
  steps: StepResult[];
  
  /** Error information (if failed) */
  error?: Error;
  
  /** Generated commit information */
  commit?: {
    hash: string;
    message: string;
    author: string;
    timestamp: Date;
  };
  
  /** Push result */
  push?: {
    remote: string;
    branch: string;
    url: string;
  };
}

/**
 * Individual step execution result
 */
export interface StepResult {
  /** Step name */
  name: string;
  
  /** Step status */
  status: 'pending' | 'running' | 'success' | 'failed' | 'skipped';
  
  /** Start timestamp */
  startTime: Date;
  
  /** End timestamp */
  endTime?: Date;
  
  /** Step output data */
  output?: any;
  
  /** Error information */
  error?: Error;
}

/**
 * Git repository status
 */
export interface GitStatus {
  /** Current branch name */
  currentBranch: string;
  
  /** Has uncommitted changes */
  hasChanges: boolean;
  
  /** Modified files */
  modified: string[];
  
  /** Added files */
  added: string[];
  
  /** Deleted files */
  deleted: string[];
  
  /** Untracked files */
  untracked: string[];
  
  /** Staged files */
  staged: string[];
  
  /** Commits ahead of remote */
  ahead: number;
  
  /** Commits behind remote */
  behind: number;
}

/**
 * Individual file change representation
 */
export interface FileChange {
  /** File path relative to repository root */
  path: string;
  
  /** Change type */
  type: 'added' | 'modified' | 'deleted' | 'renamed';
  
  /** File content (for added/modified) */
  content?: string;
  
  /** Old file path (for renamed) */
  oldPath?: string;
  
  /** Change summary */
  summary?: string;
  
  /** Lines added */
  additions?: number;
  
  /** Lines deleted */
  deletions?: number;
}

/**
 * Commit result information
 */
export interface CommitResult {
  /** Commit hash */
  hash: string;
  
  /** Commit message */
  message: string;
  
  /** Author name */
  author: string;
  
  /** Commit timestamp */
  timestamp: Date;
}

/**
 * Push result information
 */
export interface PushResult {
  /** Push success status */
  success: boolean;
  
  /** Remote repository name */
  remote: string;
  
  /** Target branch */
  branch: string;
  
  /** Commit URL on GitHub */
  url?: string;
}

/**
 * GitHub push response from MCP
 */
export interface PushResponse {
  /** Operation success */
  success: boolean;
  
  /** GitHub commit URL */
  commitUrl: string;
  
  /** Commit SHA hash */
  commitSha: string;
}

/**
 * Workflow status for monitoring
 */
export interface WorkflowStatus {
  /** Workflow identifier */
  workflowId: string;
  
  /** Current status */
  status: 'pending' | 'running' | 'paused' | 'success' | 'failed' | 'cancelled';
  
  /** Completed steps */
  completedSteps: string[];
  
  /** Current step */
  currentStep?: string;
  
  /** Total execution time in milliseconds */
  executionTime: number;
}

/**
 * Commit message structure
 */
export interface CommitMessage {
  /** Commit type (feat, fix, docs, etc.) */
  type: string;
  
  /** Scope (optional) */
  scope?: string;
  
  /** Short description */
  description: string;
  
  /** Detailed body (optional) */
  body?: string;
  
  /** Breaking changes (optional) */
  breaking?: string;
  
  /** Issue references (optional) */
  issues?: string[];
}

/**
 * Validation result
 */
export interface ValidationResult {
  /** Validation passed */
  valid: boolean;
  
  /** Validation errors */
  errors: ValidationError[];
}

/**
 * Validation error
 */
export interface ValidationError {
  /** Field name */
  field: string;
  
  /** Error message */
  message: string;
  
  /** Error code */
  code: string;
}

/**
 * Commit options
 */
export interface CommitOptions {
  /** Allow empty commits */
  allowEmpty?: boolean;
  
  /** Amend previous commit */
  amend?: boolean;
  
  /** GPG sign commit */
  sign?: boolean;
}

/**
 * MCP server configuration
 */
export interface MCPServerConfig {
  /** Server URL */
  url: string;
  
  /** Connection timeout */
  timeout: number;
  
  /** Authentication token */
  token?: string;
}

/**
 * Pull request parameters
 */
export interface PRParams {
  /** PR title */
  title: string;
  
  /** PR body */
  body: string;
  
  /** Base branch */
  base: string;
  
  /** Head branch */
  head: string;
  
  /** Draft PR */
  draft?: boolean;
}

/**
 * Repository information
 */
export interface Repository {
  /** Repository name */
  name: string;
  
  /** Owner name */
  owner: string;
  
  /** Full name (owner/repo) */
  fullName: string;
  
  /** Default branch */
  defaultBranch: string;
  
  /** Private repository */
  private: boolean;
}

/**
 * Pull request information
 */
export interface PullRequest {
  /** PR number */
  number: number;
  
  /** PR title */
  title: string;
  
  /** PR URL */
  url: string;
  
  /** PR state */
  state: 'open' | 'closed' | 'merged';
}

/**
 * Audit log entry
 */
export interface AuditLog {
  /** Timestamp */
  timestamp: Date;
  
  /** Workflow ID */
  workflowId: string;
  
  /** Action performed */
  action: string;
  
  /** User identifier */
  user: string;
  
  /** Repository */
  repository: string;
  
  /** Result */
  result: 'success' | 'failed';
  
  /** Additional details */
  details: Record<string, any>;
}

/**
 * Performance metrics
 */
export interface PerformanceMetrics {
  /** Step durations in milliseconds */
  stepDurations: Map<string, number>;
  
  /** Total duration in milliseconds */
  totalDuration: number;
  
  /** Number of files processed */
  fileCount: number;
  
  /** Bytes transferred */
  bytesTransferred: number;
  
  /** API calls made */
  apiCalls: number;
}
