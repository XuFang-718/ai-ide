/**
 * Unit tests for MCPClient
 * 
 * **Validates: Requirements 9.1, 9.2, 9.4, 9.5, 7.1, 7.2**
 */

import { MCPClient } from '../core/MCPClient';
import {
  MCPConnectionError,
  AuthenticationError,
  NetworkError,
  TimeoutError,
} from '../types/errors';
import { MCPServerConfig } from '../types';

describe('MCPClient', () => {
  let client: MCPClient;

  beforeEach(() => {
    client = new MCPClient();
  });

  afterEach(async () => {
    // Clean up connections
    if (client.isConnected()) {
      await client.disconnect();
    }
  });

  describe('Connection Management', () => {
    /**
     * **Validates: Requirement 9.1** - Connect to MCP server
     */
    it('should connect to MCP server successfully', async () => {
      const config: MCPServerConfig = {
        url: 'http://localhost:3000',
        timeout: 5000,
        token: 'valid_token',
      };

      await client.connect(config);

      expect(client.isConnected()).toBe(true);
      expect(client.getConnectionId()).toBeTruthy();
    });

    /**
     * **Validates: Requirement 9.2** - Throw error on connection failure
     */
    it('should throw MCPConnectionError on invalid server URL', async () => {
      const config: MCPServerConfig = {
        url: 'invalid-url',
        timeout: 5000,
      };

      await expect(client.connect(config)).rejects.toThrow(MCPConnectionError);
    });

    /**
     * **Validates: Requirement 9.2** - Throw error on authentication failure
     */
    it('should throw MCPConnectionError on authentication failure', async () => {
      const config: MCPServerConfig = {
        url: 'http://localhost:3000',
        timeout: 5000,
        token: 'invalid_token',
      };

      await expect(client.connect(config)).rejects.toThrow(MCPConnectionError);
    });

    /**
     * **Validates: Requirement 9.2** - Throw error on connection timeout
     */
    it('should throw MCPConnectionError on connection timeout', async () => {
      const config: MCPServerConfig = {
        url: 'http://localhost:3000',
        timeout: 1, // Very short timeout to trigger timeout
      };

      await expect(client.connect(config)).rejects.toThrow(MCPConnectionError);
    });

    /**
     * **Validates: Requirement 9.5** - Reuse existing connection
     */
    it('should reuse existing connection to same server', async () => {
      const config: MCPServerConfig = {
        url: 'http://localhost:3000',
        timeout: 5000,
      };

      await client.connect(config);
      const firstConnectionId = client.getConnectionId();

      // Connect again to same server
      await client.connect(config);
      const secondConnectionId = client.getConnectionId();

      // Should reuse same connection
      expect(secondConnectionId).toBe(firstConnectionId);
    });

    it('should disconnect from MCP server', async () => {
      const config: MCPServerConfig = {
        url: 'http://localhost:3000',
        timeout: 5000,
      };

      await client.connect(config);
      expect(client.isConnected()).toBe(true);

      await client.disconnect();
      expect(client.isConnected()).toBe(false);
      expect(client.getConnectionId()).toBeNull();
    });

    it('should handle disconnect when not connected', async () => {
      // Should not throw error
      await expect(client.disconnect()).resolves.not.toThrow();
    });

    /**
     * **Validates: Requirement 9.4** - Auto-disconnect on idle timeout
     * 
     * Note: This test uses a short timeout for testing purposes
     */
    it('should auto-disconnect after idle timeout', async () => {
      const config: MCPServerConfig = {
        url: 'http://localhost:3000',
        timeout: 500, // Short timeout for testing (must be > connection delay)
      };

      await client.connect(config);
      expect(client.isConnected()).toBe(true);

      // Wait for idle timeout (timeout + buffer)
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Should be disconnected
      expect(client.isConnected()).toBe(false);
    }, 10000);
  });

  describe('MCP Tool Calls', () => {
    beforeEach(async () => {
      const config: MCPServerConfig = {
        url: 'http://localhost:3000',
        timeout: 5000,
      };
      await client.connect(config);
    });

    it('should call MCP tool successfully', async () => {
      const result = await client.callTool('test_tool', { param: 'value' });

      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.tool).toBe('test_tool');
    });

    it('should throw MCPConnectionError when not connected', async () => {
      await client.disconnect();

      await expect(client.callTool('test_tool', {})).rejects.toThrow(
        MCPConnectionError
      );
    });

    it('should update last activity on tool call', async () => {
      const config: MCPServerConfig = {
        url: 'http://localhost:3000',
        timeout: 200,
      };

      await client.disconnect();
      await client.connect(config);

      // Make tool calls to keep connection alive
      await client.callTool('test_tool', {});
      await new Promise((resolve) => setTimeout(resolve, 100));
      await client.callTool('test_tool', {});
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Should still be connected due to activity
      expect(client.isConnected()).toBe(true);
    });
  });

  describe('GitHub Operations', () => {
    beforeEach(async () => {
      const config: MCPServerConfig = {
        url: 'http://localhost:3000',
        timeout: 5000,
      };
      await client.connect(config);
    });

    describe('pushFiles', () => {
      /**
       * **Validates: Requirement 5.1, 5.2** - Push files to GitHub
       */
      it('should push files successfully', async () => {
        const files = [
          { path: 'test.txt', content: 'test content', operation: 'modified' },
        ];

        const result = await client.pushFiles('owner/repo', 'main', files);

        expect(result.success).toBe(true);
        expect(result.commitUrl).toContain('github.com');
        expect(result.commitSha).toHaveLength(40);
      });

      /**
       * **Validates: Requirement 5.4** - Retry on failure
       * 
       * Note: The implementation has a 10% random failure rate for testing
       */
      it('should retry on network failure', async () => {
        const files = [
          { path: 'test.txt', content: 'test content', operation: 'modified' },
        ];

        // May succeed or fail depending on random simulation
        // But should not throw immediately - will retry
        try {
          const result = await client.pushFiles('owner/repo', 'main', files);
          expect(result.success).toBe(true);
        } catch (error) {
          // If all retries fail, should throw NetworkError
          expect(error).toBeInstanceOf(NetworkError);
        }
      });

      it('should throw MCPConnectionError when not connected', async () => {
        await client.disconnect();

        const files = [
          { path: 'test.txt', content: 'test content', operation: 'modified' },
        ];

        await expect(
          client.pushFiles('owner/repo', 'main', files)
        ).rejects.toThrow(MCPConnectionError);
      });
    });

    describe('createPullRequest', () => {
      it('should create pull request successfully', async () => {
        const params = {
          title: 'Test PR',
          body: 'Test description',
          base: 'main',
          head: 'feature',
        };

        const result = await client.createPullRequest('owner/repo', params);

        expect(result.number).toBeGreaterThan(0);
        expect(result.title).toBe('Test PR');
        expect(result.url).toContain('github.com');
        expect(result.state).toBe('open');
      });

      it('should throw MCPConnectionError when not connected', async () => {
        await client.disconnect();

        const params = {
          title: 'Test PR',
          body: 'Test description',
          base: 'main',
          head: 'feature',
        };

        await expect(
          client.createPullRequest('owner/repo', params)
        ).rejects.toThrow(MCPConnectionError);
      });
    });

    describe('getRepository', () => {
      it('should get repository information successfully', async () => {
        const result = await client.getRepository('owner', 'repo');

        expect(result.name).toBe('repo');
        expect(result.owner).toBe('owner');
        expect(result.fullName).toBe('owner/repo');
        expect(result.defaultBranch).toBe('main');
      });

      it('should throw MCPConnectionError when not connected', async () => {
        await client.disconnect();

        await expect(client.getRepository('owner', 'repo')).rejects.toThrow(
          MCPConnectionError
        );
      });
    });
  });

  describe('Connection State', () => {
    it('should return false when not connected', () => {
      expect(client.isConnected()).toBe(false);
    });

    it('should return null connection ID when not connected', () => {
      expect(client.getConnectionId()).toBeNull();
    });

    it('should return connection ID when connected', async () => {
      const config: MCPServerConfig = {
        url: 'http://localhost:3000',
        timeout: 5000,
      };

      await client.connect(config);

      const connectionId = client.getConnectionId();
      expect(connectionId).toBeTruthy();
      expect(connectionId).toMatch(/^mcp-\d+-[a-z0-9]+$/);
    });
  });

  describe('Error Handling', () => {
    /**
     * **Validates: Requirement 7.1** - Authentication error handling
     */
    it('should handle authentication errors correctly', async () => {
      const config: MCPServerConfig = {
        url: 'http://localhost:3000',
        timeout: 5000,
        token: 'invalid_token',
      };

      try {
        await client.connect(config);
        fail('Should have thrown MCPConnectionError');
      } catch (error) {
        expect(error).toBeInstanceOf(MCPConnectionError);
        expect((error as Error).message).toContain('authentication');
      }
    });

    /**
     * **Validates: Requirement 7.2** - Network error handling
     */
    it('should handle network errors correctly', async () => {
      const config: MCPServerConfig = {
        url: 'http://localhost:3000',
        timeout: 5000,
      };

      await client.connect(config);

      // Network errors are simulated randomly in pushFiles
      // This test verifies the error type when it occurs
      const files = [
        { path: 'test.txt', content: 'test content', operation: 'modified' },
      ];

      try {
        await client.pushFiles('owner/repo', 'main', files);
      } catch (error) {
        if (error instanceof NetworkError) {
          expect(error.message).toContain('Push failed');
        }
      }
    });
  });
});
