import type { RequestOverrides, Transport } from '../http.js';
import type {
  CreateStatusPageParams,
  StatusPage,
  StatusPageMonitorInput,
  StatusPageRemoved,
  UpdateStatusPageParams,
} from '../types.js';
import { pathSegment } from './shared.js';

/**
 * Public status pages at `pulsenote.eu/status/<slug>`, built from your
 * monitors. The public page shows names, state, uptime and incidents — never a
 * monitor's URL or ping token.
 */
export class StatusPages {
  constructor(private readonly transport: Transport) {}

  /** Every status page on this account. */
  async list(options: RequestOverrides = {}): Promise<StatusPage[]> {
    const { data } = await this.transport.request<StatusPage[]>({
      method: 'GET',
      path: '/api/v1/status-pages',
      ...options,
    });
    return data;
  }

  /**
   * Create a status page. It stays unpublished unless `isPublished: true`.
   *
   * @throws {ConflictError} when the slug is taken.
   * @throws {PermissionDeniedError} when the plan's status-page limit is reached.
   */
  async create(
    params: CreateStatusPageParams,
    options: RequestOverrides = {},
  ): Promise<StatusPage> {
    const { data } = await this.transport.request<StatusPage>({
      method: 'POST',
      path: '/api/v1/status-pages',
      body: params,
      ...options,
    });
    return data;
  }

  /** Fetch one status page. */
  async retrieve(id: string, options: RequestOverrides = {}): Promise<StatusPage> {
    const { data } = await this.transport.request<StatusPage>({
      method: 'GET',
      path: `/api/v1/status-pages/${pathSegment(id, 'id')}`,
      ...options,
    });
    return data;
  }

  /**
   * Change title, slug, description, publication and (optionally) the full
   * monitor list, all in one transaction.
   *
   * @throws {ConflictError} when the new slug is taken.
   */
  async update(
    id: string,
    params: UpdateStatusPageParams,
    options: RequestOverrides = {},
  ): Promise<StatusPage> {
    const { data } = await this.transport.request<StatusPage>({
      method: 'PATCH',
      path: `/api/v1/status-pages/${pathSegment(id, 'id')}`,
      body: params,
      ...options,
    });
    return data;
  }

  /** Delete a status page. Its monitors stay. */
  async delete(id: string, options: RequestOverrides = {}): Promise<StatusPageRemoved> {
    const { data } = await this.transport.request<StatusPageRemoved>({
      method: 'DELETE',
      path: `/api/v1/status-pages/${pathSegment(id, 'id')}`,
      ...options,
    });
    return data;
  }

  /** Replace the page's monitors — attach, detach and reorder in one call. */
  async setMonitors(
    id: string,
    monitors: StatusPageMonitorInput[],
    options: RequestOverrides = {},
  ): Promise<StatusPage> {
    const { data } = await this.transport.request<StatusPage>({
      method: 'PUT',
      path: `/api/v1/status-pages/${pathSegment(id, 'id')}/monitors`,
      body: { monitors },
      ...options,
    });
    return data;
  }

  /**
   * Add one monitor at the end of the page.
   *
   * @throws {ConflictError} when the monitor is already on the page.
   */
  async attachMonitor(
    id: string,
    monitor: StatusPageMonitorInput,
    options: RequestOverrides = {},
  ): Promise<StatusPage> {
    const { data } = await this.transport.request<StatusPage>({
      method: 'POST',
      path: `/api/v1/status-pages/${pathSegment(id, 'id')}/monitors`,
      body: monitor,
      ...options,
    });
    return data;
  }

  /** Take one monitor off the page. The monitor itself is not touched. */
  async detachMonitor(
    id: string,
    monitorId: string,
    options: RequestOverrides = {},
  ): Promise<StatusPage> {
    const { data } = await this.transport.request<StatusPage>({
      method: 'DELETE',
      path: `/api/v1/status-pages/${pathSegment(id, 'id')}/monitors/${pathSegment(monitorId, 'monitorId')}`,
      ...options,
    });
    return data;
  }
}
