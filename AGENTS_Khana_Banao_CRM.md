# AGENTS.md — Khana Banao Kitchen CRM

## 0. Instruction priority

This file is the implementation contract for the coding agent.

Build a production-ready **Khana Banao Kitchen CRM** using **Next.js App Router + TypeScript + Supabase**.

The supplied file:

```text
src_khanabanao-crm-v26 (2).html
```

is the visual and functional reference. Read the entire file before coding. Preserve every working workflow unless this document explicitly replaces it.

The application must look like the supplied HTML, but it must not copy the old storage architecture, browser-side password system, hard-coded Supabase project, or unsafe integration handling.

---

# 1. Final product objective

Rebuild the current single-file CRM as a maintainable, secure, responsive Next.js application.

The finished application must:

- preserve the current Khana Banao branding and visual design;
- preserve the current sidebar appearance, menu behaviour, cards, forms, tables, charts, dockets, modals, status tags, timers, empty states and responsive behaviour;
- preserve all currently working CRM features;
- use a completely new Supabase project and database;
- use normalized PostgreSQL tables rather than one JSON blob;
- use Supabase Auth for login and session management;
- determine the role from the authenticated user profile;
- redirect users automatically to their own role dashboard;
- contain no role-selection chips or role tabs on the login form;
- securely fetch leads from Superfone through Supabase Edge Functions;
- support both Superfone API synchronization and Superfone webhooks;
- use database constraints and RLS to enforce access;
- keep the normal frontend-to-Supabase path simple and cost-efficient;
- be componentized so the design can be changed later without rewriting business logic.

---

# 2. New project and new database

This is a new application.

Create a **new Supabase project** for Khana Banao CRM.

Do not use or copy:

- the Supabase URL found inside the reference HTML;
- the publishable/anonymous key found inside the reference HTML;
- the old `kb_data` table;
- the old JSON-per-key storage design;
- the old browser `localStorage` database;
- old users, sessions or credentials;
- another application's database;
- another application's Storage buckets;
- another application's Edge Functions.

Recommended environments:

```text
Local       → Supabase CLI
Staging     → dedicated staging Supabase project
Production  → dedicated production Supabase project
```

Production must never share a database with another product.

The application begins with an empty business database. The first authorized bootstrap creates the organization and Director account.

---

# 3. Required stack

Use:

```text
Next.js App Router
React
TypeScript with strict mode
pnpm
Supabase Auth
Supabase PostgreSQL
Supabase Storage
Supabase Realtime where useful
Supabase Edge Functions
@supabase/ssr
@supabase/supabase-js
TanStack Query
React Hook Form
Zod
Chart.js with react-chartjs-2
date-fns
Vitest
React Testing Library
Playwright
ESLint
Prettier
```

Optional only when justified:

```text
TanStack Table for complex tables
Supabase Database Webhooks
pg_cron + pg_net for scheduled Superfone synchronization
```

Do not use a second application backend unless there is a proven requirement.

---

# 4. Source-of-truth design rule

The reference HTML is the source of truth for visual appearance.

Do not redesign it into a generic admin dashboard.

Do not replace it with the default look of shadcn/ui, Material UI, Bootstrap or another dashboard template.

Custom React components must reproduce the existing UI.

## 4.1 Exact design tokens

Use these values:

```css
:root {
  --ink: #0B2545;
  --ink-2: #123061;
  --slate: #5B6B85;
  --hair: #E1E6EF;
  --hair-2: #F0F3F8;
  --canvas: #F5F7FA;
  --card: #FFFFFF;

  --saffron: #F2701D;
  --saffron-dk: #C9560E;
  --saffron-tint: #FFF1E6;

  --haldi: #E8A33D;

  --mint: #1E9E6A;
  --mint-tint: #E5F4EE;

  --chilli: #D93A2B;
  --chilli-tint: #FBEAE8;

  --indigo: #0B2545;
  --indigo-tint: #E7ECF5;

  --radius-small: 8px;
  --radius-medium: 13px;
  --radius-large: 18px;

  --shadow-small:
    0 1px 2px rgba(11, 37, 69, 0.05),
    0 1px 1px rgba(11, 37, 69, 0.04);

  --shadow-medium:
    0 6px 20px rgba(11, 37, 69, 0.09);

  --shadow-large:
    0 20px 48px rgba(11, 37, 69, 0.18);
}
```

## 4.2 Typography

Use `next/font/google`:

```text
Display headings → Bricolage Grotesque 600 and 800
Body             → IBM Plex Sans 400, 500, 600 and 700
Labels/numbers   → IBM Plex Mono 500 and 600
```

Preserve:

- compact 14px body text;
- uppercase monospaced field labels;
- monospaced table headings and numeric values;
- strong Bricolage headings;
- existing line heights and spacing.

## 4.3 Layout

Desktop:

```text
App shell columns     → 220px sidebar + content
Sidebar               → sticky, full viewport height
Sidebar padding       → approximately 22px 14px
Main padding          → approximately 32px 34px 64px
Main maximum width    → approximately 1180px
Card radius           → 13px
Modal maximum width   → approximately 480px
```

Mobile:

- preserve the current breakpoint behaviour around 820px;
- hide the left authentication brand panel;
- convert the app shell to one column;
- make the sidebar non-sticky;
- wrap navigation horizontally;
- preserve all actions;
- prevent table content from breaking layout;
- use horizontal scrolling for wide tables where necessary.

## 4.4 Preserve these visual components

Reproduce:

- split authentication screen;
- navy gradient brand panel;
- saffron radial glow;
- `KhanaBanao` logo where “Banao” is saffron;
- large brand headline;
- simple login form;
- dark navy gradient sidebar;
- user identity card;
- role badge after login;
- session-code block;
- Lunch / Break / Superfone timer buttons;
- active navigation state with saffron left border;
- notification count pills;
- page title and subtitle header;
- white KPI cards with saffron left border;
- red alert KPI cards;
- white content cards;
- compact tables;
- coloured status tags;
- docket-style booking cards with striped top edge;
- chef clock-in/out panel;
- modal overlay;
- confirmation dialogs;
- file drop zone;
- image preview;
- toast;
- empty states;
- doughnut and line charts;
- reduced-motion support;
- keyboard focus outline.

The visual output should be close enough that a user of the old HTML immediately recognizes the application.

---

# 5. Login page — final requirement

## 5.1 No role chips or tabs

The login page must not ask the user to select:

- Director;
- Manager;
- HR;
- Sales Manager;
- Sales;
- Chef;
- Part-time Chef.

Remove the role-tab/chip section from the login UI.

The login form contains only:

```text
Phone number
Password
Log in button
Error/status message
```

The left brand panel may still explain the different desks as static informational text. Those descriptions are not selectable controls.

## 5.2 Role-based redirect

Authentication flow:

1. Normalize the entered phone number.
2. Convert it to the internal deterministic Auth identifier.
3. Sign in with Supabase Auth.
4. Read the authenticated user's `profiles` row.
5. Confirm the profile is active.
6. Read the role from the database.
7. Redirect to the correct role dashboard.
8. Never trust a role sent by the browser.
9. Middleware protects every role route.
10. RLS protects the underlying data even if a route is manually entered.

Route mapping:

```text
director          → /director/dashboard
manager           → /manager/dashboard
hr                → /hr/payroll or /hr/dashboard
sales_manager     → /sales-manager/dashboard
sales             → /sales/dashboard
chef              → /chef/day
part_time_chef    → /chef/day or /part-time/unlock
```

The exact initial HR route may be `/hr/payroll` to preserve the reference flow, but an HR overview page may be added because HR now manages chefs.

## 5.3 Phone/password Auth implementation

Supabase Auth does not need the real email to be visible to users.

Normalize Indian phone numbers to E.164:

```text
9036215854
+91 90362 15854
91-9036215854
→ +919036215854
```

Generate a hidden internal email:

```text
+919036215854
→ 919036215854@users.khanabanao.invalid
```

Rules:

- users log in using phone and password;
- never show the generated email;
- store the actual phone in `profiles.phone_e164`;
- all staff Auth accounts are created by a secure Edge Function;
- public staff signup is disabled;
- password hashing is handled entirely by Supabase Auth;
- never hash or store passwords in browser JavaScript;
- password reset must use an admin-approved flow or OTP/email strategy decided later.

## 5.4 First-time business setup

Do not expose an unrestricted public “first person becomes Director” flow in production.

Implement a `bootstrap-organization` Edge Function protected by one of:

- a one-time bootstrap token in Edge Function secrets; or
- a deployment-only admin command.

It must atomically:

1. verify no organization exists;
2. create the organization;
3. create the Director Auth user;
4. create the Director profile;
5. create role-assignment history;
6. create default organization settings;
7. create an audit event;
8. permanently disable another bootstrap.

---

# 6. Final role hierarchy

```text
Director
└── Manager — only one active
    ├── HR — only one active
    │   ├── Chef
    │   └── Part-time Chef
    └── Sales Manager — only one active
        └── Sales Members
```

## 6.1 Director

The Director:

- has full business visibility;
- appoints or replaces the Manager;
- can activate/deactivate any subordinate user as an override;
- sees all leads, bookings, expenses, payroll, margins and integration health;
- sets expense approval limit;
- sets sales targets, chef targets and revenue target;
- approves actions above delegated limits;
- views audit history;
- manages Superfone integration settings that are safe to expose;
- never sees raw secret values after they are configured.

## 6.2 Manager

The Manager:

- is appointed by the Director;
- has exactly one active holder per organization;
- appoints or replaces HR;
- appoints or replaces Sales Manager;
- manages overall operations;
- sees the Manager views from the reference HTML;
- sees operational enquiry data without restricted sales pricing/phone fields where the existing design intentionally hides them;
- approves expenses only within the Director's configured limit;
- can send team announcements according to scope;
- cannot create Sales Members directly;
- cannot create Chefs directly;
- cannot read Superfone API secrets;
- cannot see Director-only margin and payout data.

## 6.3 HR

HR:

- is appointed by the Manager;
- has exactly one active holder per organization;
- creates, activates, deactivates and manages Chef accounts;
- creates, activates, deactivates and manages Part-time Chef accounts;
- creates and manages non-login helpers/staff;
- assigns chefs to bookings;
- manages chef attendance;
- manages helper attendance;
- handles leave, documents, meetings and payroll preparation;
- manages Part-time Chef unlock/payment-proof review when authorized;
- cannot create Sales Members;
- cannot access sales pricing or Director margin reports;
- cannot access Superfone secrets.

This is an intentional improvement over the legacy HR menu, which was too limited for the required hierarchy.

## 6.4 Sales Manager

The Sales Manager:

- is appointed by the Manager;
- has exactly one active holder per organization;
- creates and manages Sales Member accounts;
- sees the full sales team's leads and bookings;
- receives new/unassigned Superfone leads according to assignment rules;
- assigns and reassigns leads to Sales Members;
- views team calls;
- scores the sales team;
- creates sales-related tasks;
- cannot create HR, Manager, Chef or Part-time Chef accounts;
- cannot see Director-only margins or payroll;
- cannot access integration secrets.

## 6.5 Sales Member

A Sales Member:

- sees only leads assigned to them;
- can update assigned lead details;
- can log calls, notes and follow-ups;
- can convert an assigned lead into a booking;
- sees their own bookings;
- sees their own compliance score;
- sees chef availability without protected payroll information;
- submits own expenses;
- sees own tasks, leave, documents and meetings.

## 6.6 Chef

A Chef:

- sees only assigned bookings/jobs;
- sees operational client/job details required to complete work;
- does not see client pricing or business margin;
- clocks in/out;
- can share location only with explicit permission;
- submits expenses and bills;
- sees own earnings and shift history;
- manages own tasks, leave, documents and meetings.

## 6.7 Part-time Chef

A Part-time Chef:

- is created by HR;
- follows the existing payment-proof/unlock workflow;
- cannot see jobs until active and unlocked;
- after unlock, uses the same operational screens and permissions as Chef;
- retains a distinct role for reporting and payroll.

---

# 7. One active Manager, HR and Sales Manager

Enforce this in PostgreSQL, not only in React.

```sql
create unique index one_active_manager_per_organization
on public.profiles (organization_id)
where role = 'manager'
  and is_active = true
  and deleted_at is null;

create unique index one_active_hr_per_organization
on public.profiles (organization_id)
where role = 'hr'
  and is_active = true
  and deleted_at is null;

create unique index one_active_sales_manager_per_organization
on public.profiles (organization_id)
where role = 'sales_manager'
  and is_active = true
  and deleted_at is null;
```

Role replacement must use an Edge Function and a PostgreSQL transaction/RPC.

Replacement flow:

1. authenticate the actor;
2. verify actor permission;
3. lock the organization and role;
4. deactivate the current holder;
5. close the current assignment-history row;
6. create or reactivate the new holder;
7. set `reports_to_profile_id`;
8. create a new role-assignment-history row;
9. revoke the old holder's active application access;
10. close or invalidate active application sessions where possible;
11. write a complete audit event;
12. commit once.

Do not delete the old user.

All old:

- leads;
- bookings;
- approvals;
- assignments;
- attendance;
- tasks;
- messages;
- payroll records;
- audit records

must remain attributable to the previous user.

---

# 8. Exact sidebar design and menus

Use the same visual sidebar component for every role.

It must preserve:

- logo;
- signed-in user name;
- role badge;
- session code;
- sign-in time;
- Lunch button;
- Break button;
- Superfone button;
- active menu style;
- notification pills;
- logout button.

The role badge appears after login. The login page itself has no role selector.

## 8.1 Director menu

Preserve this order:

1. Dashboard
2. Calls & Leads
3. Bookings
4. Chefs
5. Staff & Attendance
6. Expenses
7. Messages
8. Team & Access
9. Assign Work
10. HR Overview
11. Leave
12. Documents
13. Meetings
14. Payroll
15. Money Report
16. Integrations

## 8.2 Manager menu

Preserve this order:

1. Dashboard
2. Bookings
3. Chefs on duty
4. Staff & Attendance
5. Expense approvals
6. Enquiry board
7. Messages
8. Add People
9. Login Activity
10. Assign Work
11. HR Overview
12. Leave Requests
13. Meetings

`Add People` for Manager allows only:

```text
HR
Sales Manager
```

If one is already active, the action is displayed as a replacement workflow, not as creating a second active holder.

## 8.3 HR menu

Use the same sidebar style. Include the features necessary for the corrected hierarchy:

1. HR Overview
2. Chefs
3. Staff & Attendance
4. Expense approvals
5. Team & Access
6. Assign Work
7. Leave Requests
8. Documents
9. Meetings
10. Payroll

`Team & Access` for HR allows only:

```text
Chef
Part-time Chef
```

## 8.4 Sales Manager menu

Preserve the reference labels/order:

1. My Dashboard
2. Team Calls
3. Team Bookings
4. Score Team
5. Chefs available
6. My Expenses
7. Add Sales
8. Assign Work
9. Leave Requests
10. My Documents
11. Meetings

## 8.5 Sales Member menu

Preserve:

1. My Dashboard
2. Call Register
3. My Bookings
4. My Compliance Score
5. Chefs available
6. My Expenses
7. My Tasks
8. Leave
9. My Documents
10. Meetings

## 8.6 Chef menu

Preserve:

1. My Day
2. My Jobs
3. My Expenses
4. My Earnings
5. My Tasks
6. Leave
7. My Documents
8. Meetings

## 8.7 Part-time Chef menu

Before unlock:

- show the existing payment/unlock experience.

After unlock, preserve the Chef menu.

---

# 9. Frontend and backend request architecture

## 9.1 Normal CRM operations

Use this path:

```text
Authenticated browser
→ Supabase publishable key + user's JWT
→ PostgreSQL/PostgREST, RPC, Storage or Realtime
→ RLS authorizes the request
```

This is the preferred low-cost path for normal CRUD.

Allowed direct frontend operations include:

- permitted dashboard reads;
- assigned lead reads;
- allowed lead updates;
- follow-up creation;
- allowed booking reads;
- task updates;
- leave requests;
- own expense submissions;
- permitted attendance RPCs;
- own document access;
- private Storage uploads controlled by Storage RLS;
- realtime subscriptions scoped by RLS.

Do not create a Vercel Server Action merely to proxy every Supabase request.

## 9.2 Privileged operations

Use Supabase Edge Functions for:

- organization bootstrap;
- staff Auth user creation;
- password/admin reset actions;
- Manager replacement;
- HR replacement;
- Sales Manager replacement;
- Superfone API calls;
- Superfone webhook receipt;
- Superfone polling/synchronization;
- outbound Superfone messages;
- integration connection tests;
- any action requiring a service-role key;
- any multi-step privileged operation that must be atomic.

## 9.3 Server Actions

Next.js Server Actions are optional.

Use them only where they add a real Next.js advantage, such as:

- server-rendered form workflow;
- cache revalidation;
- a server-only Next.js concern.

They must not become a second API layer for every database request.

---

# 10. Superfone integration — final architecture

## 10.1 Core safety rule

The browser must never call Superfone directly.

Never expose:

```text
SUPERFONE_API_KEY
SUPERFONE_ACCESS_TOKEN
SUPERFONE_WEBHOOK_SECRET
SUPABASE_SERVICE_ROLE_KEY
```

to the browser.

Never use a `NEXT_PUBLIC_` prefix for these values.

The browser may call an authenticated Supabase Edge Function using the user's Supabase access token.

## 10.2 Integration modes

Support both:

### A. Webhook ingestion — preferred

```text
Superfone
→ Supabase Edge Function: superfone-webhook
→ integration_events
→ normalized leads / lead activities
→ frontend reads Supabase
```

### B. API synchronization — fallback and reconciliation

```text
Scheduled job or authorized “Sync now”
→ Supabase Edge Function: superfone-sync
→ Superfone API
→ normalized leads / lead activities
→ frontend reads Supabase
```

Both modes may be enabled together.

Idempotency must prevent duplicate leads and events.

## 10.3 Do not invent the Superfone API

The exact:

- base URL;
- authorization header;
- endpoint path;
- pagination;
- webhook signing method;
- lead payload;
- call payload;
- message payload;
- rate limits

must come from official Superfone documentation or credentials supplied by the user.

Create an adapter interface so mapping can be completed without rewriting CRM business logic.

```ts
export interface SuperfoneProvider {
  testConnection(): Promise<ConnectionResult>;
  fetchLeads(cursor?: string): Promise<SuperfoneLeadPage>;
  fetchCalls?(cursor?: string): Promise<SuperfoneCallPage>;
  sendMessage?(input: SendMessageInput): Promise<ProviderMessageResult>;
  verifyWebhook(request: Request): Promise<VerifiedWebhookEvent>;
}
```

No fake endpoint should be marked as complete.

## 10.4 Required Edge Functions

```text
bootstrap-organization
create-team-member
replace-role-holder
superfone-test-connection
superfone-sync
superfone-webhook
superfone-send-message
```

Optional:

```text
superfone-replay-event
superfone-backfill
```

## 10.5 Superfone environment secrets

Store in Supabase Edge Function secrets:

```env
SUPERFONE_BASE_URL=
SUPERFONE_API_KEY=
SUPERFONE_ACCOUNT_ID=
SUPERFONE_WEBHOOK_SECRET=
SUPERFONE_WEBHOOK_TOLERANCE_SECONDS=300

SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

The exact names may be adapted to the official Superfone documentation.

Next.js public variables:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

No Superfone secret belongs in Vercel's public frontend variables.

## 10.6 Webhook handling

`superfone-webhook` must:

1. read the raw request body before parsing if signature verification requires it;
2. verify the provider signature or secret;
3. reject invalid requests;
4. accept only supported event types;
5. extract a stable provider event ID;
6. insert an `integration_events` row;
7. enforce a unique provider event constraint;
8. return success for an already-processed duplicate;
9. normalize the event;
10. upsert the lead by organization and provider lead ID;
11. fall back to normalized phone deduplication when provider ID is absent;
12. insert a `lead_activity` for calls/messages/status events;
13. update assignment only according to CRM assignment rules;
14. write an audit/system log;
15. return quickly;
16. never expose internal errors or secrets to Superfone;
17. retain the provider payload only according to the configured retention period.

Suggested unique indexes:

```sql
create unique index integration_event_provider_unique
on public.integration_events (
  organization_id,
  provider,
  provider_event_id
);

create unique index lead_provider_external_unique
on public.leads (
  organization_id,
  source_provider,
  provider_lead_id
)
where provider_lead_id is not null;
```

## 10.7 API synchronization

`superfone-sync` must:

1. require an authenticated user or scheduled-service authorization;
2. allow manual sync only for Director, Manager or Sales Manager;
3. load the previous sync cursor;
4. call the official Superfone API;
5. support pagination;
6. respect API rate limits;
7. retry only safe transient errors;
8. never retry permanent authentication or validation failures indefinitely;
9. normalize leads;
10. upsert idempotently;
11. add lead activities where appropriate;
12. update the cursor only after successful processing;
13. save counts and failure details in `integration_sync_runs`;
14. return a safe summary.

Recommended polling:

```text
Webhook available          → webhook is primary; reconciliation every 15–60 minutes
Webhook unavailable        → sync every 5–15 minutes
Manual testing/development → “Sync now” button
```

Use `pg_cron` and `pg_net`, or another Supabase-supported scheduled invocation.

## 10.8 New lead assignment

Default Superfone assignment flow:

1. Superfone lead enters the organization as `new`.
2. If there is one active Sales Manager, assign ownership queue to that Sales Manager.
3. The Sales Manager assigns it to a Sales Member.
4. Optionally allow configurable round-robin auto-assignment.
5. Sales Members only see leads assigned to them.
6. Director sees all.
7. Manager sees only the redacted operational Enquiry Board defined by the current UI.
8. Unassigned leads remain visible to Director and Sales Manager.
9. Every assignment/reassignment creates a `lead_assignment_history` row.

Configuration:

```text
manual
round_robin
least_open_leads
```

Implement `manual` first unless the user explicitly requests automation.

## 10.9 API and webhook together

If both API polling and webhook are enabled:

- use `provider_event_id` for event idempotency;
- use `provider_lead_id` for lead upsert;
- use normalized phone only as a secondary match;
- never create two leads for the same provider lead;
- API reconciliation may fill missing fields but must not overwrite a newer human edit without field-level rules;
- store `provider_updated_at`;
- compare provider and CRM modification timestamps;
- protect human-owned fields such as CRM notes, assignment and internal status.

## 10.10 Integration UI

Preserve the current Integrations page design.

Replace the unsafe old fields with:

- connection status;
- provider name;
- last successful sync;
- last attempted sync;
- synced lead count;
- failed event count;
- webhook URL with copy button;
- webhook verification status;
- “Test connection”;
- “Sync now”;
- enable/disable polling;
- safe non-secret account identifier;
- error summary with no secret content.

Do not display the API key after it is saved.

For a single-business deployment, the user may add Superfone secrets directly through deployment/Supabase secret configuration rather than entering them in the browser.

---

# 11. Lead CRM behaviour and exact table columns

Superfone-fetched leads must appear in the same Calls & Leads / Call Register / Team Calls experience as manually created leads.

## 11.1 Lead fields

Use normalized columns:

```text
id
organization_id
source_provider
provider_lead_id
provider_created_at
provider_updated_at
imported_at

client_name
phone_e164
requirement
event_date
guest_count
quote_amount
source
status
next_follow_up_at
notes

assigned_sales_id
assigned_by_profile_id
assigned_at

booking_id
created_by_profile_id
created_at
updated_at
deleted_at
version
```

Lead status enum:

```text
new
warm
won
lost
```

Add a separate `lead_activities` table for:

```text
created
imported
assigned
reassigned
call
note
follow_up
status_changed
message_sent
message_received
converted_to_booking
```

Do not store the entire lead history inside the lead row.

## 11.2 Sales/Sales Manager lead columns

Preserve:

```text
Logged
Client
Phone
Requirement
Event
Quote
Status
Call back
Actions
```

Actions preserve:

```text
Edit
Book it
```

Sales Manager sees the team's records and assignment controls.

## 11.3 Director lead columns

Preserve:

```text
Logged
Client
Phone
Source
Sales person
Quote
Status
Booked indicator
Actions
```

Actions preserve permitted edit/delete behaviour, with soft deletion and audit history replacing unsafe permanent deletion.

## 11.4 Manager Enquiry Board columns

Preserve the intentionally redacted view:

```text
Client
Event date
Guests
Requirement
Status
```

The Manager must not receive phone or quote fields in the database response for this screen.

Do not fetch restricted columns and hide them only with CSS.

Use a secure view/RPC or separate select projection protected by RLS.

## 11.5 Manual lead form

Preserve the current fields:

```text
Client
Phone
Requirement
Event date
Guests
Quote
Source
Status
Next follow-up
Notes
```

A manually logged lead uses the same normalized tables as a Superfone lead.

## 11.6 Conversion to booking

Preserve the current workflow:

1. Sales selects `Book it`.
2. Confirm the conversion.
3. Create a booking code.
4. Copy client, phone, event date, guests, requirement/menu and quote.
5. Set booking status to `confirmed`.
6. Set lead status to `won`.
7. Link lead and booking.
8. Clear next follow-up.
9. create an activity and audit log;
10. send booking confirmation through configured messaging only when enabled.

This operation must be a PostgreSQL transaction/RPC to prevent partial conversion.

---

# 12. Bookings

## 12.1 Booking fields

```text
id
organization_id
booking_code
lead_id

client_name
phone_e164
venue
event_date
event_time
guest_count
menu

total_value
advance_received
chef_pay
status

assigned_chef_id
sold_by_profile_id

invoice_sent_at
delete_requested_by
delete_requested_at
created_at
updated_at
deleted_at
version
```

Booking status enum:

```text
confirmed
prep
done
cancelled
```

## 12.2 Director booking columns

Preserve:

```text
Booking ID
Client
Date
Guests
Chef
Booking amount
Balance amount
Expenses
Total amount
Status
Actions
```

Match the reference behaviour where:

- current booking/advance amount;
- balance;
- approved expenses plus chef pay;
- total value;
- invoice/payment actions

are visible to the Director.

## 12.3 Manager booking columns

Preserve:

```text
Booking ID
Client
Date & time
Guests
Menu
Chef
Prep
Actions
```

Manager/HR assignment permissions must follow the new hierarchy:

- HR owns normal Chef assignment.
- Manager may have an operational override.
- Director has full override.

## 12.4 Sales booking columns

Preserve:

```text
Booking ID
Client
Phone
Event date
Guests
Chef
Total amount
Status
Actions
```

A Sales Member sees only bookings they sold.

Sales Manager sees team bookings.

## 12.5 Booking actions to preserve

Preserve the reference functionality:

- open details;
- edit allowed booking data;
- assign/reassign Chef;
- send Chef job message;
- move through status;
- mark completed;
- send payment-due reminder;
- mark payment cleared;
- request deletion;
- approve/reject deletion where applicable;
- prepare/send invoice workflow;
- show booking docket;
- calculate balance;
- show approved expense total;
- preserve automatic message settings.

Use soft delete for business records. Never silently erase financial history.

---

# 13. Chefs, attendance and location

Preserve:

- Chef availability screen;
- assigned booking list;
- docket cards;
- Chef clock-in/out;
- current shift elapsed time;
- shift history;
- overtime handling;
- job completion;
- expense submission;
- own earnings;
- location sharing/geofence behaviour from the prototype, but implemented safely.

## 13.1 Attendance tables

Separate login sessions from attendance.

```text
attendance_shifts
staff_attendance
break_sessions
login_sessions
location_samples
```

`attendance_shifts` fields:

```text
id
organization_id
profile_id
clock_in_at
clock_out_at
clock_in_latitude
clock_in_longitude
clock_out_latitude
clock_out_longitude
overtime_started_at
clock_in_source
clock_out_source
created_at
updated_at
```

`break_sessions` types:

```text
lunch
break
superfone
```

Only one open break session per person.

Add a partial unique index preventing more than one open shift and one open break.

## 13.2 Geolocation

Rules:

- request browser permission clearly;
- use geolocation only during a live shift where required;
- stop watching after clock-out/logout;
- do not collect location while off shift;
- do not expose raw coordinates to unauthorized roles;
- store only what is operationally required;
- include consent text;
- provide failure states when permission is denied;
- never fake successful geolocation.

---

# 14. Helpers and staff

Preserve the non-login staff workflow.

Staff jobs include:

```text
Kitchen helper
Server
Bar Tender
Cleaner
Driver
```

Fields:

```text
name
job
day_rate
phone_e164 optional
active
```

Attendance must record the day rate snapshot used for that attendance record so historical cost does not change if the person's future rate changes.

HR owns staff creation and attendance.

Director and Manager may view according to permissions.

---

# 15. Expenses and bills

Preserve:

- expense creation;
- booking-linked expense;
- category;
- amount;
- description/note;
- bill attachment;
- pending/hold/approved/rejected states;
- Manager approval limit;
- Director escalation;
- edit/delete controls where allowed;
- Chef expense view;
- Sales view of expenses tied to bookings they sold;
- Sales Manager team scope;
- reimbursement calculations;
- bill preview/download.

## 15.1 Expense fields

```text
id
organization_id
booking_id
raised_by_profile_id
category
amount
description
expense_date
status
hold_note
rejection_note
decided_by_profile_id
decided_at
created_at
updated_at
deleted_at
version
```

Status enum:

```text
pending
hold
approved
rejected
```

## 15.2 Attachments

Store bills in a private Supabase Storage bucket:

```text
expense-bills
```

Use a separate table:

```text
expense_attachments
```

Store:

```text
bucket
path
original_filename
mime_type
size_bytes
uploaded_by
created_at
```

Rules:

- never store base64 files in PostgreSQL;
- enforce size and MIME limits;
- use private signed URLs;
- enforce organization and role access;
- validate file extension and MIME type;
- use unique randomized object paths;
- do not expose another organization's object path.

---

# 16. Tasks, leave, documents, meetings and payroll

Preserve all current modules.

## 16.1 Tasks

Support:

- assignment to allowed subordinate roles;
- title;
- details;
- due date;
- status;
- completion;
- role-scoped visibility;
- history.

## 16.2 Leave

Support:

- request dates;
- reason;
- pending/approved/rejected;
- decision note;
- decision actor;
- role-scoped approval;
- own history.

## 16.3 Documents

Use a private Storage bucket:

```text
staff-documents
```

Support:

- upload;
- document type;
- owner profile;
- expiry where applicable;
- private signed access;
- role-based visibility;
- metadata in PostgreSQL.

## 16.4 Meetings

Support:

- title;
- description;
- date/time;
- audience;
- selected people;
- attendance/acknowledgment where present;
- role-scoped creation and visibility.

## 16.5 Payroll

Preserve current columns:

```text
Name
Desk
Hours
Job earnings
Expenses to reimburse
Adjustment
Total
Status
Actions
```

Preserve:

- monthly calculation;
- Chef job earnings;
- approved expense reimbursement;
- Director adjustment;
- override;
- mark paid;
- paid/pending status;
- historical month records.

Do not store payroll state in one organization JSON setting.

Use normalized monthly payroll rows.

---

# 17. Part-time Chef unlock

Preserve the current ₹500 proof/unlock workflow unless the business changes it later.

Use:

```text
part_time_unlock_requests
```

Fields:

```text
id
organization_id
profile_id
amount
proof_storage_path
status
submitted_at
decided_by_profile_id
decided_at
decision_note
```

Status:

```text
pending
approved
rejected
```

Only authorized HR, Manager or Director roles may decide according to final business policy.

An approved request sets the profile's unlock state.

Do not use client-side flags as authority.

---

# 18. Messages and announcements

Preserve:

- dashboard announcements;
- audience selection;
- selected-person messaging;
- expiry;
- sender details;
- recent messages;
- WhatsApp/Superfone message log;
- retry/resend;
- automatic booking confirmation;
- automatic Chef assignment;
- automatic payment-due reminder;
- manual messaging fallback only when intentionally enabled.

Use separate tables:

```text
announcements
announcement_recipients
outbound_messages
message_attempts
```

Never mix dashboard announcements with provider message transport records.

Message status examples:

```text
queued
sending
sent
delivered
failed
opened_external
skipped
```

Do not display “Delivered” unless Superfone actually confirms delivery.

If the system only opens `wa.me`, display `Opened in WhatsApp`, not delivered.

---

# 19. Dashboards and charts

Preserve the current role-specific dashboards.

## 19.1 Director dashboard

Preserve:

- total revenue;
- advance collected;
- pending amount;
- total expense;
- leads won;
- revenue vs target;
- bookings by status;
- revenue booked over last 14 days;
- clocked in now;
- Sales leaderboard;
- Chef leaderboard;
- team Lunch/Break/Superfone time.

## 19.2 Manager dashboard

Preserve:

- today's events;
- guest total;
- on-floor count;
- unassigned Chef alert;
- approvable expense count;
- expenses sent to Director;
- today's run sheet;
- booking dockets.

## 19.3 Sales dashboard

Preserve:

- own/team lead metrics according to role;
- due follow-ups;
- conversion counts;
- booking values;
- current call/booking activity;
- announcements.

## 19.4 Chef dashboard

Preserve:

- shift clock;
- today's assigned jobs;
- active shift;
- location status where applicable;
- earnings/expense summaries;
- announcements.

Charts must correctly destroy/reinitialize or use normal React lifecycle cleanup.

Do not implement a manual 20-second full-page redraw. Use:

- server initial data;
- TanStack Query invalidation;
- Supabase Realtime for important updates;
- focused interval refresh only for time-dependent KPIs.

---

# 20. Database schema

Create migrations for at least these tables:

```text
organizations
organization_settings
profiles
role_assignment_history
audit_logs

login_sessions
break_sessions
attendance_shifts
staff_members
staff_attendance
location_samples

leads
lead_contacts
lead_activities
lead_assignment_history

bookings
booking_assignments
booking_status_history

expenses
expense_attachments

tasks
leave_requests
documents
meetings
meeting_attendees

payroll_periods
payroll_entries

part_time_unlock_requests

announcements
announcement_recipients
outbound_messages
message_attempts

integration_connections
integration_events
integration_sync_runs
integration_cursors
superfone_calls
```

Sensitive fields may be moved to restricted companion tables.

Use:

- UUID primary keys;
- `organization_id` on every business table;
- foreign keys;
- `created_at`;
- `updated_at`;
- soft-delete fields where appropriate;
- check constraints;
- enums or constrained text;
- indexes for common filters;
- unique provider IDs;
- optimistic concurrency/version columns on frequently edited records.

Never store all CRM data in one JSON column.

JSONB is allowed only for:

- provider payload snapshots;
- non-critical metadata;
- structured integration error details;
- audit before/after snapshots.

---

# 21. Row Level Security

Enable RLS on every exposed table.

Create reusable SQL helper functions such as:

```text
current_profile_id()
current_organization_id()
current_app_role()
is_director()
is_manager()
is_hr()
is_sales_manager()
is_sales()
is_chef_like()
reports_to_profile(target_profile_id)
```

RLS rules must enforce:

- organization isolation;
- active-profile requirement;
- role hierarchy;
- assigned-record visibility;
- restricted finance visibility;
- own-record access;
- manager redaction;
- private Storage access.

Examples:

## Leads

- Director: all organization leads.
- Sales Manager: all organization sales leads.
- Sales: only assigned leads.
- Manager: only redacted operational projection, not unrestricted lead table.
- HR/Chef: no lead access unless a separate booking-level operational rule requires it.

## Bookings

- Director: all.
- Manager: operational fields.
- HR: Chef assignment and operational fields.
- Sales Manager: team bookings.
- Sales: own sold bookings.
- Chef: only assigned bookings and only required operational fields.

## Expenses

- Director: all.
- Manager: relevant rows and approval actions within limit.
- HR: kitchen/staff scope as defined.
- Sales Manager/Sales: own and allowed booking-linked rows.
- Chef: own submitted expenses.
- Part-time Chef: own submitted expenses after unlock.

## Payroll

- Director: all fields and final controls.
- HR: preparation fields according to policy.
- individual users: own final/approved entries only when allowed.
- Manager/Sales roles: no unrestricted payroll access.

Do not rely on route guards alone.

---

# 22. Secure projections for different table columns

The current UI intentionally shows different columns by role.

Implement that at the data layer.

Options:

- security-invoker views;
- carefully permissioned RPC functions;
- separate restricted tables;
- RLS-safe select projections.

Examples:

```text
manager_enquiry_board
chef_job_view
sales_lead_view
director_lead_view
manager_booking_view
chef_booking_view
```

The Manager Enquiry Board response must not contain phone or quote.

The Chef job response must not contain client price, margin or unrelated contact data.

The frontend must not receive sensitive fields merely because they are hidden visually.

---

# 23. Sessions and inactivity

Use Supabase Auth sessions for authentication.

Keep an application-level `login_sessions` table only for the visible Login Activity feature.

Record:

```text
profile_id
session_code
login_at
last_seen_at
logout_at
ended_reason
user_agent_summary optional
```

Do not attempt to treat `beforeunload` as reliable security.

Use:

- periodic heartbeat while visible;
- server timestamps;
- stale-session cleanup;
- explicit logout;
- Supabase token expiry/refresh;
- optional inactivity logout.

Login Activity must preserve the current table:

```text
Name
Desk
Session code
Login
Logout
Duration
```

Visibility:

- Director: all;
- Manager: all subordinate roles, not Director session detail;
- Sales Manager: Sales team scope;
- individual: own sessions if enabled.

---

# 24. Component and folder architecture

Use feature boundaries.

```text
app/
  (public)/
    login/
      page.tsx

  (protected)/
    layout.tsx

    director/
      dashboard/
      leads/
      bookings/
      chefs/
      staff/
      expenses/
      messages/
      team/
      tasks/
      hr/
      leave/
      documents/
      meetings/
      payroll/
      reports/
      integrations/

    manager/
      dashboard/
      bookings/
      chefs/
      staff/
      expenses/
      enquiries/
      messages/
      people/
      sessions/
      tasks/
      hr/
      leave/
      meetings/

    hr/
      dashboard/
      chefs/
      staff/
      expenses/
      team/
      tasks/
      leave/
      documents/
      meetings/
      payroll/

    sales-manager/
      dashboard/
      calls/
      bookings/
      score/
      chefs/
      expenses/
      team/
      tasks/
      leave/
      documents/
      meetings/

    sales/
      dashboard/
      calls/
      bookings/
      score/
      chefs/
      expenses/
      tasks/
      leave/
      documents/
      meetings/

    chef/
      day/
      jobs/
      expenses/
      earnings/
      tasks/
      leave/
      documents/
      meetings/

components/
  auth/
    auth-shell.tsx
    brand-panel.tsx
    login-form.tsx
    setup-form.tsx

  layout/
    app-shell.tsx
    sidebar.tsx
    sidebar-user.tsx
    role-badge.tsx
    session-summary.tsx
    break-controls.tsx
    role-navigation.tsx

  crm/
    page-header.tsx
    kpi-grid.tsx
    kpi-card.tsx
    app-card.tsx
    crm-table.tsx
    status-tag.tsx
    docket-card.tsx
    shift-clock.tsx
    empty-state.tsx
    file-drop.tsx
    app-modal.tsx
    confirm-dialog.tsx
    app-toast.tsx

  charts/
    booking-status-chart.tsx
    revenue-chart.tsx
    money-chart.tsx

features/
  auth/
  dashboard/
  leads/
  bookings/
  chefs/
  attendance/
  expenses/
  staff/
  team/
  tasks/
  leave/
  documents/
  meetings/
  payroll/
  scores/
  messages/
  integrations/

lib/
  auth/
  permissions/
  supabase/
    client.ts
    server.ts
    middleware.ts
  validation/
  formatting/
  constants/
  errors/

supabase/
  migrations/
  functions/
    _shared/
      auth.ts
      cors.ts
      errors.ts
      superfone/
        types.ts
        adapter.ts
        mapper.ts
    bootstrap-organization/
    create-team-member/
    replace-role-holder/
    superfone-test-connection/
    superfone-sync/
    superfone-webhook/
    superfone-send-message/
  seed.sql

tests/
  unit/
  integration/
  e2e/

reference/
  src_khanabanao-crm-v26.html
```

Copy the supplied HTML into `reference/` for design comparison. Do not ship its embedded credentials.

---

# 25. Component rules

- Keep components focused.
- Do not exceed approximately 250 lines without a strong reason.
- Keep data fetching out of purely presentational components.
- Keep Supabase queries in feature repositories/query modules.
- Keep permission constants centralized.
- Keep status labels and colours centralized.
- Use forms with shared Zod schemas.
- Use semantic HTML.
- Add accessible labels.
- Support keyboard navigation.
- Respect reduced motion.
- Avoid unnecessary client components.
- Avoid N+1 database queries.
- Use database joins/RPCs where appropriate.
- Do not duplicate role logic across dozens of components.
- Never use `any`.
- Never swallow errors silently.
- Use user-friendly errors and structured server logs.

---

# 26. Forms and validation

Use React Hook Form + Zod.

Validate in:

1. browser for usability;
2. Edge Function/RPC for trust;
3. database constraints for integrity.

Phone:

- normalize to E.164;
- store one canonical value;
- format for display.

Currency:

- store in integer paise where practical, or use PostgreSQL `numeric(12,2)`;
- never use floating-point JS calculations for authoritative totals;
- calculate authoritative financial totals in SQL.

Dates:

- store timestamps as `timestamptz`;
- store event-only dates as `date`;
- display in Indian locale;
- avoid `new Date("YYYY-MM-DD")` timezone errors.

---

# 27. Audit logging

Create an immutable `audit_logs` table.

Audit at least:

- user creation;
- user activation/deactivation;
- role replacement;
- lead assignment/reassignment;
- lead deletion/restore;
- booking creation/edit/status;
- Chef assignment;
- expense decision;
- payroll edit/mark paid;
- integration changes;
- Superfone manual sync;
- document access where necessary.

Fields:

```text
organization_id
actor_profile_id
action
entity_type
entity_id
before_data
after_data
ip_hash optional
created_at
```

Normal users cannot update or delete audit rows.

---

# 28. Error handling and reliability

Use structured error codes.

Examples:

```text
AUTH_INVALID_CREDENTIALS
PROFILE_INACTIVE
ROLE_ACCESS_DENIED
ACTIVE_ROLE_ALREADY_EXISTS
SUPERFONE_NOT_CONFIGURED
SUPERFONE_AUTH_FAILED
SUPERFONE_RATE_LIMITED
SUPERFONE_PAYLOAD_INVALID
WEBHOOK_SIGNATURE_INVALID
DUPLICATE_PROVIDER_EVENT
LEAD_ALREADY_CONVERTED
EXPENSE_APPROVAL_LIMIT_EXCEEDED
```

UI errors should be clear and safe.

Never expose:

- SQL details;
- service-role keys;
- provider tokens;
- full webhook payloads;
- internal stack traces.

Use idempotency for:

- webhook processing;
- lead conversion;
- outbound message retries;
- role replacement;
- payroll mark-paid action.

---

# 29. Performance

- Use indexed filters.
- Paginate long lead, booking, message, session and audit tables.
- Do not load all records into the browser.
- Use server-side filtering/search.
- Use cursor pagination for provider synchronization.
- Use React Query caching where useful.
- Use Realtime selectively.
- Lazy-load charts and large modals if beneficial.
- Optimize images and attachment previews.
- Avoid repeated full-dashboard reloads.
- Keep mobile use efficient.
- Add database indexes for organization, status, assignment, dates and provider IDs.

---

# 30. Testing requirements

## 30.1 Unit tests

Test:

- phone normalization;
- role redirect mapping;
- permission matrix;
- currency calculations;
- booking balance;
- provider lead mapping;
- idempotency key generation;
- lead assignment selection;
- status transitions;
- date formatting.

## 30.2 Database tests

Test RLS for each role.

At minimum:

- Sales cannot read another Sales Member's lead.
- Manager cannot read phone/quote through the Enquiry Board path.
- Chef cannot read unassigned bookings.
- Chef cannot read pricing/margin.
- HR cannot create Sales users.
- Sales Manager cannot create Chef users.
- Manager cannot create a second active HR.
- Director cannot accidentally create a second active Manager without replacement.
- inactive users lose application data access.
- one open shift per person.
- one open break per person.
- webhook duplicate does not duplicate a lead.

## 30.3 Edge Function integration tests

Test:

- missing auth;
- wrong role;
- invalid Superfone signature;
- duplicate provider event;
- paginated API sync;
- provider timeout;
- provider rate limit;
- invalid payload;
- existing lead update;
- new lead creation;
- both webhook and poll receiving the same lead;
- safe error output;
- role replacement transaction rollback.

## 30.4 End-to-end tests

Test:

- login without role chips;
- automatic Director redirect;
- automatic Manager redirect;
- automatic HR redirect;
- automatic Sales Manager redirect;
- automatic Sales redirect;
- automatic Chef redirect;
- inactive account rejection;
- Superfone lead appears in Sales Manager queue;
- Sales Manager assigns lead;
- Sales sees assigned lead;
- Sales converts lead into booking;
- HR assigns Chef;
- Chef sees job;
- Chef clocks in/out;
- Chef submits bill;
- Manager approval within limit;
- Director approval above limit;
- payroll calculation;
- one-active-role replacement;
- mobile sidebar/menu;
- logout.

---

# 31. Delivery phases

## Phase 1 — foundation

- create Next.js project;
- copy reference HTML to `reference/`;
- create exact design tokens;
- implement Auth shell and login without role chips;
- configure new Supabase project;
- create schema and RLS helpers;
- create protected role layouts;
- implement automatic role redirects.

## Phase 2 — core CRM

- leads;
- Superfone adapter and test connection;
- webhook ingestion;
- API sync;
- lead assignment;
- bookings;
- Chef assignment;
- attendance;
- expenses;
- Storage.

## Phase 3 — people operations

- team/access;
- role replacement;
- staff;
- tasks;
- leave;
- documents;
- meetings;
- payroll;
- Part-time Chef unlock.

## Phase 4 — messaging and reports

- announcements;
- outbound message logging;
- Superfone send integration if officially supported;
- dashboards;
- charts;
- targets;
- money report;
- login activity;
- audit viewer.

## Phase 5 — hardening

- complete RLS tests;
- Playwright tests;
- loading/error/empty states;
- accessibility;
- mobile QA;
- rate-limit handling;
- idempotency verification;
- production deployment;
- environment documentation.

Do not mark a phase complete while core buttons are placeholders.

---

# 32. Definition of done

The project is complete only when:

- it uses a new Supabase database;
- the old embedded Supabase project is not referenced;
- login has no role chips/tabs;
- correct credentials automatically redirect to the correct dashboard;
- every protected route checks the authenticated profile;
- every exposed table has RLS;
- Manager, HR and Sales Manager each have at most one active holder;
- role replacement preserves history;
- Superfone secrets never reach the browser;
- leads can enter through official Superfone webhook and/or API sync;
- duplicate provider events do not create duplicate leads;
- Superfone leads use the same tables and UI as manual leads;
- Sales Manager can assign Superfone leads;
- Sales sees only assigned leads;
- current HTML workflows still work;
- the Next.js design visually matches the supplied HTML;
- the exact sidebar style and role menus are implemented;
- all bill/document files use private Storage;
- tables are paginated;
- critical workflows are transactional;
- tests pass;
- no fake integration endpoint is presented as working;
- no secret is committed;
- no business record depends on localStorage;
- no monolithic page reproduces the old 180k-character single-file structure.

---

# 33. Environment example

Create `.env.example` without secret values:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=

# These belong in Supabase Edge Function secrets in production.
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

SUPERFONE_BASE_URL=
SUPERFONE_API_KEY=
SUPERFONE_ACCOUNT_ID=
SUPERFONE_WEBHOOK_SECRET=
```

Never commit `.env.local`.

---

# 34. Final coding-agent instruction

Before changing a workflow:

1. locate the equivalent function and HTML in the supplied reference file;
2. document its current behaviour;
3. reproduce that behaviour in the new feature module;
4. apply the security and architecture rules in this file;
5. preserve the UI and labels;
6. add tests;
7. confirm the correct role can use it;
8. confirm unauthorized roles cannot access it;
9. confirm mobile behaviour;
10. confirm no secret or restricted field is sent to the browser.

When this document and the old implementation conflict:

- this document controls security, role hierarchy, login, database architecture and Superfone handling;
- the old HTML controls visual design, wording, table columns, menu style and existing user-facing workflow unless explicitly changed here.
