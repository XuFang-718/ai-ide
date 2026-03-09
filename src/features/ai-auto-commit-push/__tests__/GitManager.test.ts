/**
 * Unit tests for GitManager
 * 
 * **Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.5, 4.1, 4.2, 4.3, 4.5**
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { GitManager } from '../core/GitManager';
import { GitRepositoryError } from '../types/errors';
import simpleGit, { SimpleGit, StatusResult } from 'simple-git';

// Mock simple-git
jest.mock('simple-git');

describe('GitManager', () => {
  let gitManager: GitManager;
  let mockGit: jest.Mocked<SimpleGit>;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Create mock git instance
    mockGit = {
      revparse: jest.fn(),
      status: jest.fn(),
      raw: jest.fn(),
      add: jest.fn(),
      commit: jest.fn(),
      log: jest.fn(),
      push: jest.fn(),
    } as any;

    // Mock simpleGit to return our mock instance
    (simpleGit as jest.MockedFunction<typeof simpleGit>).mockReturnValue(mockGit);

    gitManager = new GitManager('/test/repo');
  });

  describe('isGitRepository', () => {
    it('should return true for valid Git repository', async () => {
      mockGit.revparse.mockResolvedValue('.git');

      const result = await gitManager.isGitRepository();

      expect(result).toBe(true);
      expect(mockGit.revparse).toHaveBeenCalledWith(['--git-dir']);
    });

    it('should return false for non-Git directory', async () => {
      mockGit.revparse.mockRejectedValue(new Error('Not a git repository'));

      const result = await gitManager.isGitRepository();

      expect(result).toBe(false);
    });
  });

  describe('getCurrentBranch', () => {
    it('should return current branch name', async () => {
      mockGit.revparse.mockResolvedValueOnce('.git'); // isGitRepository check
      mockGit.revparse.mockResolvedValueOnce('main\n'); // getCurrentBranch

      const branch = await gitManager.getCurrentBranch();

      expect(branch).toBe('main');
      expect(mockGit.revparse).toHaveBeenCalledWith(['--abbrev-ref', 'HEAD']);
    });

    it('should throw GitRepositoryError for non-Git directory', async () => {
      mockGit.revparse.mockRejectedValue(new Error('Not a git repository'));

      await expect(gitManager.getCurrentBranch()).rejects.toThrow(GitRepositoryError);
    });
  });

  describe('getStatus', () => {
    it('should return complete Git status with changes', async () => {
      // Mock isGitRepository (called in getStatus)
      mockGit.revparse.mockResolvedValueOnce('.git' as any);
      // Mock isGitRepository (called in getCurrentBranch within getStatus)
      mockGit.revparse.mockResolvedValueOnce('.git' as any);
      // Mock getCurrentBranch
      mockGit.revparse.mockResolvedValueOnce('main' as any);

      // Mock status
      const mockStatus: StatusResult = {
        not_added: ['untracked.ts'],
        conflicted: [],
        created: [],
        deleted: [],
        modified: [],
        renamed: [],
        staged: ['staged.ts'],
        files: [
          { path: 'modified.ts', index: 'M', working_dir: ' ' },
          { path: 'added.ts', index: 'A', working_dir: ' ' },
          { path: 'deleted.ts', index: 'D', working_dir: ' ' },
          { path: 'working-modified.ts', index: ' ', working_dir: 'M' },
        ],
        ahead: 0,
        behind: 0,
        current: 'main',
        tracking: 'origin/main',
        detached: false,
        isClean: () => false,
      };
      mockGit.status.mockResolvedValue(mockStatus);

      // Mock rev-list for ahead/behind
      mockGit.raw.mockResolvedValue('0\t1');

      const status = await gitManager.getStatus();

      expect(status.currentBranch).toBe('main');
      expect(status.hasChanges).toBe(true);
      expect(status.modified).toContain('modified.ts');
      expect(status.modified).toContain('working-modified.ts');
      expect(status.added).toContain('added.ts');
      expect(status.deleted).toContain('deleted.ts');
      expect(status.untracked).toContain('untracked.ts');
      expect(status.staged).toContain('staged.ts');
      expect(status.ahead).toBe(1);
      expect(status.behind).toBe(0);
    });

    it('should return status with no changes', async () => {
      mockGit.revparse.mockResolvedValueOnce('.git' as any);
      mockGit.revparse.mockResolvedValueOnce('.git' as any);
      mockGit.revparse.mockResolvedValueOnce('main' as any);

      const mockStatus: StatusResult = {
        not_added: [],
        conflicted: [],
        created: [],
        deleted: [],
        modified: [],
        renamed: [],
        staged: [],
        files: [],
        ahead: 0,
        behind: 0,
        current: 'main',
        tracking: 'origin/main',
        detached: false,
        isClean: () => true,
      };
      mockGit.status.mockResolvedValue(mockStatus);
      mockGit.raw.mockResolvedValue('0\t0');

      const status = await gitManager.getStatus();

      expect(status.hasChanges).toBe(false);
      expect(status.modified).toHaveLength(0);
      expect(status.added).toHaveLength(0);
      expect(status.deleted).toHaveLength(0);
      expect(status.untracked).toHaveLength(0);
    });

    it('should handle missing tracking branch', async () => {
      mockGit.revparse.mockResolvedValueOnce('.git' as any);
      mockGit.revparse.mockResolvedValueOnce('.git' as any);
      mockGit.revparse.mockResolvedValueOnce('feature-branch' as any);

      const mockStatus: StatusResult = {
        not_added: [],
        conflicted: [],
        created: [],
        deleted: [],
        modified: [],
        renamed: [],
        staged: [],
        files: [],
        ahead: 0,
        behind: 0,
        current: 'feature-branch',
        tracking: null,
        detached: false,
        isClean: () => true,
      };
      mockGit.status.mockResolvedValue(mockStatus);

      const status = await gitManager.getStatus();

      expect(status.ahead).toBe(0);
      expect(status.behind).toBe(0);
    });

    it('should throw GitRepositoryError for non-Git directory', async () => {
      mockGit.revparse.mockRejectedValue(new Error('Not a git repository'));

      await expect(gitManager.getStatus()).rejects.toThrow(GitRepositoryError);
    });

    it('should calculate ahead/behind commits correctly', async () => {
      mockGit.revparse.mockResolvedValueOnce('.git' as any);
      mockGit.revparse.mockResolvedValueOnce('.git' as any);
      mockGit.revparse.mockResolvedValueOnce('main' as any);

      const mockStatus: StatusResult = {
        not_added: [],
        conflicted: [],
        created: [],
        deleted: [],
        modified: [],
        renamed: [],
        staged: [],
        files: [],
        ahead: 0,
        behind: 0,
        current: 'main',
        tracking: 'origin/main',
        detached: false,
        isClean: () => true,
      };
      mockGit.status.mockResolvedValue(mockStatus);
      mockGit.raw.mockResolvedValue('2\t3'); // 2 behind, 3 ahead

      const status = await gitManager.getStatus();

      expect(status.behind).toBe(2);
      expect(status.ahead).toBe(3);
    });
  });

  describe('addFiles', () => {
    it('should add files to staging area', async () => {
      mockGit.revparse.mockResolvedValue('.git');
      mockGit.add.mockResolvedValue(undefined as any);

      await gitManager.addFiles(['file1.ts', 'file2.ts']);

      expect(mockGit.add).toHaveBeenCalledWith(['file1.ts', 'file2.ts']);
    });

    it('should not call git add for empty file list', async () => {
      mockGit.revparse.mockResolvedValue('.git');

      await gitManager.addFiles([]);

      expect(mockGit.add).not.toHaveBeenCalled();
    });

    it('should throw GitRepositoryError for non-Git directory', async () => {
      mockGit.revparse.mockRejectedValue(new Error('Not a git repository'));

      await expect(gitManager.addFiles(['file.ts'])).rejects.toThrow(GitRepositoryError);
    });
  });

  describe('commit', () => {
    it('should commit changes successfully', async () => {
      // Mock isGitRepository
      mockGit.revparse.mockResolvedValue('.git');
      // Mock getCurrentBranch for getStatus
      mockGit.revparse.mockResolvedValue('main');

      // Mock getStatus to show changes
      const mockStatus: StatusResult = {
        not_added: [],
        conflicted: [],
        created: [],
        deleted: [],
        modified: [],
        renamed: [],
        staged: [],
        files: [{ path: 'file.ts', index: 'M', working_dir: ' ' }],
        ahead: 0,
        behind: 0,
        current: 'main',
        tracking: 'origin/main',
        detached: false,
        isClean: () => false,
      };
      mockGit.status.mockResolvedValue(mockStatus);
      mockGit.raw.mockResolvedValue('0\t0');

      // Mock commit
      mockGit.commit.mockResolvedValue({
        commit: 'abc123',
        summary: { changes: 1, insertions: 1, deletions: 0 },
      } as any);

      // Mock log
      mockGit.log.mockResolvedValue({
        latest: {
          hash: 'abc123',
          message: 'feat: add feature',
          author_name: 'Test User',
          date: '2024-01-01',
        },
      } as any);

      const result = await gitManager.commit('feat: add feature');

      expect(result.hash).toBe('abc123');
      expect(result.message).toBe('feat: add feature');
      expect(result.author).toBe('Test User');
      expect(mockGit.commit).toHaveBeenCalledWith('feat: add feature', undefined, {});
    });

    it('should skip commit when no changes', async () => {
      mockGit.revparse.mockResolvedValue('.git');
      mockGit.revparse.mockResolvedValue('main');

      // Mock getStatus to show no changes
      const mockStatus: StatusResult = {
        not_added: [],
        conflicted: [],
        created: [],
        deleted: [],
        modified: [],
        renamed: [],
        staged: [],
        files: [],
        ahead: 0,
        behind: 0,
        current: 'main',
        tracking: 'origin/main',
        detached: false,
        isClean: () => true,
      };
      mockGit.status.mockResolvedValue(mockStatus);
      mockGit.raw.mockResolvedValue('0\t0');

      const result = await gitManager.commit('feat: add feature');

      expect(result.message).toBe('No changes to commit');
      expect(mockGit.commit).not.toHaveBeenCalled();
    });

    it('should commit with allowEmpty option', async () => {
      mockGit.revparse.mockResolvedValue('.git');
      mockGit.revparse.mockResolvedValue('main');

      const mockStatus: StatusResult = {
        not_added: [],
        conflicted: [],
        created: [],
        deleted: [],
        modified: [],
        renamed: [],
        staged: [],
        files: [],
        ahead: 0,
        behind: 0,
        current: 'main',
        tracking: 'origin/main',
        detached: false,
        isClean: () => true,
      };
      mockGit.status.mockResolvedValue(mockStatus);
      mockGit.raw.mockResolvedValue('0\t0');

      mockGit.commit.mockResolvedValue({
        commit: 'abc123',
        summary: { changes: 0, insertions: 0, deletions: 0 },
      } as any);

      mockGit.log.mockResolvedValue({
        latest: {
          hash: 'abc123',
          message: 'chore: empty commit',
          author_name: 'Test User',
          date: '2024-01-01',
        },
      } as any);

      const result = await gitManager.commit('chore: empty commit', { allowEmpty: true });

      expect(result.hash).toBe('abc123');
      expect(mockGit.commit).toHaveBeenCalledWith('chore: empty commit', undefined, { '--allow-empty': null });
    });

    it('should throw GitRepositoryError for non-Git directory', async () => {
      mockGit.revparse.mockRejectedValue(new Error('Not a git repository'));

      await expect(gitManager.commit('test')).rejects.toThrow(GitRepositoryError);
    });
  });

  describe('push', () => {
    it('should push to remote successfully', async () => {
      mockGit.revparse.mockResolvedValueOnce('.git');
      mockGit.revparse.mockResolvedValueOnce('main');
      mockGit.push.mockResolvedValue(undefined as any);

      const result = await gitManager.push('origin', 'main');

      expect(result.success).toBe(true);
      expect(result.remote).toBe('origin');
      expect(result.branch).toBe('main');
      expect(mockGit.push).toHaveBeenCalledWith('origin', 'main');
    });

    it('should use current branch when branch not specified', async () => {
      mockGit.revparse.mockResolvedValueOnce('.git' as any);
      mockGit.revparse.mockResolvedValueOnce('.git' as any);
      mockGit.revparse.mockResolvedValueOnce('feature-branch' as any);
      mockGit.push.mockResolvedValue(undefined as any);

      const result = await gitManager.push('origin');

      expect(result.branch).toBe('feature-branch');
      expect(mockGit.push).toHaveBeenCalledWith('origin', 'feature-branch');
    });

    it('should return failure on push error', async () => {
      mockGit.revparse.mockResolvedValueOnce('.git');
      mockGit.revparse.mockResolvedValueOnce('main');
      mockGit.push.mockRejectedValue(new Error('Push failed'));

      const result = await gitManager.push('origin', 'main');

      expect(result.success).toBe(false);
    });

    it('should throw GitRepositoryError for non-Git directory', async () => {
      mockGit.revparse.mockRejectedValue(new Error('Not a git repository'));

      await expect(gitManager.push('origin', 'main')).rejects.toThrow(GitRepositoryError);
    });
  });
});
