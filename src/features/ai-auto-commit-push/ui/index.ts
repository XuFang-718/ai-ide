/**
 * UI Integration Module
 * 
 * Exports UI interfaces and utilities for workflow configuration
 * and user confirmation dialogs
 */

export {
  WorkflowConfigUI,
  type WorkflowConfigFormData,
  type UIValidationFeedback,
  type ConfigSection,
  type ConfigFieldMetadata,
} from './WorkflowConfigUI';

export {
  PushConfirmationDialog,
  type PushConfirmationData,
  type FileChangeSummary,
  type ConfirmationResult,
  type DialogDisplayOptions,
  type FormattedConfirmationData,
  type ChangeStatistics,
} from './PushConfirmationDialog';
