/**
 * AI Auto Commit & Push Feature
 * 
 * Main entry point for the automated Git workflow feature
 */

// Export all types
export * from './types';
export {
  WorkflowError,
  GitRepositoryError,
  AuthenticationError,
  NetworkError,
  MCPConnectionError,
  MergeConflictError,
  AIServiceError,
  PermissionError,
  ValidationError as WorkflowValidationError,
  TimeoutError,
} from './types/errors';

// Export constants
export * from './constants';

// Export core components
export * from './core';

// Export UI interfaces
export * from './ui';

// Version
export const VERSION = '1.0.0';
