/**
 * Push Confirmation Dialog Usage Examples
 * 
 * Demonstrates how to use the PushConfirmationDialog interface
 * for displaying user confirmation before pushing to GitHub.
 */

import {
  PushConfirmationDialog,
  PushConfirmationData,
} from '../ui/PushConfirmationDialog';
import { WorkflowOrchestrator } from '../core/WorkflowOrchestrator';

/**
 * Example 1: Basic Console Confirmation
 * 
 * Shows how to use the confirmation dialog with a simple console prompt.
 */
async function basicConsoleConfirmation() {
  console.log('=== Example 1: Basic Console Confirmation ===\n');
  
  const dialog = new PushConfirmationDialog();
  
  // Prepare confirmation data
  const confirmationData: PushConfirmationData = {
    repository: 'username/my-project',
    branch: 'main',
    commitMessage: 'feat: add new feature\n\nImplemented user authentication',
    files: [
      'src/auth/login.ts',
      'src/auth/register.ts',
      'src/components/LoginForm.tsx',
      'tests/auth.test.ts',
    ],
  };
  
  // Validate data
  const validation = dialog.validateConfirmationData(confirmationData);
  if (!validation.valid) {
    console.error('Validation errors:', validation.errors);
    return;
  }
  
  // Create prompt message
  const message = dialog.createPromptMessage(confirmationData);
  console.log(message);
  
  // Simulate user confirmation (in real app, use readline or UI)
  const confirmed = true; // User clicked "Yes"
  
  const result = dialog.createResult(confirmed);
  console.log('\nUser decision:', result.confirmed ? 'Confirmed' : 'Cancelled');
  console.log('Timestamp:', result.timestamp);
}

/**
 * Example 2: Detailed File Changes
 * 
 * Shows how to display detailed file changes with additions/deletions.
 */
async function detailedFileChanges() {
  console.log('\n=== Example 2: Detailed File Changes ===\n');
  
  const dialog = new PushConfirmationDialog();
  
  const confirmationData: PushConfirmationData = {
    repository: 'username/my-project',
    branch: 'feature/new-ui',
    commitMessage: 'refactor: redesign user interface',
    files: [
      'src/components/Button.tsx',
      'src/components/Input.tsx',
      'src/styles/theme.css',
      'src/pages/Home.tsx',
    ],
    fileChanges: [
      {
        path: 'src/components/Button.tsx',
        type: 'modified',
        additions: 45,
        deletions: 12,
      },
      {
        path: 'src/components/Input.tsx',
        type: 'added',
        additions: 78,
        deletions: 0,
      },
      {
        path: 'src/styles/theme.css',
        type: 'modified',
        additions: 23,
        deletions: 8,
      },
      {
        path: 'src/pages/Home.tsx',
        type: 'modified',
        additions: 34,
        deletions: 19,
      },
    ],
    commitHash: 'a1b2c3d4e5f6',
  };
  
  // Format for display with detailed changes
  const formatted = dialog.formatForDisplay(confirmationData, {
    showDetailedChanges: true,
    showCommitMessage: true,
    showRepositoryInfo: true,
  });
  
  console.log('Repository:', formatted.repository);
  console.log('Branch:', formatted.branch);
  console.log('Commit:', formatted.commitHash);
  console.log('\nCommit Message:');
  console.log(formatted.commitMessage);
  console.log('\nStatistics:');
  console.log(`  Total files: ${formatted.statistics.total}`);
  console.log(`  Added: ${formatted.statistics.added}`);
  console.log(`  Modified: ${formatted.statistics.modified}`);
  console.log(`  Total additions: +${formatted.statistics.totalAdditions}`);
  console.log(`  Total deletions: -${formatted.statistics.totalDeletions}`);
  console.log('\nFile Changes:');
  
  for (const change of formatted.fileChanges) {
    const icon = change.type === 'added' ? '+' : 
                 change.type === 'deleted' ? '-' : 
                 change.type === 'renamed' ? '→' : '~';
    const stats = change.additions !== undefined && change.deletions !== undefined
      ? ` (+${change.additions}/-${change.deletions})`
      : '';
    console.log(`  ${icon} ${change.path}${stats}`);
  }
}

/**
 * Example 3: Integration with WorkflowOrchestrator
 * 
 * Shows how to integrate the confirmation dialog with the workflow orchestrator.
 */
async function workflowIntegration() {
  console.log('\n=== Example 3: Workflow Integration ===\n');
  
  const dialog = new PushConfirmationDialog();
  const orchestrator = new WorkflowOrchestrator();
  
  // Set up confirmation callback
  orchestrator.setConfirmationCallback(async (_message, details) => {
    console.log('\n' + '='.repeat(60));
    console.log('Confirmation Required');
    console.log('='.repeat(60));
    
    // Create confirmation data from workflow details
    const confirmationData: PushConfirmationData = {
      repository: details.repository,
      branch: details.branch,
      commitMessage: details.commitMessage,
      files: details.files,
    };
    
    // Display formatted confirmation
    const promptMessage = dialog.createPromptMessage(confirmationData);
    console.log(promptMessage);
    
    // In a real application, this would show a UI dialog
    // For this example, we'll simulate user confirmation
    const userConfirmed = true;
    
    const result = dialog.createResult(
      userConfirmed,
      userConfirmed ? undefined : 'User cancelled the operation'
    );
    
    console.log('\nUser decision:', result.confirmed ? 'CONFIRMED' : 'CANCELLED');
    
    return result.confirmed;
  });
  
  console.log('Starting workflow with confirmation enabled...');
  console.log('(Workflow will pause before push to request confirmation)');
  
  // Note: In a real scenario, you would create a config and call:
  // const config: WorkflowConfig = { ... };
  // const result = await orchestrator.startAutoWorkflow(config);
}

/**
 * Example 4: Custom Dialog Options
 * 
 * Shows how to customize the dialog display options.
 */
async function customDialogOptions() {
  console.log('\n=== Example 4: Custom Dialog Options ===\n');
  
  const dialog = new PushConfirmationDialog();
  
  const confirmationData: PushConfirmationData = {
    repository: 'company/production-app',
    branch: 'production',
    commitMessage: 'hotfix: critical security patch',
    files: Array.from({ length: 100 }, (_, i) => `src/file${i}.ts`),
  };
  
  // Format with custom options
  const formatted = dialog.formatForDisplay(confirmationData, {
    showDetailedChanges: false,
    showCommitMessage: true,
    showRepositoryInfo: true,
    maxFilesToDisplay: 10, // Only show first 10 files
    allowCancel: false, // No cancel button (critical push)
    title: '⚠️  CRITICAL: Production Hotfix',
    confirmButtonText: 'Deploy to Production',
    cancelButtonText: 'Abort',
  });
  
  console.log(formatted.displayOptions.title);
  console.log('─'.repeat(60));
  console.log(`Repository: ${formatted.repository}`);
  console.log(`Branch: ${formatted.branch}`);
  console.log(`\nCommit Message:\n${formatted.commitMessage}`);
  console.log(`\nFiles: ${formatted.statistics.total} total`);
  console.log(`Showing first ${formatted.fileChanges.length} files:`);
  
  for (const change of formatted.fileChanges) {
    console.log(`  • ${change.path}`);
  }
  
  if (formatted.statistics.total > formatted.fileChanges.length) {
    const remaining = formatted.statistics.total - formatted.fileChanges.length;
    console.log(`  ... and ${remaining} more files`);
  }
}

/**
 * Example 5: Validation and Error Handling
 * 
 * Shows how to validate confirmation data and handle errors.
 */
async function validationAndErrors() {
  console.log('\n=== Example 5: Validation and Error Handling ===\n');
  
  const dialog = new PushConfirmationDialog();
  
  // Invalid data - missing required fields
  const invalidData: PushConfirmationData = {
    repository: '', // Empty
    branch: 'main',
    commitMessage: '', // Empty
    files: [], // Empty
  };
  
  const validation = dialog.validateConfirmationData(invalidData);
  
  if (!validation.valid) {
    console.log('❌ Validation failed:');
    for (const error of validation.errors) {
      console.log(`  • ${error}`);
    }
  }
  
  // Valid data
  const validData: PushConfirmationData = {
    repository: 'username/my-project',
    branch: 'main',
    commitMessage: 'feat: add new feature',
    files: ['src/index.ts'],
  };
  
  const validValidation = dialog.validateConfirmationData(validData);
  
  if (validValidation.valid) {
    console.log('\n✅ Validation passed');
    console.log('Ready to display confirmation dialog');
  }
}

/**
 * Example 6: React Component Integration
 * 
 * Shows how to integrate with a React component (pseudo-code).
 */
function reactComponentExample() {
  console.log('\n=== Example 6: React Component Integration (Pseudo-code) ===\n');
  
  const exampleCode = `
import { PushConfirmationDialog, PushConfirmationData } from './ui/PushConfirmationDialog';
import { useState } from 'react';

function ConfirmPushDialog({ data, onConfirm, onCancel }) {
  const dialog = new PushConfirmationDialog();
  const formatted = dialog.formatForDisplay(data);
  
  return (
    <div className="confirmation-dialog">
      <h2>{formatted.displayOptions.title}</h2>
      
      <div className="repository-info">
        <p>Repository: {formatted.repository}</p>
        <p>Branch: {formatted.branch}</p>
      </div>
      
      <div className="commit-message">
        <h3>Commit Message:</h3>
        <pre>{formatted.commitMessage}</pre>
      </div>
      
      <div className="file-changes">
        <h3>Files ({formatted.statistics.total}):</h3>
        <ul>
          {formatted.fileChanges.map(change => (
            <li key={change.path}>
              <span className={\`change-type \${change.type}\`}>
                {change.type}
              </span>
              {change.path}
              {change.additions !== undefined && (
                <span className="stats">
                  +{change.additions} -{change.deletions}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
      
      <div className="statistics">
        <p>Added: {formatted.statistics.added}</p>
        <p>Modified: {formatted.statistics.modified}</p>
        <p>Deleted: {formatted.statistics.deleted}</p>
      </div>
      
      <div className="actions">
        <button onClick={() => onConfirm(dialog.createResult(true))}>
          {formatted.displayOptions.confirmButtonText}
        </button>
        {formatted.displayOptions.allowCancel && (
          <button onClick={() => onCancel(dialog.createResult(false, 'User cancelled'))}>
            {formatted.displayOptions.cancelButtonText}
          </button>
        )}
      </div>
    </div>
  );
}
  `;
  
  console.log(exampleCode);
}

/**
 * Run all examples
 */
async function runAllExamples() {
  try {
    await basicConsoleConfirmation();
    await detailedFileChanges();
    await workflowIntegration();
    await customDialogOptions();
    await validationAndErrors();
    reactComponentExample();
    
    console.log('\n' + '='.repeat(60));
    console.log('All examples completed successfully!');
    console.log('='.repeat(60));
  } catch (error) {
    console.error('Error running examples:', error);
  }
}

// Run examples if this file is executed directly
if (require.main === module) {
  runAllExamples();
}

export {
  basicConsoleConfirmation,
  detailedFileChanges,
  workflowIntegration,
  customDialogOptions,
  validationAndErrors,
  reactComponentExample,
};
