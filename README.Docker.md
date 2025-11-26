# NodeStats Docker Deployment Guide

Complete guide to deploy NodeStats using Docker and Docker Compose.

## Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+
- At least 2GB available RAM
- At least 5GB available disk space

## Quick Start

### 1. Clone and Configure

```bash
# Clone the repository
git clone <repository-url>
cd NodeStats

# Create environment file
cp .env.example .env

# Edit .env with your configuration
nano .env
```

### 2. Build and Start

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Check status
docker-compose ps
```

### 3. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **MongoDB**: localhost:27017

## Services Overview

### MongoDB
- **Image**: mongo:7
- **Port**: 27017
- **Data**: Persistent volume `mongodb_data`
- **Health Check**: Automatic ping every 10s

### Backend (Node.js API)
- **Port**: 5000
- **Tech**: Express + TypeScript + Socket.IO
- **Features**:
  - RESTful API
  - WebSocket for real-time updates
  - Health check monitoring
  - Automatic logging

### Frontend (React + Nginx)
- **Port**: 3000 (80 in container)
- **Tech**: React + Vite + TypeScript
- **Features**:
  - SPA with client-side routing
  - API proxy to backend
  - WebSocket support
  - Static asset caching

## Configuration

### Environment Variables

Edit `.env` file:

```env
# MongoDB
MONGO_PASSWORD=your_secure_password

# Backend
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://mongodb:27017/nodestats
CORS_ORIGIN=http://localhost:3000
LOG_LEVEL=info

# Frontend
VITE_API_URL=http://localhost:5000
VITE_WS_URL=ws://localhost:5000
```

### MongoDB Authentication (Optional)

Uncomment in `docker-compose.yml`:

```yaml
mongodb:
  environment:
    MONGO_INITDB_ROOT_USERNAME: admin
    MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASSWORD:-changeme}
```

Update backend connection:
```env
MONGODB_URI=mongodb://admin:changeme@mongodb:27017/nodestats?authSource=admin
```

## Docker Commands

### Build and Start

```bash
# Build images
docker-compose build

# Start services in detached mode
docker-compose up -d

# Start with rebuild
docker-compose up -d --build

# Start specific service
docker-compose up -d backend
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend

# Last 100 lines
docker-compose logs --tail=100 -f
```

### Stop and Remove

```bash
# Stop services
docker-compose stop

# Stop and remove containers
docker-compose down

# Remove containers and volumes (WARNING: deletes data)
docker-compose down -v

# Remove containers, volumes, and images
docker-compose down -v --rmi all
```

### Restart Services

```bash
# Restart all services
docker-compose restart

# Restart specific service
docker-compose restart backend
```

### Execute Commands

```bash
# Access backend shell
docker-compose exec backend sh

# Access MongoDB shell
docker-compose exec mongodb mongosh

# View backend logs directory
docker-compose exec backend ls -la logs
```

## Troubleshooting

### Check Service Health

```bash
docker-compose ps
```

Look for `healthy` status on all services.

### View Service Logs

```bash
# Backend errors
docker-compose logs backend | grep -i error

# Frontend errors
docker-compose logs frontend | grep -i error

# MongoDB errors
docker-compose logs mongodb | grep -i error
```

### Common Issues

#### Backend can't connect to MongoDB

```bash
# Check MongoDB is healthy
docker-compose ps mongodb

# Check MongoDB logs
docker-compose logs mongodb

# Verify network
docker network inspect nodestats_nodestats-network
```

#### Frontend shows "API Error"

```bash
# Check backend is running
docker-compose ps backend

# Check backend health endpoint
curl http://localhost:5000/api/health

# Check nginx configuration
docker-compose exec frontend cat /etc/nginx/conf.d/default.conf
```

#### Port already in use

```bash
# Find process using port
netstat -ano | findstr :3000  # Windows
lsof -i :3000                 # Linux/Mac

# Change port in docker-compose.yml
ports:
  - "8080:80"  # Use 8080 instead of 3000
```

### Reset Everything

```bash
# Stop and remove everything
docker-compose down -v

# Remove images
docker-compose down -v --rmi all

# Clean up Docker system
docker system prune -a --volumes

# Rebuild from scratch
docker-compose up -d --build
```

## Production Deployment

### Security Checklist

- [ ] Change default passwords
- [ ] Enable MongoDB authentication
- [ ] Use environment-specific `.env` files
- [ ] Configure firewall rules
- [ ] Enable HTTPS (add reverse proxy)
- [ ] Limit exposed ports
- [ ] Regular backups of MongoDB volume
- [ ] Update base images regularly

### Reverse Proxy (Nginx/Traefik)

Example Nginx reverse proxy:

```nginx
server {
    listen 443 ssl http2;
    server_name nodestats.example.com;

    ssl_certificate /etc/ssl/certs/cert.pem;
    ssl_certificate_key /etc/ssl/private/key.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Backup MongoDB

```bash
# Create backup
docker-compose exec mongodb mongodump --out=/data/backup

# Copy backup to host
docker cp nodestats-mongodb:/data/backup ./mongodb-backup

# Restore backup
docker-compose exec mongodb mongorestore /data/backup
```

### Monitor Resources

```bash
# Container stats
docker stats

# Disk usage
docker system df

# Volume size
docker volume ls
docker volume inspect nodestats_mongodb_data
```

## Development vs Production

### Development

```yaml
# docker-compose.dev.yml
services:
  backend:
    volumes:
      - ./backend:/app
      - /app/node_modules
    command: npm run dev
```

### Production

Use the provided `docker-compose.yml` (optimized for production).

## Updates and Maintenance

### Update Application

```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose up -d --build
```

### Update Base Images

```bash
# Pull latest images
docker-compose pull

# Restart with new images
docker-compose up -d
```

### Clean Up Old Images

```bash
# Remove unused images
docker image prune -a

# Remove unused volumes
docker volume prune
```

## Support

For issues and questions:
- Check logs: `docker-compose logs`
- Verify health: `docker-compose ps`
- Review configuration: `.env` and `docker-compose.yml`
