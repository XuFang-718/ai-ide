# Push Confirmation Dialog Interface

This module provides type-safe interfaces for displaying user confirmation dialogs before pushing changes to GitHub.

## Overview

The `PushConfirmationDialog` class provides a bridge between the workflow orchestrator and UI components, offering:

- **Structured confirmation data** - All information needed for user decision
- **Formatted display data** - Optimized for UI rendering
- **Validation** - Ensures data completeness before display
- **Flexible display options** - Customizable dialog appearance
- **Multiple integration patterns** - Console, GUI, React, etc.

## Key Features

### 1. Confirmation Data Structure

The `PushConfirmationData` interface contains all information needed for user confirmation:

```typescript
interface PushConfirmationData {
  repository: string;           // Target repository (owner/repo)
  branch: string;               // Target branch
  commitMessage: string;        // Commit message to be used
  files: string[];              // List of files to be pushed
  fileChanges?: FileChange[];   // Optional: Detailed file changes
  commitHash?: string;          // Optional: Commit hash
  remoteUrl?: string;           // Optional: Remote URL
}
```

### 2. File Change Summary

The `FileChangeSummary` interface provides simplified file change information:

```typescript
interface FileChangeSummary {
  path: string;                 // File path
  type: 'added' | 'modified' | 'deleted' | 'renamed';
  additions?: number;           // Number of additions
  deletions?: number;           // Number of deletions
  oldPath?: string;             // Old path (for renamed files)
}
```

### 3. Confirmation Result

The `ConfirmationResult` interface captures the user's decision:

```typescript
interface ConfirmationResult {
  confirmed: boolean;           // Whether user confirmed
  cancelReason?: string;        // Optional: Reason for cancellation
  timestamp: Date;              // Timestamp of decision
}
```

### 4. Display Options

The `DialogDisplayOptions` interface allows customization:

```typescript
interface DialogDisplayOptions {
  showDetailedChanges?: boolean;      // Show additions/deletions
  showCommitMessage?: boolean;        // Show commit message preview
  showRepositoryInfo?: boolean;       // Show repository and branch
  maxFilesToDisplay?: number;         // Maximum files before truncating
  allowCancel?: boolean;              // Enable cancel button
  title?: string;                     // Dialog title
  confirmButtonText?: string;         // Confirm button text
  cancelButtonText?: string;          // Cancel button text
}
```

## Usage Examples

### Basic Console Confirmation

```typescript
import { PushConfirmationDialog, PushConfirmationData } from './ui/PushConfirmationDialog';

const dialog = new PushConfirmationDialog();

const confirmationData: PushConfirmationData = {
  repository: 'username/my-project',
  branch: 'main',
  commitMessage: 'feat: add new feature',
  files: [
    'src/auth/login.ts',
    'src/auth/register.ts',
    'tests/auth.test.ts',
  ],
};

// Validate data
const validation = dialog.validateConfirmationData(confirmationData);
if (!validation.valid) {
  console.error('Validation errors:', validation.errors);
  return;
}

// Create prompt message
const message = dialog.createPromptMessage(confirmationData);
console.log(message);

// Get user confirmation (implementation depends on your UI)
const confirmed = await getUserConfirmation();

const result = dialog.createResult(confirmed);
console.log('User decision:', result.confirmed ? 'Confirmed' : 'Cancelled');
```

### Integration with WorkflowOrchestrator

```typescript
import { WorkflowOrchestrator } from './core/WorkflowOrchestrator';
import { PushConfirmationDialog } from './ui/PushConfirmationDialog';

const orchestrator = new WorkflowOrchestrator();
const dialog = new PushConfirmationDialog();

// Set up confirmation callback
orchestrator.setConfirmationCallback(async (message, details) => {
  // Create confirmation data from workflow details
  const confirmationData: PushConfirmationData = {
    repository: details.repository,
    branch: details.branch,
    commitMessage: details.commitMessage,
    files: details.files,
  };
  
  // Display confirmation dialog (your UI implementation)
  const confirmed = await showConfirmationDialog(confirmationData);
  
  return confirmed;
});

// Start workflow with confirmation enabled
const config: WorkflowConfig = {
  // ... other config
  options: {
    confirmBeforePush: true,  // Enable confirmation
    // ... other options
  },
};

const result = await orchestrator.startAutoWorkflow(config);
```

### Detailed File Changes Display

```typescript
const dialog = new PushConfirmationDialog();

const confirmationData: PushConfirmationData = {
  repository: 'username/my-project',
  branch: 'feature/new-ui',
  commitMessage: 'refactor: redesign user interface',
  files: ['src/components/Button.tsx', 'src/components/Input.tsx'],
  fileChanges: [
    {
      path: 'src/components/Button.tsx',
      type: 'modified',
      additions: 45,
      deletions: 12,
    },
    {
      path: 'src/components/Input.tsx',
      type: 'added',
      additions: 78,
      deletions: 0,
    },
  ],
  commitHash: 'a1b2c3d4e5f6',
};

// Format for display with detailed changes
const formatted = dialog.formatForDisplay(confirmationData, {
  showDetailedChanges: true,
  showCommitMessage: true,
  showRepositoryInfo: true,
});

console.log('Statistics:');
console.log(`  Total files: ${formatted.statistics.total}`);
console.log(`  Added: ${formatted.statistics.added}`);
console.log(`  Modified: ${formatted.statistics.modified}`);
console.log(`  Total additions: +${formatted.statistics.totalAdditions}`);
console.log(`  Total deletions: -${formatted.statistics.totalDeletions}`);
```

### Custom Dialog Options

```typescript
const dialog = new PushConfirmationDialog();

const formatted = dialog.formatForDisplay(confirmationData, {
  showDetailedChanges: false,
  maxFilesToDisplay: 10,        // Only show first 10 files
  allowCancel: false,           // No cancel button (critical push)
  title: '⚠️  CRITICAL: Production Hotfix',
  confirmButtonText: 'Deploy to Production',
  cancelButtonText: 'Abort',
});
```

### React Component Integration

```typescript
import { PushConfirmationDialog, PushConfirmationData } from './ui/PushConfirmationDialog';

function ConfirmPushDialog({ data, onConfirm, onCancel }) {
  const dialog = new PushConfirmationDialog();
  const formatted = dialog.formatForDisplay(data);
  
  return (
    <div className="confirmation-dialog">
      <h2>{formatted.displayOptions.title}</h2>
      
      <div className="repository-info">
        <p>Repository: {formatted.repository}</p>
        <p>Branch: {formatted.branch}</p>
      </div>
      
      <div className="commit-message">
        <h3>Commit Message:</h3>
        <pre>{formatted.commitMessage}</pre>
      </div>
      
      <div className="file-changes">
        <h3>Files ({formatted.statistics.total}):</h3>
        <ul>
          {formatted.fileChanges.map(change => (
            <li key={change.path}>
              <span className={`change-type ${change.type}`}>
                {change.type}
              </span>
              {change.path}
              {change.additions !== undefined && (
                <span className="stats">
                  +{change.additions} -{change.deletions}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
      
      <div className="statistics">
        <p>Added: {formatted.statistics.added}</p>
        <p>Modified: {formatted.statistics.modified}</p>
        <p>Deleted: {formatted.statistics.deleted}</p>
      </div>
      
      <div className="actions">
        <button onClick={() => onConfirm(dialog.createResult(true))}>
          {formatted.displayOptions.confirmButtonText}
        </button>
        {formatted.displayOptions.allowCancel && (
          <button onClick={() => onCancel(dialog.createResult(false, 'User cancelled'))}>
            {formatted.displayOptions.cancelButtonText}
          </button>
        )}
      </div>
    </div>
  );
}
```

## API Reference

### PushConfirmationDialog Class

#### Methods

##### formatForDisplay()

```typescript
formatForDisplay(
  data: PushConfirmationData,
  options?: Partial<DialogDisplayOptions>
): FormattedConfirmationData
```

Converts raw confirmation data into a user-friendly format suitable for rendering in UI components.

**Parameters:**
- `data` - Raw confirmation data
- `options` - Optional display options

**Returns:** Formatted data ready for display

##### createPromptMessage()

```typescript
createPromptMessage(data: PushConfirmationData): string
```

Generates a text-based confirmation message for console/CLI interfaces.

**Parameters:**
- `data` - Confirmation data

**Returns:** Formatted confirmation message

##### validateConfirmationData()

```typescript
validateConfirmationData(data: PushConfirmationData): {
  valid: boolean;
  errors: string[];
}
```

Ensures all required data is present and valid.

**Parameters:**
- `data` - Confirmation data to validate

**Returns:** Validation result with any errors

##### createResult()

```typescript
createResult(
  confirmed: boolean,
  cancelReason?: string
): ConfirmationResult
```

Helper method to create a standardized confirmation result.

**Parameters:**
- `confirmed` - Whether user confirmed
- `cancelReason` - Optional reason for cancellation

**Returns:** Confirmation result object

## Validation

The dialog interface provides comprehensive validation:

### Required Fields

- **repository** - Must be non-empty and in "owner/repo" format
- **branch** - Must be non-empty
- **commitMessage** - Must be non-empty
- **files** - Must contain at least one file

### Example Validation

```typescript
const dialog = new PushConfirmationDialog();

const validation = dialog.validateConfirmationData(confirmationData);

if (!validation.valid) {
  console.log('Validation errors:');
  for (const error of validation.errors) {
    console.log(`  • ${error}`);
  }
}
```

## Display Formats

### Console Format

The `createPromptMessage()` method generates a formatted console message:

```
═══════════════════════════════════════════════════════
  Confirm Push to GitHub
═══════════════════════════════════════════════════════

Repository: username/my-project
Branch:     main
Commit:     a1b2c3d

Commit Message:
───────────────────────────────────────────────────────
feat: add new feature

Implemented user authentication
───────────────────────────────────────────────────────

Files to be pushed:
  4 file(s) changed
  1 added
  3 modified

  + src/auth/login.ts
  ~ src/auth/register.ts
  ~ src/components/LoginForm.tsx
  + tests/auth.test.ts

═══════════════════════════════════════════════════════
Do you want to proceed with this push?
═══════════════════════════════════════════════════════
```

### Change Type Icons

- `+` - Added file
- `~` - Modified file
- `-` - Deleted file
- `→` - Renamed file

## Statistics

The dialog calculates and provides comprehensive statistics:

```typescript
interface ChangeStatistics {
  total: number;              // Total number of files
  added: number;              // Number of added files
  modified: number;           // Number of modified files
  deleted: number;            // Number of deleted files
  renamed: number;            // Number of renamed files
  totalAdditions: number;     // Total line additions
  totalDeletions: number;     // Total line deletions
}
```

## Best Practices

### 1. Always Validate Data

```typescript
const validation = dialog.validateConfirmationData(data);
if (!validation.valid) {
  // Handle validation errors
  return;
}
```

### 2. Provide Detailed File Changes

When available, include detailed file changes for better user understanding:

```typescript
const confirmationData: PushConfirmationData = {
  // ... other fields
  fileChanges: [
    {
      path: 'src/file.ts',
      type: 'modified',
      additions: 45,
      deletions: 12,
    },
  ],
};
```

### 3. Customize for Context

Adjust dialog options based on the context:

```typescript
// For production deployments
const formatted = dialog.formatForDisplay(data, {
  title: '⚠️  CRITICAL: Production Deployment',
  confirmButtonText: 'Deploy to Production',
  allowCancel: false,
});

// For regular development
const formatted = dialog.formatForDisplay(data, {
  title: 'Confirm Push',
  confirmButtonText: 'Push',
  allowCancel: true,
});
```

### 4. Handle Cancellation Gracefully

```typescript
const result = dialog.createResult(false, 'User cancelled the operation');

if (!result.confirmed) {
  console.log('Push cancelled:', result.cancelReason);
  // Clean up or notify user
}
```

### 5. Truncate Long File Lists

For large changesets, limit the number of displayed files:

```typescript
const formatted = dialog.formatForDisplay(data, {
  maxFilesToDisplay: 20,  // Show first 20 files
});

// The statistics will still show the total count
console.log(`Showing ${formatted.fileChanges.length} of ${formatted.statistics.total} files`);
```

## Integration Patterns

### Pattern 1: Console/CLI Application

```typescript
const dialog = new PushConfirmationDialog();
const message = dialog.createPromptMessage(data);
console.log(message);

// Use readline or inquirer for user input
const confirmed = await promptUser('Proceed? (y/n): ');
const result = dialog.createResult(confirmed === 'y');
```

### Pattern 2: Electron Application

```typescript
const { dialog: electronDialog } = require('electron');
const confirmDialog = new PushConfirmationDialog();

const formatted = confirmDialog.formatForDisplay(data);

const response = await electronDialog.showMessageBox({
  type: 'question',
  title: formatted.displayOptions.title,
  message: `Push to ${formatted.repository}/${formatted.branch}?`,
  detail: `${formatted.statistics.total} files will be pushed`,
  buttons: ['Push', 'Cancel'],
  defaultId: 0,
  cancelId: 1,
});

const result = confirmDialog.createResult(response.response === 0);
```

### Pattern 3: Web Application

```typescript
// In your React/Vue/Angular component
const dialog = new PushConfirmationDialog();
const formatted = dialog.formatForDisplay(data);

// Render formatted data in your UI
// Handle user interaction
// Return confirmation result
```

## Requirements Validation

This module validates **Requirements 6.4 and 12.5**:

- ✅ Implements push confirmation mechanism
- ✅ Provides file list preview
- ✅ Displays commit message preview
- ✅ Supports user cancellation
- ✅ Integrates with WorkflowOrchestrator confirmation callback
- ✅ Provides structured data for UI rendering
- ✅ Validates confirmation data completeness
- ✅ Supports multiple display formats (console, GUI)
- ✅ Calculates and displays change statistics
- ✅ Customizable dialog options

## See Also

- [WorkflowOrchestrator](../core/WorkflowOrchestrator.ts) - Workflow orchestration with confirmation support
- [WorkflowConfigUI](./WorkflowConfigUI.ts) - Configuration UI interface
- [Usage Examples](../examples/push-confirmation-dialog-usage.ts) - Detailed usage examples
- [Types](../types/index.ts) - Type definitions
