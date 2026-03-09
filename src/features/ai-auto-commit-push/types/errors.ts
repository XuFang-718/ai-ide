/**
 * Custom error types for AI Auto Commit & Push feature
 * 
 * **Validates: Requirements 7.1, 7.2, 7.4, 9.2**
 */

/**
 * Base error class for workflow errors
 */
export class WorkflowError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'WorkflowError';
    Object.setPrototypeOf(this, WorkflowError.prototype);
  }
}

/**
 * Git repository error
 * Thrown when directory is not a Git repository
 */
export class GitRepositoryError extends WorkflowError {
  constructor(message: string = 'Not a git repository') {
    super(message, 'GIT_REPOSITORY_ERROR');
    this.name = 'GitRepositoryError';
    Object.setPrototypeOf(this, GitRepositoryError.prototype);
  }
}

/**
 * Authentication error
 * Thrown when GitHub token is invalid or expired
 */
export class AuthenticationError extends WorkflowError {
  constructor(message: string = 'Authentication failed') {
    super(message, 'AUTHENTICATION_ERROR');
    this.name = 'AuthenticationError';
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}

/**
 * Network error
 * Thrown when network connection fails
 */
export class NetworkError extends WorkflowError {
  constructor(message: string = 'Network connection failed') {
    super(message, 'NETWORK_ERROR');
    this.name = 'NetworkError';
    Object.setPrototypeOf(this, NetworkError.prototype);
  }
}

/**
 * MCP connection error
 * Thrown when MCP server connection fails
 */
export class MCPConnectionError extends WorkflowError {
  constructor(message: string = 'MCP server connection failed') {
    super(message, 'MCP_CONNECTION_ERROR');
    this.name = 'MCPConnectionError';
    Object.setPrototypeOf(this, MCPConnectionError.prototype);
  }
}

/**
 * Merge conflict error
 * Thrown when merge conflicts are detected
 */
export class MergeConflictError extends WorkflowError {
  constructor(
    message: string = 'Merge conflict detected',
    public conflictFiles: string[] = []
  ) {
    super(message, 'MERGE_CONFLICT_ERROR');
    this.name = 'MergeConflictError';
    Object.setPrototypeOf(this, MergeConflictError.prototype);
  }
}

/**
 * AI service error
 * Thrown when AI service is unavailable or fails
 */
export class AIServiceError extends WorkflowError {
  constructor(message: string = 'AI service unavailable') {
    super(message, 'AI_SERVICE_ERROR');
    this.name = 'AIServiceError';
    Object.setPrototypeOf(this, AIServiceError.prototype);
  }
}

/**
 * Permission error
 * Thrown when file permissions are insufficient
 */
export class PermissionError extends WorkflowError {
  constructor(message: string = 'Permission denied', public filePath?: string) {
    super(message, 'PERMISSION_ERROR');
    this.name = 'PermissionError';
    Object.setPrototypeOf(this, PermissionError.prototype);
  }
}

/**
 * Validation error
 * Thrown when configuration validation fails
 */
export class ValidationError extends WorkflowError {
  constructor(
    message: string = 'Validation failed',
    public errors: Array<{ field: string; message: string }> = []
  ) {
    super(message, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/**
 * Timeout error
 * Thrown when operation times out
 */
export class TimeoutError extends WorkflowError {
  constructor(message: string = 'Operation timed out', public operation?: string) {
    super(message, 'TIMEOUT_ERROR');
    this.name = 'TimeoutError';
    Object.setPrototypeOf(this, TimeoutError.prototype);
  }
}
