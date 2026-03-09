/**
 * Workflow Event Emitter - Real-time state monitoring interface
 * 
 * Provides event-based notifications for workflow state changes, step progress,
 * and completion/failure events to enable UI real-time monitoring.
 * 
 * **Validates: Requirements 12.2, 12.3, 12.4**
 */

import { EventEmitter } from 'events';
import { WorkflowStatus, StepResult } from '../types';

/**
 * Workflow event types
 */
export enum WorkflowEventType {
  /** Workflow started */
  WORKFLOW_STARTED = 'workflow:started',
  
  /** Workflow status changed */
  WORKFLOW_STATUS_CHANGED = 'workflow:status:changed',
  
  /** Step started */
  STEP_STARTED = 'step:started',
  
  /** Step progress update */
  STEP_PROGRESS = 'step:progress',
  
  /** Step completed */
  STEP_COMPLETED = 'step:completed',
  
  /** Step failed */
  STEP_FAILED = 'step:failed',
  
  /** Step skipped */
  STEP_SKIPPED = 'step:skipped',
  
  /** Workflow completed successfully */
  WORKFLOW_COMPLETED = 'workflow:completed',
  
  /** Workflow failed */
  WORKFLOW_FAILED = 'workflow:failed',
  
  /** Workflow cancelled */
  WORKFLOW_CANCELLED = 'workflow:cancelled',
  
  /** Workflow paused */
  WORKFLOW_PAUSED = 'workflow:paused',
  
  /** Workflow resumed */
  WORKFLOW_RESUMED = 'workflow:resumed',
}

/**
 * Workflow started event data
 */
export interface WorkflowStartedEvent {
  workflowId: string;
  timestamp: Date;
  totalSteps: number;
}

/**
 * Workflow status changed event data
 */
export interface WorkflowStatusChangedEvent {
  workflowId: string;
  status: WorkflowStatus['status'];
  timestamp: Date;
}

/**
 * Step started event data
 */
export interface StepStartedEvent {
  workflowId: string;
  stepName: string;
  stepIndex: number;
  totalSteps: number;
  timestamp: Date;
}

/**
 * Step progress event data
 */
export interface StepProgressEvent {
  workflowId: string;
  stepName: string;
  progress: number; // 0-100
  message?: string;
  timestamp: Date;
}

/**
 * Step completed event data
 */
export interface StepCompletedEvent {
  workflowId: string;
  stepName: string;
  stepIndex: number;
  totalSteps: number;
  duration: number; // milliseconds
  output?: any;
  timestamp: Date;
}

/**
 * Step failed event data
 */
export interface StepFailedEvent {
  workflowId: string;
  stepName: string;
  stepIndex: number;
  error: Error;
  timestamp: Date;
}

/**
 * Step skipped event data
 */
export interface StepSkippedEvent {
  workflowId: string;
  stepName: string;
  stepIndex: number;
  reason?: string;
  timestamp: Date;
}

/**
 * Workflow completed event data
 */
export interface WorkflowCompletedEvent {
  workflowId: string;
  duration: number; // milliseconds
  completedSteps: string[];
  timestamp: Date;
  commit?: {
    hash: string;
    message: string;
  };
  push?: {
    url: string;
    branch: string;
  };
}

/**
 * Workflow failed event data
 */
export interface WorkflowFailedEvent {
  workflowId: string;
  error: Error;
  failedStep?: string;
  completedSteps: string[];
  timestamp: Date;
}

/**
 * Workflow cancelled event data
 */
export interface WorkflowCancelledEvent {
  workflowId: string;
  completedSteps: string[];
  timestamp: Date;
}

/**
 * Workflow paused event data
 */
export interface WorkflowPausedEvent {
  workflowId: string;
  currentStep?: string;
  completedSteps: string[];
  timestamp: Date;
}

/**
 * Workflow resumed event data
 */
export interface WorkflowResumedEvent {
  workflowId: string;
  timestamp: Date;
}

/**
 * WorkflowEventEmitter provides real-time event notifications for workflow state changes
 * 
 * Features:
 * - Event-based architecture for loose coupling
 * - Comprehensive event types for all workflow states
 * - Progress tracking for long-running steps
 * - Type-safe event handlers
 * - Support for multiple listeners per event
 * 
 * **Validates: Requirements 12.2, 12.3, 12.4**
 */
export class WorkflowEventEmitter extends EventEmitter {
  constructor() {
    super();
    // Increase max listeners to support multiple UI components
    this.setMaxListeners(50);
  }

  /**
   * Emit workflow started event
   * 
   * @param data - Workflow started event data
   */
  emitWorkflowStarted(data: WorkflowStartedEvent): void {
    this.emit(WorkflowEventType.WORKFLOW_STARTED, data);
  }

  /**
   * Emit workflow status changed event
   * 
   * @param data - Workflow status changed event data
   */
  emitWorkflowStatusChanged(data: WorkflowStatusChangedEvent): void {
    this.emit(WorkflowEventType.WORKFLOW_STATUS_CHANGED, data);
  }

  /**
   * Emit step started event
   * 
   * @param data - Step started event data
   */
  emitStepStarted(data: StepStartedEvent): void {
    this.emit(WorkflowEventType.STEP_STARTED, data);
  }

  /**
   * Emit step progress event
   * 
   * @param data - Step progress event data
   */
  emitStepProgress(data: StepProgressEvent): void {
    this.emit(WorkflowEventType.STEP_PROGRESS, data);
  }

  /**
   * Emit step completed event
   * 
   * @param data - Step completed event data
   */
  emitStepCompleted(data: StepCompletedEvent): void {
    this.emit(WorkflowEventType.STEP_COMPLETED, data);
  }

  /**
   * Emit step failed event
   * 
   * @param data - Step failed event data
   */
  emitStepFailed(data: StepFailedEvent): void {
    this.emit(WorkflowEventType.STEP_FAILED, data);
  }

  /**
   * Emit step skipped event
   * 
   * @param data - Step skipped event data
   */
  emitStepSkipped(data: StepSkippedEvent): void {
    this.emit(WorkflowEventType.STEP_SKIPPED, data);
  }

  /**
   * Emit workflow completed event
   * 
   * @param data - Workflow completed event data
   */
  emitWorkflowCompleted(data: WorkflowCompletedEvent): void {
    this.emit(WorkflowEventType.WORKFLOW_COMPLETED, data);
  }

  /**
   * Emit workflow failed event
   * 
   * @param data - Workflow failed event data
   */
  emitWorkflowFailed(data: WorkflowFailedEvent): void {
    this.emit(WorkflowEventType.WORKFLOW_FAILED, data);
  }

  /**
   * Emit workflow cancelled event
   * 
   * @param data - Workflow cancelled event data
   */
  emitWorkflowCancelled(data: WorkflowCancelledEvent): void {
    this.emit(WorkflowEventType.WORKFLOW_CANCELLED, data);
  }

  /**
   * Emit workflow paused event
   * 
   * @param data - Workflow paused event data
   */
  emitWorkflowPaused(data: WorkflowPausedEvent): void {
    this.emit(WorkflowEventType.WORKFLOW_PAUSED, data);
  }

  /**
   * Emit workflow resumed event
   * 
   * @param data - Workflow resumed event data
   */
  emitWorkflowResumed(data: WorkflowResumedEvent): void {
    this.emit(WorkflowEventType.WORKFLOW_RESUMED, data);
  }

  /**
   * Register listener for workflow started events
   * 
   * @param listener - Event listener function
   * @returns This emitter for chaining
   */
  onWorkflowStarted(listener: (data: WorkflowStartedEvent) => void): this {
    return this.on(WorkflowEventType.WORKFLOW_STARTED, listener);
  }

  /**
   * Register listener for workflow status changed events
   * 
   * @param listener - Event listener function
   * @returns This emitter for chaining
   */
  onWorkflowStatusChanged(listener: (data: WorkflowStatusChangedEvent) => void): this {
    return this.on(WorkflowEventType.WORKFLOW_STATUS_CHANGED, listener);
  }

  /**
   * Register listener for step started events
   * 
   * @param listener - Event listener function
   * @returns This emitter for chaining
   */
  onStepStarted(listener: (data: StepStartedEvent) => void): this {
    return this.on(WorkflowEventType.STEP_STARTED, listener);
  }

  /**
   * Register listener for step progress events
   * 
   * @param listener - Event listener function
   * @returns This emitter for chaining
   */
  onStepProgress(listener: (data: StepProgressEvent) => void): this {
    return this.on(WorkflowEventType.STEP_PROGRESS, listener);
  }

  /**
   * Register listener for step completed events
   * 
   * @param listener - Event listener function
   * @returns This emitter for chaining
   */
  onStepCompleted(listener: (data: StepCompletedEvent) => void): this {
    return this.on(WorkflowEventType.STEP_COMPLETED, listener);
  }

  /**
   * Register listener for step failed events
   * 
   * @param listener - Event listener function
   * @returns This emitter for chaining
   */
  onStepFailed(listener: (data: StepFailedEvent) => void): this {
    return this.on(WorkflowEventType.STEP_FAILED, listener);
  }

  /**
   * Register listener for step skipped events
   * 
   * @param listener - Event listener function
   * @returns This emitter for chaining
   */
  onStepSkipped(listener: (data: StepSkippedEvent) => void): this {
    return this.on(WorkflowEventType.STEP_SKIPPED, listener);
  }

  /**
   * Register listener for workflow completed events
   * 
   * @param listener - Event listener function
   * @returns This emitter for chaining
   */
  onWorkflowCompleted(listener: (data: WorkflowCompletedEvent) => void): this {
    return this.on(WorkflowEventType.WORKFLOW_COMPLETED, listener);
  }

  /**
   * Register listener for workflow failed events
   * 
   * @param listener - Event listener function
   * @returns This emitter for chaining
   */
  onWorkflowFailed(listener: (data: WorkflowFailedEvent) => void): this {
    return this.on(WorkflowEventType.WORKFLOW_FAILED, listener);
  }

  /**
   * Register listener for workflow cancelled events
   * 
   * @param listener - Event listener function
   * @returns This emitter for chaining
   */
  onWorkflowCancelled(listener: (data: WorkflowCancelledEvent) => void): this {
    return this.on(WorkflowEventType.WORKFLOW_CANCELLED, listener);
  }

  /**
   * Register listener for workflow paused events
   * 
   * @param listener - Event listener function
   * @returns This emitter for chaining
   */
  onWorkflowPaused(listener: (data: WorkflowPausedEvent) => void): this {
    return this.on(WorkflowEventType.WORKFLOW_PAUSED, listener);
  }

  /**
   * Register listener for workflow resumed events
   * 
   * @param listener - Event listener function
   * @returns This emitter for chaining
   */
  onWorkflowResumed(listener: (data: WorkflowResumedEvent) => void): this {
    return this.on(WorkflowEventType.WORKFLOW_RESUMED, listener);
  }

  /**
   * Remove all listeners for a specific event type
   * 
   * @param eventType - Event type to remove listeners for
   * @returns This emitter for chaining
   */
  removeAllListenersForEvent(eventType: WorkflowEventType): this {
    return this.removeAllListeners(eventType);
  }

  /**
   * Get current listener count for an event type
   * 
   * @param eventType - Event type to check
   * @returns Number of listeners
   */
  getListenerCount(eventType: WorkflowEventType): number {
    return this.listenerCount(eventType);
  }
}
