/**
 * Example: Workflow State Monitoring
 * 
 * Demonstrates how to use WorkflowEventEmitter to monitor workflow execution in real-time.
 * This example shows how UI components can subscribe to workflow events for live updates.
 * 
 * **Validates: Requirements 12.2, 12.3, 12.4**
 */

import {
  WorkflowOrchestrator,
  WorkflowEventType,
  WorkflowConfig,
} from '../index';

/**
 * Example: Basic workflow monitoring
 * 
 * Shows how to listen to all workflow events and display progress
 */
export async function basicWorkflowMonitoring() {
  const orchestrator = new WorkflowOrchestrator();
  const eventEmitter = orchestrator.getEventEmitter();

  // Listen to workflow started event
  eventEmitter.onWorkflowStarted((data) => {
    console.log(`[STARTED] Workflow ${data.workflowId} started`);
    console.log(`  Total steps: ${data.totalSteps}`);
    console.log(`  Timestamp: ${data.timestamp.toISOString()}`);
  });

  // Listen to step started events
  eventEmitter.onStepStarted((data) => {
    console.log(`[STEP ${data.stepIndex + 1}/${data.totalSteps}] ${data.stepName} started`);
  });

  // Listen to step progress events
  eventEmitter.onStepProgress((data) => {
    console.log(`[PROGRESS] ${data.stepName}: ${data.progress}%`);
    if (data.message) {
      console.log(`  ${data.message}`);
    }
  });

  // Listen to step completed events
  eventEmitter.onStepCompleted((data) => {
    console.log(`[COMPLETED] ${data.stepName} completed in ${data.duration}ms`);
  });

  // Listen to step failed events
  eventEmitter.onStepFailed((data) => {
    console.error(`[FAILED] ${data.stepName} failed: ${data.error.message}`);
  });

  // Listen to step skipped events
  eventEmitter.onStepSkipped((data) => {
    console.log(`[SKIPPED] ${data.stepName} skipped`);
    if (data.reason) {
      console.log(`  Reason: ${data.reason}`);
    }
  });

  // Listen to workflow completed event
  eventEmitter.onWorkflowCompleted((data) => {
    console.log(`[SUCCESS] Workflow completed in ${data.duration}ms`);
    if (data.commit) {
      console.log(`  Commit: ${data.commit.hash} - ${data.commit.message}`);
    }
    if (data.push) {
      console.log(`  Pushed to: ${data.push.url}`);
    }
  });

  // Listen to workflow failed event
  eventEmitter.onWorkflowFailed((data) => {
    console.error(`[ERROR] Workflow failed: ${data.error.message}`);
    if (data.failedStep) {
      console.error(`  Failed at step: ${data.failedStep}`);
    }
    console.error(`  Completed steps: ${data.completedSteps.join(', ')}`);
  });

  // Listen to workflow cancelled event
  eventEmitter.onWorkflowCancelled((data) => {
    console.log(`[CANCELLED] Workflow cancelled`);
    console.log(`  Completed steps: ${data.completedSteps.join(', ')}`);
  });

  // Create workflow configuration
  const config: WorkflowConfig = {
    id: 'example-workflow',
    name: 'Example Workflow',
    autoCommit: true,
    autoPush: false, // Don't push for this example
    git: {
      remote: 'origin',
      branch: 'main',
      useAICommitMessage: true,
    },
    github: {
      owner: 'example-user',
      repo: 'example-repo',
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

  // Start workflow
  try {
    const result = await orchestrator.startAutoWorkflow(config);
    console.log('\nFinal result:', result.status);
  } catch (error) {
    console.error('Workflow error:', error);
  }
}

/**
 * Example: UI progress bar implementation
 * 
 * Shows how to implement a progress bar that updates in real-time
 */
export class WorkflowProgressBar {
  private currentStep = 0;
  private totalSteps = 0;
  private stepProgress = 0;

  constructor(private orchestrator: WorkflowOrchestrator) {
    this.setupListeners();
  }

  private setupListeners() {
    const eventEmitter = this.orchestrator.getEventEmitter();

    eventEmitter.onWorkflowStarted((data) => {
      this.totalSteps = data.totalSteps;
      this.currentStep = 0;
      this.stepProgress = 0;
      this.render();
    });

    eventEmitter.onStepStarted((data) => {
      this.currentStep = data.stepIndex + 1;
      this.stepProgress = 0;
      this.render();
    });

    eventEmitter.onStepProgress((data) => {
      this.stepProgress = data.progress;
      this.render();
    });

    eventEmitter.onStepCompleted(() => {
      this.stepProgress = 100;
      this.render();
    });

    eventEmitter.onWorkflowCompleted(() => {
      console.log('\n✓ Workflow completed successfully!');
    });

    eventEmitter.onWorkflowFailed((data) => {
      console.log(`\n✗ Workflow failed: ${data.error.message}`);
    });
  }

  private render() {
    // Calculate overall progress
    const stepWeight = 100 / this.totalSteps;
    const completedStepsProgress = (this.currentStep - 1) * stepWeight;
    const currentStepProgress = (this.stepProgress / 100) * stepWeight;
    const totalProgress = Math.min(100, completedStepsProgress + currentStepProgress);

    // Create progress bar
    const barLength = 40;
    const filledLength = Math.round((totalProgress / 100) * barLength);
    const bar = '█'.repeat(filledLength) + '░'.repeat(barLength - filledLength);

    // Display progress
    process.stdout.write(`\r[${bar}] ${totalProgress.toFixed(1)}% (Step ${this.currentStep}/${this.totalSteps})`);
  }
}

/**
 * Example: Real-time status dashboard
 * 
 * Shows how to build a status dashboard that displays all workflow information
 */
export class WorkflowStatusDashboard {
  private workflowId?: string;
  private status: string = 'idle';
  private currentStep?: string;
  private completedSteps: string[] = [];
  private startTime?: Date;
  private errors: string[] = [];

  constructor(private orchestrator: WorkflowOrchestrator) {
    this.setupListeners();
  }

  private setupListeners() {
    const eventEmitter = this.orchestrator.getEventEmitter();

    eventEmitter.onWorkflowStarted((data) => {
      this.workflowId = data.workflowId;
      this.status = 'running';
      this.startTime = data.timestamp;
      this.completedSteps = [];
      this.errors = [];
      this.display();
    });

    eventEmitter.onStepStarted((data) => {
      this.currentStep = data.stepName;
      this.display();
    });

    eventEmitter.onStepCompleted((data) => {
      this.completedSteps.push(data.stepName);
      this.display();
    });

    eventEmitter.onStepFailed((data) => {
      this.errors.push(`${data.stepName}: ${data.error.message}`);
      this.display();
    });

    eventEmitter.onWorkflowCompleted((data) => {
      this.status = 'completed';
      this.currentStep = undefined;
      this.display();
    });

    eventEmitter.onWorkflowFailed((data) => {
      this.status = 'failed';
      this.errors.push(data.error.message);
      this.display();
    });

    eventEmitter.onWorkflowCancelled(() => {
      this.status = 'cancelled';
      this.currentStep = undefined;
      this.display();
    });

    eventEmitter.onWorkflowPaused(() => {
      this.status = 'paused';
      this.display();
    });

    eventEmitter.onWorkflowResumed(() => {
      this.status = 'running';
      this.display();
    });
  }

  private display() {
    console.clear();
    console.log('='.repeat(60));
    console.log('WORKFLOW STATUS DASHBOARD');
    console.log('='.repeat(60));
    console.log(`Workflow ID: ${this.workflowId || 'N/A'}`);
    console.log(`Status: ${this.status.toUpperCase()}`);
    
    if (this.startTime) {
      const elapsed = Date.now() - this.startTime.getTime();
      console.log(`Elapsed Time: ${(elapsed / 1000).toFixed(1)}s`);
    }
    
    console.log(`\nCurrent Step: ${this.currentStep || 'N/A'}`);
    console.log(`Completed Steps: ${this.completedSteps.length}`);
    
    if (this.completedSteps.length > 0) {
      console.log('  - ' + this.completedSteps.join('\n  - '));
    }
    
    if (this.errors.length > 0) {
      console.log(`\nErrors: ${this.errors.length}`);
      this.errors.forEach((error, i) => {
        console.log(`  ${i + 1}. ${error}`);
      });
    }
    
    console.log('='.repeat(60));
  }
}

/**
 * Example: Event logging to file
 * 
 * Shows how to log all workflow events to a file for debugging
 */
export class WorkflowEventLogger {
  private logs: string[] = [];

  constructor(private orchestrator: WorkflowOrchestrator) {
    this.setupListeners();
  }

  private setupListeners() {
    const eventEmitter = this.orchestrator.getEventEmitter();

    // Log all events
    const eventTypes = Object.values(WorkflowEventType);
    eventTypes.forEach((eventType) => {
      eventEmitter.on(eventType, (data: any) => {
        this.log(eventType, data);
      });
    });
  }

  private log(eventType: string, data: any) {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${eventType}: ${JSON.stringify(data, null, 2)}`;
    this.logs.push(logEntry);
    console.log(logEntry);
  }

  getLogs(): string[] {
    return [...this.logs];
  }

  clearLogs(): void {
    this.logs = [];
  }
}

// Example usage
if (require.main === module) {
  console.log('Running workflow monitoring examples...\n');
  
  // Example 1: Basic monitoring
  console.log('Example 1: Basic Workflow Monitoring');
  console.log('-'.repeat(60));
  basicWorkflowMonitoring().catch(console.error);
}
