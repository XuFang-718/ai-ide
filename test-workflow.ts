/**
 * Test script for AI Auto Commit & Push workflow
 * 
 * This script demonstrates the complete workflow:
 * 1. Check Git status
 * 2. Generate AI commit message
 * 3. Add files to staging
 * 4. Commit changes
 * 5. Push to GitHub (with confirmation)
 */

import { WorkflowOrchestrator } from './src/features/ai-auto-commit-push';
import type { WorkflowConfig } from './src/features/ai-auto-commit-push/types';

async function testWorkflow() {
  console.log('🚀 Testing AI Auto Commit & Push Workflow\n');
  console.log('='.repeat(60));

  // Create workflow orchestrator
  const orchestrator = new WorkflowOrchestrator();

  // Get event emitter for monitoring
  const eventEmitter = orchestrator.getEventEmitter();

  // Set up event listeners for monitoring
  eventEmitter.onWorkflowStarted((data) => {
    console.log(`\n✨ Workflow started: ${data.workflowId}`);
    console.log(`   Total steps: ${data.totalSteps}`);
  });

  eventEmitter.onStepStarted((data) => {
    console.log(`\n📍 Step ${data.stepIndex + 1}/${data.totalSteps}: ${data.stepName}`);
  });

  eventEmitter.onStepCompleted((data) => {
    console.log(`   ✅ Completed in ${data.duration}ms`);
  });

  eventEmitter.onStepFailed((data) => {
    console.error(`   ❌ Failed: ${data.error.message}`);
  });

  eventEmitter.onStepSkipped((data) => {
    console.log(`   ⏭️  Skipped: ${data.reason || 'Condition not met'}`);
  });

  eventEmitter.onWorkflowCompleted((data) => {
    console.log('\n' + '='.repeat(60));
    console.log(`🎉 Workflow completed successfully in ${data.duration}ms`);
    if (data.commit) {
      console.log(`\n📝 Commit: ${data.commit.hash}`);
      console.log(`   Message: ${data.commit.message}`);
    }
    if (data.push) {
      console.log(`\n🚀 Pushed to: ${data.push.url}`);
      console.log(`   Branch: ${data.push.branch}`);
    }
    console.log('='.repeat(60));
  });

  eventEmitter.onWorkflowFailed((data) => {
    console.error('\n' + '='.repeat(60));
    console.error(`❌ Workflow failed: ${data.error.message}`);
    if (data.failedStep) {
      console.error(`   Failed at step: ${data.failedStep}`);
    }
    console.error(`   Completed steps: ${data.completedSteps.join(', ')}`);
    console.error('='.repeat(60));
  });

  // Set up confirmation callback (for push confirmation)
  orchestrator.setConfirmationCallback(async (message, details) => {
    console.log('\n' + '='.repeat(60));
    console.log('⚠️  CONFIRMATION REQUIRED');
    console.log('='.repeat(60));
    console.log(`\nRepository: ${details.repository}`);
    console.log(`Branch: ${details.branch}`);
    console.log(`\nCommit Message:\n${details.commitMessage}`);
    console.log(`\nFiles (${details.files.length}):`);
    details.files.slice(0, 10).forEach((file: string) => {
      console.log(`  - ${file}`);
    });
    if (details.files.length > 10) {
      console.log(`  ... and ${details.files.length - 10} more files`);
    }
    console.log('\n' + '='.repeat(60));
    
    // For testing, we'll skip the actual push
    // In a real scenario, this would prompt the user
    console.log('⚠️  Skipping push for testing (would require GitHub token and remote)');
    return false; // Don't push for this test
  });

  // Create workflow configuration
  // Note: You'll need to update these values for your actual GitHub repository
  const config: WorkflowConfig = {
    id: 'test-workflow-' + Date.now(),
    name: 'Test AI Auto Commit & Push',
    autoCommit: true,
    autoPush: false, // Set to false for testing without actual push
    git: {
      remote: 'origin',
      branch: 'main',
      useAICommitMessage: true,
      commitMessageTemplate: 'chore: auto-commit changes',
    },
    github: {
      owner: 'your-username', // Update this
      repo: 'ai-ide',          // Update this
      token: process.env.GITHUB_TOKEN, // Set via environment variable
    },
    mcp: {
      serverUrl: 'http://localhost:3000',
      timeout: 30000,
    },
    options: {
      confirmBeforePush: true,
      createPullRequest: false,
      rollbackOnFailure: true,
    },
  };

  try {
    console.log('\n📋 Configuration:');
    console.log(`   Auto Commit: ${config.autoCommit}`);
    console.log(`   Auto Push: ${config.autoPush}`);
    console.log(`   Branch: ${config.git.branch}`);
    console.log(`   Use AI Messages: ${config.git.useAICommitMessage}`);
    console.log(`   Confirm Before Push: ${config.options.confirmBeforePush}`);
    console.log(`   Rollback on Failure: ${config.options.rollbackOnFailure}`);

    // Start the workflow
    const result = await orchestrator.startAutoWorkflow(config);

    console.log('\n📊 Final Result:');
    console.log(`   Status: ${result.status.status}`);
    console.log(`   Workflow ID: ${result.workflowId}`);
    console.log(`   Steps Completed: ${result.steps.length}`);
    
    if (result.error) {
      console.error(`   Error: ${result.error.message}`);
    }

  } catch (error) {
    console.error('\n❌ Unexpected error:', error);
    process.exit(1);
  }
}

// Run the test
testWorkflow().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
