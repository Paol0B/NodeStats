# Quick Start Guide

This guide will help you get NodeStats up and running in minutes.

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js v20+ installed (`node --version`)
- ✅ npm v9+ installed (`npm --version`)
- ✅ MongoDB running locally or via Docker

## 🚀 Quick Start (5 minutes)

### Step 1: Install Dependencies

```bash
# From the root directory
npm run install:all
```

This will install dependencies for both backend and frontend.

### Step 2: Start MongoDB

**Option A: Using Docker (Recommended)**
```bash
docker run -d -p 27017:27017 --name nodestats-mongodb mongo:7
```

**Option B: Local MongoDB**
```bash
# Make sure MongoDB is running on port 27017
mongod
```

### Step 3: Start the Application

```bash
# From the root directory
npm run dev
```

This starts both backend and frontend concurrently.

### Step 4: Access the Application

Open your browser and navigate to:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

## 🎯 First Steps

### 1. Create Your First Node

1. Navigate to the **Configuration** page (sidebar menu)
2. Click **Add Root Node**
3. Fill in the form:
   - **Name**: "My First Server"
   - **Type**: "Server"
   - **Health Check Method**: "HTTP"
   - **URL**: "https://httpstat.us/200"
   - **Check Interval**: 30000 (30 seconds)
4. Click **Create**

### 2. View Your Infrastructure

1. Navigate to the **Dashboard** page
2. See your node appear on the interactive map
3. Watch the real-time status updates

### 3. Add More Nodes

Create a hierarchical structure:
- Root Node: "Data Center 1"
  - Child Node: "Proxmox Server 1"
    - Child Node: "VM - Web Server"
    - Child Node: "VM - Database Server"

## 🐳 Docker Quick Start (Even Faster!)

If you prefer using Docker:

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Access the application at http://localhost:3000

## 🔧 Common Issues

### MongoDB Connection Error
```bash
# Check if MongoDB is running
docker ps | grep mongo

# Or start it
docker start nodestats-mongodb
```

### Port Already in Use
```bash
# Change ports in .env files:
# backend/.env -> PORT=5001
# frontend/.env -> VITE_API_URL=http://localhost:5001
```

### Dependencies Installation Failed
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules backend/node_modules frontend/node_modules
npm run install:all
```

## 📚 Next Steps

1. **Explore Themes**: Try different themes from the header dropdown
2. **Add Services**: Add multiple services to monitor on each node
3. **Check History**: View uptime statistics and response times
4. **Set Up Alerts**: Monitor the alerts panel for any issues

## 🎓 Learning Resources

- [Full Documentation](./README.md)
- [API Reference](./README.md#-api-documentation)
- [Deployment Guide](./README.md#-deployment)

## 💡 Example Configurations

### HTTP Health Check
```json
{
  "method": "http",
  "url": "https://api.example.com/health",
  "interval": 30000,
  "timeout": 5000,
  "expectedStatus": 200
}
```

### TCP Port Check
```json
{
  "method": "tcp",
  "host": "192.168.1.100",
  "port": 22,
  "interval": 30000,
  "timeout": 5000
}
```

### Proxmox Node Example
```json
{
  "name": "Proxmox Server",
  "type": "proxmox",
  "healthCheck": {
    "method": "https",
    "url": "https://proxmox.local:8006",
    "interval": 60000,
    "timeout": 10000
  }
}
```

## 🎉 You're Ready!

Your NodeStats infrastructure monitoring system is now running. Start adding your infrastructure nodes and enjoy real-time monitoring!

For production deployment, see the [Deployment Guide](./README.md#-deployment).
