/**
 * Drift guard.
 *
 * Every operation in the committed OpenAPI spec must be reachable through a
 * resource method, and every method must hit the exact path and verb the spec
 * declares. When `npm run generate` pulls in a new endpoint, this test fails
 * until somebody wires it up by hand.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { Pulsenote } from '../src/index.js';
import { createTestClient, type MockResponseInit } from './helpers.js';

const SPEC_PATH = fileURLToPath(new URL('../openapi/pulsenote-public-api.json', import.meta.url));

interface SpecOperation {
  operationId: string;
  method: string;
  path: string;
}

const spec = JSON.parse(readFileSync(SPEC_PATH, 'utf8')) as {
  paths: Record<string, Record<string, { operationId?: string }>>;
};

const specOperations: SpecOperation[] = Object.entries(spec.paths).flatMap(([path, methods]) =>
  Object.entries(methods)
    .filter(([method]) => method !== 'parameters')
    .map(([method, operation]) => ({
      operationId: operation.operationId ?? `${method} ${path}`,
      method: method.toUpperCase(),
      path,
    })),
);

const ID = 'abc-123';
const SLUG = 'welcome';
const MONITOR_ID = 'mon-456';

interface Case {
  operationId: string;
  run: (client: Pulsenote) => Promise<unknown>;
  response?: MockResponseInit;
}

const CASES: Case[] = [
  {
    operationId: 'sendNotification',
    run: (c) => c.notifications.send({ to: 'greg@example.com', html: '<b>hi</b>' }),
    response: { status: 202, body: {} },
  },
  {
    operationId: 'sendNotificationBatch',
    run: (c) => c.notifications.sendBatch([{ to: 'greg@example.com', html: '<b>hi</b>' }]),
    response: { status: 202, body: { total: 1, queued: 1, rejected: 0, results: [] } },
  },
  { operationId: 'listNotifications', run: (c) => c.notifications.list() },
  { operationId: 'getNotification', run: (c) => c.notifications.retrieve(ID) },
  { operationId: 'getNotificationStats', run: (c) => c.notifications.stats() },
  {
    operationId: 'rescheduleNotification',
    run: (c) => c.notifications.reschedule(ID, { sendAt: '2026-12-24T09:00:00+01:00' }),
  },
  { operationId: 'cancelNotification', run: (c) => c.notifications.cancel(ID) },

  { operationId: 'listTemplates', run: (c) => c.templates.list() },
  { operationId: 'getTemplate', run: (c) => c.templates.retrieve(ID) },
  { operationId: 'listTemplateLocales', run: (c) => c.templates.listLocales(SLUG) },
  {
    operationId: 'createTemplate',
    run: (c) => c.templates.create({ name: 'Welcome', slug: SLUG, body: '<b>hi</b>' }),
    response: { status: 201, body: {} },
  },
  {
    operationId: 'updateTemplate',
    run: (c) => c.templates.update(ID, { name: 'Welcome', slug: SLUG, body: '<b>hi</b>' }),
  },
  { operationId: 'deleteTemplate', run: (c) => c.templates.delete(ID) },
  { operationId: 'renderTemplate', run: (c) => c.templates.render(ID) },
  {
    operationId: 'exportTemplates',
    run: (c) => c.templates.export(),
    response: { body: { version: 1, exportedAt: '2026-09-09T00:00:00.000Z', templates: [] } },
  },
  {
    operationId: 'importTemplates',
    run: (c) =>
      c.templates.import({
        version: 1,
        templates: [{ slug: SLUG, locale: 'en', name: 'Welcome', body: '<b>hi</b>' }],
      }),
    response: { body: { created: 1, updated: 0, skipped: 0, results: [] } },
  },

  { operationId: 'listDomains', run: (c) => c.domains.list() },
  {
    operationId: 'addDomain',
    run: (c) => c.domains.add({ domain: 'mail.acme.com' }),
    response: { status: 201, body: {} },
  },
  {
    operationId: 'updateDomain',
    run: (c) => c.domains.update(ID, { fromName: 'Acme Billing' }),
  },
  { operationId: 'getDomainDnsRecords', run: (c) => c.domains.dnsRecords(ID) },
  { operationId: 'getDomainZoneFile', run: (c) => c.domains.zoneFile(ID), response: { body: '$TTL 300' } },
  { operationId: 'verifyDomain', run: (c) => c.domains.verify(ID), response: { status: 201, body: {} } },
  { operationId: 'deleteDomain', run: (c) => c.domains.delete(ID) },

  { operationId: 'listSuppressions', run: (c) => c.suppressions.list() },
  {
    operationId: 'addSuppression',
    run: (c) => c.suppressions.add({ email: 'bounced@example.com' }),
    response: { status: 201, body: {} },
  },
  { operationId: 'deleteSuppression', run: (c) => c.suppressions.remove(ID) },

  { operationId: 'listDestinations', run: (c) => c.destinations.list() },
  {
    operationId: 'createDestination',
    run: (c) =>
      c.destinations.create({ type: 'slack', name: 'ops', token: 'xoxb-1', channel: '#ops' }),
    response: { status: 201, body: {} },
  },
  {
    operationId: 'testDestination',
    run: (c) => c.destinations.test(ID),
    response: { body: { status: 'sent' } },
  },
  { operationId: 'deleteDestination', run: (c) => c.destinations.delete(ID) },
  {
    operationId: 'sendMessage',
    run: (c) => c.messages.send({ to: 'ops', text: 'hi' }),
    response: { status: 202, body: { id: 'n1', status: 'QUEUED', channel: 'slack' } },
  },

  { operationId: 'listMonitors', run: (c) => c.monitors.list(), response: { body: [] } },
  {
    operationId: 'createMonitor',
    run: (c) => c.monitors.create({ url: 'https://acme.com' }),
    response: { status: 201, body: {} },
  },
  { operationId: 'getMonitor', run: (c) => c.monitors.retrieve(ID) },
  { operationId: 'updateMonitor', run: (c) => c.monitors.update(ID, { name: 'Acme' }) },
  { operationId: 'deleteMonitor', run: (c) => c.monitors.delete(ID) },
  { operationId: 'pauseMonitor', run: (c) => c.monitors.pause(ID) },
  { operationId: 'resumeMonitor', run: (c) => c.monitors.resume(ID) },
  { operationId: 'listMonitorChecks', run: (c) => c.monitors.checks(ID), response: { body: [] } },
  { operationId: 'listMonitorIncidents', run: (c) => c.monitors.incidents(ID), response: { body: [] } },
  { operationId: 'rotateMonitorToken', run: (c) => c.monitors.rotateToken(ID) },

  { operationId: 'listAlertChannels', run: (c) => c.alertChannels.list(), response: { body: [] } },
  {
    operationId: 'createAlertChannel',
    run: (c) => c.alertChannels.create({ type: 'email', emails: ['oncall@example.com'] }),
    response: { status: 201, body: {} },
  },
  { operationId: 'getAlertChannel', run: (c) => c.alertChannels.retrieve(ID) },
  { operationId: 'deleteAlertChannel', run: (c) => c.alertChannels.delete(ID) },
  {
    operationId: 'testAlertChannel',
    run: (c) => c.alertChannels.test(ID),
    response: { body: { status: 'sent' } },
  },

  {
    operationId: 'listEscalationPolicies',
    run: (c) => c.escalationPolicies.list(),
    response: { body: [] },
  },
  {
    operationId: 'createEscalationPolicy',
    run: (c) =>
      c.escalationPolicies.create({
        name: 'On call',
        steps: [{ afterMinutes: 0, alertChannelIds: [], notifyOwnersAndAdmins: true }],
      }),
    response: { status: 201, body: {} },
  },
  { operationId: 'getEscalationPolicy', run: (c) => c.escalationPolicies.retrieve(ID) },
  {
    operationId: 'updateEscalationPolicy',
    run: (c) => c.escalationPolicies.update(ID, { repeatLastStepMinutes: null }),
  },
  { operationId: 'deleteEscalationPolicy', run: (c) => c.escalationPolicies.delete(ID) },

  { operationId: 'listStatusPages', run: (c) => c.statusPages.list(), response: { body: [] } },
  {
    operationId: 'createStatusPage',
    run: (c) => c.statusPages.create({ title: 'Acme status' }),
    response: { status: 201, body: {} },
  },
  { operationId: 'getStatusPage', run: (c) => c.statusPages.retrieve(ID) },
  { operationId: 'updateStatusPage', run: (c) => c.statusPages.update(ID, { isPublished: true }) },
  { operationId: 'deleteStatusPage', run: (c) => c.statusPages.delete(ID) },
  {
    operationId: 'setStatusPageMonitors',
    run: (c) => c.statusPages.setMonitors(ID, [{ monitorId: MONITOR_ID }]),
  },
  {
    operationId: 'attachStatusPageMonitor',
    run: (c) => c.statusPages.attachMonitor(ID, { monitorId: MONITOR_ID }),
    response: { status: 201, body: {} },
  },
  {
    operationId: 'detachStatusPageMonitor',
    run: (c) => c.statusPages.detachMonitor(ID, MONITOR_ID),
  },
];

describe('OpenAPI coverage', () => {
  it('covers every operation in the spec', () => {
    const covered = new Set(CASES.map((c) => c.operationId));
    const missing = specOperations.map((o) => o.operationId).filter((id) => !covered.has(id));

    expect(missing, 'operations in the spec with no SDK method').toEqual([]);
  });

  it('has no cases for operations the spec dropped', () => {
    const known = new Set(specOperations.map((o) => o.operationId));
    const stale = CASES.map((c) => c.operationId).filter((id) => !known.has(id));

    expect(stale, 'SDK methods pointing at operations the API no longer exposes').toEqual([]);
  });

  for (const testCase of CASES) {
    it(`${testCase.operationId} hits the path the spec declares`, async () => {
      const operation = specOperations.find((o) => o.operationId === testCase.operationId);
      expect(operation, `operation ${testCase.operationId} is missing from the spec`).toBeDefined();

      const { client, requests } = createTestClient(testCase.response ?? { body: {} });
      await testCase.run(client);

      const expectedPath = operation!.path
        .replace('{id}', ID)
        .replace('{slug}', SLUG)
        .replace('{monitorId}', MONITOR_ID);

      expect(requests).toHaveLength(1);
      expect(requests[0]?.method).toBe(operation!.method);
      expect(requests[0]?.url.pathname).toBe(expectedPath);
    });
  }
});
