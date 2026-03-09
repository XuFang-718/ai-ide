/**
 * Sanitization utilities for security
 * 
 * **Validates: Requirements 10.2, 10.3, 10.4**
 */

import { DANGEROUS_CHARS } from '../constants';

/**
 * Sanitize commit message by removing dangerous characters
 * 
 * @param message - Commit message to sanitize
 * @returns Sanitized commit message
 */
export function sanitizeCommitMessage(message: string): string {
  let sanitized = message;
  
  // Remove dangerous characters
  for (const char of DANGEROUS_CHARS) {
    sanitized = sanitized.replace(new RegExp(char, 'g'), '');
  }
  
  // Trim whitespace
  sanitized = sanitized.trim();
  
  return sanitized;
}

/**
 * Sanitize file path to prevent path traversal attacks
 * 
 * @param path - File path to sanitize
 * @returns Sanitized file path
 */
export function sanitizeFilePath(path: string): string {
  // Normalize path separators first
  let sanitized = path.replace(/\\/g, '/');
  
  // Remove path traversal attempts
  sanitized = sanitized.replace(/\.\./g, '');
  
  // Remove leading slashes
  sanitized = sanitized.replace(/^\/+/, '');
  
  // Remove multiple consecutive slashes
  sanitized = sanitized.replace(/\/+/g, '/');
  
  return sanitized;
}

/**
 * Redact sensitive information from logs
 * 
 * @param text - Text to redact
 * @returns Redacted text
 */
export function redactSensitiveInfo(text: string): string {
  let redacted = text;
  
  // Redact GitHub tokens (ghp_, gho_, ghs_, ghu_)
  redacted = redacted.replace(/gh[pous]_[a-zA-Z0-9]{36}/g, 'ghp_***REDACTED***');
  
  // Redact generic tokens/keys
  redacted = redacted.replace(/[a-zA-Z0-9_-]{32,}/g, (match) => {
    // Only redact if it looks like a token (all alphanumeric)
    if (/^[a-zA-Z0-9_-]+$/.test(match)) {
      return '***REDACTED***';
    }
    return match;
  });
  
  // Redact passwords in URLs
  redacted = redacted.replace(/:\/\/[^:]+:([^@]+)@/g, '://***:***REDACTED***@');
  
  return redacted;
}

/**
 * Sanitize object for logging (remove sensitive fields)
 * 
 * @param obj - Object to sanitize
 * @returns Sanitized object
 */
export function sanitizeForLogging(obj: any): any {
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (typeof obj !== 'object') {
    return obj;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(sanitizeForLogging);
  }
  
  const sanitized: any = {};
  const sensitiveKeys = ['token', 'password', 'secret', 'key', 'apiKey', 'accessToken'];
  
  for (const [key, value] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase();
    
    if (sensitiveKeys.some((sensitive) => lowerKey.includes(sensitive))) {
      sanitized[key] = '***REDACTED***';
    } else if (typeof value === 'object') {
      sanitized[key] = sanitizeForLogging(value);
    } else {
      sanitized[key] = value;
    }
  }
  
  return sanitized;
}

/**
 * Escape shell arguments to prevent command injection
 * 
 * @param arg - Argument to escape
 * @returns Escaped argument
 */
export function escapeShellArg(arg: string): string {
  // Replace single quotes with '\''
  return `'${arg.replace(/'/g, "'\\''")}'`;
}

/**
 * Validate and sanitize URL
 * 
 * @param url - URL to sanitize
 * @returns Sanitized URL or null if invalid
 */
export function sanitizeUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    
    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }
    
    return parsed.toString();
  } catch {
    return null;
  }
}
