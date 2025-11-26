# Development Guide

Complete guide for developers working on the NodeStats project.

## Table of Contents

- [Development Setup](#development-setup)
- [Project Architecture](#project-architecture)
- [Code Organization](#code-organization)
- [Development Workflow](#development-workflow)
- [Testing](#testing)
- [Code Standards](#code-standards)
- [Adding Features](#adding-features)
- [Troubleshooting](#troubleshooting)

## Development Setup

### Initial Setup

```bash
# Clone repository
git clone <repository-url>
cd NodeStats

# Install dependencies
npm run install:all

# Set up environment files
cd backend && cp .env.example .env
cd ../frontend && cp .env.example .env
```

### Running in Development Mode

```bash
# Terminal 1: Start MongoDB
docker run -d -p 27017:27017 --name nodestats-mongodb mongo:7

# Terminal 2: Start backend and frontend
npm run dev
```

The development servers will start with hot-reload enabled:
- Backend: http://localhost:5000 (with nodemon)
- Frontend: http://localhost:5173 (with Vite HMR)

## Project Architecture

### Backend Architecture

```
backend/src/
├── models/              # Mongoose schemas
│   ├── Node.ts          # Node model
│   ├── StatusHistory.ts # History tracking
│   └── Config.ts        # App configuration
├── routes/              # Express routes
│   ├── nodes.ts         # Node CRUD operations
│   ├── history.ts       # Historical data
│   └── dashboard.ts     # Dashboard metrics
├── services/            # Business logic
│   └── HealthCheckService.ts
├── utils/               # Utilities
│   └── logger.ts        # Winston logger
└── server.ts            # Application entry
```

### Frontend Architecture

```
frontend/src/
├── components/          # React components
│   ├── common/          # Reusable components
│   ├── dashboard/       # Dashboard components
│   ├── configuration/   # Config components
│   └── layout/          # Layout components
├── pages/               # Page components
│   ├── DashboardPage.tsx
│   └── ConfigurationPage.tsx
├── store/               # Redux store
│   ├── slices/          # Redux slices
│   │   ├── nodesSlice.ts
│   │   ├── dashboardSlice.ts
│   │   └── uiSlice.ts
│   ├── hooks.ts         # Typed hooks
│   └── index.ts         # Store config
├── services/            # API clients
│   ├── api.ts           # REST API
│   └── websocket.ts     # WebSocket
├── styles/              # Styling
│   ├── themes.ts        # Theme definitions
│   └── GlobalStyles.ts  # Global styles
└── types/               # TypeScript types
```

## Code Organization

### Backend Patterns

#### Model Definition
```typescript
// models/Example.ts
import mongoose, { Document, Schema } from 'mongoose';

export interface IExample extends Document {
  name: string;
  createdAt: Date;
}

const ExampleSchema = new Schema<IExample>({
  name: { type: String, required: true }
}, { timestamps: true });

export const Example = mongoose.model<IExample>('Example', ExampleSchema);
```

#### Route Definition
```typescript
// routes/example.ts
import { Router } from 'express';
import { Example } from '../models/Example';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const items = await Example.find({});
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Internal error' });
  }
});

export default router;
```

#### Service Pattern
```typescript
// services/ExampleService.ts
import { EventEmitter } from 'events';

export class ExampleService extends EventEmitter {
  async performAction() {
    // Business logic here
    this.emit('actionCompleted', data);
  }
}

export const exampleService = new ExampleService();
```

### Frontend Patterns

#### Component Definition
```typescript
// components/Example.tsx
import React from 'react';
import styled from 'styled-components';

const Container = styled.div`
  padding: ${({ theme }) => theme.spacing.md};
`;

interface ExampleProps {
  title: string;
}

export const Example: React.FC<ExampleProps> = ({ title }) => {
  return <Container>{title}</Container>;
};
```

#### Redux Slice
```typescript
// store/slices/exampleSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchData = createAsyncThunk('example/fetch', async () => {
  const response = await api.get('/example');
  return response.data;
});

const exampleSlice = createSlice({
  name: 'example',
  initialState: { data: [], loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchData.fulfilled, (state, action) => {
      state.data = action.payload;
    });
  },
});

export default exampleSlice.reducer;
```

## Development Workflow

### 1. Creating a New Feature

```bash
# Create feature branch
git checkout -b feature/my-feature

# Make changes
# ... code ...

# Test locally
npm run dev

# Commit with descriptive message
git commit -m "feat: add new monitoring feature"

# Push and create PR
git push origin feature/my-feature
```

### 2. Commit Message Convention

Follow conventional commits:

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes (formatting)
- `refactor:` Code refactoring
- `test:` Adding tests
- `chore:` Maintenance tasks

### 3. Code Review Checklist

- [ ] Code follows TypeScript best practices
- [ ] All functions have proper type definitions
- [ ] Components are properly typed
- [ ] Error handling is implemented
- [ ] Code is commented where necessary
- [ ] No console.logs in production code
- [ ] Performance considered
- [ ] Security implications reviewed

## Testing

### Backend Testing

```bash
cd backend

# Run tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test
npm test -- models/Node.test.ts
```

### Frontend Testing

```bash
cd frontend

# Run tests
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm test -- --watch
```

### Manual Testing Checklist

- [ ] All API endpoints respond correctly
- [ ] WebSocket connections establish properly
- [ ] Health checks execute on schedule
- [ ] UI updates in real-time
- [ ] All themes render correctly
- [ ] Forms validate input properly
- [ ] Error states display correctly
- [ ] Mobile responsiveness works

## Code Standards

### TypeScript

```typescript
// ✅ Good
interface User {
  id: string;
  name: string;
  email: string;
}

function getUser(id: string): Promise<User> {
  return api.get(`/users/${id}`);
}

// ❌ Bad
function getUser(id: any): any {
  return api.get(`/users/${id}`);
}
```

### React Components

```typescript
// ✅ Good
interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
}

export const Button: React.FC<ButtonProps> = ({ 
  onClick, 
  children, 
  variant = 'primary' 
}) => {
  return (
    <StyledButton variant={variant} onClick={onClick}>
      {children}
    </StyledButton>
  );
};

// ❌ Bad
export const Button = (props: any) => {
  return <button {...props} />;
};
```

### Styled Components

```typescript
// ✅ Good
const Button = styled.button<{ variant: 'primary' | 'secondary' }>`
  padding: ${({ theme }) => theme.spacing.md};
  background: ${({ theme, variant }) => 
    variant === 'primary' ? theme.colors.primary : theme.colors.secondary
  };
`;

// ❌ Bad
const Button = styled.button`
  padding: 16px;
  background: #00d4ff;
`;
```

## Adding Features

### Adding a New Backend Endpoint

1. **Create the route handler**
```typescript
// routes/newFeature.ts
import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  // Implementation
});

export default router;
```

2. **Register the route**
```typescript
// server.ts
import newFeatureRouter from './routes/newFeature';
app.use('/api/new-feature', newFeatureRouter);
```

### Adding a New Frontend Component

1. **Create the component**
```typescript
// components/NewComponent.tsx
import React from 'react';
import styled from 'styled-components';

export const NewComponent: React.FC = () => {
  return <Container>New Component</Container>;
};
```

2. **Add to appropriate page**
```typescript
// pages/DashboardPage.tsx
import { NewComponent } from '../components/NewComponent';

// Use in render
<NewComponent />
```

### Adding a New Theme

1. **Define theme**
```typescript
// styles/themes.ts
export const customTheme: Theme = {
  name: 'Custom',
  colors: {
    primary: '#ff0000',
    // ... other colors
  },
  // ... other properties
};
```

2. **Register theme**
```typescript
export const themes = {
  // ... existing themes
  custom: customTheme,
};
```

## Troubleshooting

### Common Issues

#### Backend won't start
```bash
# Check if MongoDB is running
docker ps | grep mongo

# Check if port is in use
lsof -i :5000

# Check logs
cd backend
npm run dev
```

#### Frontend build errors
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Check TypeScript errors
npm run build
```

#### WebSocket not connecting
```bash
# Verify CORS settings in backend
# Check VITE_SOCKET_URL in frontend/.env
# Verify Socket.IO is running on backend
```

### Debug Mode

Enable debug logging:

```bash
# Backend
LOG_LEVEL=debug npm run dev

# Frontend
VITE_LOG_LEVEL=debug npm run dev
```

### Performance Profiling

```typescript
// Backend
import { performance } from 'perf_hooks';

const start = performance.now();
await someOperation();
const end = performance.now();
console.log(`Operation took ${end - start}ms`);

// Frontend
console.time('render');
// ... render logic
console.timeEnd('render');
```

## Additional Resources

- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [React Documentation](https://react.dev/)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Socket.IO Documentation](https://socket.io/docs/)

## Getting Help

- Check existing issues on GitHub
- Review the main [README.md](./README.md)
- Consult the [Quick Start Guide](./QUICKSTART.md)
