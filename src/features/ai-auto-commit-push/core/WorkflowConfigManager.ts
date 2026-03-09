/**
 * Workflow Configuration Manager
 * 
 * Manages workflow configuration lifecycle including validation,
 * persistence, and default configuration management.
 * 
 * **Validates: Requirements 6.1, 6.5**
 */

import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs/promises';
import * as path from 'path';
import { WorkflowConfig, ValidationResult } from '../types';
import { validateConfig, validateConfigOrThrow } from '../utils/validation';
import { DEFAULT_WORKFLOW_CONFIG } from '../constants';

/**
 * Default configuration file path
 */
const DEFAULT_CONFIG_PATH = '.kiro/workflows/auto-commit-push.json';

/**
 * WorkflowConfigManager manages workflow configuration
 */
export class WorkflowConfigManager {
  private config: WorkflowConfig | null = null;
  private configPath: string;

  /**
   * Create a new WorkflowConfigManager
   * 
   * @param configPath - Path to configuration file (optional)
   */
  constructor(configPath?: string) {
    this.configPath = configPath || DEFAULT_CONFIG_PATH;
  }

  /**
   * Get current workflow configuration
   * 
   * Loads configuration from file if not already loaded.
   * If no configuration file exists, returns default configuration.
   * 
   * @returns Current workflow configuration
   * @throws ValidationError if configuration is invalid
   */
  async getConfig(): Promise<WorkflowConfig> {
    if (this.config) {
      return this.config;
    }

    try {
      // Try to load from file
      const configData = await fs.readFile(this.configPath, 'utf-8');
      const parsedConfig = JSON.parse(configData);
      
      // Validate configuration
      validateConfigOrThrow(parsedConfig);
      
      this.config = parsedConfig;
      return this.config;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        // File doesn't exist, return default configuration
        return this.getDefaultConfig();
      }
      
      // Re-throw validation or other errors
      throw error;
    }
  }

  /**
   * Update workflow configuration
   * 
   * Merges partial configuration with existing configuration,
   * validates the result, and persists to file.
   * 
   * @param partialConfig - Partial configuration to update
   * @throws ValidationError if resulting configuration is invalid
   */
  async updateConfig(partialConfig: Partial<WorkflowConfig>): Promise<void> {
    // Get current config
    const currentConfig = await this.getConfig();
    
    // Merge configurations (deep merge for nested objects)
    const updatedConfig: WorkflowConfig = {
      ...currentConfig,
      ...partialConfig,
      git: {
        ...currentConfig.git,
        ...(partialConfig.git || {}),
      },
      github: {
        ...currentConfig.github,
        ...(partialConfig.github || {}),
      },
      mcp: {
        ...currentConfig.mcp,
        ...(partialConfig.mcp || {}),
      },
      options: {
        ...currentConfig.options,
        ...(partialConfig.options || {}),
      },
    };
    
    // Validate merged configuration
    validateConfigOrThrow(updatedConfig);
    
    // Update in-memory config
    this.config = updatedConfig;
    
    // Persist to file
    await this.persistConfig(updatedConfig);
  }

  /**
   * Reset configuration to default values
   * 
   * Creates a new default configuration with a new UUID
   * and persists it to file.
   */
  async resetToDefault(): Promise<void> {
    const defaultConfig = this.getDefaultConfig();
    
    // Update in-memory config
    this.config = defaultConfig;
    
    // Persist to file
    await this.persistConfig(defaultConfig);
  }

  /**
   * Validate a configuration object
   * 
   * @param config - Configuration to validate
   * @returns Validation result with errors if any
   */
  validateConfig(config: unknown): ValidationResult {
    return validateConfig(config);
  }

  /**
   * Get default workflow configuration
   * 
   * @returns Default configuration with new UUID
   */
  private getDefaultConfig(): WorkflowConfig {
    return {
      id: uuidv4(),
      name: 'AI Auto Commit & Push',
      autoCommit: DEFAULT_WORKFLOW_CONFIG.autoCommit,
      autoPush: DEFAULT_WORKFLOW_CONFIG.autoPush,
      git: {
        remote: DEFAULT_WORKFLOW_CONFIG.git.remote,
        branch: 'main',
        useAICommitMessage: DEFAULT_WORKFLOW_CONFIG.git.useAICommitMessage,
      },
      github: {
        owner: '',
        repo: '',
      },
      mcp: {
        serverUrl: DEFAULT_WORKFLOW_CONFIG.mcp.serverUrl,
        timeout: DEFAULT_WORKFLOW_CONFIG.mcp.timeout,
      },
      options: {
        confirmBeforePush: DEFAULT_WORKFLOW_CONFIG.options.confirmBeforePush,
        createPullRequest: DEFAULT_WORKFLOW_CONFIG.options.createPullRequest,
        rollbackOnFailure: DEFAULT_WORKFLOW_CONFIG.options.rollbackOnFailure,
      },
    };
  }

  /**
   * Persist configuration to file
   * 
   * Creates directory if it doesn't exist and writes configuration
   * as formatted JSON.
   * 
   * @param config - Configuration to persist
   */
  private async persistConfig(config: WorkflowConfig): Promise<void> {
    // Ensure directory exists
    const configDir = path.dirname(this.configPath);
    await fs.mkdir(configDir, { recursive: true });
    
    // Write configuration file
    const configJson = JSON.stringify(config, null, 2);
    await fs.writeFile(this.configPath, configJson, 'utf-8');
  }

  /**
   * Check if configuration file exists
   * 
   * @returns True if configuration file exists
   */
  async configExists(): Promise<boolean> {
    try {
      await fs.access(this.configPath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Delete configuration file
   * 
   * Removes the configuration file and clears in-memory config.
   */
  async deleteConfig(): Promise<void> {
    try {
      await fs.unlink(this.configPath);
      this.config = null;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw error;
      }
      // File doesn't exist, nothing to delete
    }
  }
}
