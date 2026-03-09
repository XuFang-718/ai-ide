/**
 * Example usage of AICommitMessageGenerator
 * 
 * This file demonstrates how to use the AI Commit Message Generator
 * to analyze file changes and generate Conventional Commits messages.
 */

import { AICommitMessageGenerator } from '../core/AICommitMessageGenerator';
import { AIServiceAdapter } from '../services/AIServiceAdapter';
import type { FileChange } from '../types';

/**
 * Example 1: Basic usage without AI service
 */
async function basicUsage() {
  console.log('=== Example 1: Basic Usage ===\n');

  const generator = new AICommitMessageGenerator();

  const changes: FileChange[] = [
    { path: 'src/auth/login.ts', type: 'added' },
    { path: 'src/auth/register.ts', type: 'added' },
  ];

  const message = await generator.generateCommitMessage(changes);
  console.log('Generated commit message:', message);
  console.log('Message length:', message.length);
  console.log();
}

/**
 * Example 2: Usage with AI service
 */
async function usageWithAI() {
  console.log('=== Example 2: Usage with AI Service ===\n');

  const aiService = new AIServiceAdapter();
  const generator = new AICommitMessageGenerator(aiService);

  const changes: FileChange[] = [
    { 
      path: 'src/utils/validation.ts', 
      type: 'modified',
      summary: 'Fixed email validation regex',
      additions: 5,
      deletions: 3,
    },
  ];

  const message = await generator.generateCommitMessage(changes);
  console.log('Generated commit message:', message);
  console.log();
}

/**
 * Example 3: Generating detailed commit message
 */
async function detailedMessage() {
  console.log('=== Example 3: Detailed Commit Message ===\n');

  const generator = new AICommitMessageGenerator();

  const changes: FileChange[] = [
    { path: 'src/components/Button.tsx', type: 'modified' },
    { path: 'src/components/Input.tsx', type: 'modified' },
  ];

  const detailed = await generator.generateDetailedCommitMessage(changes);
  console.log('Type:', detailed.type);
  console.log('Scope:', detailed.scope);
  console.log('Description:', detailed.description);
  console.log();
}

/**
 * Example 4: Different file types
 */
async function differentFileTypes() {
  console.log('=== Example 4: Different File Types ===\n');

  const generator = new AICommitMessageGenerator();

  // Documentation changes
  const docChanges: FileChange[] = [
    { path: 'README.md', type: 'modified' },
    { path: 'docs/api.md', type: 'added' },
  ];
  console.log('Documentation:', await generator.generateCommitMessage(docChanges));

  // Test changes
  const testChanges: FileChange[] = [
    { path: 'src/auth/__tests__/login.test.ts', type: 'added' },
  ];
  console.log('Tests:', await generator.generateCommitMessage(testChanges));

  // Style changes
  const styleChanges: FileChange[] = [
    { path: 'src/styles/main.css', type: 'modified' },
  ];
  console.log('Styles:', await generator.generateCommitMessage(styleChanges));

  // Configuration changes
  const configChanges: FileChange[] = [
    { path: 'package.json', type: 'modified' },
    { path: '.eslintrc.json', type: 'modified' },
  ];
  console.log('Configuration:', await generator.generateCommitMessage(configChanges));

  console.log();
}

/**
 * Example 5: Mixed change types
 */
async function mixedChanges() {
  console.log('=== Example 5: Mixed Change Types ===\n');

  const generator = new AICommitMessageGenerator();

  const changes: FileChange[] = [
    { path: 'src/auth/login.ts', type: 'added' },
    { path: 'src/auth/logout.ts', type: 'modified' },
    { path: 'src/auth/old-auth.ts', type: 'deleted' },
    { path: 'src/auth/__tests__/auth.test.ts', type: 'added' },
  ];

  const message = await generator.generateCommitMessage(changes);
  console.log('Mixed changes:', message);
  console.log();
}

/**
 * Example 6: Error handling
 */
async function errorHandling() {
  console.log('=== Example 6: Error Handling ===\n');

  const generator = new AICommitMessageGenerator();

  try {
    // This should throw an error
    await generator.generateCommitMessage([]);
  } catch (error) {
    console.log('Caught expected error:', (error as Error).message);
  }

  console.log();
}

/**
 * Example 7: Custom AI service with fallback
 */
async function customAIServiceWithFallback() {
  console.log('=== Example 7: Custom AI Service with Fallback ===\n');

  // Mock AI service that fails
  const failingAIService = {
    generateCommitDescription: async () => {
      throw new Error('AI service unavailable');
    },
  };

  const generator = new AICommitMessageGenerator(failingAIService);

  const changes: FileChange[] = [
    { path: 'src/features/dashboard.ts', type: 'added' },
  ];

  // Should fallback to basic description
  const message = await generator.generateCommitMessage(changes);
  console.log('Message with fallback:', message);
  console.log();
}

/**
 * Example 8: Custom fallback template
 */
async function customFallbackTemplate() {
  console.log('=== Example 8: Custom Fallback Template ===\n');

  // Create generator with custom fallback template
  const customTemplate = 'update {fileCount} files in {scope}';
  const generator = new AICommitMessageGenerator(undefined, customTemplate);

  const changes: FileChange[] = [
    { path: 'src/auth/login.ts', type: 'modified' },
    { path: 'src/auth/register.ts', type: 'modified' },
  ];

  const message = await generator.generateCommitMessage(changes);
  console.log('Message with custom template:', message);
  console.log();
}

/**
 * Example 9: Fallback template with AI service failure
 */
async function fallbackTemplateWithAIFailure() {
  console.log('=== Example 9: Fallback Template with AI Failure ===\n');

  // Mock AI service that fails
  const failingAIService = {
    generateCommitDescription: async () => {
      throw new Error('AI service unavailable');
    },
  };

  // Create generator with both AI service and fallback template
  const customTemplate = 'automated update: {files}';
  const generator = new AICommitMessageGenerator(failingAIService, customTemplate);

  const changes: FileChange[] = [
    { path: 'src/utils/helper.ts', type: 'modified' },
    { path: 'src/utils/validator.ts', type: 'modified' },
  ];

  // Should use template when AI fails
  const message = await generator.generateCommitMessage(changes);
  console.log('Message with template fallback:', message);
  console.log();
}

/**
 * Run all examples
 */
async function runAllExamples() {
  try {
    await basicUsage();
    await usageWithAI();
    await detailedMessage();
    await differentFileTypes();
    await mixedChanges();
    await errorHandling();
    await customAIServiceWithFallback();
    await customFallbackTemplate();
    await fallbackTemplateWithAIFailure();

    console.log('✓ All examples completed successfully!');
  } catch (error) {
    console.error('Error running examples:', error);
    process.exit(1);
  }
}

// Run examples if this file is executed directly
if (require.main === module) {
  runAllExamples();
}

export {
  basicUsage,
  usageWithAI,
  detailedMessage,
  differentFileTypes,
  mixedChanges,
  errorHandling,
  customAIServiceWithFallback,
  customFallbackTemplate,
  fallbackTemplateWithAIFailure,
};
