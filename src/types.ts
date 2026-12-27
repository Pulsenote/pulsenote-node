/**
 * Public types.
 *
 * The shapes come straight from the generated OpenAPI schema, re-exported under
 * names without the `Dto` suffix. Anything the spec cannot express (parameter
 * objects, the send-email discriminated union) is declared here by hand.
 */
import type { components } from './generated/schema.js';

type Schemas = components['schemas'];

/* -------------------------------------------------------------------------- */
/* Enums                                                                       */
/* -------------------------------------------------------------------------- */

/** Delivery status of a notification. */
export type NotificationStatus = Schemas['NotificationDto']['status'];

/** Runtime companion to the {@link NotificationStatus} type. */
export const NotificationStatus = {
  PENDING: 'PENDING',
  QUEUED: 'QUEUED',
  SENT: 'SENT',
  DELIVERED: 'DELIVERED',
  FAILED: 'FAILED',
  BOUNCED: 'BOUNCED',
  /** Rendered and stored, never delivered: the account has no verified sending domain. */
  SANDBOX: 'SANDBOX',
  /** Sent with a future `sendAt` and waiting for it. */
  SCHEDULED: 'SCHEDULED',
  /** A scheduled message cancelled before it went out. */
  CANCELED: 'CANCELED',
} as const satisfies Record<NotificationStatus, NotificationStatus>;

/** Verification status of a sender domain. */
export type DomainStatus = Schemas['DomainDto']['status'];

/** Runtime companion to the {@link DomainStatus} type. */
export const DomainStatus = {
  PENDING: 'PENDING',
  VERIFYING: 'VERIFYING',
  VERIFIED: 'VERIFIED',
  FAILED: 'FAILED',
} as const satisfies Record<string, DomainStatus>;

/** Type of a DNS record returned by the domains API. */
export type DnsRecordType = Schemas['DnsRecordDto']['type'];

/* -------------------------------------------------------------------------- */
/* Resources                                                                   */
/* -------------------------------------------------------------------------- */

/** A single notification record. */
export type Notification = Schemas['NotificationDto'];

/** Pagination metadata attached to list responses. */
export type PaginationMeta = Schemas['PaginationMetaDto'];

/** A page of notifications. */
export type NotificationList = Schemas['NotificationListDto'];

/** Aggregate notification statistics for the tenant. */
export type NotificationStats = Schemas['NotificationStatsDto'];

/** Result of accepting an email for delivery. */
export type SendEmailResult = Schemas['SendEmailResponseDto'];

/** A stored email template. */
export type Template = Schemas['TemplateDto'];

/** Rendered template output. */
export type RenderedTemplate = Schemas['RenderedTemplateDto'];

/** A registered sender domain. */
export type Domain = Schemas['DomainDto'];

/** A DNS record that must be published to verify a domain. */
export type DnsRecord = Schemas['DnsRecordDto'];

/** DNS records plus per-record verification state for a domain. */
export type DomainDnsRecords = Schemas['DomainDnsRecordsDto'];

/** Transactional or broadcast — see {@link SendEmailBase.stream}. */
export type MessageStream = NonNullable<Schemas['AddSuppressionDto']['stream']>;

/** A recipient this tenant will not send to, and why. */
export type Suppression = Schemas['SuppressionDto'];

/** Parameters for suppressing an address by hand. */
export type AddSuppressionParams = Schemas['AddSuppressionDto'];

/** What a manual add settled on — narrower than a full {@link Suppression}. */
export type AddedSuppression = Schemas['AddedSuppressionDto'];

/** Acknowledgement returned when a suppression is removed. */
export type SuppressionRemoved = Schemas['SuppressionRemovedDto'];

/** Where a {@link Destination} delivers. */
export type DestinationType = Schemas['DestinationDto']['type'];

/** A registered Slack, Teams, Discord, Google Chat or webhook destination. */
export type Destination = Schemas['DestinationDto'];

/** A newly created destination — with `signingSecret` once, for webhooks. */
export type CreatedDestination = Schemas['CreatedDestinationDto'];

/**
 * Parameters for {@link Destinations.create}.
 *
 * Slack through your own app takes `token` (the Bot User OAuth Token,
 * `xoxb-…`) and `channel`; everything else takes `url`.
 */
export type CreateDestinationParams =
  | { type: 'slack'; name: string; token: string; channel: string }
  | { type: DestinationType; name: string; url: string };

/** Acknowledgement returned when a destination is removed. */
export interface DestinationRemoved {
  message: string;
}

/** Outcome of {@link Destinations.test}. */
export type DestinationTestResult = Schemas['DestinationTestDto'];

/** Parameters for {@link Messages.send}. */
export type SendMessageParams = Schemas['SendMessageDto'];

/** What {@link Messages.send} returns: the queued notification's id. */
export type SendMessageResult = Schemas['SendMessageResponseDto'];

/** What {@link Notifications.cancel} returns. */
export type CancelNotificationResult = Schemas['CancelNotificationResponseDto'];

/** What {@link Notifications.reschedule} returns: the new send time. */
export type RescheduleNotificationResult = Schemas['RescheduleNotificationResponseDto'];

/** Body for {@link Notifications.reschedule}. A `Date` is sent as UTC. */
export interface RescheduleNotificationParams {
  /** ISO 8601 with a timezone offset, at most 30 days ahead. A time already reached sends it now. */
  sendAt: string | Date;
}

/* -------------------------------------------------------------------------- */
/* Pulsecheck                                                                  */
/* -------------------------------------------------------------------------- */

/** `http` probes a URL; `heartbeat` waits for your job to call its `pingUrl`. */
export type MonitorType = Schemas['MonitorDto']['type'];

/** Current state of a {@link Monitor}. */
export type MonitorStatus = Schemas['MonitorDto']['status'];

/** An HTTP or heartbeat monitor. */
export type Monitor = Schemas['MonitorDto'];

/** Uptime percentages over a day, a week and a month (list results only). */
export type MonitorUptime = Schemas['MonitorUptimeDto'];

/** One check of an HTTP monitor. */
export type MonitorCheck = Schemas['MonitorCheckDto'];

/** An outage of a monitor, open or resolved. */
export type MonitorIncident = Schemas['MonitorIncidentDto'];

/** Body for {@link Monitors.create}. */
export type CreateMonitorParams = Schemas['CreateMonitorDto'];

/** Body for {@link Monitors.update}. Every field is optional; `null` clears a nullable one. */
export type UpdateMonitorParams = Schemas['UpdateMonitorDto'];

/** Filters for {@link Monitors.checks}. */
export interface ListMonitorChecksParams {
  /** How many checks to return, newest first. Server default 100, at most 500. */
  limit?: number;
}

/** Acknowledgement returned when a monitor is deleted. */
export type MonitorRemoved = Schemas['MonitorRemovedDto'];

/** Where an {@link AlertChannel} sends: extra e-mail recipients or a Slack webhook. */
export type AlertChannelType = Schemas['AlertChannelDto']['type'];

/** Somewhere Pulsecheck alerts go besides the account's owners and admins. */
export type AlertChannel = Schemas['AlertChannelDto'];

/**
 * Body for {@link AlertChannels.create}: a Slack incoming-webhook URL, or up to
 * ten extra e-mail recipients.
 */
export type CreateAlertChannelParams =
  | { type: 'slack'; name?: string; webhookUrl: string; emails?: never }
  | { type: 'email'; name?: string; emails: string[]; webhookUrl?: never };

/** Outcome of {@link AlertChannels.test}. */
export type AlertChannelTestResult = Schemas['AlertChannelTestDto'];

/** Acknowledgement returned when an alert channel is removed. */
export type AlertChannelRemoved = Schemas['AlertChannelRemovedDto'];

/** One step of an {@link EscalationPolicy}. */
export type EscalationStep = Schemas['EscalationStepDto'];

/** Who is alerted, and when, while an incident stays unacknowledged. */
export type EscalationPolicy = Schemas['EscalationPolicyDto'];

/** Body for {@link EscalationPolicies.create}. */
export type CreateEscalationPolicyParams = Schemas['CreateEscalationPolicyDto'];

/** Body for {@link EscalationPolicies.update}. */
export type UpdateEscalationPolicyParams = Schemas['UpdateEscalationPolicyDto'];

/** Acknowledgement returned when an escalation policy is removed. */
export type EscalationPolicyRemoved = Schemas['EscalationPolicyRemovedDto'];

/** A public status page at `pulsenote.eu/status/<slug>`. */
export type StatusPage = Schemas['StatusPageDto'];

/** A monitor as shown on a {@link StatusPage}. */
export type StatusPageMonitor = Schemas['StatusPageMonitorDto'];

/** A monitor to put on a status page, optionally under a public name. */
export type StatusPageMonitorInput = Schemas['StatusPageMonitorInput'];

/** Body for {@link StatusPages.create}. */
export type CreateStatusPageParams = Schemas['CreateStatusPageDto'];

/** Body for {@link StatusPages.update}. */
export type UpdateStatusPageParams = Schemas['UpdateStatusPageDto'];

/** Acknowledgement returned when a status page is deleted. */
export type StatusPageRemoved = Schemas['StatusPageRemovedDto'];

/** Body returned by the delete endpoints. */
export interface DeletedResult {
  deleted: boolean;
}

/* -------------------------------------------------------------------------- */
/* Send parameters                                                             */
/* -------------------------------------------------------------------------- */

/**
 * The raw request body accepted by `POST /notifications/send`.
 *
 * Prefer {@link SendEmailParams}, which additionally enforces that exactly one
 * content source is supplied. Use this looser type when you build the payload
 * dynamically and cannot satisfy the union at compile time.
 */
export type SendEmailPayload = Schemas['SendEmailDto'];

/**
 * A file attached to an outgoing email.
 *
 * `content` is base64. Encoding is the caller's job because the source varies —
 * `readFile()` gives you a Buffer (`buf.toString('base64')`), a browser upload
 * gives you a data URL whose payload is already encoded.
 *
 * ```ts
 * await pulsenote.notifications.send({
 *   to: 'greg@example.com',
 *   subject: 'Your invoice',
 *   html: '<p>Attached.</p>',
 *   attachments: [{
 *     filename: 'invoice.pdf',
 *     content: (await readFile('invoice.pdf')).toString('base64'),
 *     contentType: 'application/pdf',
 *   }],
 * });
 * ```
 */
export interface EmailAttachment {
  /** File name shown to the recipient. */
  filename: string;
  /** Base64-encoded file contents. */
  content: string;
  /** MIME type. The API defaults to `application/octet-stream`. */
  contentType?: string;
  /**
   * Set to embed the file in the HTML body rather than list it as a download.
   * Reference it from the HTML as `cid:<contentId>`.
   */
  contentId?: string;
}

interface SendEmailBase {
  /** Recipient email address. */
  to: string;
  /**
   * Sender address on a verified domain — plain (`billing@acme.com`) or with a
   * display name (`Acme <billing@acme.com>`). Defaults to the tenant's default
   * sender. The API rejects addresses outside your verified domains with a 403.
   */
  from?: string;
  /** Subject line. Ignored when the template supplies its own subject. */
  subject?: string;
  /**
   * Carbon-copy recipients, visible to everyone on the message. Counts toward
   * the 50-recipient limit shared with `to` and `bcc`.
   */
  cc?: string[];
  /**
   * Blind-carbon-copy recipients, hidden from the other recipients. Counts
   * toward the 50-recipient limit shared with `to` and `cc`.
   */
  bcc?: string[];
  /**
   * Where replies should go, when that differs from `from`. Unlike `from`, these
   * addresses do not need to be on a verified domain.
   */
  replyTo?: string[];
  /** Files to attach — up to 20 per message and 10 MB in total. */
  attachments?: EmailAttachment[];
  /**
   * Which stream this message belongs to. Defaults to `transactional`.
   *
   * The stream decides which suppression list applies and, once separate SES
   * configuration sets are in place, which reputation the message is measured
   * against. Sending marketing mail as `transactional` mixes its bounce and
   * complaint rates into the ones that protect your password resets.
   */
  stream?: MessageStream;
  /**
   * Send at this time instead of now — at most 30 days ahead. A string must be
   * ISO 8601 with a timezone offset (`2026-12-24T09:00:00+01:00` or `…Z`); a
   * `Date` is sent as UTC.
   *
   * The message is accepted with status `SCHEDULED` and every check (allowance,
   * sender domain, template) runs now. A time a few seconds away, or up to an
   * hour in the past, sends now. Not available with `attachments`. Move it with
   * {@link Notifications.reschedule} or call it off with
   * {@link Notifications.cancel} until it goes out.
   */
  sendAt?: string | Date;
}

/** Send a raw HTML body. */
export interface SendEmailHtmlParams extends SendEmailBase {
  html: string;
  text?: string;
  templateId?: never;
  templateSlug?: never;
  templateData?: never;
  locale?: never;
}

/** Send a plain-text-only body. */
export interface SendEmailTextParams extends SendEmailBase {
  text: string;
  html?: never;
  templateId?: never;
  templateSlug?: never;
  templateData?: never;
  locale?: never;
}

/** Send a stored template, addressed by ID. */
export interface SendEmailTemplateIdParams extends SendEmailBase {
  templateId: string;
  /** Variables interpolated into the template. */
  templateData?: Record<string, unknown>;
  /** Locale variant to use (e.g. `en`, `pl`). */
  locale?: string;
  templateSlug?: never;
  html?: never;
  text?: never;
}

/** Send a stored template, addressed by slug. */
export interface SendEmailTemplateSlugParams extends SendEmailBase {
  templateSlug: string;
  /** Variables interpolated into the template. */
  templateData?: Record<string, unknown>;
  /** Locale variant to use (e.g. `en`, `pl`). */
  locale?: string;
  templateId?: never;
  html?: never;
  text?: never;
}

/**
 * Parameters for {@link Notifications.send}. Exactly one content source —
 * `html`, `text`, `templateId` or `templateSlug` — must be provided.
 */
export type SendEmailParams =
  | SendEmailHtmlParams
  | SendEmailTextParams
  | SendEmailTemplateIdParams
  | SendEmailTemplateSlugParams;

/* -------------------------------------------------------------------------- */
/* Batch send                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Per-message outcome inside a batch.
 *
 * Note the lower-case values: this reports whether a message was *accepted*, not
 * how it was delivered, so it is deliberately distinct from
 * {@link NotificationStatus} (`QUEUED`, `DELIVERED`, …).
 */
export type BatchMessageStatus = 'queued' | 'rejected';

/** A message that entered the send queue. */
export interface BatchMessageQueued {
  /** Position in the array passed to {@link Notifications.sendBatch}, 0-based. */
  index: number;
  status: 'queued';
  /** ID of the queued notification — pass it to `notifications.retrieve()`. */
  id: string;
  error?: never;
}

/** A message the API refused. */
export interface BatchMessageRejected {
  /** Position in the array passed to {@link Notifications.sendBatch}, 0-based. */
  index: number;
  status: 'rejected';
  /** Why the message was refused. */
  error: string;
  id?: never;
}

/**
 * Outcome for one message. Discriminate on `status` to narrow to `id` or `error`:
 *
 * ```ts
 * if (result.status === 'rejected') console.error(result.error);
 * ```
 */
export type BatchMessageResult = BatchMessageQueued | BatchMessageRejected;

/**
 * Result of {@link Notifications.sendBatch}.
 *
 * A batch is partial-success: the call resolves with `202` even when some messages
 * were rejected, so check `rejected` rather than assuming everything was queued.
 */
export interface BatchSendResult {
  /** Messages submitted. */
  total: number;
  /** Messages that entered the queue. */
  queued: number;
  /** Messages the API refused. */
  rejected: number;
  /** Per-message outcomes, in submission order. */
  results: BatchMessageResult[];
}

/* -------------------------------------------------------------------------- */
/* Query / body parameters                                                     */
/* -------------------------------------------------------------------------- */

/** Filters for {@link Notifications.list}. */
export interface ListNotificationsParams {
  /** 1-based page number. Defaults to 1. */
  page?: number;
  /** Page size. Defaults to 20 server-side. */
  limit?: number;
  /** Only return notifications in this status. */
  status?: NotificationStatus;
  /** Match recipient or subject, case-insensitive. */
  search?: string;
}

/** Filters for {@link Templates.list}. */
export interface ListTemplatesParams {
  /** Only return templates for this locale (e.g. `en`, `pl`). */
  locale?: string;
}

/** Body for creating a template. */
export type CreateTemplateParams = Schemas['UpsertTemplateDto'];

/**
 * Body for updating a template. The API replaces the record, so `name`, `slug`
 * and `body` are required on update too.
 */
export type UpdateTemplateParams = Schemas['UpsertTemplateDto'];

/**
 * A portable set of templates.
 *
 * Identity inside the file is `slug` + `locale`, not `id` — importing the same
 * export twice is a no-op rather than a duplicate.
 */
export type TemplateExport = Schemas['TemplateExportDto'];

/** One template inside an export file. */
export type ExportedTemplate = Schemas['ExportedTemplateDto'];

/** Body for {@link Templates.import}. */
export type ImportTemplatesParams = Schemas['ImportTemplatesDto'];

/** Per-template outcome of an import, so a partial result is explainable. */
export type TemplateImportResult = Schemas['TemplateImportResultDto'];

/** Body for {@link Templates.render}. */
export interface RenderTemplateParams {
  /** Sample data interpolated into the template. */
  data?: Record<string, unknown>;
}

/** Body for {@link Domains.add}. */
export type AddDomainParams = Schemas['AddDomainDto'];
export type UpdateDomainParams = Schemas['UpdateDomainDto'];
