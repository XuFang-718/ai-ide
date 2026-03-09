/**
 * Workflow Orchestrator - Core component coordinating the entire automation workflow
 * 
 * Coordinates all components (GitManager, AICommitMessageGenerator, MCPClient, WorkflowConfigManager)
 * and manages the complete workflow lifecycle from AI development to GitHub push.
 * 
 * **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 4.1, 4.2, 5.1, 6.2, 6.3, 6.4, 8.1, 8.2, 8.3, 8.4, 8.5**
 */

import { v4 as uuidv4 } from 'uuid';
import simpleGit, { SimpleGit } from 'simple-git';
import {
  WorkflowConfig,
  WorkflowResult,
  WorkflowStatus,
  StepResult,
  FileChange,
} from '../types';
import {
  GitRepositoryError,
  MergeConflictError,
  ValidationError,
} from '../types/errors';
import { GitManager } from './GitManager';
import { AICommitMessageGenerator } from './AICommitMessageGenerator';
import { MCPClient } from './MCPClient';
import { WorkflowConfigManager } from './WorkflowConfigManager';
import { WORKFLOW_STEPS } from '../constants';
import {
  WorkflowEventEmitter,
  WorkflowEventType,
} from './WorkflowEventEmitter';

/**
 * Workflow state for lifecycle management
 */
interface WorkflowState {
  workflowId: string;
  status: 'pending' | 'running' | 'paused' | 'success' | 'failed' | 'cancelled';
  currentStep?: string;
  completedSteps: string[];
  startTime: Date;
  pauseRequested: boolean;
  cancelRequested: boolean;
  initialCommitHash?: string; // For rollback
}

/**
 * User confirmation callback type
 */
type ConfirmationCallback = (message: string, details: any) => Promise<boolean>;

/**
 * WorkflowOrchestrator coordinates the entire automation workflow
 * 
 * Features:
 * - Workflow lifecycle management (start, pause, resume, cancel)
 * - Step-by-step execution with error handling
 * - Rollback on failure
 * - User confirmation for push operations
 * - Comprehensive logging and monitoring
 */
export class WorkflowOrchestrator {
  private workflows: Map<string, WorkflowState> = new Map();
  private confirmationCallback?: ConfirmationCallback;
  private eventEmitter: WorkflowEventEmitter;

  constructor() {
    this.eventEmitter = new WorkflowEventEmitter();
  }

  /**
   * Get event emitter for workflow monitoring
   * 
   * **Validates: Requirement 12.2**
   * 
   * @returns Event emitter instance
   */
  getEventEmitter(): WorkflowEventEmitter {
    return this.eventEmitter;
  }

  /**
   * Set confirmation callback for user prompts
   * 
   * @param callback - Function to call for user confirmation
   */
  setConfirmationCallback(callback: ConfirmationCallback): void {
    this.confirmationCallback = callback;
  }

  /**
   * Start automated workflow
   * 
   * **Validates: Requirements 1.1, 1.2**
   * 
   * Executes the complete workflow:
   * 1. AI Development (placeholder)
   * 2. Check Git Status
   * 3. Generate Commit Message
   * 4. Git Add (conditional)
   * 5. Git Commit (conditional)
   * 6. Push to GitHub (conditional with confirmation)
   * 
   * @param config - Workflow configuration
   * @returns Complete workflow result
   * @throws {ValidationError} When configuration is invalid
   * @throws {GitRepositoryError} When not a Git repository
   */
  async startAutoWorkflow(config: WorkflowConfig): Promise<WorkflowResult> {
    // Validate configuration
    const configManager = new WorkflowConfigManager();
    const validationResult = configManager.validateConfig(config);
    if (!validationResult.valid) {
      throw new ValidationError(
        'Invalid workflow configuration',
        validationResult.errors.map(e => ({ field: e.field, message: e.message }))
      );
    }

    // Initialize workflow state
    const workflowId = uuidv4();
    const workflowState: WorkflowState = {
      workflowId,
      status: 'running',
      completedSteps: [],
      startTime: new Date(),
      pauseRequested: false,
      cancelRequested: false,
    };
    this.workflows.set(workflowId, workflowState);

    // Emit workflow started event
    const totalSteps = 6; // AI Dev, Git Status, Commit Msg, Git Add, Git Commit, Push
    this.eventEmitter.emitWorkflowStarted({
      workflowId,
      timestamp: workflowState.startTime,
      totalSteps,
    });

    // Initialize result
    const result: WorkflowResult = {
      workflowId,
      status: 'success',
      startTime: workflowState.startTime,
      endTime: new Date(),
      steps: [],
    };

    try {
      // Initialize components
      const gitManager = new GitManager(process.cwd());
      const aiCommitGenerator = new AICommitMessageGenerator();
      const mcpClient = new MCPClient();

      // Verify Git repository
      const isRepo = await gitManager.isGitRepository();
      if (!isRepo) {
        throw new GitRepositoryError('Current directory is not a Git repository. Please initialize Git first.');
      }

      // Store initial commit hash for potential rollback
      try {
        const git: SimpleGit = simpleGit(process.cwd());
        const log = await git.log({ maxCount: 1 });
        workflowState.initialCommitHash = log.latest?.hash;
      } catch (error) {
        // No commits yet, that's okay
        workflowState.initialCommitHash = undefined;
      }

      // Step 1: AI Development (Placeholder)
      const step1 = await this.executeStep(
        workflowState,
        WORKFLOW_STEPS.AI_DEVELOPMENT,
        async () => {
          // This is a placeholder for AI development
          // In a real implementation, this would trigger AI code generation
          return {
            message: 'AI development step is a placeholder - code changes should be made before running workflow',
          };
        }
      );
      result.steps.push(step1);

      // Check for pause/cancel
      if (await this.checkPauseOrCancel(workflowState, result)) {
        return result;
      }

      // Step 2: Check Git Status
      const step2 = await this.executeStep(
        workflowState,
        WORKFLOW_STEPS.CHECK_GIT_STATUS,
        async () => {
          const gitStatus = await gitManager.getStatus();
          return gitStatus;
        }
      );
      result.steps.push(step2);

      // If no changes, skip remaining steps
      if (step2.output && !step2.output.hasChanges) {
        step2.status = 'skipped';
        result.status = 'success';
        result.endTime = new Date();
        workflowState.status = 'success';
        return result;
      }

      // Check for pause/cancel
      if (await this.checkPauseOrCancel(workflowState, result)) {
        return result;
      }

      // Step 3: Generate Commit Message
      const step3 = await this.executeStep(
        workflowState,
        WORKFLOW_STEPS.GENERATE_COMMIT_MESSAGE,
        async () => {
          const gitStatus = step2.output;
          
          // Convert Git status to FileChange array
          const fileChanges: FileChange[] = [
            ...gitStatus.modified.map((path: string) => ({ path, type: 'modified' as const })),
            ...gitStatus.added.map((path: string) => ({ path, type: 'added' as const })),
            ...gitStatus.deleted.map((path: string) => ({ path, type: 'deleted' as const })),
          ];

          let commitMessage: string;
          
          if (config.git.useAICommitMessage) {
            // Use AI to generate commit message
            commitMessage = await aiCommitGenerator.generateCommitMessage(fileChanges);
          } else if (config.git.commitMessageTemplate) {
            // Use custom template
            commitMessage = config.git.commitMessageTemplate;
          } else {
            // Use default message
            commitMessage = 'chore: auto-commit by Kiro AI';
          }

          return { message: commitMessage };
        }
      );
      result.steps.push(step3);

      // Check for pause/cancel
      if (await this.checkPauseOrCancel(workflowState, result)) {
        return result;
      }

      // Step 4 & 5: Git Add and Commit (conditional)
      if (config.autoCommit) {
        // Step 4: Git Add
        const step4 = await this.executeStep(
          workflowState,
          WORKFLOW_STEPS.GIT_ADD,
          async () => {
            const gitStatus = step2.output;
            const allFiles = [
              ...gitStatus.modified,
              ...gitStatus.added,
              ...gitStatus.deleted,
              ...gitStatus.untracked,
            ];
            
            await gitManager.addFiles(allFiles);
            return { filesAdded: allFiles.length };
          }
        );
        result.steps.push(step4);

        // Check for pause/cancel
        if (await this.checkPauseOrCancel(workflowState, result)) {
          return result;
        }

        // Step 5: Git Commit
        const step5 = await this.executeStep(
          workflowState,
          WORKFLOW_STEPS.GIT_COMMIT,
          async () => {
            const commitMessage = step3.output.message;
            const commitResult = await gitManager.commit(commitMessage);
            
            // Store commit info in result
            result.commit = {
              hash: commitResult.hash,
              message: commitResult.message,
              author: commitResult.author,
              timestamp: commitResult.timestamp,
            };
            
            return commitResult;
          }
        );
        result.steps.push(step5);

        // Check for pause/cancel
        if (await this.checkPauseOrCancel(workflowState, result)) {
          return result;
        }
      } else {
        // Skip commit steps
        const skipStep4 = this.createSkippedStep(
          workflowState,
          WORKFLOW_STEPS.GIT_ADD,
          'autoCommit is disabled'
        );
        result.steps.push(skipStep4);

        const skipStep5 = this.createSkippedStep(
          workflowState,
          WORKFLOW_STEPS.GIT_COMMIT,
          'autoCommit is disabled'
        );
        result.steps.push(skipStep5);
      }

      // Step 6: Push to GitHub (conditional)
      if (config.autoPush) {
        // User confirmation if required
        if (config.options.confirmBeforePush) {
          const gitStatus = step2.output;
          const commitMessage = step3.output.message;
          
          const confirmed = await this.requestUserConfirmation(
            'Confirm push to GitHub',
            {
              repository: `${config.github.owner}/${config.github.repo}`,
              branch: config.git.branch,
              commitMessage,
              files: [
                ...gitStatus.modified,
                ...gitStatus.added,
                ...gitStatus.deleted,
              ],
            }
          );

          if (!confirmed) {
            result.status = 'cancelled';
            result.endTime = new Date();
            workflowState.status = 'cancelled';
            return result;
          }
        }

        const step6 = await this.executeStep(
          workflowState,
          WORKFLOW_STEPS.PUSH_TO_GITHUB,
          async () => {
            // Connect to MCP server
            await mcpClient.connect({
              url: config.mcp.serverUrl,
              timeout: config.mcp.timeout,
              token: config.github.token,
            });

            // Prepare file changes for push
            const gitStatus = step2.output;
            const files = [
              ...gitStatus.modified.map((path: string) => ({
                path,
                content: null, // Content will be read by MCP server
                operation: 'modified',
              })),
              ...gitStatus.added.map((path: string) => ({
                path,
                content: null,
                operation: 'added',
              })),
              ...gitStatus.deleted.map((path: string) => ({
                path,
                content: null,
                operation: 'deleted',
              })),
            ];

            // Push to GitHub
            const pushResponse = await mcpClient.pushFiles(
              `${config.github.owner}/${config.github.repo}`,
              config.git.branch,
              files
            );

            // Store push info in result
            result.push = {
              remote: config.git.remote,
              branch: config.git.branch,
              url: pushResponse.commitUrl,
            };

            // Disconnect from MCP server
            await mcpClient.disconnect();

            return pushResponse;
          }
        );
        result.steps.push(step6);
      } else {
        // Skip push step
        const skipStep6 = this.createSkippedStep(
          workflowState,
          WORKFLOW_STEPS.PUSH_TO_GITHUB,
          'autoPush is disabled'
        );
        result.steps.push(skipStep6);
      }

      // Workflow completed successfully
      result.status = 'success';
      result.endTime = new Date();
      workflowState.status = 'success';

      // Emit workflow completed event
      this.eventEmitter.emitWorkflowCompleted({
        workflowId,
        duration: result.endTime.getTime() - result.startTime.getTime(),
        completedSteps: workflowState.completedSteps,
        timestamp: result.endTime,
        commit: result.commit,
        push: result.push,
      });

    } catch (error) {
      // Handle workflow failure
      result.status = 'failed';
      result.error = error instanceof Error ? error : new Error(String(error));
      result.endTime = new Date();
      workflowState.status = 'failed';

      // Emit workflow failed event
      this.eventEmitter.emitWorkflowFailed({
        workflowId,
        error: result.error,
        failedStep: workflowState.currentStep,
        completedSteps: workflowState.completedSteps,
        timestamp: result.endTime,
      });

      // Rollback if configured
      if (config.options.rollbackOnFailure && workflowState.initialCommitHash) {
        try {
          await this.rollbackWorkflow(workflowState.initialCommitHash);
        } catch (rollbackError) {
          console.error('Rollback failed:', rollbackError);
        }
      }
    }

    return result;
  }

  /**
   * Pause workflow execution
   * 
   * **Validates: Requirement 8.1, 12.2**
   * 
   * @param workflowId - Workflow identifier
   */
  async pauseWorkflow(workflowId: string): Promise<void> {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) {
      throw new Error(`Workflow ${workflowId} not found`);
    }

    if (workflow.status !== 'running') {
      throw new Error(`Workflow ${workflowId} is not running`);
    }

    workflow.pauseRequested = true;

    // Emit workflow paused event
    this.eventEmitter.emitWorkflowPaused({
      workflowId,
      currentStep: workflow.currentStep,
      completedSteps: workflow.completedSteps,
      timestamp: new Date(),
    });
  }

  /**
   * Resume paused workflow
   * 
   * **Validates: Requirement 8.2, 12.2**
   * 
   * @param workflowId - Workflow identifier
   */
  async resumeWorkflow(workflowId: string): Promise<void> {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) {
      throw new Error(`Workflow ${workflowId} not found`);
    }

    if (workflow.status !== 'paused') {
      throw new Error(`Workflow ${workflowId} is not paused`);
    }

    workflow.status = 'running';
    workflow.pauseRequested = false;

    // Emit workflow resumed event
    this.eventEmitter.emitWorkflowResumed({
      workflowId,
      timestamp: new Date(),
    });
    
    // Note: Actual resumption would require more complex state management
    // This is a simplified implementation
  }

  /**
   * Cancel workflow execution
   * 
   * **Validates: Requirement 8.3, 12.2**
   * 
   * @param workflowId - Workflow identifier
   */
  async cancelWorkflow(workflowId: string): Promise<void> {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) {
      throw new Error(`Workflow ${workflowId} not found`);
    }

    if (workflow.status === 'success' || workflow.status === 'failed' || workflow.status === 'cancelled') {
      throw new Error(`Workflow ${workflowId} has already completed`);
    }

    workflow.cancelRequested = true;
    workflow.status = 'cancelled';

    // Emit workflow cancelled event
    this.eventEmitter.emitWorkflowCancelled({
      workflowId,
      completedSteps: workflow.completedSteps,
      timestamp: new Date(),
    });
  }

  /**
   * Get workflow status
   * 
   * **Validates: Requirement 8.4**
   * 
   * @param workflowId - Workflow identifier
   * @returns Current workflow status
   */
  getWorkflowStatus(workflowId: string): WorkflowStatus {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) {
      throw new Error(`Workflow ${workflowId} not found`);
    }

    const executionTime = Date.now() - workflow.startTime.getTime();

    return {
      workflowId: workflow.workflowId,
      status: workflow.status,
      completedSteps: workflow.completedSteps,
      currentStep: workflow.currentStep,
      executionTime,
    };
  }

  // Private helper methods

  /**
   * Execute a workflow step with error handling and timing
   * 
   * **Validates: Requirement 8.5, 12.2**
   * 
   * @param workflowState - Current workflow state
   * @param stepName - Name of the step
   * @param stepFunction - Function to execute
   * @returns Step result
   */
  private async executeStep(
    workflowState: WorkflowState,
    stepName: string,
    stepFunction: () => Promise<any>
  ): Promise<StepResult> {
    const stepResult: StepResult = {
      name: stepName,
      status: 'running',
      startTime: new Date(),
    };

    workflowState.currentStep = stepName;

    // Calculate step index
    const stepIndex = workflowState.completedSteps.length;
    const totalSteps = 6;

    // Emit step started event
    this.eventEmitter.emitStepStarted({
      workflowId: workflowState.workflowId,
      stepName,
      stepIndex,
      totalSteps,
      timestamp: stepResult.startTime,
    });

    try {
      const output = await stepFunction();
      stepResult.status = 'success';
      stepResult.output = output;
      stepResult.endTime = new Date();
      
      workflowState.completedSteps.push(stepName);

      // Emit step completed event
      const duration = stepResult.endTime.getTime() - stepResult.startTime.getTime();
      this.eventEmitter.emitStepCompleted({
        workflowId: workflowState.workflowId,
        stepName,
        stepIndex,
        totalSteps,
        duration,
        output,
        timestamp: stepResult.endTime,
      });
    } catch (error) {
      stepResult.status = 'failed';
      stepResult.error = error instanceof Error ? error : new Error(String(error));
      stepResult.endTime = new Date();

      // Emit step failed event
      this.eventEmitter.emitStepFailed({
        workflowId: workflowState.workflowId,
        stepName,
        stepIndex,
        error: stepResult.error,
        timestamp: stepResult.endTime,
      });
      
      throw error; // Re-throw to be caught by workflow error handler
    }

    return stepResult;
  }

  /**
   * Create a skipped step result and emit event
   * 
   * @param workflowState - Current workflow state
   * @param stepName - Name of the step
   * @param reason - Reason for skipping
   * @returns Skipped step result
   */
  private createSkippedStep(
    workflowState: WorkflowState,
    stepName: string,
    reason?: string
  ): StepResult {
    const timestamp = new Date();
    const stepIndex = workflowState.completedSteps.length;

    // Emit step skipped event
    this.eventEmitter.emitStepSkipped({
      workflowId: workflowState.workflowId,
      stepName,
      stepIndex,
      reason,
      timestamp,
    });

    return {
      name: stepName,
      status: 'skipped',
      startTime: timestamp,
      endTime: timestamp,
    };
  }

  /**
   * Check if pause or cancel was requested
   * 
   * @param workflowState - Current workflow state
   * @param result - Current workflow result
   * @returns True if workflow should stop
   */
  private async checkPauseOrCancel(
    workflowState: WorkflowState,
    result: WorkflowResult
  ): Promise<boolean> {
    if (workflowState.cancelRequested) {
      result.status = 'cancelled';
      result.endTime = new Date();
      workflowState.status = 'cancelled';

      // Emit workflow cancelled event
      this.eventEmitter.emitWorkflowCancelled({
        workflowId: workflowState.workflowId,
        completedSteps: workflowState.completedSteps,
        timestamp: result.endTime,
      });

      return true;
    }

    if (workflowState.pauseRequested) {
      workflowState.status = 'paused';
      workflowState.pauseRequested = false;

      // Emit workflow paused event
      this.eventEmitter.emitWorkflowPaused({
        workflowId: workflowState.workflowId,
        currentStep: workflowState.currentStep,
        completedSteps: workflowState.completedSteps,
        timestamp: new Date(),
      });

      // In a real implementation, we would need to persist state and wait for resume
      return true;
    }

    return false;
  }

  /**
   * Request user confirmation
   * 
   * @param message - Confirmation message
   * @param details - Additional details
   * @returns True if confirmed
   */
  private async requestUserConfirmation(
    message: string,
    details: any
  ): Promise<boolean> {
    if (this.confirmationCallback) {
      return await this.confirmationCallback(message, details);
    }
    
    // Default to true if no callback is set
    return true;
  }

  /**
   * Rollback workflow to initial state
   * 
   * **Validates: Requirement 1.5, 7.5**
   * 
   * @param initialCommitHash - Initial commit hash to rollback to
   */
  private async rollbackWorkflow(initialCommitHash: string): Promise<void> {
    const git: SimpleGit = simpleGit(process.cwd());
    
    try {
      // Reset to initial commit
      await git.reset(['--hard', initialCommitHash]);
    } catch (error) {
      throw new Error(`Rollback failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
