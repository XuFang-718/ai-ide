/**
 * Push Confirmation Dialog Interface
 * 
 * Provides type-safe interfaces for user confirmation before pushing to GitHub.
 * This module defines data structures and methods for displaying file changes,
 * commit message preview, and handling user confirmation/cancellation.
 * 
 * **Validates: Requirements 6.4, 12.5**
 */

import { FileChange } from '../types';

/**
 * Confirmation dialog data structure
 * 
 * Contains all information needed to display a confirmation dialog
 * before pushing changes to GitHub.
 */
export interface PushConfirmationData {
  /** Target repository (owner/repo format) */
  repository: string;
  
  /** Target branch name */
  branch: string;
  
  /** Commit message to be used */
  commitMessage: string;
  
  /** List of files to be pushed */
  files: string[];
  
  /** Optional: Detailed file changes with types */
  fileChanges?: FileChange[];
  
  /** Optional: Commit hash (if already committed locally) */
  commitHash?: string;
  
  /** Optional: Remote URL */
  remoteUrl?: string;
}

/**
 * File change summary for display
 * 
 * Simplified structure optimized for UI rendering
 */
export interface FileChangeSummary {
  /** File path */
  path: string;
  
  /** Change type */
  type: 'added' | 'modified' | 'deleted' | 'renamed';
  
  /** Optional: Number of additions */
  additions?: number;
  
  /** Optional: Number of deletions */
  deletions?: number;
  
  /** Optional: Old path (for renamed files) */
  oldPath?: string;
}

/**
 * Confirmation dialog result
 */
export interface ConfirmationResult {
  /** Whether user confirmed the action */
  confirmed: boolean;
  
  /** Optional: Reason for cancellation */
  cancelReason?: string;
  
  /** Timestamp of user decision */
  timestamp: Date;
}

/**
 * Dialog display options
 */
export interface DialogDisplayOptions {
  /** Show detailed file changes (additions/deletions) */
  showDetailedChanges?: boolean;
  
  /** Show commit message preview */
  showCommitMessage?: boolean;
  
  /** Show repository and branch information */
  showRepositoryInfo?: boolean;
  
  /** Maximum number of files to display before truncating */
  maxFilesToDisplay?: number;
  
  /** Enable cancel button */
  allowCancel?: boolean;
  
  /** Dialog title */
  title?: string;
  
  /** Confirm button text */
  confirmButtonText?: string;
  
  /** Cancel button text */
  cancelButtonText?: string;
}

/**
 * Push Confirmation Dialog Interface
 * 
 * Provides methods for UI components to display confirmation dialogs
 * and handle user responses.
 */
export class PushConfirmationDialog {
  private defaultOptions: DialogDisplayOptions = {
    showDetailedChanges: true,
    showCommitMessage: true,
    showRepositoryInfo: true,
    maxFilesToDisplay: 50,
    allowCancel: true,
    title: 'Confirm Push to GitHub',
    confirmButtonText: 'Push',
    cancelButtonText: 'Cancel',
  };
  
  /**
   * Format confirmation data for display
   * 
   * Converts raw confirmation data into a user-friendly format
   * suitable for rendering in UI components.
   * 
   * @param data - Raw confirmation data
   * @param options - Display options
   * @returns Formatted data ready for display
   */
  formatForDisplay(
    data: PushConfirmationData,
    options?: Partial<DialogDisplayOptions>
  ): FormattedConfirmationData {
    const displayOptions = { ...this.defaultOptions, ...options };
    
    // Format file changes
    const fileChanges = this.formatFileChanges(
      data.files,
      data.fileChanges,
      displayOptions.maxFilesToDisplay
    );
    
    // Calculate statistics
    const stats = this.calculateChangeStatistics(fileChanges);
    
    // Format commit message
    const formattedMessage = this.formatCommitMessage(data.commitMessage);
    
    return {
      title: displayOptions.title!,
      repository: data.repository,
      branch: data.branch,
      commitMessage: formattedMessage,
      fileChanges,
      statistics: stats,
      commitHash: data.commitHash,
      remoteUrl: data.remoteUrl,
      displayOptions,
    };
  }
  
  /**
   * Create confirmation prompt message
   * 
   * Generates a text-based confirmation message for console/CLI interfaces.
   * 
   * @param data - Confirmation data
   * @returns Formatted confirmation message
   */
  createPromptMessage(data: PushConfirmationData): string {
    const lines: string[] = [];
    
    lines.push('═══════════════════════════════════════════════════════');
    lines.push('  Confirm Push to GitHub');
    lines.push('═══════════════════════════════════════════════════════');
    lines.push('');
    lines.push(`Repository: ${data.repository}`);
    lines.push(`Branch:     ${data.branch}`);
    
    if (data.commitHash) {
      lines.push(`Commit:     ${data.commitHash.substring(0, 7)}`);
    }
    
    lines.push('');
    lines.push('Commit Message:');
    lines.push('───────────────────────────────────────────────────────');
    lines.push(data.commitMessage);
    lines.push('───────────────────────────────────────────────────────');
    lines.push('');
    
    // File changes summary
    const stats = this.calculateFileStatistics(data.files, data.fileChanges);
    lines.push('Files to be pushed:');
    lines.push(`  ${stats.total} file(s) changed`);
    
    if (stats.added > 0) {
      lines.push(`  ${stats.added} added`);
    }
    if (stats.modified > 0) {
      lines.push(`  ${stats.modified} modified`);
    }
    if (stats.deleted > 0) {
      lines.push(`  ${stats.deleted} deleted`);
    }
    
    lines.push('');
    
    // List files (truncate if too many)
    const maxFiles = 20;
    const filesToShow = data.files.slice(0, maxFiles);
    
    for (const file of filesToShow) {
      const changeType = this.getFileChangeType(file, data.fileChanges);
      const icon = this.getChangeIcon(changeType);
      lines.push(`  ${icon} ${file}`);
    }
    
    if (data.files.length > maxFiles) {
      lines.push(`  ... and ${data.files.length - maxFiles} more file(s)`);
    }
    
    lines.push('');
    lines.push('═══════════════════════════════════════════════════════');
    lines.push('Do you want to proceed with this push?');
    lines.push('═══════════════════════════════════════════════════════');
    
    return lines.join('\n');
  }
  
  /**
   * Validate confirmation data
   * 
   * Ensures all required data is present and valid.
   * 
   * @param data - Confirmation data to validate
   * @returns Validation result with any errors
   */
  validateConfirmationData(data: PushConfirmationData): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];
    
    if (!data.repository || data.repository.trim() === '') {
      errors.push('Repository is required');
    }
    
    if (!data.branch || data.branch.trim() === '') {
      errors.push('Branch is required');
    }
    
    if (!data.commitMessage || data.commitMessage.trim() === '') {
      errors.push('Commit message is required');
    }
    
    if (!data.files || data.files.length === 0) {
      errors.push('At least one file must be included');
    }
    
    // Validate repository format (owner/repo)
    if (data.repository && !data.repository.includes('/')) {
      errors.push('Repository must be in "owner/repo" format');
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }
  
  /**
   * Create confirmation result
   * 
   * Helper method to create a standardized confirmation result.
   * 
   * @param confirmed - Whether user confirmed
   * @param cancelReason - Optional reason for cancellation
   * @returns Confirmation result object
   */
  createResult(
    confirmed: boolean,
    cancelReason?: string
  ): ConfirmationResult {
    return {
      confirmed,
      cancelReason,
      timestamp: new Date(),
    };
  }
  
  /**
   * Format file changes for display
   */
  private formatFileChanges(
    files: string[],
    fileChanges?: FileChange[],
    maxFiles?: number
  ): FileChangeSummary[] {
    const summaries: FileChangeSummary[] = [];
    const limit = maxFiles || files.length;
    
    for (let i = 0; i < Math.min(files.length, limit); i++) {
      const file = files[i];
      const change = fileChanges?.find(fc => fc.path === file);
      
      summaries.push({
        path: file,
        type: change?.type || 'modified',
        additions: change?.additions,
        deletions: change?.deletions,
        oldPath: change?.oldPath,
      });
    }
    
    return summaries;
  }
  
  /**
   * Calculate change statistics
   */
  private calculateChangeStatistics(changes: FileChangeSummary[]): ChangeStatistics {
    const stats: ChangeStatistics = {
      total: changes.length,
      added: 0,
      modified: 0,
      deleted: 0,
      renamed: 0,
      totalAdditions: 0,
      totalDeletions: 0,
    };
    
    for (const change of changes) {
      switch (change.type) {
        case 'added':
          stats.added++;
          break;
        case 'modified':
          stats.modified++;
          break;
        case 'deleted':
          stats.deleted++;
          break;
        case 'renamed':
          stats.renamed++;
          break;
      }
      
      if (change.additions !== undefined) {
        stats.totalAdditions += change.additions;
      }
      if (change.deletions !== undefined) {
        stats.totalDeletions += change.deletions;
      }
    }
    
    return stats;
  }
  
  /**
   * Calculate file statistics from file list
   */
  private calculateFileStatistics(
    files: string[],
    fileChanges?: FileChange[]
  ): { total: number; added: number; modified: number; deleted: number } {
    const stats = { total: files.length, added: 0, modified: 0, deleted: 0 };
    
    if (!fileChanges) {
      return stats;
    }
    
    for (const file of files) {
      const change = fileChanges.find(fc => fc.path === file);
      if (change) {
        switch (change.type) {
          case 'added':
            stats.added++;
            break;
          case 'modified':
            stats.modified++;
            break;
          case 'deleted':
            stats.deleted++;
            break;
        }
      }
    }
    
    return stats;
  }
  
  /**
   * Get file change type
   */
  private getFileChangeType(
    file: string,
    fileChanges?: FileChange[]
  ): 'added' | 'modified' | 'deleted' | 'renamed' {
    if (!fileChanges) {
      return 'modified';
    }
    
    const change = fileChanges.find(fc => fc.path === file);
    return change?.type || 'modified';
  }
  
  /**
   * Get icon for change type
   */
  private getChangeIcon(type: 'added' | 'modified' | 'deleted' | 'renamed'): string {
    const icons = {
      added: '+',
      modified: '~',
      deleted: '-',
      renamed: '→',
    };
    
    return icons[type];
  }
  
  /**
   * Format commit message for display
   */
  private formatCommitMessage(message: string): string {
    // Ensure message is properly formatted
    return message.trim();
  }
}

/**
 * Formatted confirmation data ready for display
 */
export interface FormattedConfirmationData {
  /** Dialog title */
  title: string;
  
  /** Repository name */
  repository: string;
  
  /** Branch name */
  branch: string;
  
  /** Formatted commit message */
  commitMessage: string;
  
  /** File changes with summaries */
  fileChanges: FileChangeSummary[];
  
  /** Change statistics */
  statistics: ChangeStatistics;
  
  /** Optional: Commit hash */
  commitHash?: string;
  
  /** Optional: Remote URL */
  remoteUrl?: string;
  
  /** Display options used */
  displayOptions: DialogDisplayOptions;
}

/**
 * Change statistics
 */
export interface ChangeStatistics {
  /** Total number of files */
  total: number;
  
  /** Number of added files */
  added: number;
  
  /** Number of modified files */
  modified: number;
  
  /** Number of deleted files */
  deleted: number;
  
  /** Number of renamed files */
  renamed: number;
  
  /** Total line additions */
  totalAdditions: number;
  
  /** Total line deletions */
  totalDeletions: number;
}
