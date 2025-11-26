import { INode } from '../models/Node';
import { EventEmitter } from 'events';
/**
 * HealthCheckService
 * Manages health checks for all nodes and services
 * Emits events when status changes occur
 */
export declare class HealthCheckService extends EventEmitter {
    private checkIntervals;
    private isRunning;
    /**
     * Start the health check service
     */
    start(): Promise<void>;
    /**
     * Stop the health check service
     */
    stop(): void;
    /**
     * Initialize health checks for all nodes
     */
    private initializeChecks;
    /**
     * Schedule health check for a specific node
     */
    scheduleNodeCheck(node: INode): void;
    /**
     * Remove scheduled check for a node
     */
    removeNodeCheck(nodeId: string): void;
    /**
     * Perform health check on a node and its services
     */
    private checkNode;
    /**
     * Perform a single health check based on the method
     */
    private performCheck;
    /**
     * Perform HTTP/HTTPS health check
     */
    private performHttpCheck;
    /**
     * Perform TCP health check
     */
    private performTcpCheck;
    /**
     * Perform ICMP (ping) health check
     */
    private performIcmpCheck;
    /**
     * Update node status in database
     */
    private updateNodeStatus;
    /**
     * Update service status within a node
     */
    private updateServiceStatus;
    /**
     * Update overall node status based on service statuses
     */
    private updateOverallNodeStatus;
    /**
     * Manually trigger a check for a specific node
     */
    triggerNodeCheck(nodeId: string): Promise<void>;
}
export declare const healthCheckService: HealthCheckService;
//# sourceMappingURL=HealthCheckService.d.ts.map