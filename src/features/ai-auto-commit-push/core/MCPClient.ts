/**
 * MCP Client for GitHub MCP Server Communication
 * 
 * This is a simplified implementation using simulated MCP connections.
 * The actual @modelcontextprotocol/sdk integration requires additional configuration.
 * 
 * **Validates: Requirements 9.1, 9.2, 9.4, 9.5**
 */

import {
  MCPServerConfig,
  PushResponse,
  PRParams,
  PullRequest,
  Repository,
} from '../types';
import {
  MCPConnectionError,
  AuthenticationError,
  NetworkError,
  TimeoutError,
} from '../types/errors';

/**
 * Connection state for MCP client
 */
interface ConnectionState {
  connected: boolean;
  lastActivity: number;
  connectionId: string;
}

/**
 * MCP Client for managing GitHub MCP server connections
 * 
 * Features:
 * - Connection management with timeout
 * - Connection reuse for performance
 * - Automatic disconnection on idle timeout
 * - Retry logic with exponential backoff
 */
export class MCPClient {
  private connectionState: ConnectionState | null = null;
  private config: MCPServerConfig | null = null;
  private idleTimeoutHandle: NodeJS.Timeout | null = null;

  /**
   * Connect to MCP server
   * 
   * **Validates: Requirement 9.1**
   * 
   * @param serverConfig - MCP server configuration
   * @throws {MCPConnectionError} When connection fails
   * @throws {TimeoutError} When connection times out
   */
  async connect(serverConfig: MCPServerConfig): Promise<void> {
    // If already connected to the same server, reuse connection
    if (this.isConnected() && this.config?.url === serverConfig.url) {
      this.updateLastActivity();
      return;
    }

    // Disconnect existing connection if any
    if (this.isConnected()) {
      await this.disconnect();
    }

    this.config = serverConfig;

    try {
      // Simulate connection with timeout
      await this.connectWithTimeout(serverConfig);

      // Initialize connection state
      this.connectionState = {
        connected: true,
        lastActivity: Date.now(),
        connectionId: this.generateConnectionId(),
      };

      // Start idle timeout monitoring
      this.startIdleTimeoutMonitoring();
    } catch (error) {
      // **Validates: Requirement 9.2**
      if (error instanceof TimeoutError) {
        throw new MCPConnectionError(
          `Connection to MCP server timed out: ${serverConfig.url}`
        );
      }
      throw new MCPConnectionError(
        `Failed to connect to MCP server: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Disconnect from MCP server
   * 
   * Cleans up connection resources and stops idle timeout monitoring
   */
  async disconnect(): Promise<void> {
    if (!this.isConnected()) {
      return;
    }

    // Stop idle timeout monitoring
    this.stopIdleTimeoutMonitoring();

    // Simulate disconnection
    await this.simulateDisconnection();

    // Clear connection state
    this.connectionState = null;
    this.config = null;
  }

  /**
   * Call MCP tool
   * 
   * **Validates: Requirement 9.3**
   * 
   * @param toolName - Name of the MCP tool to call
   * @param params - Tool parameters
   * @returns Tool execution result
   * @throws {MCPConnectionError} When not connected
   * @throws {NetworkError} When network call fails
   */
  async callTool(toolName: string, params: Record<string, any>): Promise<any> {
    this.ensureConnected();
    this.updateLastActivity();

    try {
      // Simulate MCP tool call
      const result = await this.simulateToolCall(toolName, params);
      return result;
    } catch (error) {
      throw new NetworkError(
        `MCP tool call failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Push files to GitHub
   * 
   * **Validates: Requirement 5.1, 5.2**
   * 
   * @param repo - Repository name (owner/repo)
   * @param branch - Target branch
   * @param files - Files to push
   * @returns Push response with commit URL and SHA
   * @throws {NetworkError} When push fails after retries
   */
  async pushFiles(
    repo: string,
    branch: string,
    files: Array<{ path: string; content: string | null; operation: string }>
  ): Promise<PushResponse> {
    this.ensureConnected();
    this.updateLastActivity();

    // **Validates: Requirement 5.4** - Retry logic with exponential backoff
    const maxRetries = 3;
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        // Simulate push operation
        const result = await this.simulatePushFiles(repo, branch, files);
        return result;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');

        // Don't retry on authentication errors
        if (error instanceof AuthenticationError) {
          throw error;
        }

        // Wait before retry with exponential backoff
        if (attempt < maxRetries - 1) {
          const waitTime = 1000 * Math.pow(2, attempt);
          await this.sleep(waitTime);
        }
      }
    }

    // **Validates: Requirement 5.5** - Throw error after all retries fail
    throw new NetworkError(
      `Push failed after ${maxRetries} retries: ${lastError?.message || 'Unknown error'}`
    );
  }

  /**
   * Create pull request
   * 
   * @param repo - Repository name (owner/repo)
   * @param params - Pull request parameters
   * @returns Created pull request information
   */
  async createPullRequest(repo: string, params: PRParams): Promise<PullRequest> {
    this.ensureConnected();
    this.updateLastActivity();

    try {
      const result = await this.simulateCreatePullRequest(repo, params);
      return result;
    } catch (error) {
      throw new NetworkError(
        `Failed to create pull request: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get repository information
   * 
   * @param owner - Repository owner
   * @param repo - Repository name
   * @returns Repository information
   */
  async getRepository(owner: string, repo: string): Promise<Repository> {
    this.ensureConnected();
    this.updateLastActivity();

    try {
      const result = await this.simulateGetRepository(owner, repo);
      return result;
    } catch (error) {
      throw new NetworkError(
        `Failed to get repository: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Check if client is connected
   * 
   * @returns True if connected
   */
  isConnected(): boolean {
    return this.connectionState?.connected === true;
  }

  /**
   * Get connection ID
   * 
   * @returns Connection ID or null if not connected
   */
  getConnectionId(): string | null {
    return this.connectionState?.connectionId || null;
  }

  // Private helper methods

  /**
   * Connect with timeout
   * 
   * @param config - Server configuration
   * @throws {TimeoutError} When connection times out
   */
  private async connectWithTimeout(config: MCPServerConfig): Promise<void> {
    return new Promise((resolve, reject) => {
      const timeoutHandle = setTimeout(() => {
        reject(new TimeoutError('Connection timeout', 'connect'));
      }, config.timeout);

      // Simulate connection delay
      this.simulateConnection(config)
        .then(() => {
          clearTimeout(timeoutHandle);
          resolve();
        })
        .catch((error) => {
          clearTimeout(timeoutHandle);
          reject(error);
        });
    });
  }

  /**
   * Simulate connection to MCP server
   * 
   * In a real implementation, this would use @modelcontextprotocol/sdk
   * to establish a connection to the MCP server.
   */
  private async simulateConnection(config: MCPServerConfig): Promise<void> {
    // Simulate network delay
    await this.sleep(100);

    // Validate server URL
    if (!config.url || !config.url.startsWith('http')) {
      throw new MCPConnectionError('Invalid server URL');
    }

    // Simulate authentication check
    if (config.token && config.token === 'invalid_token') {
      throw new AuthenticationError('Invalid authentication token');
    }
  }

  /**
   * Simulate disconnection
   */
  private async simulateDisconnection(): Promise<void> {
    // Simulate cleanup delay
    await this.sleep(50);
  }

  /**
   * Simulate MCP tool call
   */
  private async simulateToolCall(
    toolName: string,
    params: Record<string, any>
  ): Promise<any> {
    // Simulate network delay
    await this.sleep(100);

    // Return mock result based on tool name
    return {
      success: true,
      tool: toolName,
      params,
      result: 'Simulated result',
    };
  }

  /**
   * Simulate push files operation
   */
  private async simulatePushFiles(
    repo: string,
    branch: string,
    files: Array<{ path: string; content: string | null; operation: string }>
  ): Promise<PushResponse> {
    // Simulate network delay
    await this.sleep(200);

    // Simulate random failure for testing retry logic
    if (Math.random() < 0.1) {
      throw new NetworkError('Simulated network error');
    }

    // Generate mock commit SHA
    const commitSha = this.generateMockSha();

    return {
      success: true,
      commitUrl: `https://github.com/${repo}/commit/${commitSha}`,
      commitSha,
    };
  }

  /**
   * Simulate create pull request
   */
  private async simulateCreatePullRequest(
    repo: string,
    params: PRParams
  ): Promise<PullRequest> {
    // Simulate network delay
    await this.sleep(150);

    const prNumber = Math.floor(Math.random() * 1000) + 1;

    return {
      number: prNumber,
      title: params.title,
      url: `https://github.com/${repo}/pull/${prNumber}`,
      state: 'open',
    };
  }

  /**
   * Simulate get repository
   */
  private async simulateGetRepository(
    owner: string,
    repo: string
  ): Promise<Repository> {
    // Simulate network delay
    await this.sleep(100);

    return {
      name: repo,
      owner,
      fullName: `${owner}/${repo}`,
      defaultBranch: 'main',
      private: false,
    };
  }

  /**
   * Start idle timeout monitoring
   * 
   * **Validates: Requirement 9.4** - Auto-disconnect on idle timeout
   */
  private startIdleTimeoutMonitoring(): void {
    if (!this.config) return;

    this.stopIdleTimeoutMonitoring();

    // Check for idle timeout every second
    this.idleTimeoutHandle = setInterval(() => {
      if (!this.connectionState || !this.config) return;

      const idleTime = Date.now() - this.connectionState.lastActivity;
      if (idleTime > this.config.timeout) {
        // Auto-disconnect on idle timeout
        this.disconnect().catch((error) => {
          console.error('Error during auto-disconnect:', error);
        });
      }
    }, 1000);
  }

  /**
   * Stop idle timeout monitoring
   */
  private stopIdleTimeoutMonitoring(): void {
    if (this.idleTimeoutHandle) {
      clearInterval(this.idleTimeoutHandle);
      this.idleTimeoutHandle = null;
    }
  }

  /**
   * Update last activity timestamp
   * 
   * **Validates: Requirement 9.5** - Connection reuse
   */
  private updateLastActivity(): void {
    if (this.connectionState) {
      this.connectionState.lastActivity = Date.now();
    }
  }

  /**
   * Ensure client is connected
   * 
   * @throws {MCPConnectionError} When not connected
   */
  private ensureConnected(): void {
    if (!this.isConnected()) {
      throw new MCPConnectionError('Not connected to MCP server');
    }
  }

  /**
   * Generate unique connection ID
   */
  private generateConnectionId(): string {
    return `mcp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate mock commit SHA
   */
  private generateMockSha(): string {
    return Array.from({ length: 40 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
  }

  /**
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
