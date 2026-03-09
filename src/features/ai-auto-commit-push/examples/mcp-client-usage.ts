/**
 * MCPClient Usage Examples
 * 
 * Demonstrates how to use the MCPClient for GitHub operations
 */

import { MCPClient } from '../core/MCPClient';
import { MCPServerConfig, FileChange } from '../types';

/**
 * Example 1: Basic Connection and Disconnection
 */
async function basicConnectionExample() {
  const client = new MCPClient();

  try {
    // Configure MCP server
    const config: MCPServerConfig = {
      url: 'http://localhost:3000',
      timeout: 30000,
      token: process.env.GITHUB_TOKEN,
    };

    // Connect to server
    console.log('Connecting to MCP server...');
    await client.connect(config);
    console.log('Connected! Connection ID:', client.getConnectionId());

    // Perform operations...

    // Disconnect when done
    await client.disconnect();
    console.log('Disconnected');
  } catch (error) {
    console.error('Connection error:', error);
  }
}

/**
 * Example 2: Push Files to GitHub
 */
async function pushFilesExample() {
  const client = new MCPClient();

  try {
    // Connect
    await client.connect({
      url: 'http://localhost:3000',
      timeout: 30000,
      token: process.env.GITHUB_TOKEN,
    });

    // Prepare files to push
    const files = [
      {
        path: 'README.md',
        content: '# My Project\n\nThis is an example project.',
        operation: 'modified',
      },
      {
        path: 'src/index.ts',
        content: 'console.log("Hello, World!");',
        operation: 'added',
      },
      {
        path: 'old-file.txt',
        content: null,
        operation: 'deleted',
      },
    ];

    // Push to GitHub
    console.log('Pushing files to GitHub...');
    const result = await client.pushFiles('owner/repo', 'main', files);

    console.log('Push successful!');
    console.log('Commit URL:', result.commitUrl);
    console.log('Commit SHA:', result.commitSha);

    await client.disconnect();
  } catch (error) {
    console.error('Push error:', error);
  }
}

/**
 * Example 3: Create Pull Request
 */
async function createPullRequestExample() {
  const client = new MCPClient();

  try {
    await client.connect({
      url: 'http://localhost:3000',
      timeout: 30000,
      token: process.env.GITHUB_TOKEN,
    });

    // Create pull request
    const pr = await client.createPullRequest('owner/repo', {
      title: 'Add new feature',
      body: 'This PR adds a new feature to the project.',
      base: 'main',
      head: 'feature/new-feature',
      draft: false,
    });

    console.log('Pull request created!');
    console.log('PR Number:', pr.number);
    console.log('PR URL:', pr.url);

    await client.disconnect();
  } catch (error) {
    console.error('PR creation error:', error);
  }
}

/**
 * Example 4: Get Repository Information
 */
async function getRepositoryExample() {
  const client = new MCPClient();

  try {
    await client.connect({
      url: 'http://localhost:3000',
      timeout: 30000,
    });

    // Get repository info
    const repo = await client.getRepository('owner', 'repo');

    console.log('Repository:', repo.fullName);
    console.log('Default Branch:', repo.defaultBranch);
    console.log('Private:', repo.private);

    await client.disconnect();
  } catch (error) {
    console.error('Repository fetch error:', error);
  }
}

/**
 * Example 5: Connection Reuse
 */
async function connectionReuseExample() {
  const client = new MCPClient();

  try {
    const config: MCPServerConfig = {
      url: 'http://localhost:3000',
      timeout: 30000,
    };

    // First connection
    await client.connect(config);
    const firstConnectionId = client.getConnectionId();
    console.log('First connection ID:', firstConnectionId);

    // Perform operation
    await client.callTool('test_tool', { param: 'value' });

    // Connect again - will reuse existing connection
    await client.connect(config);
    const secondConnectionId = client.getConnectionId();
    console.log('Second connection ID:', secondConnectionId);

    // Connection IDs should be the same
    console.log('Connection reused:', firstConnectionId === secondConnectionId);

    await client.disconnect();
  } catch (error) {
    console.error('Error:', error);
  }
}

/**
 * Example 6: Error Handling
 */
async function errorHandlingExample() {
  const client = new MCPClient();

  try {
    // Try to connect with invalid URL
    await client.connect({
      url: 'invalid-url',
      timeout: 5000,
    });
  } catch (error) {
    console.error('Expected error:', error);
    // Handle MCPConnectionError
  }

  try {
    // Try to connect with invalid token
    await client.connect({
      url: 'http://localhost:3000',
      timeout: 5000,
      token: 'invalid_token',
    });
  } catch (error) {
    console.error('Expected authentication error:', error);
    // Handle authentication error
  }

  try {
    // Try to call tool without connection
    await client.callTool('test_tool', {});
  } catch (error) {
    console.error('Expected not connected error:', error);
    // Handle MCPConnectionError
  }
}

/**
 * Example 7: Retry Logic
 */
async function retryLogicExample() {
  const client = new MCPClient();

  try {
    await client.connect({
      url: 'http://localhost:3000',
      timeout: 30000,
    });

    // Push files - will automatically retry on transient failures
    const files = [
      {
        path: 'test.txt',
        content: 'test content',
        operation: 'modified',
      },
    ];

    console.log('Pushing files (with automatic retry)...');
    const result = await client.pushFiles('owner/repo', 'main', files);
    console.log('Push successful after retries:', result.commitUrl);

    await client.disconnect();
  } catch (error) {
    console.error('Push failed after all retries:', error);
  }
}

/**
 * Example 8: Idle Timeout
 */
async function idleTimeoutExample() {
  const client = new MCPClient();

  try {
    // Connect with short timeout for demonstration
    await client.connect({
      url: 'http://localhost:3000',
      timeout: 5000, // 5 seconds idle timeout
    });

    console.log('Connected');
    console.log('Waiting for idle timeout...');

    // Wait longer than timeout
    await new Promise((resolve) => setTimeout(resolve, 6000));

    // Connection should be auto-disconnected
    console.log('Still connected?', client.isConnected());
  } catch (error) {
    console.error('Error:', error);
  }
}

/**
 * Example 9: Multiple Operations
 */
async function multipleOperationsExample() {
  const client = new MCPClient();

  try {
    await client.connect({
      url: 'http://localhost:3000',
      timeout: 30000,
      token: process.env.GITHUB_TOKEN,
    });

    // Get repository info
    const repo = await client.getRepository('owner', 'repo');
    console.log('Repository:', repo.fullName);

    // Push files
    const files = [
      {
        path: 'README.md',
        content: '# Updated README',
        operation: 'modified',
      },
    ];
    const pushResult = await client.pushFiles('owner/repo', 'main', files);
    console.log('Pushed:', pushResult.commitSha);

    // Create PR
    const pr = await client.createPullRequest('owner/repo', {
      title: 'Update README',
      body: 'Updated the README file',
      base: 'main',
      head: 'feature/update-readme',
    });
    console.log('PR created:', pr.url);

    await client.disconnect();
  } catch (error) {
    console.error('Error:', error);
  }
}

/**
 * Example 10: Custom Tool Call
 */
async function customToolCallExample() {
  const client = new MCPClient();

  try {
    await client.connect({
      url: 'http://localhost:3000',
      timeout: 30000,
    });

    // Call custom MCP tool
    const result = await client.callTool('custom_tool', {
      param1: 'value1',
      param2: 'value2',
    });

    console.log('Tool result:', result);

    await client.disconnect();
  } catch (error) {
    console.error('Tool call error:', error);
  }
}

// Export examples
export {
  basicConnectionExample,
  pushFilesExample,
  createPullRequestExample,
  getRepositoryExample,
  connectionReuseExample,
  errorHandlingExample,
  retryLogicExample,
  idleTimeoutExample,
  multipleOperationsExample,
  customToolCallExample,
};

// Run examples if executed directly
if (require.main === module) {
  (async () => {
    console.log('=== MCPClient Usage Examples ===\n');

    console.log('Example 1: Basic Connection');
    await basicConnectionExample();
    console.log();

    console.log('Example 2: Push Files');
    await pushFilesExample();
    console.log();

    console.log('Example 3: Create Pull Request');
    await createPullRequestExample();
    console.log();

    console.log('Example 4: Get Repository');
    await getRepositoryExample();
    console.log();

    console.log('Example 5: Connection Reuse');
    await connectionReuseExample();
    console.log();

    console.log('Example 6: Error Handling');
    await errorHandlingExample();
    console.log();

    console.log('Example 7: Retry Logic');
    await retryLogicExample();
    console.log();

    console.log('Example 8: Idle Timeout');
    await idleTimeoutExample();
    console.log();

    console.log('Example 9: Multiple Operations');
    await multipleOperationsExample();
    console.log();

    console.log('Example 10: Custom Tool Call');
    await customToolCallExample();
  })();
}
