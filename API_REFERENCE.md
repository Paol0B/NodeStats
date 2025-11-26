# NodeStats API Reference

Complete API documentation for the NodeStats backend.

## Base URL

```
http://localhost:5000/api
```

## Table of Contents

- [Authentication](#authentication)
- [Node Endpoints](#node-endpoints)
- [Dashboard Endpoints](#dashboard-endpoints)
- [History Endpoints](#history-endpoints)
- [Error Handling](#error-handling)
- [WebSocket Events](#websocket-events)

---

## Authentication

Currently, the API does not require authentication. This should be implemented before production deployment.

---

## Node Endpoints

### Get All Nodes

Retrieve all nodes with optional filtering.

```http
GET /api/nodes
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `parentId` | string | Filter by parent node ID |
| `type` | string | Filter by node type (server, proxmox, vm, container) |
| `status` | string | Filter by status (online, offline, degraded, unknown) |

**Response:**

```json
[
  {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "Main Server",
    "description": "Primary production server",
    "type": "server",
    "parentId": null,
    "healthCheck": {
      "method": "http",
      "url": "https://example.com/health",
      "timeout": 5000,
      "interval": 30000,
      "expectedStatus": 200
    },
    "services": [],
    "status": "online",
    "lastCheck": "2024-01-15T10:30:00.000Z",
    "lastOnline": "2024-01-15T10:30:00.000Z",
    "responseTime": 145,
    "position": { "x": 100, "y": 200 },
    "tags": ["production", "critical"],
    "createdAt": "2024-01-10T08:00:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
]
```

---

### Get Node Tree

Retrieve nodes in a hierarchical tree structure.

```http
GET /api/nodes/tree
```

**Response:**

```json
[
  {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "Main Server",
    "children": [
      {
        "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
        "name": "Web Service",
        "children": []
      }
    ]
  }
]
```

---

### Get Node by ID

Retrieve a specific node by its ID.

```http
GET /api/nodes/:id
```

**URL Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | MongoDB ObjectId of the node |

**Response:**

```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
  "name": "Main Server",
  "status": "online",
  ...
}
```

**Error Responses:**

- `400 Bad Request` - Invalid node ID format
- `404 Not Found` - Node not found

---

### Create Node

Create a new infrastructure node.

```http
POST /api/nodes
```

**Request Body:**

```json
{
  "name": "New Server",
  "description": "Description of the server",
  "type": "server",
  "parentId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "healthCheck": {
    "method": "http",
    "url": "https://example.com/health",
    "timeout": 5000,
    "interval": 30000,
    "expectedStatus": 200
  },
  "position": { "x": 100, "y": 200 },
  "tags": ["production"]
}
```

**Required Fields:**

- `name` (string)
- `type` (string)

**Health Check Methods:**

- `http` - HTTP/HTTPS endpoint check
- `tcp` - TCP port connectivity check
- `icmp` - ICMP ping check (requires elevated privileges)

**Response:**

```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
  "name": "New Server",
  "status": "unknown",
  ...
}
```

**Status Code:** `201 Created`

---

### Update Node

Update an existing node.

```http
PUT /api/nodes/:id
```

**Request Body:**

Any field from the node schema can be updated. Example:

```json
{
  "description": "Updated description",
  "healthCheck": {
    "interval": 60000
  }
}
```

**Response:**

```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
  "name": "Main Server",
  "description": "Updated description",
  ...
}
```

---

### Delete Node

Delete a node and all its children.

```http
DELETE /api/nodes/:id
```

**Response:**

```json
{
  "message": "Node deleted successfully"
}
```

**Note:** This will cascade delete all child nodes.

---

### Add Service to Node

Add a new service to an existing node.

```http
POST /api/nodes/:id/services
```

**Request Body:**

```json
{
  "name": "Web Service",
  "description": "HTTP web server",
  "healthCheck": {
    "method": "http",
    "url": "https://example.com",
    "timeout": 5000,
    "interval": 30000,
    "expectedStatus": 200
  }
}
```

**Required Fields:**

- `name` (string)
- `healthCheck.method` (string)

**Response:**

The updated node with the new service added.

**Status Code:** `201 Created`

---

### Update Service

Update an existing service on a node.

```http
PUT /api/nodes/:nodeId/services/:serviceId
```

**Request Body:**

```json
{
  "description": "Updated service description",
  "healthCheck": {
    "interval": 60000
  }
}
```

**Response:**

The updated node with modified service.

---

### Delete Service

Remove a service from a node.

```http
DELETE /api/nodes/:nodeId/services/:serviceId
```

**Response:**

```json
{
  "message": "Service deleted successfully"
}
```

---

### Trigger Manual Health Check

Manually trigger a health check for a specific node.

```http
POST /api/nodes/:id/check
```

**Response:**

```json
{
  "message": "Health check triggered"
}
```

**Note:** The actual check runs asynchronously. Listen to WebSocket events for results.

---

## Dashboard Endpoints

### Get Dashboard Summary

Get overall infrastructure statistics.

```http
GET /api/dashboard/summary
```

**Response:**

```json
{
  "totalNodes": 15,
  "onlineNodes": 12,
  "offlineNodes": 2,
  "degradedNodes": 1,
  "totalServices": 45,
  "onlineServices": 40,
  "lastUpdate": "2024-01-15T10:30:00.000Z"
}
```

---

### Get Alerts

Get current alerts for offline or degraded nodes.

```http
GET /api/dashboard/alerts
```

**Response:**

```json
[
  {
    "nodeId": "65a1b2c3d4e5f6g7h8i9j0k1",
    "nodeName": "Database Server",
    "type": "server",
    "status": "offline",
    "lastCheck": "2024-01-15T10:25:00.000Z",
    "severity": "critical"
  },
  {
    "nodeId": "65a1b2c3d4e5f6g7h8i9j0k2",
    "nodeName": "Cache Server",
    "type": "server",
    "status": "degraded",
    "lastCheck": "2024-01-15T10:28:00.000Z",
    "severity": "warning"
  }
]
```

**Severity Levels:**

- `critical` - Node is offline
- `warning` - Node is degraded

---

## History Endpoints

### Get Node History

Retrieve status history for a specific node.

```http
GET /api/history/:nodeId
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `from` | ISO8601 | Start date for history range |
| `to` | ISO8601 | End date for history range |
| `limit` | number | Maximum results (1-1000, default: 100) |
| `serviceName` | string | Filter by specific service name |

**Example:**

```http
GET /api/history/65a1b2c3d4e5f6g7h8i9j0k1?from=2024-01-14T00:00:00Z&to=2024-01-15T00:00:00Z&limit=50
```

**Response:**

```json
[
  {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k9",
    "nodeId": "65a1b2c3d4e5f6g7h8i9j0k1",
    "status": "online",
    "responseTime": 142,
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
]
```

---

### Get Node Statistics

Get uptime and performance statistics for a node.

```http
GET /api/history/:nodeId/stats
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `period` | string | Time period: `1h`, `24h`, `7d`, `30d` (default: `24h`) |

**Example:**

```http
GET /api/history/65a1b2c3d4e5f6g7h8i9j0k1/stats?period=7d
```

**Response:**

```json
{
  "period": "7d",
  "uptime": "99.85",
  "totalChecks": 2016,
  "onlineChecks": 2013,
  "avgResponseTime": "145.32",
  "history": [
    {
      "status": "online",
      "responseTime": 142,
      "timestamp": "2024-01-15T10:00:00.000Z"
    }
  ]
}
```

**Fields:**

- `uptime` - Percentage (string with 2 decimal places)
- `avgResponseTime` - Average response time in milliseconds (string with 2 decimal places)
- `history` - Last 50 entries for charting

---

## Error Handling

All endpoints return consistent error responses:

### Validation Errors

**Status:** `400 Bad Request`

```json
{
  "errors": [
    {
      "msg": "Invalid value",
      "param": "name",
      "location": "body"
    }
  ]
}
```

### Not Found

**Status:** `404 Not Found`

```json
{
  "error": "Node not found"
}
```

### Server Errors

**Status:** `500 Internal Server Error`

```json
{
  "error": "Failed to fetch nodes",
  "message": "Detailed error message (development only)"
}
```

---

## WebSocket Events

Connect to WebSocket server at the same base URL:

```javascript
const socket = io('http://localhost:5000');
```

### Events Emitted by Server

#### `statusUpdate`

Emitted whenever a node or service status changes.

**Payload:**

```json
{
  "nodeId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "status": "online",
  "responseTime": 145,
  "node": { /* full node object */ },
  "serviceId": "65a1b2c3d4e5f6g7h8i9j0k2",
  "serviceName": "Web Service"
}
```

**Fields:**

- `nodeId` - Always present
- `status` - New status value
- `responseTime` - Optional response time in ms
- `node` - Full updated node object
- `serviceId` - Present if service status changed
- `serviceName` - Present if service status changed

### Client Events

#### `connection`

Standard Socket.IO connection event.

#### `disconnect`

Standard Socket.IO disconnect event.

---

## Rate Limiting

All API endpoints are rate-limited:

- **Window:** 15 minutes
- **Max Requests:** 100 per IP

Exceeding the limit returns:

```json
{
  "message": "Too many requests from this IP, please try again later."
}
```

---

## Health Check Types

### HTTP/HTTPS Check

```json
{
  "method": "http",
  "url": "https://example.com/health",
  "timeout": 5000,
  "interval": 30000,
  "expectedStatus": 200,
  "headers": {
    "Authorization": "Bearer token"
  }
}
```

### TCP Port Check

```json
{
  "method": "tcp",
  "host": "example.com",
  "port": 3306,
  "timeout": 5000,
  "interval": 30000
}
```

### ICMP Ping Check

```json
{
  "method": "icmp",
  "host": "example.com",
  "timeout": 5000,
  "interval": 30000
}
```

**Note:** ICMP checks currently fall back to TCP port 80 due to system privilege requirements.

---

## Testing

Use the included test script:

```bash
cd backend
node test-api.js
```

This will run a comprehensive test suite covering all endpoints.

---

## Example Usage

### Creating a Complete Monitoring Setup

```javascript
// 1. Create root node (Proxmox server)
const proxmox = await axios.post('/api/nodes', {
  name: 'Proxmox Host',
  type: 'proxmox',
  healthCheck: {
    method: 'http',
    url: 'https://proxmox.local:8006',
    timeout: 5000,
    interval: 60000
  }
});

// 2. Create VM under Proxmox
const vm = await axios.post('/api/nodes', {
  name: 'Ubuntu VM',
  type: 'vm',
  parentId: proxmox.data._id,
  healthCheck: {
    method: 'tcp',
    host: '192.168.1.100',
    port: 22,
    timeout: 3000,
    interval: 30000
  }
});

// 3. Add services to VM
await axios.post(`/api/nodes/${vm.data._id}/services`, {
  name: 'Nginx',
  healthCheck: {
    method: 'http',
    url: 'http://192.168.1.100',
    expectedStatus: 200
  }
});

await axios.post(`/api/nodes/${vm.data._id}/services`, {
  name: 'MySQL',
  healthCheck: {
    method: 'tcp',
    host: '192.168.1.100',
    port: 3306
  }
});

// 4. Listen for status updates
socket.on('statusUpdate', (data) => {
  console.log('Status changed:', data);
});
```

---

## Notes

- All timestamps are in ISO 8601 format (UTC)
- MongoDB ObjectIds are 24-character hex strings
- Health checks run automatically based on configured intervals
- Status history is automatically cleaned up after 30 days (TTL index)
- WebSocket connections support CORS from configured origin

---

For implementation details, see the [Development Guide](DEVELOPMENT.md).
