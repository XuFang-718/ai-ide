/**
 * Complete Workflow Demo
 * 
 * Demonstrates the complete AI Auto Commit & Push workflow
 * integrating all components together.
 */

import { WorkflowOrchestrator } from '../core/WorkflowOrchestrator';
import { WorkflowConfigManager } from '../core/WorkflowConfigManager';
import { WorkflowConfig, WorkflowResult } from '../types';

/**
 * Complete workflow demonstration
 * 
 * This example shows how all components work together:
 * - WorkflowConfigManager: Manages configuration
 * - GitManager: Handles Git operations (via orchestrator)
 * - AICommitMessageGenerator: Generates commit messages (via orchestrator)
 * - MCPClient: Pushes to GitHub (via orchestrator)
 * - WorkflowOrchestrator: Coordinates everything
 */
async function completeWorkflowDemo() {
  console.log('=== Complete AI Auto Commit & Push Workflow Demo ===\n');

  // Step 1: Initialize Configuration Manager
  console.log('1. Initializing configuration...');
  const configManager = new WorkflowConfigManager();
  
  // Get or create configuration
  let config: WorkflowConfig;
  try {
    config = await configManager.getConfig();
    console.log('   ✓ Loaded existing configuration');
  } catch (error) {
    console.log('   ℹ No existing configuration, using defaults');
    config = await configManager.getConfig(); // Will return default
  }

  // Update configuration with project-specific values
  await configManager.updateConfig({
    github: {
      owner: process.env.GITHUB_OWNER || 'your-username',
      repo: process.env.GITHUB_REPO || 'your-repo',
      token: process.env.GITHUB_TOKEN,
    },
    git: {
      branch: process.env.GIT_BRANCH || 'main',
    },
  });

  config = await configManager.getConfig();
  console.log(`   ✓ Configuration ready: ${config.name}`);
  console.log(`   ✓ Repository: ${config.github.owner}/${config.github.repo}`);
  console.log(`   ✓ Branch: ${config.git.branch}\n`);

  // Step 2: Initialize Workflow Orchestrator
  console.log('2. Initializing workflow orchestrator...');
  const orchestrator = new WorkflowOrchestrator();
  console.log('   ✓ Orchestrator ready\n');

  // Step 3: Set up confirmation callback (optional)
  if (config.options.confirmBeforePush) {
    console.log('3. Setting up confirmation callback...');
    orchestrator.setConfirmationCallback(async (message, details) => {
      console.log(`\n   ${message}`);
      console.log('   Details:');
      console.log(`   - Repository: ${details.repository}`);
      console.log(`   - Branch: ${details.branch}`);
      console.log(`   - Commit Message: ${details.commitMessage}`);
      console.log(`   - Files: ${details.files.length} file(s)`);
      
      // In a real application, this would show a UI dialog
      // For demo purposes, we auto-confirm
      console.log('   ✓ Auto-confirmed for demo\n');
      return true;
    });
    console.log('   ✓ Confirmation callback set\n');
  }

  // Step 4: Execute Workflow
  console.log('4. Starting automated workflow...\n');
  console.log('   Workflow Steps:');
  console.log('   1. AI Development (placeholder)');
  console.log('   2. Check Git Status');
  console.log('   3. Generate Commit Message');
  console.log('   4. Git Add (if autoCommit enabled)');
  console.log('   5. Git Commit (if autoCommit enabled)');
  console.log('   6. Push to GitHub (if autoPush enabled)\n');

  let result: WorkflowResult;
  
  try {
    result = await orchestrator.startAutoWorkflow(config);
  } catch (error) {
    console.error('   ✗ Workflow failed to start:', error);
    return;
  }

  // Step 5: Display Results
  console.log('\n5. Workflow Results:\n');
  
  // Overall status
  const statusIcon = result.status === 'success' ? '✓' 
    : result.status === 'failed' ? '✗'
    : result.status === 'cancelled' ? '⊘'
    : '○';
  
  console.log(`   Status: ${statusIcon} ${result.status.toUpperCase()}`);
  console.log(`   Workflow ID: ${result.workflowId}`);
  console.log(`   Duration: ${result.endTime.getTime() - result.startTime.getTime()}ms\n`);

  // Step details
  console.log('   Step Details:');
  result.steps.forEach((step, index) => {
    const stepIcon = step.status === 'success' ? '✓' 
      : step.status === 'failed' ? '✗'
      : step.status === 'skipped' ? '⊘'
      : '○';
    
    const duration = step.endTime 
      ? step.endTime.getTime() - step.startTime.getTime()
      : 0;
    
    console.log(`   ${index + 1}. ${stepIcon} ${step.name}`);
    console.log(`      Status: ${step.status}`);
    console.log(`      Duration: ${duration}ms`);
    
    if (step.error) {
      console.log(`      Error: ${step.error.message}`);
    }
    
    // Show relevant output
    if (step.output && step.status === 'success') {
      if (step.name === 'Check Git Status') {
        console.log(`      Changes: ${step.output.hasChanges ? 'Yes' : 'No'}`);
        if (step.output.hasChanges) {
          console.log(`      Modified: ${step.output.modified.length} file(s)`);
          console.log(`      Added: ${step.output.added.length} file(s)`);
          console.log(`      Deleted: ${step.output.deleted.length} file(s)`);
        }
      } else if (step.name === 'Generate Commit Message') {
        console.log(`      Message: "${step.output.message}"`);
      } else if (step.name === 'Git Add') {
        console.log(`      Files Added: ${step.output.filesAdded}`);
      } else if (step.name === 'Git Commit') {
        console.log(`      Commit Hash: ${step.output.hash}`);
      } else if (step.name === 'Push to GitHub') {
        console.log(`      Commit URL: ${step.output.commitUrl}`);
      }
    }
    console.log('');
  });

  // Commit information
  if (result.commit) {
    console.log('   Commit Information:');
    console.log(`   - Hash: ${result.commit.hash}`);
    console.log(`   - Message: ${result.commit.message}`);
    console.log(`   - Author: ${result.commit.author}`);
    console.log(`   - Timestamp: ${result.commit.timestamp.toISOString()}\n`);
  }

  // Push information
  if (result.push) {
    console.log('   Push Information:');
    console.log(`   - Remote: ${result.push.remote}`);
    console.log(`   - Branch: ${result.push.branch}`);
    console.log(`   - URL: ${result.push.url}\n`);
  }

  // Error information
  if (result.error) {
    console.log('   Error Information:');
    console.log(`   - Message: ${result.error.message}`);
    console.log(`   - Type: ${result.error.name}\n`);
  }

  // Step 6: Query Workflow Status
  console.log('6. Querying workflow status...');
  try {
    const status = orchestrator.getWorkflowStatus(result.workflowId);
    console.log(`   ✓ Status: ${status.status}`);
    console.log(`   ✓ Completed Steps: ${status.completedSteps.length}/${result.steps.length}`);
    console.log(`   ✓ Execution Time: ${status.executionTime}ms\n`);
  } catch (error) {
    console.log(`   ℹ Status query not available\n`);
  }

  // Step 7: Summary
  console.log('7. Summary:\n');
  
  if (result.status === 'success') {
    console.log('   ✓ Workflow completed successfully!');
    
    if (config.autoCommit && result.commit) {
      console.log('   ✓ Changes committed locally');
    }
    
    if (config.autoPush && result.push) {
      console.log('   ✓ Changes pushed to GitHub');
      console.log(`   ✓ View commit: ${result.push.url}`);
    }
    
    console.log('\n   The AI Auto Commit & Push workflow has successfully');
    console.log('   automated your Git operations. All components worked');
    console.log('   together seamlessly:\n');
    console.log('   - GitManager: Handled local Git operations');
    console.log('   - AICommitMessageGenerator: Created meaningful commit message');
    console.log('   - MCPClient: Pushed changes to GitHub');
    console.log('   - WorkflowOrchestrator: Coordinated everything\n');
    
  } else if (result.status === 'failed') {
    console.log('   ✗ Workflow failed');
    console.log(`   ✗ Error: ${result.error?.message}`);
    
    if (config.options.rollbackOnFailure) {
      console.log('   ℹ Rollback was performed to restore repository state');
    }
    
    console.log('\n   Troubleshooting tips:');
    console.log('   - Ensure you are in a Git repository');
    console.log('   - Check GITHUB_TOKEN is valid');
    console.log('   - Verify MCP server is running');
    console.log('   - Check network connectivity\n');
    
  } else if (result.status === 'cancelled') {
    console.log('   ⊘ Workflow was cancelled');
    console.log('   ℹ No changes were made\n');
  }
}

/**
 * Demonstration of workflow lifecycle management
 */
async function lifecycleManagementDemo() {
  console.log('\n=== Workflow Lifecycle Management Demo ===\n');

  const configManager = new WorkflowConfigManager();
  const config = await configManager.getConfig();
  
  const orchestrator = new WorkflowOrchestrator();
  
  console.log('This demo shows how to:');
  console.log('- Start a workflow');
  console.log('- Query workflow status');
  console.log('- Pause a workflow');
  console.log('- Resume a workflow');
  console.log('- Cancel a workflow\n');

  // Start workflow
  console.log('1. Starting workflow...');
  const resultPromise = orchestrator.startAutoWorkflow(config);
  const result = await resultPromise;
  
  console.log(`   ✓ Workflow started: ${result.workflowId}\n`);

  // Query status
  console.log('2. Querying workflow status...');
  try {
    const status = orchestrator.getWorkflowStatus(result.workflowId);
    console.log(`   ✓ Status: ${status.status}`);
    console.log(`   ✓ Current Step: ${status.currentStep || 'N/A'}`);
    console.log(`   ✓ Completed Steps: ${status.completedSteps.join(', ')}\n`);
  } catch (error) {
    console.log(`   ℹ Status: ${result.status}\n`);
  }

  console.log('Note: Pause, resume, and cancel operations are available');
  console.log('but require the workflow to be running asynchronously.\n');
}

/**
 * Run all demos
 */
async function runAllDemos() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║  AI Auto Commit & Push - Complete Workflow Demo       ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  console.log('This demo showcases the complete integration of all');
  console.log('components in the AI Auto Commit & Push feature.\n');

  console.log('Prerequisites:');
  console.log('✓ You are in a Git repository');
  console.log('✓ GITHUB_TOKEN environment variable is set');
  console.log('✓ MCP server is running (for push operations)');
  console.log('✓ There are uncommitted changes to commit\n');

  console.log('Press Ctrl+C to cancel at any time.\n');
  console.log('─────────────────────────────────────────────────────────\n');

  try {
    // Run complete workflow demo
    await completeWorkflowDemo();
    
    // Run lifecycle management demo
    await lifecycleManagementDemo();
    
    console.log('─────────────────────────────────────────────────────────\n');
    console.log('Demo completed successfully!\n');
    
  } catch (error) {
    console.error('\n✗ Demo failed:', error);
    console.error('\nPlease check the prerequisites and try again.\n');
  }
}

// Export for use in other modules
export {
  completeWorkflowDemo,
  lifecycleManagementDemo,
  runAllDemos,
};

// Run if executed directly
if (require.main === module) {
  runAllDemos().catch(console.error);
}
