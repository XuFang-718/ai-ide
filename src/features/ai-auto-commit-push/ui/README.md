# Workflow Configuration UI Interface

This module provides type-safe interfaces for integrating workflow configuration with UI components.

## Overview

The `WorkflowConfigUI` class provides a bridge between the core `WorkflowConfigManager` and UI components, offering:

- **Flattened form data structure** - Optimized for form binding
- **Real-time validation** - Validate without persisting
- **Field metadata** - Dynamic form generation support
- **Type safety** - Full TypeScript support
- **Validation feedback** - User-friendly error messages

## Key Features

### 1. Form Data Structure

The `WorkflowConfigFormData` interface provides a flattened structure that's easier to work with in forms:

```typescript
interface WorkflowConfigFormData {
  // Basic settings
  id: string;
  name: string;
  
  // Workflow behavior
  autoCommit: boolean;
  autoPush: boolean;
  
  // Git settings (flattened)
  gitRemote: string;
  gitBranch: string;
  gitCommitMessageTemplate?: string;
  gitUseAICommitMessage: boolean;
  
  // GitHub settings (flattened)
  githubOwner: string;
  githubRepo: string;
  githubToken?: string;
  
  // MCP settings (flattened)
  mcpServerUrl: string;
  mcpTimeout: number;
  
  // Options (flattened)
  optionsConfirmBeforePush: boolean;
  optionsCreatePullRequest: boolean;
  optionsRollbackOnFailure: boolean;
}
```

### 2. Validation Feedback

The `UIValidationFeedback` interface provides structured validation results:

```typescript
interface UIValidationFeedback {
  isValid: boolean;
  fieldErrors: Record<string, string>;  // Field-specific errors
  generalErrors: string[];              // General errors
  warnings: string[];                   // Non-blocking warnings
}
```

### 3. Field Metadata

The `ConfigFieldMetadata` interface describes each configuration field:

```typescript
interface ConfigFieldMetadata {
  field: keyof WorkflowConfigFormData;
  label: string;
  description: string;
  type: 'text' | 'number' | 'boolean' | 'password' | 'select';
  required: boolean;
  defaultValue?: any;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  section: ConfigSection;
}
```

## Usage Examples

### Basic Usage

```typescript
import { WorkflowConfigUI } from './ui/WorkflowConfigUI';

const configUI = new WorkflowConfigUI();

// Load configuration
const formData = await configUI.getFormData();

// Update configuration
const feedback = await configUI.updateFromFormData({
  name: 'My Workflow',
  gitBranch: 'main',
  autoCommit: true,
});

if (feedback.isValid) {
  console.log('Configuration saved!');
} else {
  console.error('Validation errors:', feedback.fieldErrors);
}
```

### Real-time Validation

```typescript
// Validate without saving
const feedback = await configUI.validateFormData({
  githubOwner: 'myusername',
  githubRepo: 'my-project',
});

if (!feedback.isValid) {
  // Display errors to user
  for (const [field, error] of Object.entries(feedback.fieldErrors)) {
    console.log(`${field}: ${error}`);
  }
}
```

### Dynamic Form Generation

```typescript
// Get field metadata for all fields
const fields = configUI.getFieldMetadata();

// Or get fields grouped by section
const fieldsBySection = configUI.getFieldsBySection();

// Render form dynamically
for (const [section, fields] of Object.entries(fieldsBySection)) {
  console.log(`Section: ${section}`);
  for (const field of fields) {
    console.log(`  - ${field.label} (${field.type})`);
  }
}
```

### React Integration Example

```typescript
import { WorkflowConfigUI } from './ui/WorkflowConfigUI';
import { useState, useEffect } from 'react';

function WorkflowConfigForm() {
  const [formData, setFormData] = useState(null);
  const [validation, setValidation] = useState({ isValid: true, fieldErrors: {} });
  const configUI = new WorkflowConfigUI();
  
  useEffect(() => {
    async function loadConfig() {
      const data = await configUI.getFormData();
      setFormData(data);
    }
    loadConfig();
  }, []);
  
  async function handleFieldChange(field, value) {
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    
    // Real-time validation
    const feedback = await configUI.validateFormData(updated);
    setValidation(feedback);
  }
  
  async function handleSubmit(e) {
    e.preventDefault();
    const feedback = await configUI.updateFromFormData(formData);
    
    if (feedback.isValid) {
      alert('Configuration saved!');
    } else {
      setValidation(feedback);
    }
  }
  
  return (
    <form onSubmit={handleSubmit}>
      {/* Render form fields */}
    </form>
  );
}
```

## Configuration Sections

Fields are organized into logical sections:

- **basic** - Basic workflow settings (name)
- **workflow** - Workflow behavior (autoCommit, autoPush)
- **git** - Git configuration (remote, branch, commit messages)
- **github** - GitHub settings (owner, repo, token)
- **mcp** - MCP server configuration (URL, timeout)
- **options** - Advanced options (confirmBeforePush, rollbackOnFailure, etc.)

## API Reference

### WorkflowConfigUI Class

#### Constructor

```typescript
constructor(configPath?: string)
```

Creates a new UI interface instance. Optionally specify a custom configuration file path.

#### Methods

##### getFormData()

```typescript
async getFormData(): Promise<WorkflowConfigFormData>
```

Retrieves current configuration as flattened form data.

##### updateFromFormData()

```typescript
async updateFromFormData(
  formData: Partial<WorkflowConfigFormData>
): Promise<UIValidationFeedback>
```

Updates configuration from form data. Validates and persists changes.

##### validateFormData()

```typescript
async validateFormData(
  formData: Partial<WorkflowConfigFormData>
): Promise<UIValidationFeedback>
```

Validates form data without persisting. Useful for real-time validation.

##### resetToDefaults()

```typescript
async resetToDefaults(): Promise<WorkflowConfigFormData>
```

Resets configuration to default values and returns the default form data.

##### configExists()

```typescript
async configExists(): Promise<boolean>
```

Checks if a configuration file exists.

##### getFieldMetadata()

```typescript
getFieldMetadata(): ConfigFieldMetadata[]
```

Returns metadata for all configuration fields.

##### getFieldsBySection()

```typescript
getFieldsBySection(): Record<ConfigSection, ConfigFieldMetadata[]>
```

Returns fields grouped by configuration section.

## Validation

The UI interface provides comprehensive validation:

### Field-level Validation

- **Required fields** - Ensures required fields are not empty
- **Type validation** - Validates data types (string, number, boolean)
- **Format validation** - Validates formats (UUID, URLs, etc.)

### Cross-field Validation

- **Conditional requirements** - Some fields required based on others
- **Logical consistency** - Ensures configuration makes sense

### User-friendly Feedback

- **Field-specific errors** - Errors mapped to specific form fields
- **General errors** - Overall configuration issues
- **Warnings** - Non-blocking suggestions

## Best Practices

### 1. Real-time Validation

Validate as users type to provide immediate feedback:

```typescript
async function handleFieldChange(field, value) {
  const updated = { ...formData, [field]: value };
  setFormData(updated);
  
  // Validate without saving
  const feedback = await configUI.validateFormData(updated);
  setValidation(feedback);
}
```

### 2. Debounce Validation

For performance, debounce validation calls:

```typescript
import { debounce } from 'lodash';

const debouncedValidate = debounce(async (data) => {
  const feedback = await configUI.validateFormData(data);
  setValidation(feedback);
}, 300);
```

### 3. Section-based Forms

Organize forms by section for better UX:

```typescript
const fieldsBySection = configUI.getFieldsBySection();

return (
  <div>
    {Object.entries(fieldsBySection).map(([section, fields]) => (
      <Section key={section} title={section}>
        {fields.map(field => (
          <FormField key={field.field} metadata={field} />
        ))}
      </Section>
    ))}
  </div>
);
```

### 4. Error Display

Display errors clearly near relevant fields:

```typescript
{validation.fieldErrors[field.field] && (
  <span className="error">
    {validation.fieldErrors[field.field]}
  </span>
)}
```

### 5. Loading States

Show loading states during async operations:

```typescript
const [loading, setLoading] = useState(false);

async function handleSubmit(e) {
  e.preventDefault();
  setLoading(true);
  
  try {
    const feedback = await configUI.updateFromFormData(formData);
    // Handle feedback
  } finally {
    setLoading(false);
  }
}
```

## Testing

The UI interface is designed to be easily testable:

```typescript
import { WorkflowConfigUI } from './ui/WorkflowConfigUI';

describe('WorkflowConfigUI', () => {
  it('should load form data', async () => {
    const configUI = new WorkflowConfigUI();
    const formData = await configUI.getFormData();
    
    expect(formData).toBeDefined();
    expect(formData.name).toBeTruthy();
  });
  
  it('should validate form data', async () => {
    const configUI = new WorkflowConfigUI();
    const feedback = await configUI.validateFormData({
      githubOwner: '',  // Invalid - empty
    });
    
    expect(feedback.isValid).toBe(false);
    expect(feedback.fieldErrors.githubOwner).toBeDefined();
  });
});
```

## Requirements Validation

This module validates **Requirement 12.1**:

- ✅ Defines UI configuration form data structures
- ✅ Implements configuration options read/update interfaces
- ✅ Provides configuration validation feedback
- ✅ Type-safe interfaces for frontend integration
- ✅ Field metadata for dynamic form generation
- ✅ Real-time validation support

## See Also

- [WorkflowConfigManager](../core/WorkflowConfigManager.ts) - Core configuration management
- [Usage Examples](../examples/workflow-config-ui-usage.ts) - Detailed usage examples
- [Types](../types/index.ts) - Type definitions
