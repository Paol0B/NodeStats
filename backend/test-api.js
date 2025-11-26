/**
 * API Testing Script
 * Quick script to test all backend endpoints
 */

const axios = require('axios');

const API_URL = process.env.API_URL || 'http://localhost:5000';

// Color codes for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testEndpoint(name, method, url, data = null, expectedStatus = 200) {
  try {
    const config = {
      method,
      url: `${API_URL}${url}`,
      validateStatus: () => true // Don't throw on any status
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    
    if (response.status === expectedStatus) {
      log(`✓ ${name}`, 'green');
      return { success: true, data: response.data };
    } else {
      log(`✗ ${name} - Expected ${expectedStatus}, got ${response.status}`, 'red');
      return { success: false, status: response.status, data: response.data };
    }
  } catch (error) {
    log(`✗ ${name} - ${error.message}`, 'red');
    return { success: false, error: error.message };
  }
}

async function runTests() {
  log('\n=== NodeStats Backend API Tests ===\n', 'blue');

  // Health check
  log('Testing basic endpoints...', 'yellow');
  await testEndpoint('GET /', 'get', '/');
  await testEndpoint('GET /api/health', 'get', '/api/health');

  // Nodes endpoints
  log('\nTesting nodes endpoints...', 'yellow');
  await testEndpoint('GET /api/nodes', 'get', '/api/nodes');
  await testEndpoint('GET /api/nodes/tree', 'get', '/api/nodes/tree');

  // Create a test node
  const createResult = await testEndpoint(
    'POST /api/nodes (create test node)',
    'post',
    '/api/nodes',
    {
      name: 'Test Server',
      type: 'server',
      description: 'Test node for API validation',
      healthCheck: {
        method: 'http',
        url: 'https://www.google.com',
        timeout: 5000,
        interval: 30000,
        expectedStatus: 200
      },
      tags: ['test', 'validation']
    },
    201
  );

  let testNodeId = null;
  if (createResult.success && createResult.data._id) {
    testNodeId = createResult.data._id;
    log(`  Created node with ID: ${testNodeId}`, 'green');

    // Test with created node ID
    await testEndpoint(`GET /api/nodes/${testNodeId}`, 'get', `/api/nodes/${testNodeId}`);
    
    await testEndpoint(
      `PUT /api/nodes/${testNodeId}`,
      'put',
      `/api/nodes/${testNodeId}`,
      { description: 'Updated description' }
    );

    await testEndpoint(
      `POST /api/nodes/${testNodeId}/services`,
      'post',
      `/api/nodes/${testNodeId}/services`,
      {
        name: 'Test Service',
        description: 'Test service',
        healthCheck: {
          method: 'tcp',
          host: 'google.com',
          port: 80,
          timeout: 5000,
          interval: 30000
        }
      },
      201
    );

    await testEndpoint(
      `POST /api/nodes/${testNodeId}/check`,
      'post',
      `/api/nodes/${testNodeId}/check`
    );
  }

  // Dashboard endpoints
  log('\nTesting dashboard endpoints...', 'yellow');
  await testEndpoint('GET /api/dashboard/summary', 'get', '/api/dashboard/summary');
  await testEndpoint('GET /api/dashboard/alerts', 'get', '/api/dashboard/alerts');

  // History endpoints (will return empty arrays if no history yet)
  if (testNodeId) {
    log('\nTesting history endpoints...', 'yellow');
    await testEndpoint(
      `GET /api/history/${testNodeId}`,
      'get',
      `/api/history/${testNodeId}`
    );
    await testEndpoint(
      `GET /api/history/${testNodeId}/stats`,
      'get',
      `/api/history/${testNodeId}/stats?period=24h`
    );
  }

  // Clean up - delete test node
  if (testNodeId) {
    log('\nCleaning up...', 'yellow');
    await testEndpoint(
      `DELETE /api/nodes/${testNodeId}`,
      'delete',
      `/api/nodes/${testNodeId}`
    );
  }

  // Test 404 handling
  log('\nTesting error handling...', 'yellow');
  await testEndpoint(
    'GET /api/nonexistent',
    'get',
    '/api/nonexistent',
    null,
    404
  );

  log('\n=== Tests Complete ===\n', 'blue');
}

// Run tests
runTests().catch(error => {
  log(`\nFatal error: ${error.message}`, 'red');
  process.exit(1);
});
