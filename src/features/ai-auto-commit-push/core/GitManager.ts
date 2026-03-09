/**
 * Git Manager - Handles local Git operations
 * 
 * **Validates: Requirements 2.1, 2.2, 2.3, 2.5**
 */

import simpleGit, { SimpleGit, StatusResult } from 'simple-git';
import { GitStatus, CommitResult, CommitOptions, PushResult } from '../types';
import { GitRepositoryError } from '../types/errors';
import { validateFilePath } from '../utils/validation';

/**
 * GitManager class for managing Git operations
 */
export class GitManager {
  private git: SimpleGit;

  constructor(private repoPath: string) {
    this.git = simpleGit(repoPath);
  }

  /**
   * Check if directory is a Git repository
   * 
   * **Validates: Requirement 2.4**
   */
  async isGitRepository(): Promise<boolean> {
    try {
      await this.git.revparse(['--git-dir']);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get current branch name
   * 
   * **Validates: Requirement 2.1**
   */
  async getCurrentBranch(): Promise<string> {
    const isRepo = await this.isGitRepository();
    if (!isRepo) {
      throw new GitRepositoryError('Current directory is not a Git repository');
    }

    const branch = await this.git.revparse(['--abbrev-ref', 'HEAD']);
    return (branch as string).trim();
  }

  /**
   * Get Git repository status
   * 
   * **Validates: Requirements 2.1, 2.2, 2.3, 2.5, 11.1, 11.4**
   * 
   * Performance optimization: Parallel execution of independent Git operations
   */
  async getStatus(): Promise<GitStatus> {
    // Verify it's a Git repository
    const isRepo = await this.isGitRepository();
    if (!isRepo) {
      throw new GitRepositoryError('Current directory is not a Git repository');
    }

    // **Performance Optimization: Parallel execution of independent operations**
    // **Validates: Requirements 11.1, 11.4**
    // Execute getCurrentBranch() and git.status() in parallel since they are independent
    const [currentBranch, status] = await Promise.all([
      this.getCurrentBranch(),
      this.git.status() as Promise<StatusResult>
    ]);

    // Parse file changes
    const modified: string[] = [];
    const added: string[] = [];
    const deleted: string[] = [];
    const untracked: string[] = status.not_added;
    const staged: string[] = status.staged;

    // Categorize files based on status
    status.files.forEach((file) => {
      // Check working directory status (second character)
      if (file.working_dir === 'M') {
        modified.push(file.path);
      } else if (file.working_dir === 'D') {
        deleted.push(file.path);
      }

      // Check index status (first character)
      if (file.index === 'A') {
        added.push(file.path);
      } else if (file.index === 'M' && !modified.includes(file.path)) {
        modified.push(file.path);
      } else if (file.index === 'D' && !deleted.includes(file.path)) {
        deleted.push(file.path);
      }
    });

    // Calculate ahead/behind commits
    let ahead = 0;
    let behind = 0;

    try {
      // Get tracking branch
      const trackingBranch = status.tracking;
      
      if (trackingBranch) {
        // Use rev-list to count commits ahead and behind
        const revListOutput = await this.git.raw([
          'rev-list',
          '--left-right',
          '--count',
          `${trackingBranch}...${currentBranch}`
        ]);

        const parts = revListOutput.trim().split(/\s+/);
        if (parts.length === 2) {
          behind = parseInt(parts[0], 10) || 0;
          ahead = parseInt(parts[1], 10) || 0;
        }
      }
    } catch (error) {
      // If tracking branch doesn't exist or other error, keep ahead/behind as 0
      console.warn('Could not calculate ahead/behind commits:', error);
    }

    // Determine if there are changes
    const hasChanges =
      modified.length > 0 ||
      added.length > 0 ||
      deleted.length > 0 ||
      untracked.length > 0;

    return {
      currentBranch,
      hasChanges,
      modified,
      added,
      deleted,
      untracked,
      staged,
      ahead,
      behind,
    };
  }

  /**
   * Add files to staging area
   * 
   * **Validates: Requirements 4.1, 10.3**
   */
  async addFiles(files: string[]): Promise<void> {
    const isRepo = await this.isGitRepository();
    if (!isRepo) {
      throw new GitRepositoryError('Current directory is not a Git repository');
    }

    if (files.length === 0) {
      return;
    }

    // Validate all file paths to prevent path traversal attacks (Requirement 10.3)
    const invalidPaths = files.filter(file => !validateFilePath(file));
    if (invalidPaths.length > 0) {
      throw new Error(`Invalid file paths detected: ${invalidPaths.join(', ')}`);
    }

    await this.git.add(files);
  }

  /**
   * Commit changes
   * 
   * **Validates: Requirements 4.2, 4.3, 4.5**
   */
  async commit(message: string, options?: CommitOptions): Promise<CommitResult> {
    const isRepo = await this.isGitRepository();
    if (!isRepo) {
      throw new GitRepositoryError('Current directory is not a Git repository');
    }

    // Check if there are changes to commit
    const status = await this.getStatus();
    if (!status.hasChanges && !options?.allowEmpty) {
      // No changes, return success without committing
      return {
        hash: '',
        message: 'No changes to commit',
        author: '',
        timestamp: new Date(),
      };
    }

    // Prepare commit options
    const commitOptions: { [key: string]: any } = {};
    if (options?.allowEmpty) {
      commitOptions['--allow-empty'] = null;
    }
    if (options?.amend) {
      commitOptions['--amend'] = null;
    }
    if (options?.sign) {
      commitOptions['--gpg-sign'] = null;
    }

    // Execute commit
    const result = await this.git.commit(message, undefined, commitOptions);

    // Get commit details
    const log = await this.git.log({ maxCount: 1 });
    const latestCommit = log.latest;

    if (!latestCommit) {
      throw new Error('Failed to retrieve commit information');
    }

    return {
      hash: latestCommit.hash,
      message: latestCommit.message,
      author: latestCommit.author_name,
      timestamp: new Date(latestCommit.date),
    };
  }

  /**
   * Push changes to remote repository
   * 
   * **Validates: Requirement 5.1**
   */
  async push(remote: string = 'origin', branch?: string): Promise<PushResult> {
    const isRepo = await this.isGitRepository();
    if (!isRepo) {
      throw new GitRepositoryError('Current directory is not a Git repository');
    }

    const targetBranch = branch || (await this.getCurrentBranch());

    try {
      await this.git.push(remote, targetBranch);

      return {
        success: true,
        remote,
        branch: targetBranch,
      };
    } catch (error) {
      return {
        success: false,
        remote,
        branch: targetBranch,
      };
    }
  }
}
