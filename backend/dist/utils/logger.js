"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const winston_1 = require("winston");
/**
 * Logger configuration for the application
 * Uses Winston for structured logging
 */
const logger = (0, winston_1.createLogger)({
    level: process.env.LOG_LEVEL || 'info',
    format: winston_1.format.combine(winston_1.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), winston_1.format.errors({ stack: true }), winston_1.format.splat(), winston_1.format.json()),
    defaultMeta: { service: 'nodestats-backend' },
    transports: [
        // Write all logs with level 'error' and below to error.log
        new winston_1.transports.File({ filename: 'logs/error.log', level: 'error' }),
        // Write all logs to combined.log
        new winston_1.transports.File({ filename: 'logs/combined.log' })
    ]
});
// If we're not in production, log to the console with colorized output
if (process.env.NODE_ENV !== 'production') {
    logger.add(new winston_1.transports.Console({
        format: winston_1.format.combine(winston_1.format.colorize(), winston_1.format.simple())
    }));
}
exports.default = logger;
//# sourceMappingURL=logger.js.map