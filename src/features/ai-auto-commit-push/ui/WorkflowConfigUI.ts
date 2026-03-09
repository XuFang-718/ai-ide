/**
 * Workflow Configuration UI Interface
 * 
 * Provides type-safe interfaces for UI integration with workflow configuration.
 * This module defines data structures and methods for configuration forms,
 * validation feedback, and UI state management.
 * 
 * **Validates: Requirements 12.1**
 */

import { WorkflowConfig, ValidationResult, ValidationError } from '../types';
import { WorkflowConfigManager } from '../core/WorkflowConfigManager';

/**
 * UI-friendly configuration form data structure
 * 
 * Flattened structure optimized for form binding and validation
 */
export interface WorkflowConfigFormData {
  // Basic settings
  id: string;
  name: string;
  
  // Workflow behavior
  autoCommit: boolean;
  autoPush: boolean;
  
  // Git settings
  gitRemote: string;
  gitBranch: string;
  gitCommitMessageTemplate?: string;
  gitUseAICommitMessage: boolean;
  
  // GitHub settings
  githubOwner: string;
  githubRepo: string;
  githubToken?: string;
  
  // MCP settings
  mcpServerUrl: string;
  mcpTimeout: number;
  
  // Workflow options
  optionsConfirmBeforePush: boolean;
  optionsCreatePullRequest: boolean;
  optionsRollbackOnFailure: boolean;
}

/**
 * UI validation feedback with field-level errors
 */
export interface UIValidationFeedback {
  /** Overall validation status */
  isValid: boolean;
  
  /** Field-specific error messages */
  fieldErrors: Record<string, string>;
  
  /** General validation messages */
  generalErrors: string[];
  
  /** Warnings (non-blocking) */
  warnings: string[];
}

/**
 * Configuration section for UI organization
 */
export type ConfigSection = 
  | 'basic'
  | 'workflow'
  | 'git'
  | 'github'
  | 'mcp'
  | 'options';

/**
 * Configuration field metadata for UI rendering
 */
export interface ConfigFieldMetadata {
  /** Field identifier */
  field: keyof WorkflowConfigFormData;
  
  /** Display label */
  label: string;
  
  /** Field description/help text */
  description: string;
  
  /** Input type */
  type: 'text' | 'number' | 'boolean' | 'password' | 'select';
  
  /** Required field */
  required: boolean;
  
  /** Default value */
  defaultValue?: any;
  
  /** Placeholder text */
  placeholder?: string;
  
  /** Select options (for select type) */
  options?: Array<{ value: string; label: string }>;
  
  /** Configuration section */
  section: ConfigSection;
}

/**
 * Workflow Configuration UI Interface
 * 
 * Provides methods for UI components to interact with workflow configuration
 */
export class WorkflowConfigUI {
  private configManager: WorkflowConfigManager;
  
  constructor(configPath?: string) {
    this.configManager = new WorkflowConfigManager(configPath);
  }
  
  /**
   * Get configuration as form data
   * 
   * Converts internal WorkflowConfig to flattened form structure
   * suitable for UI binding.
   * 
   * @returns Form data structure
   */
  async getFormData(): Promise<WorkflowConfigFormData> {
    const config = await this.configManager.getConfig();
    return this.configToFormData(config);
  }
  
  /**
   * Update configuration from form data
   * 
   * Validates form data, converts to WorkflowConfig structure,
   * and persists changes.
   * 
   * @param formData - Form data from UI
   * @returns Validation feedback
   */
  async updateFromFormData(
    formData: Partial<WorkflowConfigFormData>
  ): Promise<UIValidationFeedback> {
    try {
      // Convert form data to config structure
      const partialConfig = this.formDataToConfig(formData);
      
      // Validate before updating
      const currentConfig = await this.configManager.getConfig();
      const mergedConfig = this.mergeConfigs(currentConfig, partialConfig);
      const validationResult = this.configManager.validateConfig(mergedConfig);
      
      if (!validationResult.valid) {
        return this.validationResultToFeedback(validationResult);
      }
      
      // Update configuration
      await this.configManager.updateConfig(partialConfig);
      
      return {
        isValid: true,
        fieldErrors: {},
        generalErrors: [],
        warnings: [],
      };
    } catch (error) {
      return {
        isValid: false,
        fieldErrors: {},
        generalErrors: [(error as Error).message],
        warnings: [],
      };
    }
  }
  
  /**
   * Validate form data without persisting
   * 
   * Useful for real-time validation feedback in UI.
   * 
   * @param formData - Form data to validate
   * @returns Validation feedback
   */
  async validateFormData(
    formData: Partial<WorkflowConfigFormData>
  ): Promise<UIValidationFeedback> {
    try {
      const currentConfig = await this.configManager.getConfig();
      const partialConfig = this.formDataToConfig(formData);
      const mergedConfig = this.mergeConfigs(currentConfig, partialConfig);
      
      const validationResult = this.configManager.validateConfig(mergedConfig);
      return this.validationResultToFeedback(validationResult);
    } catch (error) {
      return {
        isValid: false,
        fieldErrors: {},
        generalErrors: [(error as Error).message],
        warnings: [],
      };
    }
  }
  
  /**
   * Reset configuration to defaults
   * 
   * @returns Default form data
   */
  async resetToDefaults(): Promise<WorkflowConfigFormData> {
    await this.configManager.resetToDefault();
    return this.getFormData();
  }
  
  /**
   * Check if configuration exists
   * 
   * @returns True if configuration file exists
   */
  async configExists(): Promise<boolean> {
    return this.configManager.configExists();
  }
  
  /**
   * Get field metadata for UI rendering
   * 
   * Provides information about each configuration field
   * for dynamic form generation.
   * 
   * @returns Array of field metadata
   */
  getFieldMetadata(): ConfigFieldMetadata[] {
    return [
      // Basic settings
      {
        field: 'name',
        label: 'Workflow Name',
        description: 'A descriptive name for this workflow configuration',
        type: 'text',
        required: true,
        placeholder: 'AI Auto Commit & Push',
        section: 'basic',
      },
      
      // Workflow behavior
      {
        field: 'autoCommit',
        label: 'Auto Commit',
        description: 'Automatically commit changes to local repository',
        type: 'boolean',
        required: true,
        defaultValue: true,
        section: 'workflow',
      },
      {
        field: 'autoPush',
        label: 'Auto Push',
        description: 'Automatically push commits to GitHub',
        type: 'boolean',
        required: true,
        defaultValue: true,
        section: 'workflow',
      },
      
      // Git settings
      {
        field: 'gitRemote',
        label: 'Git Remote',
        description: 'Name of the Git remote repository',
        type: 'text',
        required: true,
        defaultValue: 'origin',
        placeholder: 'origin',
        section: 'git',
      },
      {
        field: 'gitBranch',
        label: 'Git Branch',
        description: 'Target branch for commits',
        type: 'text',
        required: true,
        placeholder: 'main',
        section: 'git',
      },
      {
        field: 'gitUseAICommitMessage',
        label: 'Use AI Commit Messages',
        description: 'Generate commit messages using AI',
        type: 'boolean',
        required: true,
        defaultValue: true,
        section: 'git',
      },
      {
        field: 'gitCommitMessageTemplate',
        label: 'Commit Message Template',
        description: 'Custom template for commit messages (used when AI is disabled)',
        type: 'text',
        required: false,
        placeholder: 'chore: auto-commit',
        section: 'git',
      },
      
      // GitHub settings
      {
        field: 'githubOwner',
        label: 'GitHub Owner',
        description: 'GitHub username or organization name',
        type: 'text',
        required: true,
        placeholder: 'username',
        section: 'github',
      },
      {
        field: 'githubRepo',
        label: 'Repository Name',
        description: 'GitHub repository name',
        type: 'text',
        required: true,
        placeholder: 'my-project',
        section: 'github',
      },
      {
        field: 'githubToken',
        label: 'GitHub Token',
        description: 'Personal access token (optional, can use environment variable)',
        type: 'password',
        required: false,
        placeholder: 'ghp_xxxxxxxxxxxx',
        section: 'github',
      },
      
      // MCP settings
      {
        field: 'mcpServerUrl',
        label: 'MCP Server URL',
        description: 'URL of the MCP server',
        type: 'text',
        required: true,
        defaultValue: 'http://localhost:3000',
        placeholder: 'http://localhost:3000',
        section: 'mcp',
      },
      {
        field: 'mcpTimeout',
        label: 'MCP Timeout (ms)',
        description: 'Connection timeout in milliseconds',
        type: 'number',
        required: true,
        defaultValue: 30000,
        placeholder: '30000',
        section: 'mcp',
      },
      
      // Workflow options
      {
        field: 'optionsConfirmBeforePush',
        label: 'Confirm Before Push',
        description: 'Request user confirmation before pushing to GitHub',
        type: 'boolean',
        required: true,
        defaultValue: false,
        section: 'options',
      },
      {
        field: 'optionsCreatePullRequest',
        label: 'Create Pull Request',
        description: 'Create a pull request instead of direct push',
        type: 'boolean',
        required: true,
        defaultValue: false,
        section: 'options',
      },
      {
        field: 'optionsRollbackOnFailure',
        label: 'Rollback on Failure',
        description: 'Automatically rollback changes if workflow fails',
        type: 'boolean',
        required: true,
        defaultValue: true,
        section: 'options',
      },
    ];
  }
  
  /**
   * Get fields grouped by section
   * 
   * @returns Fields organized by configuration section
   */
  getFieldsBySection(): Record<ConfigSection, ConfigFieldMetadata[]> {
    const metadata = this.getFieldMetadata();
    const grouped: Record<ConfigSection, ConfigFieldMetadata[]> = {
      basic: [],
      workflow: [],
      git: [],
      github: [],
      mcp: [],
      options: [],
    };
    
    for (const field of metadata) {
      grouped[field.section].push(field);
    }
    
    return grouped;
  }
  
  /**
   * Convert WorkflowConfig to form data
   */
  private configToFormData(config: WorkflowConfig): WorkflowConfigFormData {
    return {
      id: config.id,
      name: config.name,
      autoCommit: config.autoCommit,
      autoPush: config.autoPush,
      gitRemote: config.git.remote,
      gitBranch: config.git.branch,
      gitCommitMessageTemplate: config.git.commitMessageTemplate,
      gitUseAICommitMessage: config.git.useAICommitMessage,
      githubOwner: config.github.owner,
      githubRepo: config.github.repo,
      githubToken: config.github.token,
      mcpServerUrl: config.mcp.serverUrl,
      mcpTimeout: config.mcp.timeout,
      optionsConfirmBeforePush: config.options.confirmBeforePush,
      optionsCreatePullRequest: config.options.createPullRequest,
      optionsRollbackOnFailure: config.options.rollbackOnFailure,
    };
  }
  
  /**
   * Convert form data to WorkflowConfig structure
   */
  private formDataToConfig(
    formData: Partial<WorkflowConfigFormData>
  ): Partial<WorkflowConfig> {
    const config: Partial<WorkflowConfig> = {};
    
    if (formData.id !== undefined) config.id = formData.id;
    if (formData.name !== undefined) config.name = formData.name;
    if (formData.autoCommit !== undefined) config.autoCommit = formData.autoCommit;
    if (formData.autoPush !== undefined) config.autoPush = formData.autoPush;
    
    // Git settings
    if (
      formData.gitRemote !== undefined ||
      formData.gitBranch !== undefined ||
      formData.gitCommitMessageTemplate !== undefined ||
      formData.gitUseAICommitMessage !== undefined
    ) {
      config.git = {};
      if (formData.gitRemote !== undefined) config.git.remote = formData.gitRemote;
      if (formData.gitBranch !== undefined) config.git.branch = formData.gitBranch;
      if (formData.gitCommitMessageTemplate !== undefined) {
        config.git.commitMessageTemplate = formData.gitCommitMessageTemplate;
      }
      if (formData.gitUseAICommitMessage !== undefined) {
        config.git.useAICommitMessage = formData.gitUseAICommitMessage;
      }
    }
    
    // GitHub settings
    if (
      formData.githubOwner !== undefined ||
      formData.githubRepo !== undefined ||
      formData.githubToken !== undefined
    ) {
      config.github = {};
      if (formData.githubOwner !== undefined) config.github.owner = formData.githubOwner;
      if (formData.githubRepo !== undefined) config.github.repo = formData.githubRepo;
      if (formData.githubToken !== undefined) config.github.token = formData.githubToken;
    }
    
    // MCP settings
    if (
      formData.mcpServerUrl !== undefined ||
      formData.mcpTimeout !== undefined
    ) {
      config.mcp = {};
      if (formData.mcpServerUrl !== undefined) config.mcp.serverUrl = formData.mcpServerUrl;
      if (formData.mcpTimeout !== undefined) config.mcp.timeout = formData.mcpTimeout;
    }
    
    // Options
    if (
      formData.optionsConfirmBeforePush !== undefined ||
      formData.optionsCreatePullRequest !== undefined ||
      formData.optionsRollbackOnFailure !== undefined
    ) {
      config.options = {};
      if (formData.optionsConfirmBeforePush !== undefined) {
        config.options.confirmBeforePush = formData.optionsConfirmBeforePush;
      }
      if (formData.optionsCreatePullRequest !== undefined) {
        config.options.createPullRequest = formData.optionsCreatePullRequest;
      }
      if (formData.optionsRollbackOnFailure !== undefined) {
        config.options.rollbackOnFailure = formData.optionsRollbackOnFailure;
      }
    }
    
    return config;
  }
  
  /**
   * Merge partial config with current config
   */
  private mergeConfigs(
    current: WorkflowConfig,
    partial: Partial<WorkflowConfig>
  ): WorkflowConfig {
    return {
      ...current,
      ...partial,
      git: {
        ...current.git,
        ...(partial.git || {}),
      },
      github: {
        ...current.github,
        ...(partial.github || {}),
      },
      mcp: {
        ...current.mcp,
        ...(partial.mcp || {}),
      },
      options: {
        ...current.options,
        ...(partial.options || {}),
      },
    };
  }
  
  /**
   * Convert ValidationResult to UI feedback
   */
  private validationResultToFeedback(
    result: ValidationResult
  ): UIValidationFeedback {
    const fieldErrors: Record<string, string> = {};
    const generalErrors: string[] = [];
    
    for (const error of result.errors) {
      // Map field names to form field names
      const formField = this.mapConfigFieldToFormField(error.field);
      
      if (formField) {
        fieldErrors[formField] = error.message;
      } else {
        generalErrors.push(`${error.field}: ${error.message}`);
      }
    }
    
    return {
      isValid: result.valid,
      fieldErrors,
      generalErrors,
      warnings: [],
    };
  }
  
  /**
   * Map config field path to form field name
   */
  private mapConfigFieldToFormField(field: string): string | null {
    const mapping: Record<string, string> = {
      'id': 'id',
      'name': 'name',
      'autoCommit': 'autoCommit',
      'autoPush': 'autoPush',
      'git.remote': 'gitRemote',
      'git.branch': 'gitBranch',
      'git.commitMessageTemplate': 'gitCommitMessageTemplate',
      'git.useAICommitMessage': 'gitUseAICommitMessage',
      'github.owner': 'githubOwner',
      'github.repo': 'githubRepo',
      'github.token': 'githubToken',
      'mcp.serverUrl': 'mcpServerUrl',
      'mcp.timeout': 'mcpTimeout',
      'options.confirmBeforePush': 'optionsConfirmBeforePush',
      'options.createPullRequest': 'optionsCreatePullRequest',
      'options.rollbackOnFailure': 'optionsRollbackOnFailure',
    };
    
    return mapping[field] || null;
  }
}
