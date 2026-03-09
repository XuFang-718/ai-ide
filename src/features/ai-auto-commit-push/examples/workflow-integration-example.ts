/**
 * Workflow Integration Example
 * 
 * Demonstrates how AICommitMessageGenerator integrates with GitManager
 * in the complete workflow.
 */

import { GitManager } from '../core/GitManager';
import { AICommitMessageGenerator } from '../core/AICommitMessageGenerator';
import { AIServiceAdapter } from '../services/AIServiceAdapter';
import type { FileChange } from '../types';

/**
 * Example: Complete workflow from Git status to commit message
 */
async function completeWorkflowExample() {
  console.log('=== Complete Workflow Example ===\n');

  // Step 1: Initialize components
  const gitManager = new GitManager();
  const aiService = new AIServiceAdapter();
  const commitGenerator = new AICommitMessageGenerator(aiService);

  // Step 2: Get Git status (simulated)
  console.log('Step 1: Checking Git status...');
  // In real usage: const status = await gitManager.getStatus('/path/to/repo');
  
  // Simulated Git status result
  const status = {
    currentBranch: 'feature/ai-commit',
    hasChanges: true,
    modified: ['src/auth/login.ts', 'src/auth/register.ts'],
    added: ['src/auth/__tests__/auth.test.ts'],
    deleted: [],
    untracked: [],
    staged: [],
    ahead: 0,
    behind: 0,
  };

  console.log('✓ Found changes:', status.modified.length + status.added.length, 'files\n');

  // Step 3: Convert Git status to FileChange objects
  console.log('Step 2: Analyzing file changes...');
  const changes: FileChange[] = [
    ...status.modified.map(path => ({ path, type: 'modified' as const })),
    ...status.added.map(path => ({ path, type: 'added' as const })),
    ...status.deleted.map(path => ({ path, type: 'deleted' as const })),
  ];

  console.log('✓ Analyzed', changes.length, 'changes\n');

  // Step 4: Generate commit message
  console.log('Step 3: Generating commit message...');
  const commitMessage = await commitGenerator.generateCommitMessage(changes);
  console.log('✓ Generated message:', commitMessage);
  console.log('  Length:', commitMessage.length, 'characters\n');

  // Step 5: Validate message
  console.log('Step 4: Validating commit message...');
  const isValid = /^(feat|fix|docs|style|refactor|test|chore|perf|ci|build|revert)(\(.+\))?: .+$/.test(commitMessage);
  console.log('✓ Message is valid:', isValid, '\n');

  // Step 6: Ready to commit (simulated)
  console.log('Step 5: Ready to commit');
  console.log('  Branch:', status.currentBranch);
  console.log('  Files:', changes.length);
  console.log('  Message:', commitMessage);
  console.log('\n✓ Workflow complete!\n');

  return {
    status,
    changes,
    commitMessage,
    isValid,
  };
}

/**
 * Example: Handling different scenarios
 */
async function scenarioExamples() {
  console.log('=== Scenario Examples ===\n');

  const commitGenerator = new AICommitMessageGenerator(new AIServiceAdapter());

  // Scenario 1: New feature
  console.log('Scenario 1: New Feature');
  const featureChanges: FileChange[] = [
    { path: 'src/features/dashboard/Dashboard.tsx', type: 'added' },
    { path: 'src/features/dashboard/DashboardCard.tsx', type: 'added' },
  ];
  console.log('→', await commitGenerator.generateCommitMessage(featureChanges), '\n');

  // Scenario 2: Bug fix
  console.log('Scenario 2: Bug Fix');
  const bugfixChanges: FileChange[] = [
    { 
      path: 'src/utils/validation.ts', 
      type: 'modified',
      summary: 'fix email validation regex'
    },
  ];
  console.log('→', await commitGenerator.generateCommitMessage(bugfixChanges), '\n');

  // Scenario 3: Documentation update
  console.log('Scenario 3: Documentation');
  const docsChanges: FileChange[] = [
    { path: 'README.md', type: 'modified' },
    { path: 'docs/API.md', type: 'added' },
  ];
  console.log('→', await commitGenerator.generateCommitMessage(docsChanges), '\n');

  // Scenario 4: Test addition
  console.log('Scenario 4: Tests');
  const testChanges: FileChange[] = [
    { path: 'src/auth/__tests__/login.test.ts', type: 'added' },
    { path: 'src/auth/__tests__/register.test.ts', type: 'added' },
  ];
  console.log('→', await commitGenerator.generateCommitMessage(testChanges), '\n');

  // Scenario 5: Refactoring
  console.log('Scenario 5: Refactoring');
  const refactorChanges: FileChange[] = [
    { 
      path: 'src/components/Button.tsx', 
      type: 'modified',
      summary: 'refactor component structure'
    },
  ];
  console.log('→', await commitGenerator.generateCommitMessage(refactorChanges), '\n');

  // Scenario 6: Configuration
  console.log('Scenario 6: Configuration');
  const configChanges: FileChange[] = [
    { path: 'package.json', type: 'modified' },
    { path: 'tsconfig.json', type: 'modified' },
  ];
  console.log('→', await commitGenerator.generateCommitMessage(configChanges), '\n');
}

/**
 * Example: Error handling in workflow
 */
async function errorHandlingExample() {
  console.log('=== Error Handling Example ===\n');

  const commitGenerator = new AICommitMessageGenerator();

  // Case 1: No changes
  console.log('Case 1: No changes detected');
  try {
    await commitGenerator.generateCommitMessage([]);
  } catch (error) {
    console.log('✓ Handled error:', (error as Error).message, '\n');
  }

  // Case 2: AI service failure with fallback
  console.log('Case 2: AI service unavailable (using fallback)');
  const failingAI = {
    generateCommitDescription: async () => {
      throw new Error('AI service timeout');
    },
  };
  const generatorWithFailingAI = new AICommitMessageGenerator(failingAI);
  
  const changes: FileChange[] = [
    { path: 'src/app.ts', type: 'modified' },
  ];
  
  const message = await generatorWithFailingAI.generateCommitMessage(changes);
  console.log('✓ Fallback message generated:', message, '\n');
}

/**
 * Example: Performance considerations
 */
async function performanceExample() {
  console.log('=== Performance Example ===\n');

  const commitGenerator = new AICommitMessageGenerator(new AIServiceAdapter());

  // Test with varying numbers of files
  const fileCounts = [1, 5, 10, 50];

  for (const count of fileCounts) {
    const changes: FileChange[] = Array.from({ length: count }, (_, i) => ({
      path: `src/file${i}.ts`,
      type: 'modified' as const,
    }));

    const startTime = Date.now();
    const message = await commitGenerator.generateCommitMessage(changes);
    const duration = Date.now() - startTime;

    console.log(`${count} files: ${duration}ms - "${message}"`);
  }

  console.log('\n✓ Performance test complete\n');
}

/**
 * Run all integration examples
 */
async function runAllExamples() {
  try {
    await completeWorkflowExample();
    await scenarioExamples();
    await errorHandlingExample();
    await performanceExample();

    console.log('✓ All integration examples completed successfully!');
  } catch (error) {
    console.error('Error running examples:', error);
    process.exit(1);
  }
}

// Run examples if this file is executed directly
if (require.main === module) {
  runAllExamples();
}

export {
  completeWorkflowExample,
  scenarioExamples,
  errorHandlingExample,
  performanceExample,
};
