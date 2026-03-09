/**
 * Constants for AI Auto Commit & Push feature
 */

/**
 * Default workflow configuration values
 */
export const DEFAULT_WORKFLOW_CONFIG = {
  autoCommit: true,
  autoPush: true,
  git: {
    remote: 'origin',
    useAICommitMessage: true,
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
} as const;

/**
 * Conventional Commits types
 */
export const COMMIT_TYPES = [
  'feat',     // New feature
  'fix',      // Bug fix
  'docs',     // Documentation changes
  'style',    // Code style changes (formatting, etc.)
  'refactor', // Code refactoring
  'test',     // Adding or updating tests
  'chore',    // Maintenance tasks
  'perf',     // Performance improvements
  'ci',       // CI/CD changes
  'build',    // Build system changes
  'revert',   // Revert previous commit
] as const;

/**
 * Workflow step names
 */
export const WORKFLOW_STEPS = {
  AI_DEVELOPMENT: 'AI Development',
  CHECK_GIT_STATUS: 'Check Git Status',
  GENERATE_COMMIT_MESSAGE: 'Generate Commit Message',
  GIT_ADD: 'Git Add',
  GIT_COMMIT: 'Git Commit',
  PUSH_TO_GITHUB: 'Push to GitHub',
} as const;

/**
 * Performance targets (in milliseconds)
 */
export const PERFORMANCE_TARGETS = {
  WORKFLOW_STARTUP: 500,
  GIT_STATUS_CHECK: 200,
  COMMIT_MESSAGE_GENERATION: 2000,
  LOCAL_COMMIT: 500,
  GITHUB_PUSH: 5000,
  COMPLETE_WORKFLOW: 10000,
} as const;

/**
 * Retry configuration
 */
export const RETRY_CONFIG = {
  MAX_RETRIES: 3,
  INITIAL_DELAY: 1000,
  BACKOFF_MULTIPLIER: 2,
} as const;

/**
 * Validation limits
 */
export const VALIDATION_LIMITS = {
  COMMIT_MESSAGE_MAX_LENGTH: 72,
  FILE_PATH_MAX_LENGTH: 4096,
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
} as const;

/**
 * Dangerous characters to sanitize from commit messages
 */
export const DANGEROUS_CHARS = ['<', '>', '\x00'] as const;

/**
 * Default commit message template
 */
export const DEFAULT_COMMIT_MESSAGE = 'chore: auto-commit by Kiro AI';

/**
 * Conventional Commits regex pattern
 */
export const CONVENTIONAL_COMMIT_PATTERN = /^(feat|fix|docs|style|refactor|test|chore|perf|ci|build|revert)(\(.+\))?: .{1,72}$/;

/**
 * GitHub API rate limits
 */
export const GITHUB_RATE_LIMITS = {
  AUTHENTICATED: 5000,
  UNAUTHENTICATED: 60,
} as const;

/**
 * System requirements
 */
export const SYSTEM_REQUIREMENTS = {
  NODE_VERSION: '18.0.0',
  GIT_VERSION: '2.20.0',
  MIN_MEMORY_MB: 512,
  MIN_DISK_MB: 100,
} as const;
