# UI Pages

> All pages in `docs/assets/prototype/app/`

> **Implementation status:** The landing page below exists in the real SPA at `apps/web/src/pages/LandingPage.tsx` (rendered at `/`). The SPA routes (`/login`, `/register`, `/dashboard`, `/dashboard/campaigns`, `/dashboard/emails`) are wired to the real backend and described below; remaining pages are still prototype-only.

## Public Pages

### **Implemented: Landing Page (`/`)**

Marketing page ported to `apps/web/src/pages/LandingPage.tsx` with these sections:

1. **Hero** -- "Research, write, and send cold emails on autopilot" with CTA buttons
2. **Features** -- 6 feature cards (AI Research, LLM Personalization, Auto Sending, Analytics, Live Feed, Bounce Protection)
3. **How It Works** -- 4-step flow (Upload CSV → AI Researches → Emails Generated → Auto Send)
4. **AI Providers** -- BYOK provider grid (OpenAI, Anthropic, Gemini, Groq, DeepSeek, OpenRouter)
5. **Security** -- 4 security points (Encrypted keys, You own your keys, No key exposure, OAuth)
6. **Pricing** -- 3 tiers: Starter ($29/mo), Pro ($79/mo), Scale ($199/mo)
7. **FAQ** -- 6 expandable questions
8. **CTA** -- Final call to action
9. **Footer** -- Branding

### **Implemented: Login (`/login`)**

`apps/web/src/pages/LoginPage.tsx` — email + password form hitting `POST /api/v1/auth/login`, client-side validation, inline error surfacing, redirect to `/dashboard` on success. Backed by the auth service. The prototype's version (Zod validation, "forgot password?" link, two-panel layout) is not yet replicated — the real form is a centered card.

### **Implemented: Register (`/register`)**

`apps/web/src/pages/RegisterPage.tsx` — name/email/password/confirm form hitting `POST /api/v1/auth/register`, real-time client validation, redirect to `/dashboard` on success. (The prototype's split two-panel branding layout is simplified to a centered card.)

---

## Dashboard Pages

All dashboard pages live under `/dashboard`. The real SPA uses `apps/web/src/pages/dashboard/DashboardLayout.tsx` (sidebar + topbar, mobile slide-in menu, profile + logout footer) instead of the prototype's `DashboardShell`.

### **Implemented: Dashboard Home (`/dashboard`)**
`apps/web/src/pages/dashboard/DashboardHomePage.tsx` — loads `/dashboard/stats`, `/queue/summary`, `/dashboard/recent-campaigns`, `/dashboard/recent-emails`, and `/notifications` on mount and via a Refresh button.

- **8 stat cards**: Campaigns, Companies, Emails Sent, Pending Jobs, Replies, Open Rate, Bounce Rate, AI Cost
- **Queue panel**: queued / running / completed / failed counts from BullMQ
- **Recent Campaigns**: table with status badges
- **Recent Emails**: table with status badges
- **Notifications**: recent system notifications
- **New campaign** dialog: name, CSV upload (parsed server-side by `POST /csv/upload`), daily limit, send delay, prompt template — creates a campaign that kicks off the research → generate pipeline immediately.

### **Implemented: Campaigns (`/dashboard/campaigns`)**
`apps/web/src/pages/dashboard/CampaignsPage.tsx` — campaign table (name, status, sent, replies, open rate) with click-to-expand company drill-in (`GET /campaigns/:id/companies`) showing each company's research status, plus the same New campaign dialog.

**Purpose:** Create and manage outreach campaigns.

- **Campaign table**: Name (with company count), Status, Emails Sent, Replies, Open Rate, Cost, Actions
- **Actions**: View details, Pause/Resume, Delete (with confirmation)
- **Create Campaign dialog**:
  - Campaign name
  - CSV upload (drag-and-drop, expects: company_name, website, email, industry)
  - Daily Email Limit (default: 50)
  - Email Delay in seconds (default: 120)
  - Prompt Template (supports `{{company}}` variable)

### Companies (`/dashboard/companies`)

**Purpose:** Browse and research target companies.

- **Search**: Filter by name, website, or industry
- **Company table**: Company (avatar + name + website), Industry, Campaign, Research Status, Email Status
- **Click-to-detail dialog**:
  - Research status + email status badges
  - AI-generated research details
  - Generated personalized email (with copy-to-clipboard)
  - Link to company website

### **Implemented: Email History (`/dashboard/emails`)**

`apps/web/src/pages/dashboard/EmailsPage.tsx` — table of all generated emails (`GET /emails`) with approve/reject actions for `pending_review` items (`POST /emails/:id/approve|reject`).

**Purpose:** Review all generated and sent emails.

- **Search**: By recipient, company, or subject
- **Status filter pills**: All, Sent, Replied, Pending, Bounced, Failed
- **Sortable columns**: Recipient, Company, Subject, Model, Status, Sent Date
- **Pagination**: 5 per page
- **Row actions**: Retry for failed/bounced
- **Detail dialog**: Status, Model, Tokens, Date, Full email body

### Templates (`/dashboard/templates`)

**Purpose:** Manage reusable email templates.

- **Template grid**: Cards with icon, usage count, name, subject, body preview
- **Card actions**: Copy, Edit (dialog), Delete (confirmation)
- **Create/Edit dialog**: Name, Subject, Body (with `{{variable}}` support)
- **Empty state** when no templates exist

### AI Providers (`/dashboard/ai-providers`)

**Purpose:** Manage LLM API keys (BYOK).

- **Security banner**: Keys encrypted, never returned to browser
- **Connected providers**: Masked key, selected model, last tested date
- **Actions per provider**: Test connection, Remove (with confirmation)
- **Add Provider dialog**: Provider dropdown, API key (password field), Model selector, Label, Acknowledgement checkbox
- **Available providers**: Cards for not-yet-connected providers with "Connect" button

### AI Usage (`/dashboard/ai-usage`)

**Purpose:** Track AI token consumption and costs.

- **4 stat cards**: Total Requests, Total Tokens, Estimated Cost, Avg Tokens/Request
- **Charts**: Requests Over Time (area), Provider Usage (pie), Token Usage (line), Cost Over Time (bar)
- **Usage by Campaign table**: Requests, Tokens, Cost per campaign
- **Usage Records table**: Detailed per-request breakdown

### Analytics (`/dashboard/analytics`)

**Purpose:** Performance analytics dashboard.

- **4 stat cards**: Emails Sent, Replies, Open Rate, AI Cost
- **Charts**: Email & Reply Trends (area), AI Model Usage (pie), AI Cost Over Time (bar), Token Usage (line)
- **Campaign Performance table**: Campaign, Sent, Replies, Open Rate, Status, Cost
- **Highlights section**: Best subject line, best CTA, best prompt with metrics

### Integrations (`/dashboard/integrations`)

**Purpose:** Connect email accounts via OAuth.

- **Security banner**: OAuth 2.0, no passwords stored, limited permissions
- **Account cards**: Gmail + Outlook
  - Connected: Shows email, connected date, last sync
  - Disconnected: "Connect" button
  - Actions: Reconnect, Disconnect (with confirmation)
- **Roadmap placeholder**: SMTP, SendGrid, Postmark, Resend

### Queue Monitor (`/dashboard/queue`)

**Purpose:** Real-time job processing monitor.

- **Pause/Resume queue toggle**
- **4 stat cards**: Queued, Running, Completed Today, Failed
- **Jobs table**: Company, Recipient, Step, Status, Worker
- **Workers sidebar**: Research, AI Generation, Email workers with health + job counts

### Developer Logs (`/dashboard/developer`)

**Purpose:** System log viewer for debugging.

- **Terminal-style header** ("outreachos@logs:~$")
- **Tabs**: All Logs vs Errors Only
- **Filters**: Text search, Level (debug/info/warn/error/success), Category (research/ai_generation/email_send/queue/auth/API)
- **Features**: Copy log on hover, Export as .log file, Clear all logs
- **Status bar**: Total entries, error count, warning count

### Notifications (`/dashboard/notifications`)

**Purpose:** In-app notification center.

- **Filter tabs**: All (count), Unread (count)
- **Notification types**: email_reply, campaign_completed, error, success, info
- **Actions**: Mark read, Mark all read, Delete, View details
- **Priority levels**: High (red badge), Normal, Low

### Profile (`/dashboard/profile`)

**Purpose:** Edit user profile for AI personalization.

- **Avatar + name + email header**
- **Basic info**: Name, Bio
- **Resume upload**: PDF/DOCX for AI skill extraction
- **Skills**: Editable tag list (TypeScript, React, etc.)
- **Social links**: LinkedIn, GitHub, Website URLs

### Settings (`/dashboard/settings`)

**Purpose:** Account and app settings.

- **5 tabs**:
  1. **AI Keys**: OpenAI + Gemini key inputs with show/hide + test connection
  2. **Integrations**: Gmail connection toggle
  3. **Notifications**: Toggle switches for email replies, campaign completed, bounced, weekly reports
  4. **Appearance**: Theme toggle (light/dark/system)
  5. **Account**: Change password, Delete account (type-to-confirm)

### Models (`/dashboard/models`)

**Purpose:** Configure AI model selection.

- **Default model selector**: Set default for new campaigns
- **Model cards**: GPT-4o, GPT-4o Mini, Gemini Pro, Gemini 1.5 Flash
  - Per card: Name, provider, description, cost/million tokens, latency, enable/disable toggle, set as default

---

## Layout Components

### DashboardShell

Wraps all dashboard pages. Manages sidebar collapse state and mobile sidebar visibility.

### Sidebar

- Fixed left sidebar (240px expanded, 68px collapsed)
- Grouped navigation from `config/dashboard-nav.ts`
- Animated active state indicator
- Footer: Profile, Settings, Logout

### Navbar

- Sticky top bar (h-16) with backdrop blur
- Mobile menu button
- Search input
- Theme toggle, notification bell (with indicator dot), user avatar dropdown

### MobileSidebar

- Slide-in overlay for mobile
- Same nav structure as desktop sidebar
- Backdrop click or X button to close
