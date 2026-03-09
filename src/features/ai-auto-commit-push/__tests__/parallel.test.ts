/**
 * Tests for parallel execution utilities
 * 
 * **Validates: Requirements 11.1, 11.4**
 */

import {
  readFilesParallel,
  executeWithConcurrencyLimit,
  executeParallelWithOrder,
  batchProcess,
} from '../utils/parallel';
import { promises as fs } from 'fs';
import * as path from 'path';
import * as os from 'os';

describe('Parallel Execution Utilities', () => {
  describe('readFilesParallel', () => {
    let tempDir: string;
    let testFiles: string[];

    beforeEach(async () => {
      // Create temporary directory
      tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'parallel-test-'));
      
      // Create test files
      testFiles = [
        path.join(tempDir, 'file1.txt'),
        path.join(tempDir, 'file2.txt'),
        path.join(tempDir, 'file3.txt'),
      ];

      await Promise.all([
        fs.writeFile(testFiles[0], 'Content 1'),
        fs.writeFile(testFiles[1], 'Content 2'),
        fs.writeFile(testFiles[2], 'Content 3'),
      ]);
    });

    afterEach(async () => {
      // Clean up
      await fs.rm(tempDir, { recursive: true, force: true });
    });

    it('should read multiple files in parallel', async () => {
      const results = await readFilesParallel(testFiles);

      expect(results).toHaveLength(3);
      expect(results[0]).toEqual({ path: testFiles[0], content: 'Content 1' });
      expect(results[1]).toEqual({ path: testFiles[1], content: 'Content 2' });
      expect(results[2]).toEqual({ path: testFiles[2], content: 'Content 3' });
    });

    it('should throw error for non-existent file', async () => {
      const invalidPath = path.join(tempDir, 'nonexistent.txt');
      
      await expect(readFilesParallel([invalidPath])).rejects.toThrow(
        `Failed to read file ${invalidPath}`
      );
    });

    it('should handle empty array', async () => {
      const results = await readFilesParallel([]);
      expect(results).toEqual([]);
    });
  });

  describe('executeWithConcurrencyLimit', () => {
    it('should execute operations with concurrency limit', async () => {
      const operations = Array.from({ length: 10 }, (_, i) => 
        async () => {
          await new Promise(resolve => setTimeout(resolve, 10));
          return i;
        }
      );

      const results = await executeWithConcurrencyLimit(operations, 3);

      expect(results).toHaveLength(10);
      expect(results.sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    });

    it('should handle empty operations array', async () => {
      const results = await executeWithConcurrencyLimit([], 5);
      expect(results).toEqual([]);
    });

    it('should execute single operation', async () => {
      const operations = [async () => 42];
      const results = await executeWithConcurrencyLimit(operations, 5);
      
      expect(results).toEqual([42]);
    });
  });

  describe('executeParallelWithOrder', () => {
    it('should maintain order of results', async () => {
      const operations = [
        async () => {
          await new Promise(resolve => setTimeout(resolve, 30));
          return 1;
        },
        async () => {
          await new Promise(resolve => setTimeout(resolve, 10));
          return 2;
        },
        async () => {
          await new Promise(resolve => setTimeout(resolve, 20));
          return 3;
        },
      ];

      const results = await executeParallelWithOrder(operations);

      // Results should be in original order despite different execution times
      expect(results).toEqual([1, 2, 3]);
    });

    it('should handle empty operations array', async () => {
      const results = await executeParallelWithOrder([]);
      expect(results).toEqual([]);
    });
  });

  describe('batchProcess', () => {
    it('should process items in batches', async () => {
      const items = Array.from({ length: 25 }, (_, i) => i);
      const processor = async (item: number) => item * 2;

      const results = await batchProcess(items, processor, 10);

      expect(results).toHaveLength(25);
      expect(results).toEqual(items.map(i => i * 2));
    });

    it('should handle empty items array', async () => {
      const results = await batchProcess([], async (x) => x, 10);
      expect(results).toEqual([]);
    });

    it('should process single batch', async () => {
      const items = [1, 2, 3];
      const processor = async (item: number) => item * 2;

      const results = await batchProcess(items, processor, 10);

      expect(results).toEqual([2, 4, 6]);
    });

    it('should handle batch size larger than items', async () => {
      const items = [1, 2, 3];
      const processor = async (item: number) => item * 2;

      const results = await batchProcess(items, processor, 100);

      expect(results).toEqual([2, 4, 6]);
    });
  });

  describe('Performance characteristics', () => {
    it('parallel execution should be faster than sequential', async () => {
      const delay = 50; // ms
      const operations = Array.from({ length: 5 }, () => 
        async () => {
          await new Promise(resolve => setTimeout(resolve, delay));
          return true;
        }
      );

      // Parallel execution
      const parallelStart = Date.now();
      await Promise.all(operations.map(op => op()));
      const parallelTime = Date.now() - parallelStart;

      // Sequential execution
      const sequentialStart = Date.now();
      for (const op of operations) {
        await op();
      }
      const sequentialTime = Date.now() - sequentialStart;

      // Parallel should be significantly faster (at least 2x)
      expect(parallelTime).toBeLessThan(sequentialTime / 2);
    });
  });
});
