/**
 * Example usage of GitManager
 * 
 * This file demonstrates how to use the GitManager class
 * to perform Git operations.
 */

import { GitManager } from '../core/GitManager';
import { GitRepositoryError } from '../types/errors';

/**
 * Example: Check Git repository status
 */
async function checkRepositoryStatus() {
  const gitManager = new GitManager(process.cwd());

  try {
    // Check if current directory is a Git repository
    const isRepo = await gitManager.isGitRepository();
    if (!isRepo) {
      console.log('Not a Git repository');
      return;
    }

    // Get current branch
    const branch = await gitManager.getCurrentBranch();
    console.log(`Current branch: ${branch}`);

    // Get repository status
    const status = await gitManager.getStatus();
    console.log('Repository Status:');
    console.log(`  Branch: ${status.currentBranch}`);
    console.log(`  Has changes: ${status.hasChanges}`);
    console.log(`  Modified files: ${status.modified.length}`);
    console.log(`  Added files: ${status.added.length}`);
    console.log(`  Deleted files: ${status.deleted.length}`);
    console.log(`  Untracked files: ${status.untracked.length}`);
    console.log(`  Ahead: ${status.ahead} commits`);
    console.log(`  Behind: ${status.behind} commits`);

    // List modified files
    if (status.modified.length > 0) {
      console.log('\nModified files:');
      status.modified.forEach(file => console.log(`  - ${file}`));
    }

    // List untracked files
    if (status.untracked.length > 0) {
      console.log('\nUntracked files:');
      status.untracked.forEach(file => console.log(`  - ${file}`));
    }
  } catch (error) {
    if (error instanceof GitRepositoryError) {
      console.error('Git repository error:', error.message);
    } else {
      console.error('Unexpected error:', error);
    }
  }
}

/**
 * Example: Add files and commit
 */
async function addAndCommit() {
  const gitManager = new GitManager(process.cwd());

  try {
    // Get status to see what files have changed
    const status = await gitManager.getStatus();

    if (!status.hasChanges) {
      console.log('No changes to commit');
      return;
    }

    // Add all modified and untracked files
    const filesToAdd = [
      ...status.modified,
      ...status.untracked,
      ...status.deleted,
    ];

    if (filesToAdd.length > 0) {
      console.log(`Adding ${filesToAdd.length} files...`);
      await gitManager.addFiles(filesToAdd);
    }

    // Commit the changes
    const commitMessage = 'feat: implement Git status checking functionality';
    console.log('Committing changes...');
    const commitResult = await gitManager.commit(commitMessage);

    console.log('Commit successful:');
    console.log(`  Hash: ${commitResult.hash}`);
    console.log(`  Message: ${commitResult.message}`);
    console.log(`  Author: ${commitResult.author}`);
    console.log(`  Timestamp: ${commitResult.timestamp}`);
  } catch (error) {
    console.error('Error during commit:', error);
  }
}

/**
 * Example: Push to remote
 */
async function pushToRemote() {
  const gitManager = new GitManager(process.cwd());

  try {
    // Push to origin/main
    console.log('Pushing to remote...');
    const pushResult = await gitManager.push('origin', 'main');

    if (pushResult.success) {
      console.log('Push successful:');
      console.log(`  Remote: ${pushResult.remote}`);
      console.log(`  Branch: ${pushResult.branch}`);
    } else {
      console.log('Push failed');
    }
  } catch (error) {
    console.error('Error during push:', error);
  }
}

/**
 * Example: Complete workflow
 */
async function completeWorkflow() {
  const gitManager = new GitManager(process.cwd());

  try {
    // 1. Check repository status
    console.log('Step 1: Checking repository status...');
    const status = await gitManager.getStatus();

    if (!status.hasChanges) {
      console.log('No changes to commit. Workflow complete.');
      return;
    }

    console.log(`Found ${status.modified.length + status.untracked.length} changed files`);

    // 2. Add files
    console.log('\nStep 2: Adding files to staging area...');
    const filesToAdd = [
      ...status.modified,
      ...status.untracked,
      ...status.deleted,
    ];
    await gitManager.addFiles(filesToAdd);

    // 3. Commit
    console.log('\nStep 3: Committing changes...');
    const commitResult = await gitManager.commit('feat: automated commit');
    console.log(`Committed: ${commitResult.hash}`);

    // 4. Push
    console.log('\nStep 4: Pushing to remote...');
    const pushResult = await gitManager.push();

    if (pushResult.success) {
      console.log('✓ Workflow completed successfully!');
    } else {
      console.log('✗ Push failed, but local commit was successful');
    }
  } catch (error) {
    if (error instanceof GitRepositoryError) {
      console.error('Git repository error:', error.message);
    } else {
      console.error('Workflow error:', error);
    }
  }
}

// Export examples
export {
  checkRepositoryStatus,
  addAndCommit,
  pushToRemote,
  completeWorkflow,
};
