/**
 * Parallel execution utilities for performance optimization
 * 
 * **Validates: Requirements 11.1, 11.4**
 * 
 * This module provides utilities for parallel execution of independent operations
 * to improve workflow performance.
 */

import { promises as fs } from 'fs';
import * as path from 'path';

/**
 * Read multiple files in parallel
 * 
 * **Performance Optimization**: Uses Promise.all for concurrent file I/O
 * **Validates: Requirement 11.4**
 * 
 * @param filePaths - Array of file paths to read
 * @param encoding - File encoding (default: 'utf-8')
 * @returns Promise resolving to array of file contents
 * 
 * @example
 * ```typescript
 * const contents = await readFilesParallel(['file1.txt', 'file2.txt']);
 * ```
 */
export async function readFilesParallel(
  filePaths: string[],
  encoding: BufferEncoding = 'utf-8'
): Promise<Array<{ path: string; content: string }>> {
  // Execute all file reads in parallel using Promise.all
  const readPromises = filePaths.map(async (filePath) => {
    try {
      const content = await fs.readFile(filePath, encoding);
      return { path: filePath, content };
    } catch (error) {
      throw new Error(`Failed to read file ${filePath}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  });

  return Promise.all(readPromises);
}

/**
 * Execute multiple async operations in parallel with a concurrency limit
 * 
 * **Performance Optimization**: Prevents overwhelming system resources
 * **Validates: Requirement 11.4**
 * 
 * @param operations - Array of async operations to execute
 * @param concurrencyLimit - Maximum number of concurrent operations (default: 5)
 * @returns Promise resolving to array of results
 * 
 * @example
 * ```typescript
 * const results = await executeWithConcurrencyLimit(
 *   files.map(f => () => processFile(f)),
 *   3
 * );
 * ```
 */
export async function executeWithConcurrencyLimit<T>(
  operations: Array<() => Promise<T>>,
  concurrencyLimit: number = 5
): Promise<T[]> {
  const results: T[] = [];
  const executing: Promise<void>[] = [];

  for (const operation of operations) {
    const promise = operation().then((result) => {
      results.push(result);
      executing.splice(executing.indexOf(promise), 1);
    });

    executing.push(promise);

    if (executing.length >= concurrencyLimit) {
      await Promise.race(executing);
    }
  }

  await Promise.all(executing);
  return results;
}

/**
 * Execute multiple operations in parallel and return results with their indices
 * 
 * **Performance Optimization**: Maintains order of results
 * **Validates: Requirement 11.4**
 * 
 * @param operations - Array of async operations to execute
 * @returns Promise resolving to array of results in original order
 * 
 * @example
 * ```typescript
 * const results = await executeParallelWithOrder([
 *   () => fetchData(1),
 *   () => fetchData(2),
 *   () => fetchData(3)
 * ]);
 * ```
 */
export async function executeParallelWithOrder<T>(
  operations: Array<() => Promise<T>>
): Promise<T[]> {
  // Execute all operations in parallel while maintaining order
  return Promise.all(operations.map(op => op()));
}

/**
 * Batch process items in parallel chunks
 * 
 * **Performance Optimization**: Process large arrays efficiently
 * **Validates: Requirement 11.4**
 * 
 * @param items - Array of items to process
 * @param processor - Function to process each item
 * @param batchSize - Number of items to process in each batch (default: 10)
 * @returns Promise resolving to array of processed results
 * 
 * @example
 * ```typescript
 * const results = await batchProcess(
 *   files,
 *   async (file) => await analyzeFile(file),
 *   5
 * );
 * ```
 */
export async function batchProcess<T, R>(
  items: T[],
  processor: (item: T) => Promise<R>,
  batchSize: number = 10
): Promise<R[]> {
  const results: R[] = [];

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await Promise.all(batch.map(processor));
    results.push(...batchResults);
  }

  return results;
}
