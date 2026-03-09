/**
 * AI Commit Message Generator
 * 
 * Generates commit messages following Conventional Commits specification
 * by analyzing file changes and using AI to create meaningful descriptions.
 * 
 * **Validates: Requirements 3.1, 3.2**
 */

import type { FileChange, CommitMessage } from '../types';
import { COMMIT_TYPES, CONVENTIONAL_COMMIT_PATTERN, VALIDATION_LIMITS } from '../constants';
import { validateCommitMessage } from '../utils/validation';
import { sanitizeCommitMessage } from '../utils/sanitization';

/**
 * AI service interface for generating commit descriptions
 */
interface AIService {
  generateCommitDescription(changes: FileChange[], type: string, scope?: string): Promise<string>;
}

/**
 * Change type analysis result
 */
interface ChangeTypeAnalysis {
  primaryType: typeof COMMIT_TYPES[number];
  scope?: string;
  confidence: number;
}

/**
 * AI Commit Message Generator
 * 
 * Analyzes file changes and generates commit messages following
 * Conventional Commits specification using AI assistance.
 */
export class AICommitMessageGenerator {
  private aiService?: AIService;
  private fallbackTemplate?: string;

  constructor(aiService?: AIService, fallbackTemplate?: string) {
    this.aiService = aiService;
    this.fallbackTemplate = fallbackTemplate;
  }

  /**
   * Generate commit message from file changes
   * 
   * **Validates: Requirements 3.1, 3.2**
   * 
   * @param changes - Array of file changes to analyze
   * @returns Promise resolving to formatted commit message
   * 
   * @example
   * ```typescript
   * const generator = new AICommitMessageGenerator(aiService);
   * const message = await generator.generateCommitMessage([
   *   { path: 'src/auth.ts', type: 'modified' },
   *   { path: 'tests/auth.test.ts', type: 'added' }
   * ]);
   * // Returns: "feat(auth): add user authentication"
   * ```
   */
  async generateCommitMessage(changes: FileChange[]): Promise<string> {
    // Precondition: changes array must not be empty
    if (!changes || changes.length === 0) {
      throw new Error('Changes array cannot be empty');
    }

    // Step 1: Analyze change types to determine primary type
    const analysis = this.analyzeChangeTypes(changes);

    // Step 2: Generate change summary
    const summary = this.generateChangeSummary(changes);

    // Step 3: Use AI to generate meaningful description
    // **Validates: Requirement 3.4** - Fallback mechanism when AI service unavailable
    let description: string;
    if (this.aiService) {
      try {
        description = await this.aiService.generateCommitDescription(
          changes,
          analysis.primaryType,
          analysis.scope
        );
      } catch (error) {
        // Fallback to template or basic description if AI fails
        description = this.generateFallbackDescription(changes, analysis);
      }
    } else {
      // No AI service provided, use fallback
      description = this.generateFallbackDescription(changes, analysis);
    }

    // Step 4: Format as Conventional Commits
    let commitMessage = this.formatConventionalCommit(
      analysis.primaryType,
      description,
      analysis.scope
    );

    // Step 5: Sanitize commit message to remove dangerous characters
    // **Validates: Requirement 10.4**
    commitMessage = sanitizeCommitMessage(commitMessage);

    // Step 6: Validate commit message format
    // **Validates: Requirements 3.3, 3.5**
    if (!this.isValidCommitMessage(commitMessage)) {
      throw new Error('Generated commit message does not meet format requirements');
    }

    return commitMessage;
  }

  /**
   * Analyze file changes to determine the primary commit type
   * 
   * **Validates: Requirement 3.2**
   * 
   * @param changes - Array of file changes
   * @returns Change type analysis result
   */
  private analyzeChangeTypes(changes: FileChange[]): ChangeTypeAnalysis {
    const typeScores = new Map<typeof COMMIT_TYPES[number], number>();
    let detectedScope: string | undefined;

    // Initialize scores
    COMMIT_TYPES.forEach(type => typeScores.set(type, 0));

    // Analyze each file change
    for (const change of changes) {
      const path = change.path.toLowerCase();
      const fileName = path.split('/').pop() || '';

      // Test files
      if (path.includes('test') || path.includes('spec') || fileName.endsWith('.test.ts') || fileName.endsWith('.spec.ts')) {
        typeScores.set('test', (typeScores.get('test') || 0) + 3);
      }

      // Documentation files
      if (path.includes('doc') || fileName.endsWith('.md') || fileName === 'readme') {
        typeScores.set('docs', (typeScores.get('docs') || 0) + 3);
      }

      // Configuration files
      if (path.includes('config') || fileName.includes('config') || 
          fileName.endsWith('.json') || fileName.endsWith('.yml') || 
          fileName.endsWith('.yaml') || fileName.startsWith('.')) {
        typeScores.set('chore', (typeScores.get('chore') || 0) + 2);
      }

      // Build/CI files
      if (path.includes('build') || path.includes('.github') || 
          path.includes('ci') || fileName.includes('webpack') || 
          fileName.includes('vite') || fileName.includes('rollup')) {
        typeScores.set('build', (typeScores.get('build') || 0) + 3);
      }

      // Style files
      if (fileName.endsWith('.css') || fileName.endsWith('.scss') || 
          fileName.endsWith('.less') || path.includes('style')) {
        typeScores.set('style', (typeScores.get('style') || 0) + 2);
      }

      // Source code files - analyze content hints
      if (fileName.endsWith('.ts') || fileName.endsWith('.js') || 
          fileName.endsWith('.tsx') || fileName.endsWith('.jsx')) {
        
        // Check for bug fix indicators
        if (change.summary?.toLowerCase().includes('fix') || 
            change.summary?.toLowerCase().includes('bug') ||
            change.summary?.toLowerCase().includes('error')) {
          typeScores.set('fix', (typeScores.get('fix') || 0) + 3);
        }
        
        // Check for refactor indicators
        if (change.summary?.toLowerCase().includes('refactor') || 
            change.summary?.toLowerCase().includes('restructure') ||
            change.summary?.toLowerCase().includes('reorganize')) {
          typeScores.set('refactor', (typeScores.get('refactor') || 0) + 3);
        }

        // New files suggest features
        if (change.type === 'added') {
          typeScores.set('feat', (typeScores.get('feat') || 0) + 2);
        }

        // Modified files could be features or fixes
        if (change.type === 'modified') {
          typeScores.set('feat', (typeScores.get('feat') || 0) + 1);
          typeScores.set('fix', (typeScores.get('fix') || 0) + 1);
        }
      }

      // Extract scope from path (first directory after src/)
      if (!detectedScope && path.includes('src/')) {
        const parts = path.split('src/')[1]?.split('/');
        if (parts && parts.length > 1) {
          detectedScope = parts[0];
        }
      }
    }

    // Find the type with highest score
    let primaryType: typeof COMMIT_TYPES[number] = 'chore';
    let maxScore = 0;

    typeScores.forEach((score, type) => {
      if (score > maxScore) {
        maxScore = score;
        primaryType = type;
      }
    });

    // If no clear winner, default based on change types
    if (maxScore === 0) {
      const hasNewFiles = changes.some(c => c.type === 'added');
      const hasDeletedFiles = changes.some(c => c.type === 'deleted');
      
      if (hasNewFiles) {
        primaryType = 'feat';
      } else if (hasDeletedFiles) {
        primaryType = 'refactor';
      } else {
        primaryType = 'chore';
      }
    }

    return {
      primaryType,
      scope: detectedScope,
      confidence: maxScore / changes.length,
    };
  }

  /**
   * Generate a summary of file changes
   * 
   * @param changes - Array of file changes
   * @returns Summary string
   */
  private generateChangeSummary(changes: FileChange[]): string {
    const summary: string[] = [];

    const added = changes.filter(c => c.type === 'added');
    const modified = changes.filter(c => c.type === 'modified');
    const deleted = changes.filter(c => c.type === 'deleted');
    const renamed = changes.filter(c => c.type === 'renamed');

    if (added.length > 0) {
      summary.push(`Added ${added.length} file(s): ${added.map(c => c.path).join(', ')}`);
    }
    if (modified.length > 0) {
      summary.push(`Modified ${modified.length} file(s): ${modified.map(c => c.path).join(', ')}`);
    }
    if (deleted.length > 0) {
      summary.push(`Deleted ${deleted.length} file(s): ${deleted.map(c => c.path).join(', ')}`);
    }
    if (renamed.length > 0) {
      summary.push(`Renamed ${renamed.length} file(s)`);
    }

    return summary.join('\n');
  }

  /**
   * Generate fallback description when AI service is unavailable
   * 
   * **Validates: Requirement 3.4**
   * 
   * Uses custom template if provided, otherwise generates basic description.
   * Ensures the fallback message conforms to Conventional Commits specification.
   * 
   * @param changes - Array of file changes
   * @param analysis - Change type analysis
   * @returns Fallback description string
   */
  private generateFallbackDescription(changes: FileChange[], analysis: ChangeTypeAnalysis): string {
    // If custom template is provided, use it
    if (this.fallbackTemplate) {
      return this.applyTemplate(this.fallbackTemplate, changes, analysis);
    }
    
    // Otherwise, generate basic description
    return this.generateBasicDescription(changes, analysis);
  }

  /**
   * Apply custom message template with variable substitution
   * 
   * **Validates: Requirement 3.4**
   * 
   * Supported template variables:
   * - {type}: Commit type (feat, fix, etc.)
   * - {scope}: Detected scope
   * - {fileCount}: Number of changed files
   * - {files}: Comma-separated list of file names (up to 3)
   * 
   * @param template - Custom message template
   * @param changes - Array of file changes
   * @param analysis - Change type analysis
   * @returns Description with variables substituted
   */
  private applyTemplate(template: string, changes: FileChange[], analysis: ChangeTypeAnalysis): string {
    const fileCount = changes.length;
    const fileNames = changes.slice(0, 3).map(c => {
      const fileName = c.path.split('/').pop() || c.path;
      return fileName;
    });
    
    let description = template
      .replace(/{type}/g, analysis.primaryType)
      .replace(/{scope}/g, analysis.scope || '')
      .replace(/{fileCount}/g, fileCount.toString())
      .replace(/{files}/g, fileNames.join(', '));
    
    // Clean up any double spaces or trailing/leading whitespace
    description = description.replace(/\s+/g, ' ').trim();
    
    return description;
  }

  /**
   * Generate basic description without AI
   * 
   * @param changes - Array of file changes
   * @param analysis - Change type analysis
   * @returns Basic description string
   */
  private generateBasicDescription(changes: FileChange[], analysis: ChangeTypeAnalysis): string {
    const fileCount = changes.length;
    const primaryFiles = changes.slice(0, 3).map(c => {
      const fileName = c.path.split('/').pop() || c.path;
      return fileName;
    });

    let description = '';

    switch (analysis.primaryType) {
      case 'feat':
        description = fileCount === 1 
          ? `add ${primaryFiles[0]}`
          : `add ${fileCount} new files`;
        break;
      case 'fix':
        description = fileCount === 1
          ? `fix issue in ${primaryFiles[0]}`
          : `fix issues in ${fileCount} files`;
        break;
      case 'docs':
        description = 'update documentation';
        break;
      case 'style':
        description = 'update styles';
        break;
      case 'refactor':
        description = fileCount === 1
          ? `refactor ${primaryFiles[0]}`
          : `refactor ${fileCount} files`;
        break;
      case 'test':
        description = 'add/update tests';
        break;
      case 'chore':
        description = 'update configuration';
        break;
      case 'perf':
        description = 'improve performance';
        break;
      case 'ci':
        description = 'update CI configuration';
        break;
      case 'build':
        description = 'update build configuration';
        break;
      case 'revert':
        description = 'revert previous changes';
        break;
      default:
        description = 'update files';
    }

    return description;
  }

  /**
   * Format commit message according to Conventional Commits specification
   * 
   * **Validates: Requirement 3.1**
   * 
   * @param type - Commit type
   * @param description - Commit description
   * @param scope - Optional scope
   * @returns Formatted commit message
   */
  private formatConventionalCommit(
    type: string,
    description: string,
    scope?: string
  ): string {
    // Ensure description starts with lowercase
    const normalizedDescription = description.charAt(0).toLowerCase() + description.slice(1);

    // Build commit message
    let message = type;
    if (scope) {
      message += `(${scope})`;
    }
    message += `: ${normalizedDescription}`;

    // Ensure message doesn't exceed max length
    if (message.length > VALIDATION_LIMITS.COMMIT_MESSAGE_MAX_LENGTH) {
      const maxDescLength = VALIDATION_LIMITS.COMMIT_MESSAGE_MAX_LENGTH - type.length - (scope ? scope.length + 3 : 0) - 2;
      const truncatedDesc = normalizedDescription.substring(0, maxDescLength - 3) + '...';
      message = type;
      if (scope) {
        message += `(${scope})`;
      }
      message += `: ${truncatedDesc}`;
    }

    return message;
  }

  /**
   * Validate commit message format
   * 
   * **Validates: Requirements 3.3, 3.5**
   * 
   * @param message - Commit message to validate
   * @returns True if valid, false otherwise
   */
  private isValidCommitMessage(message: string): boolean {
    return validateCommitMessage(message);
  }

  /**
   * Validate commit message format (public method)
   * 
   * **Validates: Requirements 3.3, 3.5**
   * 
   * @param message - Commit message to validate
   * @returns True if valid, false otherwise
   * 
   * @example
   * ```typescript
   * const generator = new AICommitMessageGenerator();
   * const isValid = generator.validateCommitMessage('feat: add new feature');
   * // Returns: true
   * ```
   */
  validateCommitMessage(message: string): boolean {
    return validateCommitMessage(message);
  }

  /**
   * Sanitize commit message by removing dangerous characters
   * 
   * **Validates: Requirement 10.4**
   * 
   * @param message - Commit message to sanitize
   * @returns Sanitized commit message
   * 
   * @example
   * ```typescript
   * const generator = new AICommitMessageGenerator();
   * const sanitized = generator.sanitizeCommitMessage('feat: add <script>alert("xss")</script>');
   * // Returns: "feat: add scriptalert(\"xss\")/script"
   * ```
   */
  sanitizeCommitMessage(message: string): string {
    return sanitizeCommitMessage(message);
  }

  /**
   * Generate detailed commit message with body
   * 
   * @param changes - Array of file changes
   * @returns Promise resolving to detailed commit message
   */
  async generateDetailedCommitMessage(changes: FileChange[]): Promise<CommitMessage> {
    const message = await this.generateCommitMessage(changes);
    const [header, ...bodyParts] = message.split('\n');
    
    // Parse header
    const match = header.match(/^(\w+)(?:\(([^)]+)\))?: (.+)$/);
    if (!match) {
      throw new Error('Invalid commit message format');
    }

    const [, type, scope, description] = match;

    return {
      type,
      scope,
      description,
      body: bodyParts.join('\n') || undefined,
    };
  }
}
