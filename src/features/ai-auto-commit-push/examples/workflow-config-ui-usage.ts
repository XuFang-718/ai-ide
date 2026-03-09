/**
 * WorkflowConfigUI Usage Examples
 * 
 * Demonstrates how to use the WorkflowConfigUI interface for UI integration.
 * These examples show how to build configuration forms, handle validation,
 * and provide user feedback.
 */

import { WorkflowConfigUI } from '../ui/WorkflowConfigUI';

/**
 * Example 1: Load configuration for form display
 * 
 * Shows how to retrieve configuration data in a format
 * suitable for UI form binding.
 */
async function example1_LoadConfigurationForm() {
  console.log('=== Example 1: Load Configuration Form ===\n');
  
  const configUI = new WorkflowConfigUI();
  
  try {
    // Get configuration as form data
    const formData = await configUI.getFormData();
    
    console.log('Configuration loaded for form:');
    console.log('- Workflow Name:', formData.name);
    console.log('- Auto Commit:', formData.autoCommit);
    console.log('- Auto Push:', formData.autoPush);
    console.log('- Git Branch:', formData.gitBranch);
    console.log('- GitHub Owner:', formData.githubOwner);
    console.log('- GitHub Repo:', formData.githubRepo);
    
    // Check if config exists
    const exists = await configUI.configExists();
    console.log('\nConfiguration file exists:', exists);
    
  } catch (error) {
    console.error('Error loading configuration:', error);
  }
}

/**
 * Example 2: Update configuration from form
 * 
 * Shows how to update configuration when user submits a form.
 */
async function example2_UpdateFromForm() {
  console.log('\n=== Example 2: Update Configuration from Form ===\n');
  
  const configUI = new WorkflowConfigUI();
  
  // Simulate form data from UI
  const formData = {
    name: 'My Custom Workflow',
    autoCommit: true,
    autoPush: false, // User wants to review before pushing
    gitBranch: 'develop',
    githubOwner: 'myusername',
    githubRepo: 'my-project',
    optionsConfirmBeforePush: true,
  };
  
  try {
    // Update configuration
    const feedback = await configUI.updateFromFormData(formData);
    
    if (feedback.isValid) {
      console.log('✓ Configuration updated successfully!');
    } else {
      console.log('✗ Configuration validation failed:');
      
      // Display field-specific errors
      for (const [field, error] of Object.entries(feedback.fieldErrors)) {
        console.log(`  - ${field}: ${error}`);
      }
      
      // Display general errors
      for (const error of feedback.generalErrors) {
        console.log(`  - ${error}`);
      }
    }
    
  } catch (error) {
    console.error('Error updating configuration:', error);
  }
}

/**
 * Example 3: Real-time validation
 * 
 * Shows how to validate form data as user types,
 * without persisting changes.
 */
async function example3_RealtimeValidation() {
  console.log('\n=== Example 3: Real-time Validation ===\n');
  
  const configUI = new WorkflowConfigUI();
  
  // Simulate partial form data (user is still filling out the form)
  const partialFormData = {
    githubOwner: '', // Empty - should trigger validation error
    githubRepo: 'my-project',
    gitBranch: '', // Empty - should trigger validation error
  };
  
  try {
    // Validate without saving
    const feedback = await configUI.validateFormData(partialFormData);
    
    console.log('Validation feedback:');
    console.log('- Is Valid:', feedback.isValid);
    
    if (!feedback.isValid) {
      console.log('\nField errors:');
      for (const [field, error] of Object.entries(feedback.fieldErrors)) {
        console.log(`  - ${field}: ${error}`);
      }
    }
    
    // Display warnings (non-blocking)
    if (feedback.warnings.length > 0) {
      console.log('\nWarnings:');
      for (const warning of feedback.warnings) {
        console.log(`  ⚠ ${warning}`);
      }
    }
    
  } catch (error) {
    console.error('Error validating configuration:', error);
  }
}

/**
 * Example 4: Get field metadata for dynamic form generation
 * 
 * Shows how to retrieve field metadata to build forms dynamically.
 */
async function example4_DynamicFormGeneration() {
  console.log('\n=== Example 4: Dynamic Form Generation ===\n');
  
  const configUI = new WorkflowConfigUI();
  
  // Get all field metadata
  const fields = configUI.getFieldMetadata();
  
  console.log(`Total fields: ${fields.length}\n`);
  
  // Display metadata for a few fields
  const sampleFields = fields.slice(0, 3);
  
  for (const field of sampleFields) {
    console.log(`Field: ${field.field}`);
    console.log(`  Label: ${field.label}`);
    console.log(`  Type: ${field.type}`);
    console.log(`  Required: ${field.required}`);
    console.log(`  Description: ${field.description}`);
    console.log(`  Section: ${field.section}`);
    if (field.placeholder) {
      console.log(`  Placeholder: ${field.placeholder}`);
    }
    console.log();
  }
}

/**
 * Example 5: Get fields grouped by section
 * 
 * Shows how to organize form fields into sections for better UX.
 */
async function example5_FieldsBySection() {
  console.log('\n=== Example 5: Fields Grouped by Section ===\n');
  
  const configUI = new WorkflowConfigUI();
  
  // Get fields organized by section
  const fieldsBySection = configUI.getFieldsBySection();
  
  for (const [section, fields] of Object.entries(fieldsBySection)) {
    console.log(`\n${section.toUpperCase()} Section:`);
    console.log(`  Fields: ${fields.map(f => f.field).join(', ')}`);
  }
}

/**
 * Example 6: Reset to defaults
 * 
 * Shows how to reset configuration to default values.
 */
async function example6_ResetToDefaults() {
  console.log('\n=== Example 6: Reset to Defaults ===\n');
  
  const configUI = new WorkflowConfigUI();
  
  try {
    // Reset configuration
    const defaultFormData = await configUI.resetToDefaults();
    
    console.log('Configuration reset to defaults:');
    console.log('- Workflow Name:', defaultFormData.name);
    console.log('- Auto Commit:', defaultFormData.autoCommit);
    console.log('- Auto Push:', defaultFormData.autoPush);
    console.log('- Git Remote:', defaultFormData.gitRemote);
    console.log('- Use AI Commit Messages:', defaultFormData.gitUseAICommitMessage);
    
  } catch (error) {
    console.error('Error resetting configuration:', error);
  }
}

/**
 * Example 7: Complete form workflow
 * 
 * Shows a complete workflow: load, validate, update, and provide feedback.
 */
async function example7_CompleteFormWorkflow() {
  console.log('\n=== Example 7: Complete Form Workflow ===\n');
  
  const configUI = new WorkflowConfigUI();
  
  try {
    // Step 1: Load existing configuration
    console.log('Step 1: Loading configuration...');
    const currentFormData = await configUI.getFormData();
    console.log('✓ Configuration loaded');
    
    // Step 2: User modifies some fields
    console.log('\nStep 2: User modifies fields...');
    const updatedFields = {
      name: 'Production Workflow',
      gitBranch: 'main',
      githubOwner: 'mycompany',
      githubRepo: 'production-app',
      optionsConfirmBeforePush: true,
      optionsRollbackOnFailure: true,
    };
    
    // Step 3: Validate changes
    console.log('\nStep 3: Validating changes...');
    const validationFeedback = await configUI.validateFormData(updatedFields);
    
    if (!validationFeedback.isValid) {
      console.log('✗ Validation failed:');
      for (const [field, error] of Object.entries(validationFeedback.fieldErrors)) {
        console.log(`  - ${field}: ${error}`);
      }
      return;
    }
    console.log('✓ Validation passed');
    
    // Step 4: Save changes
    console.log('\nStep 4: Saving configuration...');
    const updateFeedback = await configUI.updateFromFormData(updatedFields);
    
    if (updateFeedback.isValid) {
      console.log('✓ Configuration saved successfully!');
      
      // Step 5: Reload to confirm
      const newFormData = await configUI.getFormData();
      console.log('\nUpdated configuration:');
      console.log('- Name:', newFormData.name);
      console.log('- Branch:', newFormData.gitBranch);
      console.log('- Owner:', newFormData.githubOwner);
      console.log('- Repo:', newFormData.githubRepo);
    } else {
      console.log('✗ Failed to save configuration');
    }
    
  } catch (error) {
    console.error('Error in workflow:', error);
  }
}

/**
 * Example 8: Building a React form component (pseudo-code)
 * 
 * Shows how the UI interface would be used in a React component.
 */
function example8_ReactIntegration() {
  console.log('\n=== Example 8: React Integration (Pseudo-code) ===\n');
  
  console.log(`
// React component example
import { WorkflowConfigUI } from '../ui/WorkflowConfigUI';
import { useState, useEffect } from 'react';

function WorkflowConfigForm() {
  const [formData, setFormData] = useState(null);
  const [validation, setValidation] = useState({ isValid: true, fieldErrors: {} });
  const configUI = new WorkflowConfigUI();
  
  // Load configuration on mount
  useEffect(() => {
    async function loadConfig() {
      const data = await configUI.getFormData();
      setFormData(data);
    }
    loadConfig();
  }, []);
  
  // Handle field change with real-time validation
  async function handleFieldChange(field, value) {
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    
    // Validate in real-time
    const feedback = await configUI.validateFormData(updated);
    setValidation(feedback);
  }
  
  // Handle form submission
  async function handleSubmit(e) {
    e.preventDefault();
    
    const feedback = await configUI.updateFromFormData(formData);
    
    if (feedback.isValid) {
      alert('Configuration saved successfully!');
    } else {
      setValidation(feedback);
    }
  }
  
  // Render form fields dynamically
  const fieldsBySection = configUI.getFieldsBySection();
  
  return (
    <form onSubmit={handleSubmit}>
      {Object.entries(fieldsBySection).map(([section, fields]) => (
        <section key={section}>
          <h2>{section}</h2>
          {fields.map(field => (
            <div key={field.field}>
              <label>{field.label}</label>
              <input
                type={field.type}
                value={formData[field.field]}
                onChange={(e) => handleFieldChange(field.field, e.target.value)}
                placeholder={field.placeholder}
                required={field.required}
              />
              {validation.fieldErrors[field.field] && (
                <span className="error">{validation.fieldErrors[field.field]}</span>
              )}
              <small>{field.description}</small>
            </div>
          ))}
        </section>
      ))}
      <button type="submit">Save Configuration</button>
    </form>
  );
}
  `);
}

// Run examples
async function runAllExamples() {
  await example1_LoadConfigurationForm();
  await example2_UpdateFromForm();
  await example3_RealtimeValidation();
  await example4_DynamicFormGeneration();
  await example5_FieldsBySection();
  await example6_ResetToDefaults();
  await example7_CompleteFormWorkflow();
  example8_ReactIntegration();
}

// Export for use in other modules
export {
  example1_LoadConfigurationForm,
  example2_UpdateFromForm,
  example3_RealtimeValidation,
  example4_DynamicFormGeneration,
  example5_FieldsBySection,
  example6_ResetToDefaults,
  example7_CompleteFormWorkflow,
  example8_ReactIntegration,
  runAllExamples,
};

// Run if executed directly
if (require.main === module) {
  runAllExamples().catch(console.error);
}
