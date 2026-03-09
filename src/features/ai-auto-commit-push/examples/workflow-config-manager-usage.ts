/**
 * WorkflowConfigManager Usage Examples
 * 
 * Demonstrates how to use the WorkflowConfigManager for configuration management.
 */

import { WorkflowConfigManager } from '../core/WorkflowConfigManager';

/**
 * Example 1: Get configuration (loads from file or returns default)
 */
async function example1_GetConfig() {
  const configManager = new WorkflowConfigManager();
  
  try {
    const config = await configManager.getConfig();
    console.log('Current configuration:', config);
    console.log('Workflow ID:', config.id);
    console.log('Auto commit enabled:', config.autoCommit);
    console.log('Auto push enabled:', config.autoPush);
  } catch (error) {
    console.error('Failed to get configuration:', error);
  }
}

/**
 * Example 2: Update configuration
 */
async function example2_UpdateConfig() {
  const configManager = new WorkflowConfigManager();
  
  try {
    // Update specific fields
    await configManager.updateConfig({
      name: 'My Custom Workflow',
      autoCommit: true,
      autoPush: false, // Only commit, don't push
      github: {
        owner: 'myusername',
        repo: 'my-project',
      },
    });
    
    console.log('Configuration updated successfully');
    
    // Get updated config
    const updatedConfig = await configManager.getConfig();
    console.log('Updated configuration:', updatedConfig);
  } catch (error) {
    console.error('Failed to update configuration:', error);
  }
}

/**
 * Example 3: Validate configuration before using
 */
async function example3_ValidateConfig() {
  const configManager = new WorkflowConfigManager();
  
  const testConfig = {
    id: 'invalid-uuid', // Invalid UUID
    name: '',           // Empty name
    autoCommit: true,
    autoPush: true,
    git: {
      remote: 'origin',
      branch: '', // Empty branch
      useAICommitMessage: true,
    },
    github: {
      owner: '',  // Empty owner
      repo: '',   // Empty repo
    },
    mcp: {
      serverUrl: 'not-a-url', // Invalid URL
      timeout: -1,            // Negative timeout
    },
    options: {
      confirmBeforePush: false,
      createPullRequest: false,
      rollbackOnFailure: true,
    },
  };
  
  const result = configManager.validateConfig(testConfig);
  
  if (result.valid) {
    console.log('Configuration is valid');
  } else {
    console.log('Configuration is invalid:');
    result.errors.forEach((error) => {
      console.log(`  - ${error.field}: ${error.message}`);
    });
  }
}

/**
 * Example 4: Reset to default configuration
 */
async function example4_ResetToDefault() {
  const configManager = new WorkflowConfigManager();
  
  try {
    await configManager.resetToDefault();
    console.log('Configuration reset to default');
    
    const config = await configManager.getConfig();
    console.log('Default configuration:', config);
  } catch (error) {
    console.error('Failed to reset configuration:', error);
  }
}

/**
 * Example 5: Check if configuration exists
 */
async function example5_CheckConfigExists() {
  const configManager = new WorkflowConfigManager();
  
  const exists = await configManager.configExists();
  
  if (exists) {
    console.log('Configuration file exists');
    const config = await configManager.getConfig();
    console.log('Loaded configuration:', config.name);
  } else {
    console.log('No configuration file found, will use defaults');
    await configManager.resetToDefault();
    console.log('Created default configuration');
  }
}

/**
 * Example 6: Custom configuration path
 */
async function example6_CustomConfigPath() {
  // Use a custom configuration file path
  const configManager = new WorkflowConfigManager('.kiro/workflows/custom-workflow.json');
  
  try {
    await configManager.updateConfig({
      name: 'Custom Workflow',
    });
    
    console.log('Custom configuration saved');
  } catch (error) {
    console.error('Failed to save custom configuration:', error);
  }
}

/**
 * Example 7: Complete workflow setup
 */
async function example7_CompleteSetup() {
  const configManager = new WorkflowConfigManager();
  
  try {
    // Check if config exists
    const exists = await configManager.configExists();
    
    if (!exists) {
      console.log('No configuration found, creating default...');
      await configManager.resetToDefault();
    }
    
    // Update with project-specific settings
    await configManager.updateConfig({
      name: 'Production Auto Deploy',
      autoCommit: true,
      autoPush: true,
      github: {
        owner: 'myorg',
        repo: 'production-app',
      },
    });
    
    // Validate final configuration
    const config = await configManager.getConfig();
    const validation = configManager.validateConfig(config);
    
    if (validation.valid) {
      console.log('✓ Workflow configured successfully');
      console.log('  Name:', config.name);
      console.log('  Branch:', config.git.branch);
      console.log('  Repository:', `${config.github.owner}/${config.github.repo}`);
      console.log('  Confirm before push:', config.options.confirmBeforePush);
    } else {
      console.error('✗ Configuration validation failed');
      validation.errors.forEach((error) => {
        console.error(`  - ${error.field}: ${error.message}`);
      });
    }
  } catch (error) {
    console.error('Setup failed:', error);
  }
}

/**
 * Example 8: Error handling
 */
async function example8_ErrorHandling() {
  const configManager = new WorkflowConfigManager();
  
  try {
    // Try to update with invalid configuration
    await configManager.updateConfig({
      name: '', // Invalid: empty name
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'ValidationError') {
      console.log('Caught validation error:');
      console.log(error.message);
    } else {
      console.error('Unexpected error:', error);
    }
  }
}

// Export examples for testing
export {
  example1_GetConfig,
  example2_UpdateConfig,
  example3_ValidateConfig,
  example4_ResetToDefault,
  example5_CheckConfigExists,
  example6_CustomConfigPath,
  example7_CompleteSetup,
  example8_ErrorHandling,
};

// Run examples if executed directly
if (require.main === module) {
  (async () => {
    console.log('=== Example 1: Get Configuration ===');
    await example1_GetConfig();
    
    console.log('\n=== Example 2: Update Configuration ===');
    await example2_UpdateConfig();
    
    console.log('\n=== Example 3: Validate Configuration ===');
    await example3_ValidateConfig();
    
    console.log('\n=== Example 4: Reset to Default ===');
    await example4_ResetToDefault();
    
    console.log('\n=== Example 5: Check Config Exists ===');
    await example5_CheckConfigExists();
    
    console.log('\n=== Example 6: Custom Config Path ===');
    await example6_CustomConfigPath();
    
    console.log('\n=== Example 7: Complete Setup ===');
    await example7_CompleteSetup();
    
    console.log('\n=== Example 8: Error Handling ===');
    await example8_ErrorHandling();
  })();
}
