/**
 * WorkflowOrchestrator Usage Examples
 * 
 * Demonstrates how to use the WorkflowOrchestrator to execute
 * the complete AI Auto Commit & Push workflow.
 */

import { WorkflowOrchestrator } from '../core/WorkflowOrchestrator';
import { WorkflowConfig } from '../types';

/**
 * Example 1: Basic Auto Commit & Push Workflow
 * 
 * This example shows the simplest usage - automatic commit and push
 * without user confirmation.
 */
async function example1_BasicWorkflow() {
  console.log('=== Example 1: Basic Auto Commit & Push ===\n');

  const config: WorkflowConfig = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    name: 'AI Auto Commit & Push',
    autoCommit: true,
    autoPush: true,
    git: {
      remote: 'origin',
      branch: 'main',
      useAICommitMessage: true,
    },
    github: {
      owner: 'username',
      repo: 'my-project',
      token: process.env.GITHUB_TOKEN,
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

  const orchestrator = new WorkflowOrchestrator();
  
  try {
    const result = await orchestrator.startAutoWorkflow(config);
    
    if (result.status === 'success') {
      console.log('✓ Workflow completed successfully!');
      console.log(`  Commit: ${result.commit?.hash}`);
      console.log(`  Message: ${result.commit?.message}`);
      console.log(`  Push URL: ${result.push?.url}`);
    } else {
      console.error('✗ Workflow failed:', result.error?.message);
    }
  } catch (error) {
    console.error('✗ Error:', error);
  }
}

/**
 * Example 2: Auto Commit Only (No Push)
 * 
 * This example shows how to only commit locally without pushing to GitHub.
 */
async function example2_CommitOnly() {
  console.log('\n=== Example 2: Auto Commit Only ===\n');

  const config: WorkflowConfig = {
    id: '550e8400-e29b-41d4-a716-446655440001',
    name: 'AI Auto Commit Only',
    autoCommit: true,
    autoPush: false, // Disable auto push
    git: {
      remote: 'origin',
      branch: 'feature/new-feature',
      useAICommitMessage: true,
    },
    github: {
      owner: 'username',
      repo: 'my-project',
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

  const orchestrator = new WorkflowOrchestrator();
  
  try {
    const result = await orchestrator.startAutoWorkflow(config);
    
    console.log('✓ Commit completed');
    console.log(`  Hash: ${result.commit?.hash}`);
    console.log(`  Message: ${result.commit?.message}`);
    console.log('  (Push was skipped)');
  } catch (error) {
    console.error('✗ Error:', error);
  }
}

/**
 * Example 3: Workflow with User Confirmation
 * 
 * This example shows how to require user confirmation before pushing.
 */
async function example3_WithConfirmation() {
  console.log('\n=== Example 3: Workflow with Confirmation ===\n');

  const config: WorkflowConfig = {
    id: '550e8400-e29b-41d4-a716-446655440002',
    name: 'Confirmed Push Workflow',
    autoCommit: true,
    autoPush: true,
    git: {
      remote: 'origin',
      branch: 'main',
      useAICommitMessage: true,
    },
    github: {
      owner: 'username',
      repo: 'my-project',
      token: process.env.GITHUB_TOKEN,
    },
    mcp: {
      serverUrl: 'http://localhost:3000',
      timeout: 30000,
    },
    options: {
      confirmBeforePush: true, // Require confirmation
      createPullRequest: false,
      rollbackOnFailure: true,
    },
  };

  const orchestrator = new WorkflowOrchestrator();
  
  // Set confirmation callback
  orchestrator.setConfirmationCallback(async (message, details) => {
    console.log(`\n${message}`);
    console.log('Details:');
    console.log(`  Repository: ${details.repository}`);
    console.log(`  Branch: ${details.branch}`);
    console.log(`  Commit Message: ${details.commitMessage}`);
    console.log(`  Files: ${details.files.length} file(s)`);
    
    // In a real application, this would show a UI dialog
    // For this example, we'll auto-confirm
    return true;
  });
  
  try {
    const result = await orchestrator.startAutoWorkflow(config);
    
    if (result.status === 'success') {
      console.log('\n✓ Workflow completed with confirmation');
    } else if (result.status === 'cancelled') {
      console.log('\n✗ Workflow cancelled by user');
    }
  } catch (error) {
    console.error('✗ Error:', error);
  }
}

/**
 * Example 4: Custom Commit Message Template
 * 
 * This example shows how to use a custom commit message template
 * instead of AI-generated messages.
 */
async function example4_CustomTemplate() {
  console.log('\n=== Example 4: Custom Commit Message ===\n');

  const config: WorkflowConfig = {
    id: '550e8400-e29b-41d4-a716-446655440003',
    name: 'Custom Commit Message',
    autoCommit: true,
    autoPush: true,
    git: {
      remote: 'origin',
      branch: 'main',
      useAICommitMessage: false, // Don't use AI
      commitMessageTemplate: 'chore: auto-commit by Kiro AI',
    },
    github: {
      owner: 'username',
      repo: 'my-project',
      token: process.env.GITHUB_TOKEN,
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

  const orchestrator = new WorkflowOrchestrator();
  
  try {
    const result = await orchestrator.startAutoWorkflow(config);
    console.log('✓ Workflow completed with custom message');
    console.log(`  Message: ${result.commit?.message}`);
  } catch (error) {
    console.error('✗ Error:', error);
  }
}

/**
 * Example 5: Workflow Lifecycle Management
 * 
 * This example demonstrates pause, resume, and cancel operations.
 */
async function example5_LifecycleManagement() {
  console.log('\n=== Example 5: Workflow Lifecycle ===\n');

  const config: WorkflowConfig = {
    id: '550e8400-e29b-41d4-a716-446655440004',
    name: 'Lifecycle Demo',
    autoCommit: true,
    autoPush: true,
    git: {
      remote: 'origin',
      branch: 'main',
      useAICommitMessage: true,
    },
    github: {
      owner: 'username',
      repo: 'my-project',
      token: process.env.GITHUB_TOKEN,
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

  const orchestrator = new WorkflowOrchestrator();
  
  // Start workflow (non-blocking in real scenario)
  const workflowPromise = orchestrator.startAutoWorkflow(config);
  
  // Get workflow ID from result
  const result = await workflowPromise;
  const workflowId = result.workflowId;
  
  // Query workflow status
  try {
    const status = orchestrator.getWorkflowStatus(workflowId);
    console.log('Workflow Status:');
    console.log(`  ID: ${status.workflowId}`);
    console.log(`  Status: ${status.status}`);
    console.log(`  Completed Steps: ${status.completedSteps.join(', ')}`);
    console.log(`  Execution Time: ${status.executionTime}ms`);
  } catch (error) {
    console.error('✗ Error getting status:', error);
  }
}

/**
 * Example 6: Error Handling and Rollback
 * 
 * This example shows how the workflow handles errors and performs rollback.
 */
async function example6_ErrorHandling() {
  console.log('\n=== Example 6: Error Handling ===\n');

  const config: WorkflowConfig = {
    id: '550e8400-e29b-41d4-a716-446655440005',
    name: 'Error Handling Demo',
    autoCommit: true,
    autoPush: true,
    git: {
      remote: 'origin',
      branch: 'main',
      useAICommitMessage: true,
    },
    github: {
      owner: 'username',
      repo: 'my-project',
      token: 'invalid_token', // This will cause an error
    },
    mcp: {
      serverUrl: 'http://localhost:3000',
      timeout: 30000,
    },
    options: {
      confirmBeforePush: false,
      createPullRequest: false,
      rollbackOnFailure: true, // Enable rollback
    },
  };

  const orchestrator = new WorkflowOrchestrator();
  
  try {
    const result = await orchestrator.startAutoWorkflow(config);
    
    if (result.status === 'failed') {
      console.log('✗ Workflow failed (as expected)');
      console.log(`  Error: ${result.error?.message}`);
      
      // Check which step failed
      const failedStep = result.steps.find(step => step.status === 'failed');
      if (failedStep) {
        console.log(`  Failed Step: ${failedStep.name}`);
        console.log(`  Step Error: ${failedStep.error?.message}`);
      }
      
      console.log('  Rollback was performed (if configured)');
    }
  } catch (error) {
    console.error('✗ Unexpected error:', error);
  }
}

/**
 * Example 7: Monitoring Workflow Steps
 * 
 * This example shows how to monitor individual workflow steps.
 */
async function example7_StepMonitoring() {
  console.log('\n=== Example 7: Step Monitoring ===\n');

  const config: WorkflowConfig = {
    id: '550e8400-e29b-41d4-a716-446655440006',
    name: 'Step Monitoring Demo',
    autoCommit: true,
    autoPush: false,
    git: {
      remote: 'origin',
      branch: 'main',
      useAICommitMessage: true,
    },
    github: {
      owner: 'username',
      repo: 'my-project',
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

  const orchestrator = new WorkflowOrchestrator();
  
  try {
    const result = await orchestrator.startAutoWorkflow(config);
    
    console.log('Workflow Steps:');
    result.steps.forEach((step, index) => {
      const duration = step.endTime 
        ? step.endTime.getTime() - step.startTime.getTime()
        : 0;
      
      const statusIcon = step.status === 'success' ? '✓' 
        : step.status === 'failed' ? '✗'
        : step.status === 'skipped' ? '⊘'
        : '○';
      
      console.log(`  ${index + 1}. ${statusIcon} ${step.name}`);
      console.log(`     Status: ${step.status}`);
      console.log(`     Duration: ${duration}ms`);
      
      if (step.error) {
        console.log(`     Error: ${step.error.message}`);
      }
    });
    
    const totalDuration = result.endTime.getTime() - result.startTime.getTime();
    console.log(`\nTotal Duration: ${totalDuration}ms`);
  } catch (error) {
    console.error('✗ Error:', error);
  }
}

/**
 * Run all examples
 */
async function runAllExamples() {
  console.log('WorkflowOrchestrator Usage Examples\n');
  console.log('===================================\n');
  
  // Note: In a real scenario, you would run these one at a time
  // and ensure you have a proper Git repository set up
  
  console.log('These examples demonstrate:');
  console.log('1. Basic auto commit & push workflow');
  console.log('2. Commit only (no push)');
  console.log('3. Workflow with user confirmation');
  console.log('4. Custom commit message template');
  console.log('5. Workflow lifecycle management');
  console.log('6. Error handling and rollback');
  console.log('7. Monitoring workflow steps');
  console.log('\nTo run these examples, ensure:');
  console.log('- You are in a Git repository');
  console.log('- GITHUB_TOKEN environment variable is set');
  console.log('- MCP server is running (if testing push)');
  
  // Uncomment to run examples:
  // await example1_BasicWorkflow();
  // await example2_CommitOnly();
  // await example3_WithConfirmation();
  // await example4_CustomTemplate();
  // await example5_LifecycleManagement();
  // await example6_ErrorHandling();
  // await example7_StepMonitoring();
}

// Export examples for use in other modules
export {
  example1_BasicWorkflow,
  example2_CommitOnly,
  example3_WithConfirmation,
  example4_CustomTemplate,
  example5_LifecycleManagement,
  example6_ErrorHandling,
  example7_StepMonitoring,
  runAllExamples,
};

// Run if executed directly
if (require.main === module) {
  runAllExamples().catch(console.error);
}
