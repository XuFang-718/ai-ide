/**
 * Path validation tests for GitManager
 * 
 * **Validates: Requirement 10.3**
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { GitManager } from '../core/GitManager';
import simpleGit, { SimpleGit } from 'simple-git';

// Mock simple-git
jest.mock('simple-git');

describe('GitManager - Path Validation', () => {
  let gitManager: GitManager;
  let mockGit: jest.Mocked<SimpleGit>;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Create mock git instance
    mockGit = {
      revparse: jest.fn(),
      add: jest.fn(),
    } as any;

    // Mock simpleGit to return our mock instance
    (simpleGit as jest.MockedFunction<typeof simpleGit>).mockReturnValue(mockGit);

    gitManager = new GitManager('/test/repo');
  });

  describe('addFiles - Path Traversal Prevention', () => {
    it('should reject file paths with ".." (path traversal)', async () => {
      mockGit.revparse.mockResolvedValue('.git');

      await expect(gitManager.addFiles(['../etc/passwd'])).rejects.toThrow('Invalid file paths detected');
      await expect(gitManager.addFiles(['src/../../../etc/passwd'])).rejects.toThrow('Invalid file paths detected');
      expect(mockGit.add).not.toHaveBeenCalled();
    });

    it('should reject file paths starting with "/"', async () => {
      mockGit.revparse.mockResolvedValue('.git');

      await expect(gitManager.addFiles(['/etc/passwd'])).rejects.toThrow('Invalid file paths detected');
      expect(mockGit.add).not.toHaveBeenCalled();
    });

    it('should reject multiple invalid paths and list them', async () => {
      mockGit.revparse.mockResolvedValue('.git');

      try {
        await gitManager.addFiles(['valid.ts', '../invalid1.ts', '/invalid2.ts']);
        fail('Should have thrown an error');
      } catch (error: any) {
        expect(error.message).toContain('Invalid file paths detected');
        expect(error.message).toContain('../invalid1.ts');
        expect(error.message).toContain('/invalid2.ts');
      }
      expect(mockGit.add).not.toHaveBeenCalled();
    });

    it('should accept valid relative paths', async () => {
      mockGit.revparse.mockResolvedValue('.git');
      mockGit.add.mockResolvedValue(undefined as any);

      await gitManager.addFiles(['src/file.ts', 'docs/README.md', 'test/unit/test.ts']);

      expect(mockGit.add).toHaveBeenCalledWith(['src/file.ts', 'docs/README.md', 'test/unit/test.ts']);
    });

    it('should accept paths with dots in filenames', async () => {
      mockGit.revparse.mockResolvedValue('.git');
      mockGit.add.mockResolvedValue(undefined as any);

      await gitManager.addFiles(['file.test.ts', 'config.json', '.gitignore']);

      expect(mockGit.add).toHaveBeenCalledWith(['file.test.ts', 'config.json', '.gitignore']);
    });

    it('should reject paths with ".." in the middle', async () => {
      mockGit.revparse.mockResolvedValue('.git');

      await expect(gitManager.addFiles(['src/test/../../../etc/passwd'])).rejects.toThrow('Invalid file paths detected');
      expect(mockGit.add).not.toHaveBeenCalled();
    });

    it('should accept nested directory paths', async () => {
      mockGit.revparse.mockResolvedValue('.git');
      mockGit.add.mockResolvedValue(undefined as any);

      await gitManager.addFiles([
        'src/features/auth/login.ts',
        'tests/unit/features/auth/login.test.ts',
        'docs/api/endpoints/auth.md'
      ]);

      expect(mockGit.add).toHaveBeenCalled();
    });
  });
});
