# NodeStats Infrastructure Monitor

<div align="center">

![NodeStats Logo](https://img.shields.io/badge/NodeStats-Infrastructure_Monitor-00d4ff?style=for-the-badge)

A production-ready, real-time infrastructure monitoring system with intuitive node visualization and comprehensive health checking capabilities.

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=flat-square&logo=socketdotjs&logoColor=white)](https://socket.io/)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Technology Stack](#-technology-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Usage](#-usage)
- [API Documentation](#-api-documentation)
- [Deployment](#-deployment)
- [Development](#-development)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

NodeStats is a comprehensive infrastructure monitoring solution designed for modern IT environments. It provides real-time visibility into server health, service availability, and system performance through an intuitive web interface with interactive node visualization.

### Key Capabilities

- **Real-time Monitoring**: Live status updates via WebSocket connections
- **Interactive Visualization**: Node graph with hierarchical relationships
- **Flexible Health Checks**: Support for HTTP/HTTPS, TCP, and ICMP protocols
- **Configurable Polling**: Customizable check intervals and timeouts per node
- **Multi-Theme Support**: 5 beautiful themes (Dark, Light, Cyberpunk, Ocean, Forest)
- **Hierarchical Organization**: Tree-based node management with parent-child relationships
- **Service Monitoring**: Multiple services per node with individual health tracking
- **Historical Data**: Status history with uptime statistics
- **Alert System**: Real-time alerts for degraded or offline nodes

---

## ✨ Features

### Dashboard
- **Live Infrastructure Map**: Interactive node graph showing all monitored resources
- **Statistics Overview**: Real-time counts of total, online, offline, and degraded nodes
- **Active Alerts Panel**: Critical and warning notifications for immediate attention
- **Response Time Tracking**: Monitor performance metrics for each endpoint

### Configuration
- **Intuitive Tree View**: Hierarchical display of all infrastructure nodes
- **Easy Node Management**: Add, edit, delete nodes with simple forms
- **Service Configuration**: Add multiple services to each node
- **Health Check Setup**: Configure check methods, URLs, intervals, and timeouts
- **Tag System**: Organize nodes with custom tags

### Monitoring
- **Multiple Check Types**:
  - HTTP/HTTPS endpoints
  - TCP port connectivity
  - ICMP ping (with fallback)
- **Configurable Parameters**:
  - Check interval (how often to check)
  - Timeout (maximum wait time)
  - Expected status codes
  - Custom headers
- **Status Tracking**:
  - Online, Offline, Degraded, Unknown states
  - Last check timestamp
  - Last online timestamp
  - Response time metrics

### Themes
- **Dark Theme**: Professional dark interface (default)
- **Light Theme**: Clean light mode for bright environments
- **Cyberpunk Theme**: Neon-inspired futuristic design
- **Ocean Theme**: Calming blue color palette
- **Forest Theme**: Nature-inspired green theme

---

## 🏗 Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   React UI   │  │ Redux Store  │  │  WebSocket   │     │
│  │              │  │              │  │   Client     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTP/WS
┌────────────────────────────▼────────────────────────────────┐
│                       Backend API                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Express    │  │ Socket.IO    │  │   Health     │     │
│  │   Server     │  │   Server     │  │   Check      │     │
│  │              │  │              │  │   Service    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                        MongoDB                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │    Nodes     │  │   Services   │  │   History    │     │
│  │              │  │              │  │              │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

### Component Flow

1. **Frontend** sends requests to Backend API
2. **Backend** manages database operations and health checks
3. **Health Check Service** performs periodic checks on all nodes
4. **WebSocket** broadcasts real-time status updates to clients
5. **MongoDB** stores node configurations and status history

---

## 🛠 Technology Stack

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB
- **Real-time**: Socket.IO
- **HTTP Client**: Axios
- **Validation**: Express Validator
- **Logging**: Winston
- **Security**: Helmet, CORS, Rate Limiting

### Frontend
- **Framework**: React 18+
- **Language**: TypeScript
- **Build Tool**: Vite
- **State Management**: Redux Toolkit
- **Styling**: Styled Components
- **Visualization**: React Flow
- **Charts**: Recharts
- **Notifications**: React Hot Toast
- **Icons**: React Icons

### DevOps
- **Containerization**: Docker & Docker Compose
- **Process Manager**: PM2
- **Web Server**: Nginx
- **Version Control**: Git

---

## 📦 Prerequisites

- **Node.js**: v20 or higher
- **npm**: v9 or higher
- **MongoDB**: v7 or higher
- **Docker** (optional): For containerized deployment

---

## 🚀 Installation

### Option 1: Local Development

1. **Clone the repository**
```bash
git clone <repository-url>
cd NodeStats
```

2. **Install dependencies**
```bash
npm run install:all
```

3. **Configure environment variables**

Backend (.env):
```bash
cd backend
cp .env.example .env
# Edit .env with your configuration
```

Frontend (.env):
```bash
cd frontend
cp .env.example .env
# Edit .env with your configuration
```

4. **Start MongoDB**
```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:7

# Or use a local MongoDB installation
```

5. **Start the application**
```bash
# From root directory
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

### Option 2: Docker Deployment

1. **Clone the repository**
```bash
git clone <repository-url>
cd NodeStats
```

2. **Build and start containers**
```bash
docker-compose up -d
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

---

## ⚙ Configuration

### Backend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/nodestats` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |
| `POLLING_INTERVAL` | Default polling interval (ms) | `30000` |
| `LOG_LEVEL` | Logging level | `info` |

### Frontend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:5000` |
| `VITE_SOCKET_URL` | WebSocket server URL | `http://localhost:5000` |

### Health Check Configuration

Each node supports the following health check parameters:

- **method**: `http`, `https`, `tcp`, `icmp`
- **url**: Full endpoint URL (for HTTP/HTTPS)
- **host**: Hostname or IP (for TCP/ICMP)
- **port**: Port number (for TCP)
- **timeout**: Request timeout in milliseconds
- **interval**: Check interval in milliseconds
- **expectedStatus**: Expected HTTP status code

---

## 📖 Usage

### Adding a Root Node

1. Navigate to **Configuration** page
2. Click **Add Root Node** button
3. Fill in the form:
   - Name (required)
   - Description
   - Type (server, proxmox, vm, container, etc.)
   - Health check configuration
   - Check interval and timeout
   - Tags
4. Click **Create**

### Adding a Child Node

1. Navigate to **Configuration** page
2. Find the parent node in the tree
3. Click the **+** icon next to the parent
4. Fill in the form (same as root node)
5. Click **Create**

### Adding Services to a Node

Services are configured within the node edit form:
1. Edit an existing node
2. Add service details in the services section
3. Configure health check for the service
4. Save the node

### Viewing Infrastructure Map

1. Navigate to **Dashboard** page
2. View the interactive node graph
3. Nodes are color-coded by status:
   - **Green**: Online
   - **Red**: Offline
   - **Yellow**: Degraded
   - **Gray**: Unknown

### Changing Themes

1. Click the theme dropdown in the header
2. Select your preferred theme
3. Theme preference is saved automatically

---

## 🔌 API Documentation

### Nodes Endpoints

#### Get All Nodes
```http
GET /api/nodes
Query Parameters:
  - parentId (optional): Filter by parent ID
  - type (optional): Filter by node type
  - status (optional): Filter by status
```

#### Get Node Tree
```http
GET /api/nodes/tree
Returns hierarchical tree structure
```

#### Get Node by ID
```http
GET /api/nodes/:id
```

#### Create Node
```http
POST /api/nodes
Body: {
  name: string,
  type: string,
  description?: string,
  parentId?: string,
  healthCheck?: HealthCheck,
  tags?: string[]
}
```

#### Update Node
```http
PUT /api/nodes/:id
Body: Partial<Node>
```

#### Delete Node
```http
DELETE /api/nodes/:id
```

#### Add Service
```http
POST /api/nodes/:nodeId/services
Body: Service
```

#### Trigger Manual Check
```http
POST /api/nodes/:id/check
```

### Dashboard Endpoints

#### Get Summary
```http
GET /api/dashboard/summary
Returns overall infrastructure statistics
```

#### Get Alerts
```http
GET /api/dashboard/alerts
Returns current alerts
```

### History Endpoints

#### Get Node History
```http
GET /api/history/:nodeId
Query Parameters:
  - from (optional): Start date
  - to (optional): End date
  - limit (optional): Max results
```

#### Get Node Statistics
```http
GET /api/history/:nodeId/stats
Query Parameters:
  - period: 1h, 24h, 7d, 30d
```

---

## 🚢 Deployment

### Production Deployment with PM2

1. **Build the applications**
```bash
npm run build
```

2. **Start with PM2**
```bash
cd backend
npm run start:pm2
```

### Docker Production Deployment

1. **Update environment variables in docker-compose.yml**

2. **Build and start**
```bash
docker-compose up -d --build
```

3. **View logs**
```bash
docker-compose logs -f
```

### Nginx Reverse Proxy (Optional)

If deploying behind Nginx:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /socket.io {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

---

## 💻 Development

### Running Tests
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### Code Linting
```bash
# Backend
cd backend
npm run lint

# Frontend
cd frontend
npm run lint
```

### Building for Production
```bash
# Build both frontend and backend
npm run build
```

---

## 📁 Project Structure

```
NodeStats/
├── backend/
│   ├── src/
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── utils/           # Utilities
│   │   └── server.ts        # Entry point
│   ├── Dockerfile
│   ├── ecosystem.config.js  # PM2 configuration
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── store/           # Redux store
│   │   ├── services/        # API services
│   │   ├── styles/          # Themes & global styles
│   │   ├── types/           # TypeScript types
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
├── README.md
└── package.json
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🙏 Acknowledgments

- Built with modern web technologies
- Designed for production environments
- Focused on developer experience and user interface

---

## 📞 Support

For support, please open an issue in the GitHub repository.

---

<div align="center">

**Made with ❤️ for infrastructure monitoring**

</div>
