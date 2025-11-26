"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const mongoose_1 = __importDefault(require("mongoose"));
const socket_io_1 = require("socket.io");
const http_1 = require("http");
const dotenv_1 = __importDefault(require("dotenv"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const logger_1 = __importDefault(require("./utils/logger"));
const HealthCheckService_1 = require("./services/HealthCheckService");
const nodes_1 = __importDefault(require("./routes/nodes"));
const history_1 = __importDefault(require("./routes/history"));
const dashboard_1 = __importDefault(require("./routes/dashboard"));
const config_1 = __importDefault(require("./routes/config"));
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
exports.app = app;
const httpServer = (0, http_1.createServer)(app);
// Socket.IO setup
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
        methods: ['GET', 'POST']
    }
});
exports.io = io;
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/nodestats';
/**
 * Middleware Configuration
 */
// Security headers
app.use((0, helmet_1.default)({
    contentSecurityPolicy: false, // Allow Socket.IO connections
}));
// CORS
app.use((0, cors_1.default)({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
}));
// Compression
app.use((0, compression_1.default)());
// Body parsing
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Rate limiting
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);
// Request logging
app.use((req, _res, next) => {
    logger_1.default.info(`${req.method} ${req.path}`);
    next();
});
/**
 * Routes
 */
app.use('/api/nodes', nodes_1.default);
app.use('/api/history', history_1.default);
app.use('/api/dashboard', dashboard_1.default);
app.use('/api/config', config_1.default);
// Health check endpoint
// Health check endpoint
app.get('/api/health', (_req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date(),
        uptime: process.uptime()
    });
});
// Root endpoint
app.get('/', (_req, res) => {
    res.json({
        message: 'NodeStats Infrastructure Monitoring API',
        version: '1.0.0'
    });
});
/**
 * Error Handling
 */
app.use((err, _req, res, _next) => {
    logger_1.default.error('Unhandled error:', err);
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});
// 404 handler
app.use((_req, res) => {
    res.status(404).json({ error: 'Route not found' });
});
/**
 * Socket.IO Event Handlers
 */
io.on('connection', (socket) => {
    logger_1.default.info(`Client connected: ${socket.id}`);
    socket.on('disconnect', () => {
        logger_1.default.info(`Client disconnected: ${socket.id}`);
    });
});
/**
 * Health Check Service Events
 * Broadcast status changes to all connected clients
 */
HealthCheckService_1.healthCheckService.on('statusChange', (data) => {
    io.emit('statusUpdate', data);
    logger_1.default.debug('Status update broadcasted to clients');
});
/**
 * Database Connection
 */
async function connectDatabase() {
    try {
        await mongoose_1.default.connect(MONGODB_URI);
        logger_1.default.info('Connected to MongoDB');
    }
    catch (error) {
        logger_1.default.error('MongoDB connection error:', error);
        process.exit(1);
    }
}
/**
 * Server Startup
 */
async function startServer() {
    try {
        // Connect to database
        await connectDatabase();
        // Start health check service
        await HealthCheckService_1.healthCheckService.start();
        // Start HTTP server
        httpServer.listen(PORT, () => {
            logger_1.default.info(`Server running on port ${PORT}`);
            logger_1.default.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
        });
    }
    catch (error) {
        logger_1.default.error('Failed to start server:', error);
        process.exit(1);
    }
}
/**
 * Graceful Shutdown
 */
process.on('SIGTERM', async () => {
    logger_1.default.info('SIGTERM received, shutting down gracefully');
    HealthCheckService_1.healthCheckService.stop();
    httpServer.close(() => {
        logger_1.default.info('HTTP server closed');
    });
    await mongoose_1.default.connection.close();
    logger_1.default.info('MongoDB connection closed');
    process.exit(0);
});
process.on('SIGINT', async () => {
    logger_1.default.info('SIGINT received, shutting down gracefully');
    HealthCheckService_1.healthCheckService.stop();
    httpServer.close(() => {
        logger_1.default.info('HTTP server closed');
    });
    await mongoose_1.default.connection.close();
    logger_1.default.info('MongoDB connection closed');
    process.exit(0);
});
// Start the server
startServer();
//# sourceMappingURL=server.js.map