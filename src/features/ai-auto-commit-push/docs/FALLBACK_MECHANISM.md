# Fallback Mechanism for AI Commit Message Generation

## Overview

The `AICommitMessageGenerator` implements a robust fallback mechanism to ensure commit messages are always generated, even when the AI service is unavailable. This document describes the fallback strategy and how to configure it.

**Validates: Requirement 3.4**

## Fallback Strategy

The commit message generation follows this priority order:

1. **AI Service** (Primary): If an AI service is provided and available, it generates intelligent commit messages based on code analysis.
2. **Custom Template** (Secondary): If the AI service fails or is unavailable, and a custom template is configured, the template is used with variable substitution.
3. **Basic Description** (Tertiary): If neither AI service nor custom template is available, a basic description is generated based on file analysis.

## Configuration

### Using Custom Fallback Template

You can provide a custom fallback template when creating the `AICommitMessageGenerator`:

```typescript
import { AICommitMessageGenerator } from './core/AICommitMessageGenerator';

// Create generator with custom fallback template
const customTemplate = 'update {fileCount} files in {scope}';
const generator = new AICommitMessageGenerator(undefined, customTemplate);

const changes = [
  { path: 'src/auth/login.ts', type: 'modified' },
  { path: 'src/auth/register.ts', type: 'modified' },
];

const message = await generator.generateCommitMessage(changes);
// Result: "feat(auth): update 2 files in auth"
```

### Template Variables

The following variables are supported in custom templates:

| Variable | Description | Example |
|----------|-------------|---------|
| `{type}` | Detected commit type (feat, fix, docs, etc.) | `feat` |
| `{scope}` | Detected scope from file path | `auth` |
| `{fileCount}` | Number of changed files | `3` |
| `{files}` | Comma-separated list of file names (up to 3) | `login.ts, register.ts, logout.ts` |

### Example Templates

```typescript
// Simple template
'update {fileCount} files'
// Result: "feat: update 3 files"

// Template with scope
'modify {scope} module'
// Result: "feat(auth): modify auth module"

// Template with file names
'update {files}'
// Result: "feat(auth): update login.ts, register.ts"

// Complex template
'automated {type} changes in {scope}: {files}'
// Result: "feat(auth): automated feat changes in auth: login.ts, register.ts"
```

## Workflow Integration

When integrating with the workflow orchestrator, you can configure the fallback template through the `WorkflowConfig`:

```typescript
const config: WorkflowConfig = {
  id: 'workflow-id',
  name: 'My Workflow',
  autoCommit: true,
  autoPush: true,
  git: {
    remote: 'origin',
    branch: 'main',
    useAICommitMessage: true,
    commitMessageTemplate: 'automated update: {files}', // Fallback template
  },
  // ... other config
};

// In the workflow orchestrator
const aiService = new AIServiceAdapter();
const generator = new AICommitMessageGenerator(
  aiService,
  config.git.commitMessageTemplate
);
```

## Fallback Behavior

### Scenario 1: AI Service Available

```typescript
const aiService = new AIServiceAdapter();
const generator = new AICommitMessageGenerator(aiService, 'fallback: {files}');

// AI service generates: "implement user authentication"
const message = await generator.generateCommitMessage(changes);
// Result: "feat(auth): implement user authentication"
```

### Scenario 2: AI Service Fails, Template Available

```typescript
const failingAI = {
  generateCommitDescription: async () => {
    throw new Error('AI service unavailable');
  },
};
const generator = new AICommitMessageGenerator(failingAI, 'update {fileCount} files');

const message = await generator.generateCommitMessage(changes);
// Result: "feat(auth): update 2 files"
```

### Scenario 3: No AI Service, Template Available

```typescript
const generator = new AICommitMessageGenerator(undefined, 'automated update');

const message = await generator.generateCommitMessage(changes);
// Result: "feat(auth): automated update"
```

### Scenario 4: No AI Service, No Template

```typescript
const generator = new AICommitMessageGenerator();

const message = await generator.generateCommitMessage(changes);
// Result: "feat(auth): add 2 new files" (basic description)
```

## Conventional Commits Compliance

All fallback messages automatically conform to the Conventional Commits specification:

- **Format**: `<type>(<scope>): <description>`
- **Type Detection**: Automatically detects the appropriate commit type based on file analysis
- **Scope Extraction**: Extracts scope from file paths (first directory after `src/`)
- **Length Limit**: Ensures messages don't exceed 72 characters
- **Sanitization**: Removes dangerous characters (`<`, `>`, `\x00`)

## Best Practices

### 1. Always Provide a Fallback Template

```typescript
// Good: Provides fallback for when AI is unavailable
const generator = new AICommitMessageGenerator(
  aiService,
  'automated update: {files}'
);

// Not recommended: No fallback if AI fails
const generator = new AICommitMessageGenerator(aiService);
```

### 2. Use Descriptive Templates

```typescript
// Good: Descriptive and informative
'update {fileCount} files in {scope} module'

// Not recommended: Too generic
'update files'
```

### 3. Include Variable Substitution

```typescript
// Good: Uses variables for context
'refactor {scope}: update {files}'

// Not recommended: Static message
'refactor code'
```

### 4. Keep Templates Concise

```typescript
// Good: Concise and within length limits
'update {scope} configuration'

// Not recommended: Too long, will be truncated
'this is a very long commit message template that will definitely exceed the maximum allowed length'
```

## Error Handling

The fallback mechanism handles errors gracefully:

```typescript
try {
  const message = await generator.generateCommitMessage(changes);
  console.log('Generated message:', message);
} catch (error) {
  // Only throws if changes array is empty
  console.error('Error:', error.message);
}
```

The generator will **never** throw an error due to AI service failure - it will always fall back to the template or basic description.

## Testing

The fallback mechanism is thoroughly tested:

```typescript
// Test AI service failure with template fallback
it('should use template when AI service fails', async () => {
  const mockAIService = {
    generateCommitDescription: jest.fn().mockRejectedValue(new Error('AI unavailable')),
  };
  const customTemplate = 'automated update of {fileCount} files';
  const generator = new AICommitMessageGenerator(mockAIService, customTemplate);
  
  const changes = [{ path: 'src/feature.ts', type: 'added' }];
  const message = await generator.generateCommitMessage(changes);

  expect(message).toContain('automated update of 1 files');
  expect(generator.validateCommitMessage(message)).toBe(true);
});
```

## Summary

The fallback mechanism ensures:

1. ✅ Commit messages are always generated
2. ✅ Messages conform to Conventional Commits specification
3. ✅ Custom templates provide flexibility
4. ✅ Graceful degradation when AI is unavailable
5. ✅ No errors thrown due to AI service failures
6. ✅ Messages are sanitized and validated

This robust approach guarantees that the workflow can continue even when external services are unavailable, maintaining the automation pipeline's reliability.
