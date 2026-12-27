# Changelog

All notable changes to this package are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.7.0](https://github.com/Pulsenote/pulsenote-node/compare/1.6.0...1.7.0) (2026-12-27)


### Features

* Pulsecheck monitoring and scheduled sending ([#26](https://github.com/Pulsenote/pulsenote-node/issues/26)) ([c44ce16](https://github.com/Pulsenote/pulsenote-node/commit/c44ce163d8f950ab6add666a584cc89db051abd2))

## [1.6.0](https://github.com/Pulsenote/pulsenote-node/compare/1.5.1...1.6.0) (2026-10-20)


### Features

* destinations and messages — Slack, Teams, Discord, Google Chat and webhooks ([#23](https://github.com/Pulsenote/pulsenote-node/issues/23)) ([0564708](https://github.com/Pulsenote/pulsenote-node/commit/056470829be7f270be651c3bffa0637d6371e3a6))

## [1.5.1](https://github.com/Pulsenote/pulsenote-node/compare/1.5.0...1.5.1) (2026-09-24)


### Chores

* release 1.5.1 ([70a78b3](https://github.com/Pulsenote/pulsenote-node/commit/70a78b335384b313b07240a6bb2517216e405b4c))

## [1.5.0](https://github.com/Pulsenote/pulsenote-node/compare/1.4.0...1.5.0) (2026-09-09)


### Features

* **templates:** export and import ([4ef0e93](https://github.com/Pulsenote/pulsenote-node/commit/4ef0e93e6100ce2fb41f88cfa7fd2bc9942e2f36))

## [1.4.0](https://github.com/Pulsenote/pulsenote-node/compare/1.3.0...1.4.0) (2026-09-01)


### Features

* **domains:** expose update() for the per-domain sender identity ([#18](https://github.com/Pulsenote/pulsenote-node/issues/18)) ([06c6224](https://github.com/Pulsenote/pulsenote-node/commit/06c62247bc229b76e8f0662672f1b2bc44cdc469))

## [1.3.0](https://github.com/Pulsenote/pulsenote-node/compare/1.2.0...1.3.0) (2026-08-30)


### Features

* accept the message stream on send() ([#15](https://github.com/Pulsenote/pulsenote-node/issues/15)) ([29e170b](https://github.com/Pulsenote/pulsenote-node/commit/29e170b7e39b4a093843cdc975ef4e5989f2e7da))
* suppressions resource ([#13](https://github.com/Pulsenote/pulsenote-node/issues/13)) ([786895d](https://github.com/Pulsenote/pulsenote-node/commit/786895d9072db0caabc2cf6e2f6017da0db7c8a7))

## [1.2.0](https://github.com/Pulsenote/pulsenote-node/compare/1.1.0...1.2.0) (2026-08-26)


### Features

* support cc, bcc, replyTo and attachments ([#9](https://github.com/Pulsenote/pulsenote-node/issues/9)) ([9fbf600](https://github.com/Pulsenote/pulsenote-node/commit/9fbf600e6d6b52ebd6515a6cf9527afd252d2b24))

## [1.1.0] - 2026-08-25

### Added

- `verify()` on the Nodemailer transport, checking credentials against the API. Without
  it `transporter.verify()` resolves `false`, which frameworks that verify on boot —
  Payload's email adapter does by default — read as a broken transport. A wrong or
  revoked key now fails at boot rather than at the first send.
- Documented Payload and Strapi, which both send through Nodemailer and so need no
  Pulsenote-specific plugin.

- **Auth.js / NextAuth provider** — `pulsenote/auth`. `PulsenoteProvider()` plugs into
  `providers: [...]`, modelled on the HTTP-based providers Auth.js ships (Resend,
  Postmark, SendGrid) rather than the Nodemailer one, so it needs no SMTP and no extra
  dependency. Ships a default magic-link template with `subject` / `html` / `text`
  overrides.

  It **throws when a sign-in link was sandboxed rather than delivered**. Auth.js would
  otherwise report success and leave the user on "check your email" forever — the one
  failure mode a generic HTTP provider cannot see.

- **Nodemailer transport** — `pulsenote/nodemailer`. `nodemailer.createTransport(pulsenoteTransport())`
  routes everything already written against Nodemailer through the API, including the
  mail layers of frameworks built on it. Exported as a subpath so the main entry stays
  dependency-free; `nodemailer` is an optional peer.

  It **refuses** `cc`, `bcc`, `replyTo` and attachments rather than dropping them, since
  the API has no field for any of them and a silently missing attachment is a worse
  failure than an error. A body-less message is rejected locally instead of costing a
  round trip. Several `to` addresses are fanned out through the batch endpoint, so they
  do not see one another in the header.

## [1.0.0] - 2026-08-25

First stable release. 0.1.0 was published on 2026-07-29 as an early cut, so the entries
below describe the package as a whole rather than a delta against it.

The version before that described a preview generated with `openapi-typescript-codegen`;
that generator is deprecated and the client was replaced before publication.

### Added

- `Pulsenote` client covering the `X-API-Key` data plane: `notifications`, `templates`
  and `domains`.
- Resource-style API with parameter objects — `notifications.send({ … })`,
  `templates.update(id, { … })`, `domains.verify(id)`.
- Discriminated union on `notifications.send`, so exactly one of `html`, `text`,
  `templateId` or `templateSlug` type-checks.
- `notifications.sendBatch()` — up to 500 messages (`MAX_BATCH_SIZE`) per request, with a
  discriminated `BatchMessageResult` union so `status: 'rejected'` narrows to `error` and
  `status: 'queued'` narrows to `id`. Partial-success: it resolves with rejections rather
  than throwing, so check `rejected`.
- `search` filter on `notifications.list()`, `iterate()` and `listAll()` — matches
  recipient or subject, case-insensitive.
- Lazy pagination: `notifications.iterate()` and `notifications.listAll()`.
- Typed error hierarchy — `BadRequestError` (with `validationErrors`),
  `AuthenticationError`, `PermissionDeniedError`, `NotFoundError`, `ConflictError`,
  `UnprocessableEntityError`, `RateLimitError` (with `retryAfter` and `rateLimit`),
  `ServerError`, `ConnectionError` and `TimeoutError`.
- Automatic retries with exponential backoff and jitter, honouring `Retry-After`.
  `POST` is only replayed on `429` unless the endpoint is explicitly read-only, so a
  retried `notifications.send` can never deliver an email twice.
- Per-request timeouts, `AbortSignal` support and per-call overrides for `timeout`,
  `maxRetries` and `headers`.
- Rate-limit quota surfaced from the `X-RateLimit-*` headers on both successes
  (`rawRequest`) and `RateLimitError`.
- `rawRequest` / `request` escape hatches for endpoints the resources do not cover.
- ESM and CommonJS builds with types for both; zero runtime dependencies; Node 22+.
- Types generated from the OpenAPI spec with `openapi-typescript`, plus a
  spec-coverage test that fails when the API grows an endpoint the SDK does not map.
- Sandbox results on `notifications.send` / `sendBatch`: with no verified sending
  domain the API renders the message without delivering it and returns
  `status: 'SANDBOX'` with `sandbox: true` and an explanatory `message`, instead of
  raising `PermissionDeniedError`. The `from` you pass is echoed back, so going live
  is a domain verification rather than a code change. Documented in the README and
  pinned by tests, since the spec-coverage guard only catches new *operations*.
- `region` on `domains.add()` and on the returned `Domain` — pins which AWS region
  hosts the domain's SES identity (data residency). Picked up from the spec; the SDK
  had been missing it.

[Unreleased]: https://github.com/Pulsenote/pulsenote-node/compare/1.1.0...HEAD
[1.1.0]: https://github.com/Pulsenote/pulsenote-node/compare/1.0.0...1.1.0
[1.0.0]: https://github.com/Pulsenote/pulsenote-node/compare/0.1.0...1.0.0
[0.1.0]: https://github.com/Pulsenote/pulsenote-node/releases/tag/0.1.0
