/**
 * Validation utilities using Zod
 * 
 * **Validates: Requirements 6.1, 6.5**
 */

import { z } from 'zod';
import { WorkflowConfig, ValidationResult, ValidationError as ValidationErrorType } from '../types';
import { ValidationError } from '../types/errors';
import { VALIDATION_LIMITS, CONVENTIONAL_COMMIT_PATTERN } from '../constants';

/**
 * Zod schema for WorkflowConfig validation
 */
export const WorkflowConfigSchema = z.object({
  id: z.string().uuid('ID must be a valid UUID'),
  name: z.string().min(1, 'Name cannot be empty'),
  autoCommit: z.boolean(),
  autoPush: z.boolean(),
  git: z.object({
    remote: z.string().default('origin'),
    branch: z.string().min(1, 'Branch cannot be empty'),
    commitMessageTemplate: z.string().optional(),
    useAICommitMessage: z.boolean(),
  }),
  github: z.object({
    owner: z.string().min(1, 'GitHub owner cannot be empty'),
    repo: z.string().min(1, 'GitHub repo cannot be empty'),
    token: z.string().optional(),
  }),
  mcp: z.object({
    serverUrl: z.string().url('MCP server URL must be valid'),
    timeout: z.number().positive('Timeout must be greater than 0'),
  }),
  options: z.object({
    confirmBeforePush: z.boolean(),
    createPullRequest: z.boolean(),
    rollbackOnFailure: z.boolean(),
  }),
});

/**
 * Validate workflow configuration
 * 
 * @param config - Configuration to validate
 * @returns Validation result with errors if any
 */
export function validateConfig(config: unknown): ValidationResult {
  try {
    WorkflowConfigSchema.parse(config);
    return {
      valid: true,
      errors: [],
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: ValidationErrorType[] = error.errors.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
        code: err.code,
      }));
      
      return {
        valid: false,
        errors,
      };
    }
    
    return {
      valid: false,
      errors: [
        {
          field: 'unknown',
          message: 'Unknown validation error',
          code: 'UNKNOWN_ERROR',
        },
      ],
    };
  }
}

/**
 * Validate and throw if invalid
 * 
 * @param config - Configuration to validate
 * @throws ValidationError if validation fails
 */
export function validateConfigOrThrow(config: unknown): asserts config is WorkflowConfig {
  const result = validateConfig(config);
  if (!result.valid) {
    throw new ValidationError(
      'Configuration validation failed',
      result.errors.map((err) => ({
        field: err.field,
        message: err.message,
      }))
    );
  }
}

/**
 * Validate commit message format
 * 
 * @param message - Commit message to validate
 * @returns True if valid, false otherwise
 */
export function validateCommitMessage(message: string): boolean {
  if (!message || message.trim().length === 0) {
    return false;
  }
  
  const lines = message.split('\n');
  const titleLine = lines[0];
  
  // Check title line length
  if (titleLine.length > VALIDATION_LIMITS.COMMIT_MESSAGE_MAX_LENGTH) {
    return false;
  }
  
  // Check Conventional Commits format
  return CONVENTIONAL_COMMIT_PATTERN.test(titleLine);
}

/**
 * Validate file path
 * 
 * @param path - File path to validate
 * @returns True if valid, false otherwise
 */
export function validateFilePath(path: string): boolean {
  if (!path || path.trim().length === 0) {
    return false;
  }
  
  // Check length
  if (path.length > VALIDATION_LIMITS.FILE_PATH_MAX_LENGTH) {
    return false;
  }
  
  // Prevent path traversal
  if (path.includes('..') || path.startsWith('/')) {
    return false;
  }
  
  return true;
}

/**
 * Validate GitHub repository format
 * 
 * @param owner - Repository owner
 * @param repo - Repository name
 * @returns True if valid, false otherwise
 */
export function validateGitHubRepo(owner: string, repo: string): boolean {
  const repoPattern = /^[a-zA-Z0-9_.-]+$/;
  return repoPattern.test(owner) && repoPattern.test(repo);
}

/**
 * Validate branch name
 * 
 * @param branch - Branch name to validate
 * @returns True if valid, false otherwise
 */
export function validateBranchName(branch: string): boolean {
  if (!branch || branch.trim().length === 0) {
    return false;
  }
  
  // Git branch name rules
  const invalidPatterns = [
    /^\./,           // Cannot start with .
    /\.\.$/,         // Cannot end with ..
    /\.\./,          // Cannot contain ..
    /\/\//,          // Cannot contain //
    /@\{/,           // Cannot contain @{
    /[\x00-\x1f\x7f]/, // No control characters
    /[~^:?*\[\\]/,   // No special characters
  ];
  
  return !invalidPatterns.some((pattern) => pattern.test(branch));
}
