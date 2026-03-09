/**
 * Unit tests for AICommitMessageGenerator
 * 
 * **Validates: Requirements 3.1, 3.2, 3.3**
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import { AICommitMessageGenerator } from '../core/AICommitMessageGenerator';
import type { FileChange } from '../types';

describe('AICommitMessageGenerator', () => {
  let generator: AICommitMessageGenerator;

  beforeEach(() => {
    generator = new AICommitMessageGenerator();
  });

  describe('generateCommitMessage', () => {
    it('should generate commit message for new feature files', async () => {
      const changes: FileChange[] = [
        { path: 'src/auth/login.ts', type: 'added' },
        { path: 'src/auth/register.ts', type: 'added' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toMatch(/^feat\(auth\): /);
      expect(message.length).toBeLessThanOrEqual(72);
    });

    it('should generate commit message for bug fixes', async () => {
      const changes: FileChange[] = [
        { 
          path: 'src/utils/validation.ts', 
          type: 'modified',
          summary: 'fix validation error'
        },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toMatch(/^fix/);
      expect(message.length).toBeLessThanOrEqual(72);
    });

    it('should generate commit message for documentation', async () => {
      const changes: FileChange[] = [
        { path: 'README.md', type: 'modified' },
        { path: 'docs/api.md', type: 'added' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toMatch(/^docs: /);
      expect(message.length).toBeLessThanOrEqual(72);
    });

    it('should generate commit message for tests', async () => {
      const changes: FileChange[] = [
        { path: 'src/auth/__tests__/login.test.ts', type: 'added' },
        { path: 'src/auth/__tests__/register.test.ts', type: 'added' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toMatch(/^test/);
      expect(message.length).toBeLessThanOrEqual(72);
    });

    it('should generate commit message for style changes', async () => {
      const changes: FileChange[] = [
        { path: 'src/styles/main.css', type: 'modified' },
        { path: 'src/styles/theme.scss', type: 'modified' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toMatch(/^style/);
      expect(message.length).toBeLessThanOrEqual(72);
    });

    it('should generate commit message for refactoring', async () => {
      const changes: FileChange[] = [
        { 
          path: 'src/components/Button.tsx', 
          type: 'modified',
          summary: 'refactor component structure'
        },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toMatch(/^refactor/);
      expect(message.length).toBeLessThanOrEqual(72);
    });

    it('should generate commit message for chore tasks', async () => {
      const changes: FileChange[] = [
        { path: 'package.json', type: 'modified' },
        { path: '.eslintrc.json', type: 'modified' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toMatch(/^chore/);
      expect(message.length).toBeLessThanOrEqual(72);
    });

    it('should generate commit message for build changes', async () => {
      const changes: FileChange[] = [
        { path: 'vite.config.ts', type: 'modified' },
        { path: 'webpack.config.js', type: 'modified' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toMatch(/^build/);
      expect(message.length).toBeLessThanOrEqual(72);
    });

    it('should extract scope from file path', async () => {
      const changes: FileChange[] = [
        { path: 'src/authentication/login.ts', type: 'added' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toMatch(/\(authentication\)/);
    });

    it('should handle multiple file types and choose primary type', async () => {
      const changes: FileChange[] = [
        { path: 'src/auth/login.ts', type: 'added' },
        { path: 'src/auth/login.test.ts', type: 'added' },
        { path: 'README.md', type: 'modified' },
      ];

      const message = await generator.generateCommitMessage(changes);

      // Should detect a valid commit type (feat or test are both reasonable)
      expect(message).toMatch(/^(feat|test)/);
    });

    it('should throw error for empty changes array', async () => {
      await expect(generator.generateCommitMessage([])).rejects.toThrow(
        'Changes array cannot be empty'
      );
    });

    it('should generate valid Conventional Commits format', async () => {
      const changes: FileChange[] = [
        { path: 'src/utils/helper.ts', type: 'added' },
      ];

      const message = await generator.generateCommitMessage(changes);

      // Should match pattern: type(scope): description
      expect(message).toMatch(/^(feat|fix|docs|style|refactor|test|chore|perf|ci|build|revert)(\(.+\))?: .+$/);
    });

    it('should truncate long descriptions to fit 72 character limit', async () => {
      // Create a scenario that will actually produce a long message
      const changes: FileChange[] = [
        { 
          path: 'src/authentication/VeryLongComponentNameThatWillDefinitelyExceedTheMaximumAllowedLength.ts', 
          type: 'added' 
        },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message.length).toBeLessThanOrEqual(72);
      // If truncated, should end with ellipsis
      if (message.length === 72) {
        expect(message).toMatch(/\.\.\.$/);
      }
    });

    it('should handle deleted files', async () => {
      const changes: FileChange[] = [
        { path: 'src/deprecated/old-feature.ts', type: 'deleted' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toMatch(/^refactor/);
      expect(message.length).toBeLessThanOrEqual(72);
    });

    it('should handle renamed files', async () => {
      const changes: FileChange[] = [
        { 
          path: 'src/auth/authentication.ts', 
          type: 'renamed',
          oldPath: 'src/auth/auth.ts'
        },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toBeDefined();
      expect(message.length).toBeLessThanOrEqual(72);
    });

    it('should handle mixed change types', async () => {
      const changes: FileChange[] = [
        { path: 'src/auth/login.ts', type: 'added' },
        { path: 'src/auth/logout.ts', type: 'modified' },
        { path: 'src/auth/old-auth.ts', type: 'deleted' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toBeDefined();
      expect(message.length).toBeLessThanOrEqual(72);
      expect(message).toMatch(/^(feat|fix|docs|style|refactor|test|chore)/);
    });
  });

  describe('generateDetailedCommitMessage', () => {
    it('should generate detailed commit message with parsed components', async () => {
      const changes: FileChange[] = [
        { path: 'src/auth/login.ts', type: 'added' },
      ];

      const detailed = await generator.generateDetailedCommitMessage(changes);

      expect(detailed.type).toBe('feat');
      expect(detailed.scope).toBe('auth');
      expect(detailed.description).toBeDefined();
      expect(detailed.description.length).toBeGreaterThan(0);
    });

    it('should handle commit message without scope', async () => {
      const changes: FileChange[] = [
        { path: 'README.md', type: 'modified' },
      ];

      const detailed = await generator.generateDetailedCommitMessage(changes);

      expect(detailed.type).toBe('docs');
      expect(detailed.scope).toBeUndefined();
      expect(detailed.description).toBeDefined();
    });
  });

  describe('AI service integration', () => {
    it('should use AI service when provided', async () => {
      const mockAIService = {
        generateCommitDescription: jest.fn().mockResolvedValue('implement user authentication'),
      };

      const generatorWithAI = new AICommitMessageGenerator(mockAIService);
      const changes: FileChange[] = [
        { path: 'src/auth/login.ts', type: 'added' },
      ];

      const message = await generatorWithAI.generateCommitMessage(changes);

      expect(mockAIService.generateCommitDescription).toHaveBeenCalledWith(
        changes,
        'feat',
        'auth'
      );
      expect(message).toContain('implement user authentication');
    });

    it('should fallback to basic description when AI service fails', async () => {
      const mockAIService = {
        generateCommitDescription: jest.fn().mockRejectedValue(new Error('AI service unavailable')),
      };

      const generatorWithAI = new AICommitMessageGenerator(mockAIService);
      const changes: FileChange[] = [
        { path: 'src/auth/login.ts', type: 'added' },
      ];

      const message = await generatorWithAI.generateCommitMessage(changes);

      expect(message).toBeDefined();
      expect(message).toMatch(/^feat\(auth\): /);
      expect(message.length).toBeLessThanOrEqual(72);
    });
  });

  describe('fallback mechanism', () => {
    it('should use custom template when AI service is unavailable', async () => {
      const customTemplate = 'update {fileCount} files';
      const generator = new AICommitMessageGenerator(undefined, customTemplate);
      
      const changes: FileChange[] = [
        { path: 'src/auth/login.ts', type: 'added' },
        { path: 'src/auth/register.ts', type: 'added' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toContain('update 2 files');
      expect(message).toMatch(/^feat\(auth\): /);
    });

    it('should substitute template variables correctly', async () => {
      const customTemplate = 'modify {files}';
      const generator = new AICommitMessageGenerator(undefined, customTemplate);
      
      const changes: FileChange[] = [
        { path: 'src/utils/helper.ts', type: 'modified' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toContain('modify helper.ts');
    });

    it('should handle multiple file names in template', async () => {
      const customTemplate = 'update {files}';
      const generator = new AICommitMessageGenerator(undefined, customTemplate);
      
      const changes: FileChange[] = [
        { path: 'src/auth/login.ts', type: 'modified' },
        { path: 'src/auth/register.ts', type: 'modified' },
        { path: 'src/auth/logout.ts', type: 'modified' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toContain('login.ts, register.ts, logout.ts');
    });

    it('should use template when AI service fails', async () => {
      const mockAIService = {
        generateCommitDescription: jest.fn().mockRejectedValue(new Error('AI unavailable')),
      };
      const customTemplate = 'automated update of {fileCount} files';
      const generator = new AICommitMessageGenerator(mockAIService, customTemplate);
      
      const changes: FileChange[] = [
        { path: 'src/feature.ts', type: 'added' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toContain('automated update of 1 files');
      expect(generator.validateCommitMessage(message)).toBe(true);
    });

    it('should fallback to basic description when no template provided', async () => {
      const generator = new AICommitMessageGenerator();
      
      const changes: FileChange[] = [
        { path: 'src/auth/login.ts', type: 'added' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toBeDefined();
      expect(message).toMatch(/^feat\(auth\): /);
      expect(message).toContain('add');
    });

    it('should ensure fallback messages conform to Conventional Commits', async () => {
      const customTemplate = 'update configuration files';
      const generator = new AICommitMessageGenerator(undefined, customTemplate);
      
      const changes: FileChange[] = [
        { path: 'package.json', type: 'modified' },
      ];

      const message = await generator.generateCommitMessage(changes);

      // Should follow Conventional Commits format
      expect(message).toMatch(/^(feat|fix|docs|style|refactor|test|chore|perf|ci|build|revert)(\(.+\))?: .+$/);
      expect(generator.validateCommitMessage(message)).toBe(true);
    });

    it('should handle template with type variable', async () => {
      const customTemplate = '{type} changes applied';
      const generator = new AICommitMessageGenerator(undefined, customTemplate);
      
      const changes: FileChange[] = [
        { path: 'README.md', type: 'modified' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toContain('docs changes applied');
    });

    it('should handle template with scope variable', async () => {
      const customTemplate = 'update {scope} module';
      const generator = new AICommitMessageGenerator(undefined, customTemplate);
      
      const changes: FileChange[] = [
        { path: 'src/authentication/login.ts', type: 'modified' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toContain('update authentication module');
    });

    it('should handle template with missing scope gracefully', async () => {
      const customTemplate = 'update {scope} files';
      const generator = new AICommitMessageGenerator(undefined, customTemplate);
      
      const changes: FileChange[] = [
        { path: 'README.md', type: 'modified' },
      ];

      const message = await generator.generateCommitMessage(changes);

      // Should replace {scope} with empty string and clean up extra spaces
      expect(message).toContain('update files');
      expect(generator.validateCommitMessage(message)).toBe(true);
    });

    it('should truncate long template messages to fit 72 character limit', async () => {
      const longTemplate = 'this is a very long commit message template that will definitely exceed the maximum allowed length of 72 characters';
      const generator = new AICommitMessageGenerator(undefined, longTemplate);
      
      const changes: FileChange[] = [
        { path: 'src/feature.ts', type: 'added' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message.length).toBeLessThanOrEqual(72);
      expect(generator.validateCommitMessage(message)).toBe(true);
    });

    it('should provide default message when both AI and template unavailable', async () => {
      const generator = new AICommitMessageGenerator();
      
      const changes: FileChange[] = [
        { path: 'src/utils/helper.ts', type: 'modified' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toBeDefined();
      expect(message.length).toBeGreaterThan(0);
      expect(generator.validateCommitMessage(message)).toBe(true);
    });
  });

  describe('edge cases', () => {
    it('should handle files without extensions', async () => {
      const changes: FileChange[] = [
        { path: 'Dockerfile', type: 'added' },
        { path: 'Makefile', type: 'modified' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toBeDefined();
      expect(message.length).toBeLessThanOrEqual(72);
    });

    it('should handle deeply nested paths', async () => {
      const changes: FileChange[] = [
        { path: 'src/features/auth/components/login/form/validation/rules.ts', type: 'added' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toBeDefined();
      expect(message).toMatch(/\(features\)/); // Should extract first directory after src/
    });

    it('should handle files in root directory', async () => {
      const changes: FileChange[] = [
        { path: 'index.ts', type: 'modified' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toBeDefined();
      expect(message.length).toBeLessThanOrEqual(72);
    });

    it('should handle single character file names', async () => {
      const changes: FileChange[] = [
        { path: 'src/a.ts', type: 'added' },
      ];

      const message = await generator.generateCommitMessage(changes);

      expect(message).toBeDefined();
      expect(message.length).toBeLessThanOrEqual(72);
    });
  });

  describe('validation and sanitization', () => {
    it('should validate correct commit messages', () => {
      expect(generator.validateCommitMessage('feat: add new feature')).toBe(true);
      expect(generator.validateCommitMessage('fix(auth): resolve login bug')).toBe(true);
      expect(generator.validateCommitMessage('docs: update readme')).toBe(true);
    });

    it('should reject invalid commit messages', () => {
      expect(generator.validateCommitMessage('')).toBe(false);
      expect(generator.validateCommitMessage('invalid message')).toBe(false);
      expect(generator.validateCommitMessage('feat:')).toBe(false);
    });

    it('should reject commit messages exceeding 72 characters', () => {
      const longMessage = 'feat: ' + 'a'.repeat(100);
      expect(generator.validateCommitMessage(longMessage)).toBe(false);
    });

    it('should sanitize dangerous characters from commit messages', () => {
      const dangerous = 'feat: add <script>alert("xss")</script>';
      const sanitized = generator.sanitizeCommitMessage(dangerous);
      
      expect(sanitized).not.toContain('<');
      expect(sanitized).not.toContain('>');
      expect(sanitized).toContain('scriptalert');
    });

    it('should remove null bytes from commit messages', () => {
      const withNullByte = 'feat: add feature\x00malicious';
      const sanitized = generator.sanitizeCommitMessage(withNullByte);
      
      expect(sanitized).not.toContain('\x00');
      expect(sanitized).toBe('feat: add featuremalicious');
    });

    it('should trim whitespace from commit messages', () => {
      const withWhitespace = '  feat: add feature  ';
      const sanitized = generator.sanitizeCommitMessage(withWhitespace);
      
      expect(sanitized).toBe('feat: add feature');
    });

    it('should sanitize generated commit messages automatically', async () => {
      // Mock AI service that returns dangerous content
      const dangerousAI = {
        generateCommitDescription: async () => 'add <script>alert("xss")</script> feature',
      };

      const generatorWithDangerousAI = new AICommitMessageGenerator(dangerousAI);
      const changes: FileChange[] = [
        { path: 'src/feature.ts', type: 'added' },
      ];

      const message = await generatorWithDangerousAI.generateCommitMessage(changes);

      // Should be sanitized automatically
      expect(message).not.toContain('<');
      expect(message).not.toContain('>');
      expect(generator.validateCommitMessage(message)).toBe(true);
    });

    it('should ensure generated messages meet length requirements', async () => {
      const changes: FileChange[] = [
        { path: 'src/feature.ts', type: 'added' },
      ];

      const message = await generator.generateCommitMessage(changes);

      // Requirement 3.3: Title line must not exceed 72 characters
      expect(message.length).toBeLessThanOrEqual(72);
      expect(generator.validateCommitMessage(message)).toBe(true);
    });

    it('should ensure generated messages follow Conventional Commits format', async () => {
      const changes: FileChange[] = [
        { path: 'src/auth/login.ts', type: 'added' },
      ];

      const message = await generator.generateCommitMessage(changes);

      // Requirement 3.5: Must follow Conventional Commits format
      expect(message).toMatch(/^(feat|fix|docs|style|refactor|test|chore|perf|ci|build|revert)(\(.+\))?: .+$/);
      expect(generator.validateCommitMessage(message)).toBe(true);
    });
  });
});
