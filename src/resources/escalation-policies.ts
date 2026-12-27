import type { RequestOverrides, Transport } from '../http.js';
import type {
  CreateEscalationPolicyParams,
  EscalationPolicy,
  EscalationPolicyRemoved,
  UpdateEscalationPolicyParams,
} from '../types.js';
import { pathSegment } from './shared.js';

/**
 * Who is alerted, and when, while an incident stays unacknowledged.
 *
 * Step 0 (`afterMinutes: 0`) is the first alert; each later step fires that
 * many minutes after it. A monitor uses its own policy, else the account's
 * default (`isDefault`), else everyone is alerted at once.
 *
 * ```ts
 * await pulsenote.escalationPolicies.create({
 *   name: 'On call',
 *   isDefault: true,
 *   steps: [
 *     { afterMinutes: 0, alertChannelIds: [slack.id], notifyOwnersAndAdmins: false },
 *     { afterMinutes: 15, alertChannelIds: [], notifyOwnersAndAdmins: true },
 *   ],
 *   repeatLastStepMinutes: 30,
 * });
 * ```
 */
export class EscalationPolicies {
  constructor(private readonly transport: Transport) {}

  /** Every escalation policy on this account. */
  async list(options: RequestOverrides = {}): Promise<EscalationPolicy[]> {
    const { data } = await this.transport.request<EscalationPolicy[]>({
      method: 'GET',
      path: '/api/v1/escalation-policies',
      ...options,
    });
    return data;
  }

  /**
   * Create an escalation policy. `isDefault: true` moves the default flag here.
   *
   * @throws {ConflictError} when a policy with that name already exists.
   */
  async create(
    params: CreateEscalationPolicyParams,
    options: RequestOverrides = {},
  ): Promise<EscalationPolicy> {
    const { data } = await this.transport.request<EscalationPolicy>({
      method: 'POST',
      path: '/api/v1/escalation-policies',
      body: params,
      ...options,
    });
    return data;
  }

  /** Fetch one escalation policy. */
  async retrieve(id: string, options: RequestOverrides = {}): Promise<EscalationPolicy> {
    const { data } = await this.transport.request<EscalationPolicy>({
      method: 'GET',
      path: `/api/v1/escalation-policies/${pathSegment(id, 'id')}`,
      ...options,
    });
    return data;
  }

  /**
   * Change a policy. Incidents already under way keep the policy they started
   * with; the change applies from the next incident.
   */
  async update(
    id: string,
    params: UpdateEscalationPolicyParams,
    options: RequestOverrides = {},
  ): Promise<EscalationPolicy> {
    const { data } = await this.transport.request<EscalationPolicy>({
      method: 'PATCH',
      path: `/api/v1/escalation-policies/${pathSegment(id, 'id')}`,
      body: params,
      ...options,
    });
    return data;
  }

  /** Remove a policy. Its monitors fall back to the account default. */
  async delete(id: string, options: RequestOverrides = {}): Promise<EscalationPolicyRemoved> {
    const { data } = await this.transport.request<EscalationPolicyRemoved>({
      method: 'DELETE',
      path: `/api/v1/escalation-policies/${pathSegment(id, 'id')}`,
      ...options,
    });
    return data;
  }
}
