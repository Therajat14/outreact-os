# API Schema

> Derived from `docs/assets/prototype/lib/api/index.ts`; implementation status as of the latest commit.

The mock API layer defines the exact contract the backend implements. **All endpoints below are now live** behind the gateway: the `apps/api` proxy routes prefixes to the five microservices (`services/`), which validate with the shared Zod schemas in `packages/contracts` and persist via `packages/db` (Prisma/PostgreSQL).

## Base URL Convention

```
/api/v1/{resource}
```

Every response is wrapped in a consistent envelope:

```json
{ "data": ..., "error": null }
```

List endpoints return paginated data: `{ "data": [...], "total", "page", "pageSize" }`. All endpoints require `Authorization: Bearer <token>` except `register`/`login`.

## Authentication (auth service)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/auth/register` | Create account **(implemented)** |
| POST | `/api/v1/auth/login` | Sign in **(implemented)** |
| POST | `/api/v1/auth/logout` | Sign out, revokes JWT via Redis **(implemented)** |
| POST | `/api/v1/auth/forgot-password` | Request password reset (not yet implemented) |
| POST | `/api/v1/auth/reset-password` | Reset password with token (not yet implemented) |

## Tracking API (email service)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/track/open/:emailId` | Open-tracking pixel (1x1 GIF) — records an `email_opened` timeline event |
| POST | `/api/v1/track/reply` | Reply webhook — marks the email `replied` and updates campaign/analytics |

## Notifications API (analytics service)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/notifications` | Paginated notifications with `unread` count |
| POST | `/api/v1/notifications/:id/read` | Mark one notification read |
| POST | `/api/v1/notifications/read-all` | Mark all notifications read |
| DELETE | `/api/v1/notifications/:id` | Delete a notification |

## Campaign API

| Mock Function | Method | Path | Description |
|---------------|--------|------|-------------|
| `campaignApi.list()` | GET | `/api/v1/campaigns` | List all campaigns |
| `campaignApi.get(id)` | GET | `/api/v1/campaigns/:id` | Get campaign by ID |
| `campaignApi.create(input)` | POST | `/api/v1/campaigns` | Create new campaign |
| `campaignApi.delete(id)` | DELETE | `/api/v1/campaigns/:id` | Delete campaign |
| `campaignApi.pause(id)` | POST | `/api/v1/campaigns/:id/pause` | Pause campaign |
| `campaignApi.resume(id)` | POST | `/api/v1/campaigns/:id/resume` | Resume campaign |
| `campaignApi.duplicate(id)` | POST | `/api/v1/campaigns/:id/duplicate` | Duplicate campaign |

**Create Input:**
```json
{ "name": "SaaS Founders Q4" }
```

**Full Create Input (from validation schema):**
```json
{
  "name": "string (min 2 chars)",
  "csvFileId": "string (optional)",
  "profileId": "string (optional)",
  "aiProviderId": "string (optional)",
  "emailAccountId": "string (optional)",
  "dailyLimit": "number (1-1000)",
  "emailDelay": "number (0-3600 seconds)",
  "workingHoursStart": "HH:mm",
  "workingHoursEnd": "HH:mm",
  "timezone": "string",
  "promptTemplate": "string (min 10 chars, supports {{company}})",
  "tone": "professional | friendly | technical | concise",
  "followupEnabled": "boolean",
  "followupDelayDays": "number (1-30)",
  "followupMaxSteps": "number (1-5)"
}
```

## Company API

| Mock Function | Method | Path | Description |
|---------------|--------|------|-------------|
| `companyApi.list()` | GET | `/api/v1/companies` | List all companies |
| `companyApi.listByCampaign(id)` | GET | `/api/v1/campaigns/:id/companies` | Companies in a campaign |
| `companyApi.get(id)` | GET | `/api/v1/companies/:id` | Get company by ID |

## Email API

| Mock Function | Method | Path | Description |
|---------------|--------|------|-------------|
| `emailApi.list()` | GET | `/api/v1/emails` | List all emails (+ `?campaignId=` filter) |
| `emailApi.listByCampaign(id)` | GET | `/api/v1/emails?campaignId=:id` | Emails in a campaign |
| `emailApi.get(id)` | GET | `/api/v1/emails/:id` | Get email by ID |
| `emailApi.approve(id)` | POST | `/api/v1/emails/:id/approve` | Approve email for sending |
| `emailApi.reject(id)` | POST | `/api/v1/emails/:id/reject` | Reject email |
| `emailApi.regenerate(id)` | POST | `/api/v1/emails/:id/regenerate` | Regenerate email with AI |

## Template API

| Mock Function | Method | Path | Description |
|---------------|--------|------|-------------|
| `templateApi.list()` | GET | `/api/v1/templates` | List all templates |
| `templateApi.create(input)` | POST | `/api/v1/templates` | Create template |
| `templateApi.update(id, input)` | PUT | `/api/v1/templates/:id` | Update template |
| `templateApi.delete(id)` | DELETE | `/api/v1/templates/:id` | Delete template |

## AI Provider API

| Mock Function | Method | Path | Description |
|---------------|--------|------|-------------|
| `aiProviderApi.list()` | GET | `/api/v1/ai-providers` | List connected providers |
| `aiProviderApi.connect(input)` | POST | `/api/v1/ai-providers` | Connect a new provider |
| `aiProviderApi.test(id)` | POST | `/api/v1/ai-providers/:id/test` | Test API key |
| `aiProviderApi.remove(id)` | DELETE | `/api/v1/ai-providers/:id` | Remove provider |

**Connect Input:**
```json
{
  "type": "openai | anthropic | gemini | groq | deepseek | openrouter",
  "apiKey": "string",
  "model": "string",
  "label": "string (optional)",
  "acknowledged": true
}
```

## AI Usage API

| Mock Function | Method | Path | Description |
|---------------|--------|------|-------------|
| `aiUsageApi.records()` | GET | `/api/v1/ai-usage/records` | Usage records |
| `aiUsageApi.summary()` | GET | `/api/v1/ai-usage/summary` | Aggregated usage summary |

## Email Account API

| Mock Function | Method | Path | Description |
|---------------|--------|------|-------------|
| `emailAccountApi.list()` | GET | `/api/v1/email-accounts` | List connected accounts |
| `emailAccountApi.connect(type)` | POST | `/api/v1/email-accounts/connect` | OAuth connect |
| `emailAccountApi.disconnect(id)` | DELETE | `/api/v1/email-accounts/:id` | Disconnect account |

## Queue API

| Mock Function | Method | Path | Description |
|---------------|--------|------|-------------|
| `queueApi.jobs()` | GET | `/api/v1/queue/jobs` | List queue jobs |
| `queueApi.summary()` | GET | `/api/v1/queue/summary` | Queue status summary |
| `queueApi.activity()` | GET | `/api/v1/queue/activity` | Activity feed |

## Analytics API

| Mock Function | Method | Path | Description |
|---------------|--------|------|-------------|
| `analyticsApi.summary()` | GET | `/api/v1/analytics/summary` | Full analytics summary |

## Dashboard API

| Mock Function | Method | Path | Description |
|---------------|--------|------|-------------|
| `dashboardApi.stats()` | GET | `/api/v1/dashboard/stats` | Dashboard stats |
| `dashboardApi.chartData()` | GET | `/api/v1/dashboard/charts` | Chart data |
| `dashboardApi.recentCampaigns()` | GET | `/api/v1/dashboard/recent-campaigns` | Recent campaigns |
| `dashboardApi.recentEmails()` | GET | `/api/v1/dashboard/recent-emails` | Recent emails |
| `dashboardApi.queue()` | GET | `/api/v1/dashboard/queue` | Queue status |
| `dashboardApi.aiActivity()` | GET | `/api/v1/dashboard/ai-activity` | AI activity feed |

## Profile / Settings API

| Mock Function | Method | Path | Description |
|---------------|--------|------|-------------|
| `profileApi.settings()` | GET | `/api/v1/profile/settings` | Get user settings |
| `profileApi.updateSettings(input)` | PUT | `/api/v1/profile/settings` | Update settings |

## CSV API

| Mock Function | Method | Path | Description |
|---------------|--------|------|-------------|
| `csvApi.upload(file)` | POST | `/api/v1/csv/upload` | Upload & parse CSV |

**Upload Response:**
```json
{
  "fileId": "csv_123",
  "fileName": "targets.csv",
  "totalRows": 200,
  "validRows": 187,
  "invalidRows": 13,
  "duplicates": 4,
  "columns": [
    { "name": "Company Name", "sample": "Stripe" }
  ],
  "preview": [],
  "columnMapping": [
    { "csvColumn": "Company Name", "targetField": "company_name" }
  ]
}
```

## Validation Schemas

Located in `packages/contracts/src/validation.ts` (production, enforced server-side) and the prototype's `docs/assets/prototype/lib/validation/index.ts` (reference). Key schemas:

| Schema | Purpose |
|--------|---------|
| `loginSchema` | Email + password (min 8) + optional remember |
| `registerSchema` | Name + email + password + confirm (must match) |
| `aiProviderSchema` | Provider type + API key (min 10) + model + acknowledged |
| `campaignCreateSchema` | Full campaign creation validation |
| `templateSchema` | Template name + subject + body |
| `settingsSchema` | Profile settings update |
| `columnMappingSchema` | CSV column mapping targets |
