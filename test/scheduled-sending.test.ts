import { describe, expect, it } from 'vitest';
import { ConflictError, NotificationStatus } from '../src/index.js';
import { createTestClient } from './helpers.js';

describe('scheduled sending', () => {
  it('sends sendAt as given and returns the scheduled time', async () => {
    const { client, requests } = createTestClient({
      status: 202,
      body: {
        id: 'n-1',
        status: 'SCHEDULED',
        from: 'noreply@acme.com',
        scheduledAt: '2026-12-24T08:00:00.000Z',
      },
    });

    const result = await client.notifications.send({
      to: 'greg@example.com',
      html: '<b>Merry Christmas</b>',
      sendAt: '2026-12-24T09:00:00+01:00',
    });

    expect(requests[0]?.body).toMatchObject({ sendAt: '2026-12-24T09:00:00+01:00' });
    expect(result.status).toBe(NotificationStatus.SCHEDULED);
    expect(result.scheduledAt).toBe('2026-12-24T08:00:00.000Z');
  });

  it('serialises a Date as an ISO 8601 UTC time', async () => {
    const { client, requests } = createTestClient({ status: 202, body: {} });

    await client.notifications.send({
      to: 'greg@example.com',
      text: 'Hi',
      sendAt: new Date(Date.UTC(2026, 11, 24, 8, 0, 0)),
    });

    expect(requests[0]?.body).toMatchObject({ sendAt: '2026-12-24T08:00:00.000Z' });
  });

  it('schedules each message of a batch on its own', async () => {
    const { client, requests } = createTestClient({
      status: 202,
      body: { total: 1, queued: 1, rejected: 0, results: [] },
    });

    await client.notifications.sendBatch([
      { to: 'a@example.com', html: '<b>Hi</b>', sendAt: '2026-12-24T09:00:00Z' },
    ]);

    expect(requests[0]?.body).toEqual({
      messages: [{ to: 'a@example.com', html: '<b>Hi</b>', sendAt: '2026-12-24T09:00:00Z' }],
    });
  });

  it('reschedules with PATCH and is retried like any PATCH', async () => {
    const { client, requests } = createTestClient([
      { status: 503, body: {} },
      { body: { id: 'n-1', status: 'SCHEDULED', scheduledAt: '2026-12-25T08:00:00.000Z' } },
    ]);

    const result = await client.notifications.reschedule('n-1', { sendAt: '2026-12-25T09:00:00+01:00' });

    expect(requests).toHaveLength(2);
    expect(requests[1]?.method).toBe('PATCH');
    expect(requests[1]?.url.pathname).toBe('/api/v1/notifications/n-1');
    expect(requests[1]?.body).toEqual({ sendAt: '2026-12-25T09:00:00+01:00' });
    expect(result.scheduledAt).toBe('2026-12-25T08:00:00.000Z');
  });

  it('cancels a scheduled message', async () => {
    const { client, requests } = createTestClient({ body: { id: 'n-1', status: 'CANCELED' } });

    const result = await client.notifications.cancel('n-1');

    expect(requests[0]?.method).toBe('POST');
    expect(requests[0]?.url.pathname).toBe('/api/v1/notifications/n-1/cancel');
    expect(requests[0]?.body).toBeUndefined();
    expect(result.status).toBe('CANCELED');
  });

  it('reports a message that already went out as a ConflictError', async () => {
    const { client } = createTestClient({ status: 409, body: { message: 'Already released' } });

    await expect(client.notifications.cancel('n-1')).rejects.toBeInstanceOf(ConflictError);
  });

  // A cancel that reached the API and timed out on the way back would answer
  // 409 when replayed — not retrying keeps the first, true answer.
  it('does not retry a failed cancel on its own', async () => {
    const { client, requests } = createTestClient([{ status: 503, body: {} }, { body: {} }]);

    await expect(client.notifications.cancel('n-1')).rejects.toThrow();
    expect(requests).toHaveLength(1);
  });

  it('refuses an empty id before calling the API', async () => {
    const { client, requests } = createTestClient();

    await expect(client.notifications.reschedule('', { sendAt: '2026-12-24T09:00:00Z' })).rejects.toBeInstanceOf(
      TypeError,
    );
    expect(requests).toHaveLength(0);
  });
});
