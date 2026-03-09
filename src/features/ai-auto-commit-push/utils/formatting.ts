/**
 * Formatting utilities
 * 
 * **Validates: Requirements 3.1, 3.3**
 */

import { CommitMessage } from '../types';
import { VALIDATION_LIMITS } from '../constants';

/**
 * Format commit message in Conventional Commits format
 * 
 * @param message - Commit message structure
 * @returns Formatted commit message string
 */
export function formatConventionalCommit(message: CommitMessage): string {
  const { type, scope, description, body, breaking, issues } = message;
  
  // Build title line
  let title = type;
  if (scope) {
    title += `(${scope})`;
  }
  title += `: ${description}`;
  
  // Truncate title if too long
  if (title.length > VALIDATION_LIMITS.COMMIT_MESSAGE_MAX_LENGTH) {
    const maxDescLength = VALIDATION_LIMITS.COMMIT_MESSAGE_MAX_LENGTH - type.length - (scope ? scope.length + 3 : 0) - 2;
    const truncatedDesc = description.substring(0, maxDescLength - 3) + '...';
    title = type;
    if (scope) {
      title += `(${scope})`;
    }
    title += `: ${truncatedDesc}`;
  }
  
  // Build full message
  const parts = [title];
  
  if (body) {
    parts.push('');
    parts.push(body);
  }
  
  if (breaking) {
    parts.push('');
    parts.push(`BREAKING CHANGE: ${breaking}`);
  }
  
  if (issues && issues.length > 0) {
    parts.push('');
    parts.push(issues.map((issue) => `Closes #${issue}`).join('\n'));
  }
  
  return parts.join('\n');
}

/**
 * Parse commit message into structured format
 * 
 * @param message - Raw commit message string
 * @returns Parsed commit message structure or null if invalid
 */
export function parseConventionalCommit(message: string): CommitMessage | null {
  const lines = message.split('\n');
  const titleLine = lines[0];
  
  // Parse title line
  const titleMatch = titleLine.match(/^(feat|fix|docs|style|refactor|test|chore|perf|ci|build|revert)(\(([^)]+)\))?: (.+)$/);
  
  if (!titleMatch) {
    return null;
  }
  
  const [, type, , scope, description] = titleMatch;
  
  // Parse body and footer
  let body: string | undefined;
  let breaking: string | undefined;
  const issues: string[] = [];
  
  let currentSection: 'body' | 'footer' = 'body';
  const bodyLines: string[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    
    if (line.startsWith('BREAKING CHANGE:')) {
      breaking = line.substring('BREAKING CHANGE:'.length).trim();
      currentSection = 'footer';
    } else if (line.match(/^Closes #(\d+)$/)) {
      const issueMatch = line.match(/^Closes #(\d+)$/);
      if (issueMatch) {
        issues.push(issueMatch[1]);
      }
      currentSection = 'footer';
    } else if (currentSection === 'body' && line.trim()) {
      bodyLines.push(line);
    }
  }
  
  if (bodyLines.length > 0) {
    body = bodyLines.join('\n').trim();
  }
  
  return {
    type,
    scope,
    description,
    body,
    breaking,
    issues: issues.length > 0 ? issues : undefined,
  };
}

/**
 * Format file size in human-readable format
 * 
 * @param bytes - Size in bytes
 * @returns Formatted size string
 */
export function formatFileSize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unitIndex = 0;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  return `${size.toFixed(2)} ${units[unitIndex]}`;
}

/**
 * Format duration in human-readable format
 * 
 * @param milliseconds - Duration in milliseconds
 * @returns Formatted duration string
 */
export function formatDuration(milliseconds: number): string {
  if (milliseconds < 1000) {
    return `${milliseconds}ms`;
  }
  
  const seconds = Math.floor(milliseconds / 1000);
  if (seconds < 60) {
    return `${seconds}s`;
  }
  
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  if (minutes < 60) {
    return `${minutes}m ${remainingSeconds}s`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  return `${hours}h ${remainingMinutes}m`;
}

/**
 * Format timestamp in ISO format
 * 
 * @param date - Date to format
 * @returns ISO formatted string
 */
export function formatTimestamp(date: Date): string {
  return date.toISOString();
}

/**
 * Truncate text to maximum length
 * 
 * @param text - Text to truncate
 * @param maxLength - Maximum length
 * @param suffix - Suffix to add if truncated (default: '...')
 * @returns Truncated text
 */
export function truncateText(text: string, maxLength: number, suffix: string = '...'): string {
  if (text.length <= maxLength) {
    return text;
  }
  
  return text.substring(0, maxLength - suffix.length) + suffix;
}

/**
 * Format Git status summary
 * 
 * @param modified - Number of modified files
 * @param added - Number of added files
 * @param deleted - Number of deleted files
 * @returns Formatted summary string
 */
export function formatGitStatusSummary(modified: number, added: number, deleted: number): string {
  const parts: string[] = [];
  
  if (modified > 0) {
    parts.push(`${modified} modified`);
  }
  if (added > 0) {
    parts.push(`${added} added`);
  }
  if (deleted > 0) {
    parts.push(`${deleted} deleted`);
  }
  
  return parts.join(', ') || 'no changes';
}
