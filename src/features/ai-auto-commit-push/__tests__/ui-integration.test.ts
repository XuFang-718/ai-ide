/**
 * Unit tests for UI Integration Interfaces
 * 
 * Minimal test coverage for core UI functionality:
 * - WorkflowConfigUI: Configuration interface
 * - WorkflowEventEmitter: Status monitoring interface
 * - PushConfirmationDialog: Confirmation dialog interface
 * 
 * **Validates: Requirements 12.1, 12.2, 12.3, 12.4, 12.5**
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { WorkflowConfigUI } from '../ui/WorkflowConfigUI';
import { WorkflowEventEmitter, WorkflowEventType } from '../core/WorkflowEventEmitter';
import { PushConfirmationDialog } from '../ui/PushConfirmationDialog';
import type { WorkflowConfig, FileChange } from '../types';
import * as fs from 'fs/promises';

// Mock fs/promises
jest.mock('fs/promises');

describe('UI Integration - WorkflowConfigUI', () => {
  let configUI: WorkflowConfigUI;
  const mockConfigPath = '/test/.kiro/workflows/test-config.json';

  beforeEach(() => {
    jest.clearAllMocks();
    configUI = new WorkflowConfigUI(mockConfigPath);
  });

  /**
   * **Validates: Requirement 12.1** - Configuration UI interface
   */
  describe('Configuration Interface', () => {
    it('should convert config to form data', async () => {
      const mockConfig: WorkflowConfig = {
        id: '550e8400-e29b-41d4-a716-446655440000',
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

      (fs.readFile as jest.MockedFunction<typeof fs.readFile>).mockResolvedValue(
        JSON.stringify(mockConfig)
      );

      const formData = await configUI.getFormData();

      expect(formData.name).toBe('Test Workflow');
      expect(formData.autoCommit).toBe(true);
      expect(formData.gitBranch).toBe('main');
      expect(formData.githubOwner).toBe('testuser');
    });

    it('should validate form data', async () => {
      const mockConfig: WorkflowConfig = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Test',
        autoCommit: true,
        autoPush: false,
        git: { remote: 'origin', branch: 'main', useAICommitMessage: true },
        github: { owner: 'user', repo: 'repo' },
        mcp: { serverUrl: 'http://localhost:3000', timeout: 30000 },
        options: { confirmBeforePush: false, createPullRequest: false, rollbackOnFailure: true },
      };

      (fs.readFile as jest.MockedFunction<typeof fs.readFile>).mockResolvedValue(
        JSON.stringify(mockConfig)
      );

      const feedback = await configUI.validateFormData({
        name: 'Valid Name',
        gitBranch: 'feature-branch',
      });

      expect(feedback.isValid).toBe(true);
      expect(feedback.fieldErrors).toEqual({});
    });

    it('should return field metadata for UI rendering', () => {
      const metadata = configUI.getFieldMetadata();

      expect(metadata.length).toBeGreaterThan(0);
      expect(metadata.some(f => f.field === 'name')).toBe(true);
      expect(metadata.some(f => f.field === 'autoCommit')).toBe(true);
      expect(metadata.some(f => f.field === 'gitBranch')).toBe(true);
    });

    it('should group fields by section', () => {
      const grouped = configUI.getFieldsBySection();

      expect(grouped.basic).toBeDefined();
      expect(grouped.workflow).toBeDefined();
      expect(grouped.git).toBeDefined();
      expect(grouped.github).toBeDefined();
      expect(grouped.options).toBeDefined();
    });
  });
});

describe('UI Integration - WorkflowEventEmitter', () => {
  let emitter: WorkflowEventEmitter;

  beforeEach(() => {
    emitter = new WorkflowEventEmitter();
  });

  /**
   * **Validates: Requirement 12.2** - Real-time status monitoring
   */
  describe('Status Monitoring Interface', () => {
    it('should emit workflow started event', (done) => {
      const testData = {
        workflowId: 'test-workflow',
        timestamp: new Date(),
        totalSteps: 5,
      };

      emitter.onWorkflowStarted((data) => {
        expect(data.workflowId).toBe('test-workflow');
        expect(data.totalSteps).toBe(5);
        done();
      });

      emitter.emitWorkflowStarted(testData);
    });

    it('should emit step progress events', (done) => {
      const testData = {
        workflowId: 'test-workflow',
        stepName: 'Git Commit',
        progress: 50,
        message: 'Committing changes...',
        timestamp: new Date(),
      };

      emitter.onStepProgress((data) => {
        expect(data.stepName).toBe('Git Commit');
        expect(data.progress).toBe(50);
        done();
      });

      emitter.emitStepProgress(testData);
    });

    it('should emit workflow completed event', (done) => {
      const testData = {
        workflowId: 'test-workflow',
        duration: 5000,
        completedSteps: ['Step 1', 'Step 2'],
        timestamp: new Date(),
        commit: {
          hash: 'abc123',
          message: 'feat: add feature',
        },
      };

      emitter.onWorkflowCompleted((data) => {
        expect(data.workflowId).toBe('test-workflow');
        expect(data.commit?.hash).toBe('abc123');
        done();
      });

      emitter.emitWorkflowCompleted(testData);
    });
  });

  /**
   * **Validates: Requirement 12.3, 12.4** - Success and failure notifications
   */
  describe('Notification Interface', () => {
    it('should emit workflow failed event', (done) => {
      const testData = {
        workflowId: 'test-workflow',
        error: new Error('Test error'),
        failedStep: 'Git Push',
        completedSteps: ['Git Commit'],
        timestamp: new Date(),
      };

      emitter.onWorkflowFailed((data) => {
        expect(data.error.message).toBe('Test error');
        expect(data.failedStep).toBe('Git Push');
        done();
      });

      emitter.emitWorkflowFailed(testData);
    });

    it('should support multiple listeners', () => {
      let listener1Called = false;
      let listener2Called = false;

      emitter.onWorkflowStarted(() => {
        listener1Called = true;
      });

      emitter.onWorkflowStarted(() => {
        listener2Called = true;
      });

      emitter.emitWorkflowStarted({
        workflowId: 'test',
        timestamp: new Date(),
        totalSteps: 1,
      });

      expect(listener1Called).toBe(true);
      expect(listener2Called).toBe(true);
    });

    it('should return listener count', () => {
      emitter.onWorkflowStarted(() => {});
      emitter.onWorkflowStarted(() => {});

      const count = emitter.getListenerCount(WorkflowEventType.WORKFLOW_STARTED);
      expect(count).toBe(2);
    });
  });
});

describe('UI Integration - PushConfirmationDialog', () => {
  let dialog: PushConfirmationDialog;

  beforeEach(() => {
    dialog = new PushConfirmationDialog();
  });

  /**
   * **Validates: Requirement 12.5** - Confirmation dialog interface
   */
  describe('Confirmation Dialog Interface', () => {
    it('should format confirmation data for display', () => {
      const confirmData = {
        repository: 'testuser/testrepo',
        branch: 'main',
        commitMessage: 'feat: add new feature',
        files: ['src/file1.ts', 'src/file2.ts'],
      };

      const formatted = dialog.formatForDisplay(confirmData);

      expect(formatted.repository).toBe('testuser/testrepo');
      expect(formatted.branch).toBe('main');
      expect(formatted.fileChanges.length).toBe(2);
      expect(formatted.statistics.total).toBe(2);
    });

    it('should create prompt message with file list', () => {
      const confirmData = {
        repository: 'testuser/testrepo',
        branch: 'main',
        commitMessage: 'feat: add feature',
        files: ['src/test.ts'],
        commitHash: 'abc123def456',
      };

      const message = dialog.createPromptMessage(confirmData);

      expect(message).toContain('testuser/testrepo');
      expect(message).toContain('main');
      expect(message).toContain('feat: add feature');
      expect(message).toContain('src/test.ts');
      expect(message).toContain('abc123d'); // Short hash
    });

    it('should validate confirmation data', () => {
      const validData = {
        repository: 'owner/repo',
        branch: 'main',
        commitMessage: 'test commit',
        files: ['file.ts'],
      };

      const result = dialog.validateConfirmationData(validData);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect invalid confirmation data', () => {
      const invalidData = {
        repository: 'invalid-format',
        branch: '',
        commitMessage: 'test',
        files: [],
      };

      const result = dialog.validateConfirmationData(invalidData);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should create confirmation result', () => {
      const result = dialog.createResult(true);

      expect(result.confirmed).toBe(true);
      expect(result.timestamp).toBeInstanceOf(Date);
    });

    it('should handle file changes with statistics', () => {
      const fileChanges: FileChange[] = [
        { path: 'file1.ts', type: 'added', additions: 10, deletions: 0 },
        { path: 'file2.ts', type: 'modified', additions: 5, deletions: 3 },
        { path: 'file3.ts', type: 'deleted', additions: 0, deletions: 20 },
      ];

      const confirmData = {
        repository: 'owner/repo',
        branch: 'main',
        commitMessage: 'test',
        files: ['file1.ts', 'file2.ts', 'file3.ts'],
        fileChanges,
      };

      const formatted = dialog.formatForDisplay(confirmData);

      expect(formatted.statistics.added).toBe(1);
      expect(formatted.statistics.modified).toBe(1);
      expect(formatted.statistics.deleted).toBe(1);
      expect(formatted.statistics.totalAdditions).toBe(15);
      expect(formatted.statistics.totalDeletions).toBe(23);
    });
  });
});
