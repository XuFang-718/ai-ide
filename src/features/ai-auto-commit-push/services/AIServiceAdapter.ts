/**
 * AI Service Adapter
 * 
 * Adapts the existing AI service to work with the AICommitMessageGenerator
 */

import type { FileChange } from '../types';

/**
 * AI Service Adapter for commit message generation
 * 
 * This adapter integrates with the existing AI service to generate
 * meaningful commit message descriptions based on file changes.
 */
export class AIServiceAdapter {
  /**
   * Generate commit message description using AI
   * 
   * @param changes - Array of file changes
   * @param type - Commit type (feat, fix, etc.)
   * @param scope - Optional scope
   * @returns Promise resolving to commit description
   */
  async generateCommitDescription(
    changes: FileChange[],
    type: string,
    scope?: string
  ): Promise<string> {
    // Build context for AI
    const context = this.buildContext(changes, type, scope);
    
    // In a real implementation, this would call the actual AI service
    // For now, we'll use a simple heuristic-based approach
    
    // TODO: Integrate with actual AI service when available
    // const aiService = await import('../../../services/aiService');
    // const response = await aiService.chatWithAI(prompt, context);
    
    return this.generateHeuristicDescription(changes, type, scope);
  }

  /**
   * Build context for AI service
   * 
   * @param changes - Array of file changes
   * @param type - Commit type
   * @param scope - Optional scope
   * @returns Context object
   */
  private buildContext(changes: FileChange[], type: string, scope?: string): any {
    return {
      changes: changes.map(c => ({
        path: c.path,
        type: c.type,
        summary: c.summary,
        additions: c.additions,
        deletions: c.deletions,
      })),
      commitType: type,
      scope,
      fileCount: changes.length,
    };
  }

  /**
   * Generate description using heuristics (fallback when AI is not available)
   * 
   * @param changes - Array of file changes
   * @param type - Commit type
   * @param scope - Optional scope
   * @returns Generated description
   */
  private generateHeuristicDescription(
    changes: FileChange[],
    type: string,
    scope?: string
  ): string {
    const fileCount = changes.length;
    
    // Get primary files (up to 2)
    const primaryFiles = changes.slice(0, 2).map(c => {
      const parts = c.path.split('/');
      return parts[parts.length - 1].replace(/\.(ts|js|tsx|jsx|css|md)$/, '');
    });

    // Generate description based on type and files
    let description = '';

    switch (type) {
      case 'feat':
        if (fileCount === 1) {
          description = `implement ${primaryFiles[0]} functionality`;
        } else if (fileCount === 2) {
          description = `implement ${primaryFiles[0]} and ${primaryFiles[1]}`;
        } else {
          description = `implement ${primaryFiles[0]} and ${fileCount - 1} other features`;
        }
        break;

      case 'fix':
        if (fileCount === 1) {
          description = `resolve issue in ${primaryFiles[0]}`;
        } else {
          description = `resolve issues in ${fileCount} files`;
        }
        break;

      case 'docs':
        if (changes.some(c => c.path.toLowerCase().includes('readme'))) {
          description = 'update README documentation';
        } else {
          description = 'update documentation';
        }
        break;

      case 'style':
        description = 'improve code formatting and style';
        break;

      case 'refactor':
        if (fileCount === 1) {
          description = `restructure ${primaryFiles[0]}`;
        } else {
          description = `restructure ${fileCount} files for better maintainability`;
        }
        break;

      case 'test':
        if (fileCount === 1) {
          description = `add tests for ${primaryFiles[0]}`;
        } else {
          description = `add tests for ${fileCount} components`;
        }
        break;

      case 'chore':
        if (changes.some(c => c.path.includes('package.json'))) {
          description = 'update dependencies';
        } else if (changes.some(c => c.path.includes('config'))) {
          description = 'update configuration';
        } else {
          description = 'update project files';
        }
        break;

      case 'perf':
        description = `optimize ${primaryFiles[0] || 'performance'}`;
        break;

      case 'ci':
        description = 'update CI/CD pipeline';
        break;

      case 'build':
        description = 'update build configuration';
        break;

      case 'revert':
        description = 'revert previous changes';
        break;

      default:
        description = `update ${fileCount} file${fileCount > 1 ? 's' : ''}`;
    }

    return description;
  }
}
