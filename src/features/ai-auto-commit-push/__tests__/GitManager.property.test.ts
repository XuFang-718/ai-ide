/**
 * Property-based tests for GitManager
 * 
 * **Validates: Property 3 - Git Status Consistency**
 * **Validates: Requirements 2.2, 2.3**
 * 
 * Property 3: For any Git repository path, the returned GitStatus object's 
 * hasChanges flag must accurately reflect whether file changes exist.
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import * as fc from 'fast-check';
import { GitStatus } from '../types';
import { GitManager } from '../core/GitManager';
import simpleGit, { SimpleGit, StatusResult } from 'simple-git';

// Mock simple-git
jest.mock('simple-git');

describe('GitManager Property Tests', () => {
  let gitManager: GitManager;
  let mockGit: jest.Mocked<SimpleGit>;

  beforeEach(() => {
    jest.clearAllMocks();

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
    gitManager = new GitManager('/test/repo');
  });

  describe('Property 3: Git Status Consistency', () => {
    /**
     * Property: hasChanges flag must be consistent with file lists
     * 
     * For any GitStatus object returned by getStatus():
     * - hasChanges should be true if and only if there are files in any of:
     *   modified, added, deleted, or untracked arrays
     * - hasChanges should be false if and only if all file arrays are empty
     */
    it('hasChanges flag must accurately reflect file changes', async () => {
      // Arbitrary for generating file paths
      const filePathArbitrary = fc.string({ minLength: 1, maxLength: 50 })
        .filter(s => s.trim().length > 0 && !s.includes('\0') && !s.includes('/'));

      // Arbitrary for generating file lists
      const fileListsArbitrary = fc.record({
        modified: fc.array(filePathArbitrary, { maxLength: 10 }),
        added: fc.array(filePathArbitrary, { maxLength: 10 }),
        deleted: fc.array(filePathArbitrary, { maxLength: 10 }),
        untracked: fc.array(filePathArbitrary, { maxLength: 10 }),
        staged: fc.array(filePathArbitrary, { maxLength: 10 }),
      });

      await fc.assert(
        fc.asyncProperty(fileListsArbitrary, async (fileLists) => {
          // Mock Git repository check
          mockGit.revparse.mockResolvedValueOnce('.git' as any);
          mockGit.revparse.mockResolvedValueOnce('.git' as any);
          mockGit.revparse.mockResolvedValueOnce('main' as any);

          // Build mock status based on generated file lists
          const mockStatus: StatusResult = {
            not_added: fileLists.untracked,
            conflicted: [],
            created: [],
            deleted: [],
            modified: [],
            renamed: [],
            staged: fileLists.staged,
            files: [
              ...fileLists.modified.map(path => ({ path, index: ' ', working_dir: 'M' })),
              ...fileLists.added.map(path => ({ path, index: 'A', working_dir: ' ' })),
              ...fileLists.deleted.map(path => ({ path, index: 'D', working_dir: ' ' })),
            ],
            ahead: 0,
            behind: 0,
            current: 'main',
            tracking: 'origin/main',
            detached: false,
            isClean: () => fileLists.modified.length === 0 && 
                           fileLists.added.length === 0 && 
                           fileLists.deleted.length === 0 && 
                           fileLists.untracked.length === 0,
          };
          mockGit.status.mockResolvedValue(mockStatus);
          mockGit.raw.mockResolvedValue('0\t0');

          // Get status from GitManager
          const status = await gitManager.getStatus();

          // Calculate expected hasChanges
          const expectedHasChanges = 
            fileLists.modified.length > 0 ||
            fileLists.added.length > 0 ||
            fileLists.deleted.length > 0 ||
            fileLists.untracked.length > 0;

          // The property: hasChanges must match the actual presence of changes
          return status.hasChanges === expectedHasChanges;
        }),
        { numRuns: 100 } // Reduced runs for async tests
      );
    });

    /**
     * Property: When all file arrays are empty, hasChanges must be false
     */
    it('hasChanges must be false when no files are changed', async () => {
      await fc.assert(
        fc.asyncProperty(fc.constant(null), async () => {
          // Mock Git repository with no changes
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

          // When all change arrays are empty, hasChanges must be false
          return status.hasChanges === false &&
                 status.modified.length === 0 &&
                 status.added.length === 0 &&
                 status.deleted.length === 0 &&
                 status.untracked.length === 0;
        }),
        { numRuns: 10 }
      );
    });

    /**
     * Property: When any file array has items, hasChanges must be true
     */
    it('hasChanges must be true when files are changed', async () => {
      const filePathArbitrary = fc.string({ minLength: 1, maxLength: 50 })
        .filter(s => s.trim().length > 0 && !s.includes('\0') && !s.includes('/'));

      // Generate at least one non-empty array
      const changeTypeArbitrary = fc.oneof(
        fc.constant('modified'),
        fc.constant('added'),
        fc.constant('deleted'),
        fc.constant('untracked')
      );

      await fc.assert(
        fc.asyncProperty(
          changeTypeArbitrary,
          fc.array(filePathArbitrary, { minLength: 1, maxLength: 5 }),
          async (changeType, files) => {
            mockGit.revparse.mockResolvedValueOnce('.git' as any);
            mockGit.revparse.mockResolvedValueOnce('.git' as any);
            mockGit.revparse.mockResolvedValueOnce('main' as any);

            const mockStatus: StatusResult = {
              not_added: changeType === 'untracked' ? files : [],
              conflicted: [],
              created: [],
              deleted: [],
              modified: [],
              renamed: [],
              staged: [],
              files: changeType === 'modified' ? files.map(path => ({ path, index: ' ', working_dir: 'M' })) :
                     changeType === 'added' ? files.map(path => ({ path, index: 'A', working_dir: ' ' })) :
                     changeType === 'deleted' ? files.map(path => ({ path, index: 'D', working_dir: ' ' })) : [],
              ahead: 0,
              behind: 0,
              current: 'main',
              tracking: 'origin/main',
              detached: false,
              isClean: () => false,
            };
            mockGit.status.mockResolvedValue(mockStatus);
            mockGit.raw.mockResolvedValue('0\t0');

            const status = await gitManager.getStatus();

            // When any change array has items, hasChanges must be true
            return status.hasChanges === true;
          }
        ),
        { numRuns: 50 }
      );
    });

    /**
     * Property: hasChanges is independent of staged files
     * 
     * The staged array represents files already in the staging area,
     * but hasChanges should reflect working directory changes
     */
    it('hasChanges should be independent of staged files count', async () => {
      const filePathArbitrary = fc.string({ minLength: 1, maxLength: 50 })
        .filter(s => s.trim().length > 0 && !s.includes('\0') && !s.includes('/'));

      const fileListsArbitrary = fc.record({
        modified: fc.array(filePathArbitrary, { maxLength: 5 }),
        added: fc.array(filePathArbitrary, { maxLength: 5 }),
        deleted: fc.array(filePathArbitrary, { maxLength: 5 }),
        untracked: fc.array(filePathArbitrary, { maxLength: 5 }),
        staged: fc.array(filePathArbitrary, { minLength: 0, maxLength: 20 }), // Vary staged count
      });

      await fc.assert(
        fc.asyncProperty(fileListsArbitrary, async (fileLists) => {
          mockGit.revparse.mockResolvedValueOnce('.git' as any);
          mockGit.revparse.mockResolvedValueOnce('.git' as any);
          mockGit.revparse.mockResolvedValueOnce('main' as any);

          const mockStatus: StatusResult = {
            not_added: fileLists.untracked,
            conflicted: [],
            created: [],
            deleted: [],
            modified: [],
            renamed: [],
            staged: fileLists.staged,
            files: [
              ...fileLists.modified.map(path => ({ path, index: ' ', working_dir: 'M' })),
              ...fileLists.added.map(path => ({ path, index: 'A', working_dir: ' ' })),
              ...fileLists.deleted.map(path => ({ path, index: 'D', working_dir: ' ' })),
            ],
            ahead: 0,
            behind: 0,
            current: 'main',
            tracking: 'origin/main',
            detached: false,
            isClean: () => fileLists.modified.length === 0 && 
                           fileLists.added.length === 0 && 
                           fileLists.deleted.length === 0 && 
                           fileLists.untracked.length === 0,
          };
          mockGit.status.mockResolvedValue(mockStatus);
          mockGit.raw.mockResolvedValue('0\t0');

          const status = await gitManager.getStatus();

          // hasChanges should only depend on modified/added/deleted/untracked
          // NOT on staged files
          const expectedHasChanges = 
            fileLists.modified.length > 0 ||
            fileLists.added.length > 0 ||
            fileLists.deleted.length > 0 ||
            fileLists.untracked.length > 0;

          return status.hasChanges === expectedHasChanges;
        }),
        { numRuns: 50 }
      );
    });

    /**
     * Property: hasChanges is independent of ahead/behind counts
     * 
     * The ahead/behind counts represent commit differences with remote,
     * but hasChanges should only reflect local file changes
     */
    it('hasChanges should be independent of ahead/behind counts', async () => {
      const filePathArbitrary = fc.string({ minLength: 1, maxLength: 50 })
        .filter(s => s.trim().length > 0 && !s.includes('\0') && !s.includes('/'));

      const fileListsArbitrary = fc.record({
        modified: fc.array(filePathArbitrary, { maxLength: 5 }),
        added: fc.array(filePathArbitrary, { maxLength: 5 }),
        deleted: fc.array(filePathArbitrary, { maxLength: 5 }),
        untracked: fc.array(filePathArbitrary, { maxLength: 5 }),
        ahead: fc.nat({ max: 100 }),
        behind: fc.nat({ max: 100 }),
      });

      await fc.assert(
        fc.asyncProperty(fileListsArbitrary, async (fileLists) => {
          mockGit.revparse.mockResolvedValueOnce('.git' as any);
          mockGit.revparse.mockResolvedValueOnce('.git' as any);
          mockGit.revparse.mockResolvedValueOnce('main' as any);

          const mockStatus: StatusResult = {
            not_added: fileLists.untracked,
            conflicted: [],
            created: [],
            deleted: [],
            modified: [],
            renamed: [],
            staged: [],
            files: [
              ...fileLists.modified.map(path => ({ path, index: ' ', working_dir: 'M' })),
              ...fileLists.added.map(path => ({ path, index: 'A', working_dir: ' ' })),
              ...fileLists.deleted.map(path => ({ path, index: 'D', working_dir: ' ' })),
            ],
            ahead: 0,
            behind: 0,
            current: 'main',
            tracking: 'origin/main',
            detached: false,
            isClean: () => fileLists.modified.length === 0 && 
                           fileLists.added.length === 0 && 
                           fileLists.deleted.length === 0 && 
                           fileLists.untracked.length === 0,
          };
          mockGit.status.mockResolvedValue(mockStatus);
          // Use the generated ahead/behind values
          mockGit.raw.mockResolvedValue(`${fileLists.behind}\t${fileLists.ahead}`);

          const status = await gitManager.getStatus();

          // hasChanges should not depend on ahead/behind
          const expectedHasChanges = 
            fileLists.modified.length > 0 ||
            fileLists.added.length > 0 ||
            fileLists.deleted.length > 0 ||
            fileLists.untracked.length > 0;

          return status.hasChanges === expectedHasChanges;
        }),
        { numRuns: 50 }
      );
    });
  });
});
