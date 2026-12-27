import type { RequestOverrides, Transport } from '../http.js';
import type {
  CreateMonitorParams,
  ListMonitorChecksParams,
  Monitor,
  MonitorCheck,
  MonitorIncident,
  MonitorRemoved,
  UpdateMonitorParams,
} from '../types.js';
import { pathSegment } from './shared.js';

/**
 * Pulsecheck monitors: an `http` monitor checks a URL (status code and
 * certificate expiry) from Amsterdam; a `heartbeat` monitor expects your cron
 * job to call its `pingUrl` and alerts when a run is missed or reports failure.
 *
 * ```ts
 * const backup = await pulsenote.monitors.create({
 *   type: 'heartbeat',
 *   name: 'Nightly backup',
 *   intervalSeconds: 86_400,
 *   graceSeconds: 1_800,
 * });
 * // In the job, after it succeeded:  await fetch(backup.pingUrl!);
 * // …or report a failure at once:    await fetch(`${backup.pingUrl}/fail`);
 * ```
 */
export class Monitors {
  constructor(private readonly transport: Transport) {}

  /** Every monitor on this account, with uptime and the 24-hour mean response time. */
  async list(options: RequestOverrides = {}): Promise<Monitor[]> {
    const { data } = await this.transport.request<Monitor[]>({
      method: 'GET',
      path: '/api/v1/monitors',
      ...options,
    });
    return data;
  }

  /**
   * Create an HTTP or heartbeat monitor. For HTTP only `url` is required;
   * private, reserved and internal addresses are refused.
   *
   * @throws {BadRequestError} when the URL or an interval is not accepted.
   * @throws {PermissionDeniedError} when the plan's monitor limit is reached.
   */
  async create(params: CreateMonitorParams, options: RequestOverrides = {}): Promise<Monitor> {
    const { data } = await this.transport.request<Monitor>({
      method: 'POST',
      path: '/api/v1/monitors',
      body: params,
      ...options,
    });
    return data;
  }

  /** Fetch one monitor. */
  async retrieve(id: string, options: RequestOverrides = {}): Promise<Monitor> {
    const { data } = await this.transport.request<Monitor>({
      method: 'GET',
      path: `/api/v1/monitors/${pathSegment(id, 'id')}`,
      ...options,
    });
    return data;
  }

  /**
   * Change a monitor. Only the fields you pass change; `null` resets
   * `expectedStatus` (any 2xx) or `escalationPolicyId` (the account default).
   */
  async update(
    id: string,
    params: UpdateMonitorParams,
    options: RequestOverrides = {},
  ): Promise<Monitor> {
    const { data } = await this.transport.request<Monitor>({
      method: 'PATCH',
      path: `/api/v1/monitors/${pathSegment(id, 'id')}`,
      body: params,
      ...options,
    });
    return data;
  }

  /** Delete a monitor and its history. */
  async delete(id: string, options: RequestOverrides = {}): Promise<MonitorRemoved> {
    const { data } = await this.transport.request<MonitorRemoved>({
      method: 'DELETE',
      path: `/api/v1/monitors/${pathSegment(id, 'id')}`,
      ...options,
    });
    return data;
  }

  /** Stop checking without deleting. Safe to repeat, so it is retried like a `GET`. */
  async pause(id: string, options: RequestOverrides = {}): Promise<Monitor> {
    const { data } = await this.transport.request<Monitor>({
      method: 'POST',
      path: `/api/v1/monitors/${pathSegment(id, 'id')}/pause`,
      idempotent: true,
      ...options,
    });
    return data;
  }

  /**
   * Resume a paused monitor. Safe to repeat, so it is retried like a `GET`.
   *
   * @throws {PermissionDeniedError} when resuming would exceed the plan's limit.
   */
  async resume(id: string, options: RequestOverrides = {}): Promise<Monitor> {
    const { data } = await this.transport.request<Monitor>({
      method: 'POST',
      path: `/api/v1/monitors/${pathSegment(id, 'id')}/resume`,
      idempotent: true,
      ...options,
    });
    return data;
  }

  /** Recent check results of an HTTP monitor, newest first. */
  async checks(
    id: string,
    params: ListMonitorChecksParams = {},
    options: RequestOverrides = {},
  ): Promise<MonitorCheck[]> {
    const { data } = await this.transport.request<MonitorCheck[]>({
      method: 'GET',
      path: `/api/v1/monitors/${pathSegment(id, 'id')}/checks`,
      query: { limit: params.limit },
      ...options,
    });
    return data;
  }

  /** Incidents of a monitor, newest first. */
  async incidents(id: string, options: RequestOverrides = {}): Promise<MonitorIncident[]> {
    const { data } = await this.transport.request<MonitorIncident[]>({
      method: 'GET',
      path: `/api/v1/monitors/${pathSegment(id, 'id')}/incidents`,
      ...options,
    });
    return data;
  }

  /**
   * Issue a new `pingUrl` for a heartbeat monitor. The old one stops working
   * at once, so update your job before its next run.
   *
   * @throws {BadRequestError} for an HTTP monitor, which has no ping URL.
   */
  async rotateToken(id: string, options: RequestOverrides = {}): Promise<Monitor> {
    const { data } = await this.transport.request<Monitor>({
      method: 'POST',
      path: `/api/v1/monitors/${pathSegment(id, 'id')}/rotate-token`,
      ...options,
    });
    return data;
  }
}
