/**
 * Official TypeScript/Node SDK for the Pulsenote email API.
 *
 * @see https://pulsenote.eu
 */
export { Pulsenote, DEFAULT_BASE_URL, type PulsenoteOptions } from './client.js';
export { VERSION } from './version.js';

export { Notifications, MAX_BATCH_SIZE } from './resources/notifications.js';
export { Templates } from './resources/templates.js';
export { Domains } from './resources/domains.js';
export { Suppressions } from './resources/suppressions.js';
export { Destinations, Messages } from './resources/destinations.js';
export { Monitors } from './resources/monitors.js';
export { AlertChannels } from './resources/alert-channels.js';
export { EscalationPolicies } from './resources/escalation-policies.js';
export { StatusPages } from './resources/status-pages.js';

export {
  PulsenoteError,
  BadRequestError,
  AuthenticationError,
  PermissionDeniedError,
  NotFoundError,
  ConflictError,
  UnprocessableEntityError,
  RateLimitError,
  ServerError,
  ConnectionError,
  TimeoutError,
  type ApiErrorBody,
  type RateLimit,
} from './errors.js';

export type {
  ApiResponse,
  FetchLike,
  HttpMethod,
  Logger,
  QueryParams,
  RequestOptions,
  RequestOverrides,
} from './http.js';

export { collect, paginate, type Page } from './pagination.js';

export {
  DomainStatus,
  NotificationStatus,
  type AddDomainParams,
  type AlertChannel,
  type AlertChannelRemoved,
  type AlertChannelTestResult,
  type AlertChannelType,
  type BatchMessageQueued,
  type BatchMessageRejected,
  type BatchMessageResult,
  type BatchMessageStatus,
  type BatchSendResult,
  type CancelNotificationResult,
  type CreateAlertChannelParams,
  type CreatedDestination,
  type CreateDestinationParams,
  type CreateEscalationPolicyParams,
  type CreateMonitorParams,
  type CreateStatusPageParams,
  type CreateTemplateParams,
  type DeletedResult,
  type Destination,
  type DestinationRemoved,
  type DestinationTestResult,
  type DestinationType,
  type DnsRecord,
  type DnsRecordType,
  type Domain,
  type DomainDnsRecords,
  type EmailAttachment,
  type EscalationPolicy,
  type EscalationPolicyRemoved,
  type EscalationStep,
  type ListMonitorChecksParams,
  type ListNotificationsParams,
  type ListTemplatesParams,
  type MessageStream,
  type Monitor,
  type MonitorCheck,
  type MonitorIncident,
  type MonitorRemoved,
  type MonitorStatus,
  type MonitorType,
  type MonitorUptime,
  type Notification,
  type NotificationList,
  type NotificationStats,
  type PaginationMeta,
  type RenderedTemplate,
  type RenderTemplateParams,
  type RescheduleNotificationParams,
  type RescheduleNotificationResult,
  type SendEmailHtmlParams,
  type SendEmailParams,
  type SendEmailPayload,
  type SendEmailResult,
  type SendEmailTemplateIdParams,
  type SendEmailTemplateSlugParams,
  type SendEmailTextParams,
  type SendMessageParams,
  type SendMessageResult,
  type StatusPage,
  type StatusPageMonitor,
  type StatusPageMonitorInput,
  type StatusPageRemoved,
  type Template,
  type UpdateEscalationPolicyParams,
  type UpdateMonitorParams,
  type UpdateStatusPageParams,
  type UpdateTemplateParams,
} from './types.js';

export type { components, operations, paths } from './generated/schema.js';
