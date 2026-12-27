import { describe, expect, it } from 'vitest';
import type { Monitor } from '../src/index.js';
import { BadRequestError, PermissionDeniedError } from '../src/index.js';
import { createTestClient } from './helpers.js';

const heartbeat: Monitor = {
  id: 'm-1',
  name: 'Nightly backup',
  type: 'heartbeat',
  url: null,
  pingUrl: 'https://api.pulsenote.eu/ping/tok_abc',
  expectedStatus: null,
  timeoutMs: 10_000,
  intervalSeconds: 86_400,
  graceSeconds: 1_800,
  sslCheck: false,
  status: 'pending',
  pausedReason: null,
  region: 'ams3',
  lastCheckedAt: null,
  lastStatusCode: null,
  lastResponseTimeMs: null,
  lastError: null,
  lastPingAt: null,
  sslExpiresAt: null,
  escalationPolicyId: null,
  createdAt: '2026-12-27T10:00:00.000Z',
};

describe('monitors', () => {
  it('creates a heartbeat monitor and hands back its ping URL', async () => {
    const { client, requests } = createTestClient({ status: 201, body: heartbeat });

    const monitor = await client.monitors.create({
      type: 'heartbeat',
      name: 'Nightly backup',
      intervalSeconds: 86_400,
      graceSeconds: 1_800,
    });

    expect(requests[0]?.method).toBe('POST');
    expect(requests[0]?.url.pathname).toBe('/api/v1/monitors');
    expect(requests[0]?.body).toEqual({
      type: 'heartbeat',
      name: 'Nightly backup',
      intervalSeconds: 86_400,
      graceSeconds: 1_800,
    });
    expect(monitor.pingUrl).toBe('https://api.pulsenote.eu/ping/tok_abc');
  });

  it('sends null to reset expectedStatus and the escalation policy', async () => {
    const { client, requests } = createTestClient({ body: heartbeat });

    await client.monitors.update('m-1', { expectedStatus: null, escalationPolicyId: null });

    expect(requests[0]?.method).toBe('PATCH');
    expect(requests[0]?.body).toEqual({ expectedStatus: null, escalationPolicyId: null });
  });

  it('passes the checks limit as a query parameter', async () => {
    const { client, requests } = createTestClient({
      body: [{ checkedAt: '2026-12-27T10:00:00.000Z', ok: true, statusCode: 200, responseTimeMs: 84, error: null }],
    });

    const checks = await client.monitors.checks('m-1', { limit: 5 });

    expect(requests[0]?.url.pathname).toBe('/api/v1/monitors/m-1/checks');
    expect(requests[0]?.url.searchParams.get('limit')).toBe('5');
    expect(checks[0]?.ok).toBe(true);
  });

  it('omits the limit when not given', async () => {
    const { client, requests } = createTestClient({ body: [] });

    await client.monitors.checks('m-1');

    expect(requests[0]?.url.search).toBe('');
  });

  it('retries pause and resume, which are safe to repeat', async () => {
    const { client, requests } = createTestClient([{ status: 503, body: {} }, { body: heartbeat }]);

    await client.monitors.pause('m-1');

    expect(requests).toHaveLength(2);
    expect(requests[1]?.url.pathname).toBe('/api/v1/monitors/m-1/pause');
  });

  // A replayed rotation would invalidate the URL the first call returned.
  it('does not retry a token rotation on its own', async () => {
    const { client, requests } = createTestClient([{ status: 503, body: {} }, { body: heartbeat }]);

    await expect(client.monitors.rotateToken('m-1')).rejects.toThrow();
    expect(requests).toHaveLength(1);
  });

  it('surfaces the plan limit on resume as PermissionDeniedError', async () => {
    const { client } = createTestClient({ status: 403, body: { message: 'Plan limit reached' } });

    await expect(client.monitors.resume('m-1')).rejects.toBeInstanceOf(PermissionDeniedError);
  });

  it('surfaces a refused URL as BadRequestError', async () => {
    const { client } = createTestClient({ status: 400, body: { message: 'Private address' } });

    await expect(client.monitors.create({ url: 'http://10.0.0.1' })).rejects.toBeInstanceOf(BadRequestError);
  });

  it('escapes the id in the path', async () => {
    const { client, requests } = createTestClient({ body: [] });

    await client.monitors.incidents('a/b');

    expect(requests[0]?.url.pathname).toBe('/api/v1/monitors/a%2Fb/incidents');
  });
});
