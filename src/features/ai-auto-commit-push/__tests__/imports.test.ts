/**
 * Test that all exports are accessible
 */

import { describe, it, expect } from '@jest/globals';

describe('Feature Exports', () => {
  it('should export all types from main index', async () => {
    const module = await import('../index');
    
    // Check constants
    expect(module.DEFAULT_WORKFLOW_CONFIG).toBeDefined();
    expect(module.COMMIT_TYPES).toBeDefined();
    expect(module.WORKFLOW_STEPS).toBeDefined();
    expect(module.PERFORMANCE_TARGETS).toBeDefined();
    expect(module.RETRY_CONFIG).toBeDefined();
    expect(module.VALIDATION_LIMITS).toBeDefined();
    expect(module.VERSION).toBeDefined();
  });

  it('should export error classes', async () => {
    const module = await import('../types/errors');
    
    expect(module.WorkflowError).toBeDefined();
    expect(module.GitRepositoryError).toBeDefined();
    expect(module.AuthenticationError).toBeDefined();
    expect(module.NetworkError).toBeDefined();
    expect(module.MCPConnectionError).toBeDefined();
    expect(module.MergeConflictError).toBeDefined();
    expect(module.AIServiceError).toBeDefined();
    expect(module.PermissionError).toBeDefined();
    expect(module.ValidationError).toBeDefined();
    expect(module.TimeoutError).toBeDefined();
  });

  it('should export validation utilities', async () => {
    const module = await import('../utils/validation');
    
    expect(module.validateConfig).toBeDefined();
    expect(module.validateConfigOrThrow).toBeDefined();
    expect(module.validateCommitMessage).toBeDefined();
    expect(module.validateFilePath).toBeDefined();
    expect(module.validateGitHubRepo).toBeDefined();
    expect(module.validateBranchName).toBeDefined();
  });

  it('should export sanitization utilities', async () => {
    const module = await import('../utils/sanitization');
    
    expect(module.sanitizeCommitMessage).toBeDefined();
    expect(module.sanitizeFilePath).toBeDefined();
    expect(module.redactSensitiveInfo).toBeDefined();
    expect(module.sanitizeForLogging).toBeDefined();
    expect(module.escapeShellArg).toBeDefined();
    expect(module.sanitizeUrl).toBeDefined();
  });

  it('should export formatting utilities', async () => {
    const module = await import('../utils/formatting');
    
    expect(module.formatConventionalCommit).toBeDefined();
    expect(module.parseConventionalCommit).toBeDefined();
    expect(module.formatFileSize).toBeDefined();
    expect(module.formatDuration).toBeDefined();
    expect(module.formatTimestamp).toBeDefined();
    expect(module.truncateText).toBeDefined();
    expect(module.formatGitStatusSummary).toBeDefined();
  });
});
