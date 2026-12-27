import type { RequestOverrides, Transport } from '../http.js';
import type {
  AlertChannel,
  AlertChannelRemoved,
  AlertChannelTestResult,
  CreateAlertChannelParams,
} from '../types.js';
import { pathSegment } from './shared.js';

/**
 * Where Pulsecheck alerts go besides the account's owners and admins: a Slack
 * incoming webhook, or up to ten extra e-mail addresses. Name them in an
 * {@link EscalationPolicies escalation policy} step to choose who hears when.
 */
export class AlertChannels {
  constructor(private readonly transport: Transport) {}

  /** Every alert channel on this account. */
  async list(options: RequestOverrides = {}): Promise<AlertChannel[]> {
    const { data } = await this.transport.request<AlertChannel[]>({
      method: 'GET',
      path: '/api/v1/alert-channels',
      ...options,
    });
    return data;
  }

  /**
   * Add a Slack webhook (`https://hooks.slack.com/services/…`) or extra e-mail
   * recipients. The webhook URL is stored encrypted and never returned.
   *
   * @throws {BadRequestError} when the URL or an address is not accepted.
   */
  async create(
    params: CreateAlertChannelParams,
    options: RequestOverrides = {},
  ): Promise<AlertChannel> {
    const { data } = await this.transport.request<AlertChannel>({
      method: 'POST',
      path: '/api/v1/alert-channels',
      body: params,
      ...options,
    });
    return data;
  }

  /** Fetch one alert channel. */
  async retrieve(id: string, options: RequestOverrides = {}): Promise<AlertChannel> {
    const { data } = await this.transport.request<AlertChannel>({
      method: 'GET',
      path: `/api/v1/alert-channels/${pathSegment(id, 'id')}`,
      ...options,
    });
    return data;
  }

  /** Remove an alert channel. Escalation steps that named it fall back to the owners and admins. */
  async delete(id: string, options: RequestOverrides = {}): Promise<AlertChannelRemoved> {
    const { data } = await this.transport.request<AlertChannelRemoved>({
      method: 'DELETE',
      path: `/api/v1/alert-channels/${pathSegment(id, 'id')}`,
      ...options,
    });
    return data;
  }

  /**
   * Post a test message to a Slack channel. A success clears a channel that
   * was marked broken.
   *
   * @throws {BadRequestError} for an e-mail channel.
   */
  async test(id: string, options: RequestOverrides = {}): Promise<AlertChannelTestResult> {
    const { data } = await this.transport.request<AlertChannelTestResult>({
      method: 'POST',
      path: `/api/v1/alert-channels/${pathSegment(id, 'id')}/test`,
      ...options,
    });
    return data;
  }
}
