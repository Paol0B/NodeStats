"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Node = exports.NodeStatus = exports.CheckMethod = void 0;
const mongoose_1 = __importStar(require("mongoose"));
/**
 * Health check method types supported by the system
 */
var CheckMethod;
(function (CheckMethod) {
    CheckMethod["HTTP"] = "http";
    CheckMethod["HTTPS"] = "https";
    CheckMethod["TCP"] = "tcp";
    CheckMethod["ICMP"] = "icmp";
})(CheckMethod || (exports.CheckMethod = CheckMethod = {}));
/**
 * Status of a node or service
 */
var NodeStatus;
(function (NodeStatus) {
    NodeStatus["ONLINE"] = "online";
    NodeStatus["OFFLINE"] = "offline";
    NodeStatus["DEGRADED"] = "degraded";
    NodeStatus["UNKNOWN"] = "unknown";
})(NodeStatus || (exports.NodeStatus = NodeStatus = {}));
/**
 * Service schema for embedded documents
 */
const ServiceSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    description: { type: String },
    healthCheck: {
        method: { type: String, enum: Object.values(CheckMethod), required: true },
        url: { type: String },
        host: { type: String },
        port: { type: Number },
        timeout: { type: Number, default: 5000 },
        interval: { type: Number, default: 30000 },
        expectedStatus: { type: Number, default: 200 },
        headers: { type: Map, of: String }
    },
    status: {
        type: String,
        enum: Object.values(NodeStatus),
        default: NodeStatus.UNKNOWN
    },
    lastCheck: { type: Date },
    lastOnline: { type: Date },
    responseTime: { type: Number },
    position: {
        x: { type: Number },
        y: { type: Number }
    }
});
/**
 * Node schema for infrastructure monitoring
 */
const NodeSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    description: { type: String },
    type: { type: String, required: true, default: 'server' },
    parentId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Node' },
    healthCheck: {
        method: { type: String, enum: Object.values(CheckMethod) },
        url: { type: String },
        host: { type: String },
        port: { type: Number },
        timeout: { type: Number, default: 5000 },
        interval: { type: Number, default: 30000 },
        expectedStatus: { type: Number, default: 200 },
        headers: { type: Map, of: String }
    },
    services: [ServiceSchema],
    status: {
        type: String,
        enum: Object.values(NodeStatus),
        default: NodeStatus.UNKNOWN
    },
    lastCheck: { type: Date },
    lastOnline: { type: Date },
    responseTime: { type: Number },
    position: {
        x: { type: Number, default: 0 },
        y: { type: Number, default: 0 }
    },
    tags: [{ type: String }],
    metadata: { type: Map, of: mongoose_1.Schema.Types.Mixed }
}, {
    timestamps: true
});
// Indexes for better query performance
NodeSchema.index({ parentId: 1 });
NodeSchema.index({ status: 1 });
NodeSchema.index({ type: 1 });
exports.Node = mongoose_1.default.model('Node', NodeSchema);
//# sourceMappingURL=Node.js.map