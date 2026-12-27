import { describe, expect, it } from 'vitest';
import type { EscalationPolicy, StatusPage } from '../src/index.js';
import { ConflictError } from '../src/index.js';
import { createTestClient } from './helpers.js';

describe('alertChannels', () => {
  it('adds a Slack webhook', async () => {
    const { client, requests } = createTestClient({
      status: 201,
      body: {
        id: 'c-1',
        type: 'slack',
        name: '#ops',
        displayHint: 'hooks.slack.com/…/AbCd',
        brokenAt: null,
        brokenReason: null,
        lastDeliveredAt: null,
        createdAt: '2026-12-27T10:00:00.000Z',
      },
    });

    const channel = await client.alertChannels.create({
      type: 'slack',
      name: '#ops',
      webhookUrl: 'https://hooks.slack.com/services/T0/B0/X',
    });

    expect(requests[0]?.url.pathname).toBe('/api/v1/alert-channels');
    expect(requests[0]?.body).toEqual({
      type: 'slack',
      name: '#ops',
      webhookUrl: 'https://hooks.slack.com/services/T0/B0/X',
    });
    expect(channel.displayHint).toBe('hooks.slack.com/…/AbCd');
  });

  // The test posts to Slack: replaying it would post twice.
  it('does not retry a test message on its own', async () => {
    const { client, requests } = createTestClient([{ status: 503, body: {} }, { body: { status: 'sent' } }]);

    await expect(client.alertChannels.test('c-1')).rejects.toThrow();
    expect(requests).toHaveLength(1);
  });
});

describe('escalationPolicies', () => {
  const policy: EscalationPolicy = {
    id: 'p-1',
    name: 'On call',
    isDefault: true,
    steps: [
      { afterMinutes: 0, alertChannelIds: ['c-1'], notifyOwnersAndAdmins: false },
      { afterMinutes: 15, alertChannelIds: [], notifyOwnersAndAdmins: true },
    ],
    repeatLastStepMinutes: 30,
    monitorCount: 0,
    createdAt: '2026-12-27T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  };

  it('creates a policy with its steps', async () => {
    const { client, requests } = createTestClient({ status: 201, body: policy });

    const created = await client.escalationPolicies.create({
      name: 'On call',
      isDefault: true,
      steps: policy.steps,
      repeatLastStepMinutes: 30,
    });

    expect(requests[0]?.body).toEqual({
      name: 'On call',
      isDefault: true,
      steps: policy.steps,
      repeatLastStepMinutes: 30,
    });
    expect(created.steps).toHaveLength(2);
  });

  it('turns repetition off with null', async () => {
    const { client, requests } = createTestClient({ body: { ...policy, repeatLastStepMinutes: null } });

    await client.escalationPolicies.update('p-1', { repeatLastStepMinutes: null });

    expect(requests[0]?.method).toBe('PATCH');
    expect(requests[0]?.body).toEqual({ repeatLastStepMinutes: null });
  });

  it('surfaces a duplicate name as ConflictError', async () => {
    const { client } = createTestClient({ status: 409, body: { message: 'exists' } });

    await expect(
      client.escalationPolicies.create({ name: 'On call', steps: policy.steps }),
    ).rejects.toBeInstanceOf(ConflictError);
  });
});

describe('statusPages', () => {
  const page: StatusPage = {
    id: 's-1',
    slug: 'acme',
    title: 'Acme status',
    description: null,
    isPublished: true,
    publicUrl: 'https://pulsenote.eu/status/acme',
    monitors: [
      { monitorId: 'm-1', displayName: 'Website', position: 0, monitorName: 'acme.com', monitorStatus: 'up' },
    ],
    createdAt: '2026-12-27T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  };

  it('creates a page with its monitors in order', async () => {
    const { client, requests } = createTestClient({ status: 201, body: page });

    const created = await client.statusPages.create({
      title: 'Acme status',
      slug: 'acme',
      isPublished: true,
      monitors: [{ monitorId: 'm-1', displayName: 'Website' }],
    });

    expect(requests[0]?.body).toEqual({
      title: 'Acme status',
      slug: 'acme',
      isPublished: true,
      monitors: [{ monitorId: 'm-1', displayName: 'Website' }],
    });
    expect(created.publicUrl).toBe('https://pulsenote.eu/status/acme');
  });

  it('replaces the monitor list with PUT', async () => {
    const { client, requests } = createTestClient({ body: page });

    await client.statusPages.setMonitors('s-1', [{ monitorId: 'm-2' }, { monitorId: 'm-1' }]);

    expect(requests[0]?.method).toBe('PUT');
    expect(requests[0]?.url.pathname).toBe('/api/v1/status-pages/s-1/monitors');
    expect(requests[0]?.body).toEqual({ monitors: [{ monitorId: 'm-2' }, { monitorId: 'm-1' }] });
  });

  it('attaches one monitor with the bare input as the body', async () => {
    const { client, requests } = createTestClient({ status: 201, body: page });

    await client.statusPages.attachMonitor('s-1', { monitorId: 'm-1', displayName: 'Website' });

    expect(requests[0]?.method).toBe('POST');
    expect(requests[0]?.body).toEqual({ monitorId: 'm-1', displayName: 'Website' });
  });

  it('detaches a monitor, escaping both ids', async () => {
    const { client, requests } = createTestClient({ body: page });

    await client.statusPages.detachMonitor('s/1', 'm/1');

    expect(requests[0]?.method).toBe('DELETE');
    expect(requests[0]?.url.pathname).toBe('/api/v1/status-pages/s%2F1/monitors/m%2F1');
  });

  it('refuses an empty monitor id before calling the API', async () => {
    const { client, requests } = createTestClient();

    await expect(client.statusPages.detachMonitor('s-1', '')).rejects.toBeInstanceOf(TypeError);
    expect(requests).toHaveLength(0);
  });
});
