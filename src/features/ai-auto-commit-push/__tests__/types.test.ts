/**
 * Tests for core types and validation
 * 
 * **Validates: Requirements 6.1, 8.4**
 */

import { describe, it, expect } from '@jest/globals';
import { v4 as uuidv4 } from 'uuid';
import { WorkflowConfig, GitStatus, FileChange } from '../types';
import { validateConfig, validateCommitMessage, validateFilePath } from '../utils/validation';
import { sanitizeCommitMessage, sanitizeFilePath } from '../utils/sanitization';
import { formatConventionalCommit } from '../utils/formatting';

describe('WorkflowConfig Type', () => {
  it('should create a valid WorkflowConfig', () => {
    const config: WorkflowConfig = {
      id: uuidv4(),
      name: 'Test Workflow',
      autoCommit: true,
      autoPush: true,
      git: {
        remote: 'origin',
        branch: 'main',
        useAICommitMessage: true,
      },
      github: {
        owner: 'testuser',
        repo: 'testrepo',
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

    expect(config.id).toBeDefined();
    expect(config.name).toBe('Test Workflow');
    expect(config.git.branch).toBe('main');
  });

  it('should validate a valid config', () => {
    const config = {
      id: uuidv4(),
      name: 'Test Workflow',
      autoCommit: true,
      autoPush: true,
      git: {
        remote: 'origin',
        branch: 'main',
        useAICommitMessage: true,
      },
      github: {
        owner: 'testuser',
        repo: 'testrepo',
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

    const result = validateConfig(config);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject config with invalid UUID', () => {
    const config = {
      id: 'invalid-uuid',
      name: 'Test Workflow',
      autoCommit: true,
      autoPush: true,
      git: {
        remote: 'origin',
        branch: 'main',
        useAICommitMessage: true,
      },
      github: {
        owner: 'testuser',
        repo: 'testrepo',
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

    const result = validateConfig(config);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors[0].field).toBe('id');
  });

  it('should reject config with empty name', () => {
    const config = {
      id: uuidv4(),
      name: '',
      autoCommit: true,
      autoPush: true,
      git: {
        remote: 'origin',
        branch: 'main',
        useAICommitMessage: true,
      },
      github: {
        owner: 'testuser',
        repo: 'testrepo',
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

    const result = validateConfig(config);
    expect(result.valid).toBe(false);
  });

  it('should reject config with empty branch', () => {
    const config = {
      id: uuidv4(),
      name: 'Test',
      autoCommit: true,
      autoPush: true,
      git: {
        remote: 'origin',
        branch: '',
        useAICommitMessage: true,
      },
      github: {
        owner: 'testuser',
        repo: 'testrepo',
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

    const result = validateConfig(config);
    expect(result.valid).toBe(false);
  });
});

describe('GitStatus Type', () => {
  it('should create a valid GitStatus', () => {
    const status: GitStatus = {
      currentBranch: 'main',
      hasChanges: true,
      modified: ['file1.ts', 'file2.ts'],
      added: ['file3.ts'],
      deleted: [],
      untracked: [],
      staged: ['file1.ts'],
      ahead: 1,
      behind: 0,
    };

    expect(status.currentBranch).toBe('main');
    expect(status.hasChanges).toBe(true);
    expect(status.modified).toHaveLength(2);
  });
});

describe('FileChange Type', () => {
  it('should create a valid FileChange', () => {
    const change: FileChange = {
      path: 'src/test.ts',
      type: 'modified',
      content: 'console.log("test");',
      additions: 1,
      deletions: 0,
    };

    expect(change.path).toBe('src/test.ts');
    expect(change.type).toBe('modified');
  });
});

describe('Commit Message Validation', () => {
  it('should validate correct conventional commit', () => {
    expect(validateCommitMessage('feat: add new feature')).toBe(true);
    expect(validateCommitMessage('fix: resolve bug')).toBe(true);
    expect(validateCommitMessage('docs: update readme')).toBe(true);
    expect(validateCommitMessage('feat(api): add endpoint')).toBe(true);
  });

  it('should reject invalid commit messages', () => {
    expect(validateCommitMessage('')).toBe(false);
    expect(validateCommitMessage('invalid message')).toBe(false);
    expect(validateCommitMessage('feat:')).toBe(false);
  });

  it('should reject commit messages that are too long', () => {
    const longMessage = 'feat: ' + 'a'.repeat(100);
    expect(validateCommitMessage(longMessage)).toBe(false);
  });
});

describe('File Path Validation', () => {
  it('should validate correct file paths', () => {
    expect(validateFilePath('src/test.ts')).toBe(true);
    expect(validateFilePath('folder/subfolder/file.js')).toBe(true);
  });

  it('should reject path traversal attempts', () => {
    expect(validateFilePath('../etc/passwd')).toBe(false);
    expect(validateFilePath('/etc/passwd')).toBe(false);
    expect(validateFilePath('folder/../../../etc/passwd')).toBe(false);
  });

  it('should reject empty paths', () => {
    expect(validateFilePath('')).toBe(false);
    expect(validateFilePath('   ')).toBe(false);
  });
});

describe('Commit Message Sanitization', () => {
  it('should remove dangerous characters', () => {
    const message = 'feat: add <script>alert("xss")</script>';
    const sanitized = sanitizeCommitMessage(message);
    expect(sanitized).not.toContain('<');
    expect(sanitized).not.toContain('>');
  });

  it('should trim whitespace', () => {
    const message = '  feat: add feature  ';
    const sanitized = sanitizeCommitMessage(message);
    expect(sanitized).toBe('feat: add feature');
  });
});

describe('File Path Sanitization', () => {
  it('should remove leading slashes', () => {
    expect(sanitizeFilePath('/etc/passwd')).toBe('etc/passwd');
  });

  it('should remove path traversal', () => {
    expect(sanitizeFilePath('../etc/passwd')).toBe('etc/passwd');
  });

  it('should normalize path separators', () => {
    expect(sanitizeFilePath('folder\\file.txt')).toBe('folder/file.txt');
  });
});

describe('Conventional Commit Formatting', () => {
  it('should format commit message correctly', () => {
    const message = formatConventionalCommit({
      type: 'feat',
      description: 'add new feature',
    });

    expect(message).toBe('feat: add new feature');
  });

  it('should format commit with scope', () => {
    const message = formatConventionalCommit({
      type: 'fix',
      scope: 'api',
      description: 'resolve bug',
    });

    expect(message).toBe('fix(api): resolve bug');
  });

  it('should format commit with body', () => {
    const message = formatConventionalCommit({
      type: 'feat',
      description: 'add feature',
      body: 'This is a detailed description',
    });

    expect(message).toContain('feat: add feature');
    expect(message).toContain('This is a detailed description');
  });
});
