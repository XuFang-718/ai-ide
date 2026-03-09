/**
 * Performance tests for GitManager parallel execution optimization
 * 
 * **Validates: Requirements 11.1, 11.4**
 */

import { GitManager } from '../core/GitManager';
import simpleGit, { SimpleGit } from 'simple-git';

// Mock simple-git
jest.mock('simple-git');

describe('GitManager Performance Optimization', () => {
  let gitManager: GitManager;
  let mockGit: jest.Mocked<SimpleGit>;

  beforeEach(() => {
    mockGit = {
      revparse: jest.fn(),
      status: jest.fn(),
      raw: jest.fn(),
      add: jest.fn(),
      commit: jest.fn(),
      log: jest.fn(),
      push: jest.fn(),
    } as any;

    (simpleGit as jest.MockedFunction<typeof simpleGit>).mockReturnValue(mockGit);
    gitManager = new GitManager(process.cwd());
  });

  describe('getStatus parallel execution', () => {
    it('should execute getCurrentBranch and status in parallel', async () => {
      // Mock repository check
      mockGit.revparse.mockResolvedValueOnce('.git');

      // Track execution order
      const executionOrder: string[] = [];
      let branchDelay = 50;
      let statusDelay = 50;

      // Mock getCurrentBranch with delay
      mockGit.revparse
        .mockResolvedValueOnce('.git') // for isGitRepository in getCurrentBranch
        .mockImplementationOnce(async () => {
          executionOrder.push('branch-start');
          await new Promise(resolve => setTimeout(resolve, branchDelay));
          executionOrder.push('branch-end');
          return 'main';
        });

      // Mock status with delay
      mockGit.status.mockImplementationOnce(async () => {
        executionOrder.push('status-start');
        await new Promise(resolve => setTimeout(resolve, statusDelay));
        executionOrder.push('status-end');
        return {
          not_added: [],
          conflicted: [],
          created: [],
          deleted: [],
          modified: [],
          renamed: [],
          files: [],
          staged: [],
          ahead: 0,
          behind: 0,
          current: 'main',
          tracking: 'origin/main',
          isClean: () => true,
        } as any;
      });

      const startTime = Date.now();
      await gitManager.getStatus();
      const duration = Date.now() - startTime;

      // Verify parallel execution
      // If executed in parallel, both should start before either ends
      const branchStartIndex = executionOrder.indexOf('branch-start');
      const statusStartIndex = executionOrder.indexOf('status-start');
      const branchEndIndex = executionOrder.indexOf('branch-end');
      const statusEndIndex = executionOrder.indexOf('status-end');

      // Both should start (order doesn't matter)
      expect(branchStartIndex).toBeGreaterThanOrEqual(0);
      expect(statusStartIndex).toBeGreaterThanOrEqual(0);

      // At least one should start before the other ends (indicating parallel execution)
      const parallelExecution = 
        (branchStartIndex < statusEndIndex && statusStartIndex < branchEndIndex) ||
        (statusStartIndex < branchEndIndex && branchStartIndex < statusEndIndex);
      
      expect(parallelExecution).toBe(true);

      // Total duration should be close to max(branchDelay, statusDelay), not sum
      // Allow some overhead for Promise.all coordination
      // In parallel execution, duration should be significantly less than sequential (sum)
      expect(duration).toBeLessThan(branchDelay + statusDelay);
    });

    it('should complete getStatus faster with parallel execution', async () => {
      // Mock repository check
      mockGit.revparse.mockResolvedValue('.git');

      const delay = 30; // ms per operation

      // Mock with delays
      mockGit.revparse
        .mockResolvedValueOnce('.git') // isGitRepository
        .mockResolvedValueOnce('.git') // getCurrentBranch isGitRepository
        .mockImplementationOnce(async () => {
          await new Promise(resolve => setTimeout(resolve, delay));
          return 'main';
        });

      mockGit.status.mockImplementationOnce(async () => {
        await new Promise(resolve => setTimeout(resolve, delay));
        return {
          not_added: [],
          conflicted: [],
          created: [],
          deleted: [],
          modified: [],
          renamed: [],
          files: [],
          staged: [],
          ahead: 0,
          behind: 0,
          current: 'main',
          tracking: 'origin/main',
          isClean: () => true,
        } as any;
      });

      const startTime = Date.now();
      const result = await gitManager.getStatus();
      const duration = Date.now() - startTime;

      // Verify result is correct
      expect(result.currentBranch).toBe('main');
      expect(result.hasChanges).toBe(false);

      // Duration should be close to delay (parallel), not 2*delay (sequential)
      // Allow some overhead
      expect(duration).toBeLessThan(delay * 1.8);
    });

    it('should handle errors in parallel operations correctly', async () => {
      // Mock repository check
      mockGit.revparse.mockResolvedValueOnce('.git');

      // Mock getCurrentBranch to throw error
      mockGit.revparse
        .mockResolvedValueOnce('.git') // isGitRepository in getCurrentBranch
        .mockRejectedValueOnce(new Error('Branch error'));

      // Mock status to succeed
      mockGit.status.mockResolvedValue({
        not_added: [],
        conflicted: [],
        created: [],
        deleted: [],
        modified: [],
        renamed: [],
        files: [],
        staged: [],
        ahead: 0,
        behind: 0,
        current: 'main',
        tracking: 'origin/main',
        isClean: () => true,
      } as any);

      // Should propagate error from getCurrentBranch
      await expect(gitManager.getStatus()).rejects.toThrow('Branch error');
    });
  });

  describe('Performance benchmarks', () => {
    it('should meet performance target for getStatus (< 200ms for small repos)', async () => {
      // Mock repository check
      mockGit.revparse.mockResolvedValue('.git');

      // Mock with realistic delays
      mockGit.revparse
        .mockResolvedValueOnce('.git') // isGitRepository
        .mockResolvedValueOnce('.git') // getCurrentBranch isGitRepository
        .mockResolvedValueOnce('main'); // getCurrentBranch result

      mockGit.status.mockResolvedValue({
        not_added: ['file1.txt'],
        conflicted: [],
        created: [],
        deleted: [],
        modified: ['file2.txt'],
        renamed: [],
        files: [
          { path: 'file1.txt', index: '?', working_dir: '?' },
          { path: 'file2.txt', index: ' ', working_dir: 'M' },
        ],
        staged: [],
        ahead: 0,
        behind: 0,
        current: 'main',
        tracking: 'origin/main',
        isClean: () => false,
      } as any);

      mockGit.raw.mockResolvedValue('0\t1');

      const startTime = Date.now();
      const result = await gitManager.getStatus();
      const duration = Date.now() - startTime;

      // Verify result
      expect(result.currentBranch).toBe('main');
      expect(result.hasChanges).toBe(true);
      expect(result.modified).toContain('file2.txt');
      expect(result.untracked).toContain('file1.txt');

      // Performance target: < 200ms (Requirement 11.2)
      // In tests with mocks, should be much faster
      expect(duration).toBeLessThan(200);
    });
  });
});
