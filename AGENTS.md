# AGENTS.md — Bright CRM Production Contract

> **Binding instruction:** Every coding agent, design agent, reviewer, and automation tool must read this file completely before changing the repository.
>
> When a request conflicts with this contract, stop and identify the conflict. Do not silently weaken privacy, security, accessibility, performance, billing, testing, or product rules.
>
> **Priority:** privacy → correctness → security → performance → accessibility → maintainability → visual polish.
>
> **Product:** Bright CRM  
> **Repository:** One full-stack Next.js App Router repository  
> **Primary deployment:** Vercel  
> **Initial market:** India-first, internationally extensible

---

## 1. Product Goal

Bright CRM is a local-first SaaS that converts messy spreadsheet data into clean, reusable CRM-ready templates.

Users must be able to:

1. Select CSV, TSV, TXT, XLSX, XLS, ODS, and approved ZIP-contained spreadsheet files.
2. Inspect sheets and source columns.
3. Select an existing Bright CRM template or create a custom template.
4. Map source columns to template columns manually or with optional AI assistance.
5. Clean, normalize, validate, format, deduplicate, and classify rows on the user’s device.
6. Review valid, missing, skipped, and duplicate rows.
7. Export clean CSV or XLSX files locally.
8. Optionally save explicitly approved cleaned rows to Bright CRM Analytics on the Analytics Custom plan.

### 1.1 Local-first privacy contract

The following happen on the user’s device:

- File reading and parsing.
- Header and sheet detection.
- Deterministic alias mapping.
- AI payload masking.
- Cleaning and normalization.
- Formatting.
- Validation.
- Deduplication.
- Preview generation.
- Export generation.
- Temporary recovery checkpoints.

For Free, Community Boost, Starter, and Business, never upload:

- Original file bytes.
- Raw spreadsheet rows.
- Rejected rows.
- Complete cleaned row arrays.
- Unmasked samples.
- Generated export files.
- Spreadsheet values to telemetry or logs.

Analytics Custom is the only plan allowed to store cleaned rows, and only after the user explicitly chooses **Save to Analytics**, reviews the row count and expected storage charge, and confirms.

### 1.2 Public privacy wording

Use customer-friendly wording:

- “Your files stay private.”
- “Your original file is never saved.”
- “Your uploaded data is not stored.”
- “Only cleaned Analytics data is saved when you explicitly choose Save to Analytics.”

Do not use implementation jargon such as “Web Worker” or “IndexedDB” in primary marketing copy. Technical details may appear in developer documentation and an expanded privacy explanation.

### 1.3 Product truthfulness

Never claim:

- Every file size works on every phone.
- A million-row XLSX file will work on all devices.
- “Unlimited” includes unlimited memory, AI usage, abuse, or cloud storage.
- Bright CRM can create its own Google account chooser.
- Bright CRM technically verifies follows across every social platform.
- Raw spreadsheet data is encrypted in the cloud when it is not uploaded at all.

Google controls the account chooser shown after Bright CRM starts Google OAuth.

---

## 2. Mandatory Technology Stack

Use these technologies unless this contract is explicitly changed.

### 2.1 Core application

- Next.js App Router, current approved stable version.
- React.
- TypeScript with `strict: true`.
- Server Components by default.
- Client Components only for real interaction.
- Vercel deployment.
- Route Handlers for APIs.
- Server Actions only where they are a better fit than a Route Handler and do not hide security boundaries.
- No separate Express backend for the MVP.

### 2.2 UI and styling

- Tailwind CSS.
- shadcn/ui as the accessible component foundation.
- Lucide React for interface icons.
- A local Google brand SVG component for the Google button.
- One global stylesheet: `src/app/globals.css`.
- Semantic CSS variables for light and dark themes.
- No independent color system inside components.
- No scattered inline colors or style objects for theme design.
- Install only the shadcn components used by Bright CRM.

### 2.3 Theme and motion

- `next-themes`.
- View Transition API for the circular theme reveal.
- Framer Motion for selective marketing and dashboard motion.
- Reduced-motion support.
- No autoplay background video.
- No canvas particles.
- No large continuous blur animations.
- No heavy 3D scene.
- Prefer opacity and transform animation.

### 2.4 Data fetching, tables, and charts

- TanStack Query for authenticated server state.
- TanStack Table for data-heavy tables.
- TanStack Virtual for tables or lists above 200 rendered rows, or earlier when profiling requires it.
- Recharts through shadcn Chart components.
- React Hook Form with Zod.
- Charts consume aggregates only, never full spreadsheet datasets.

### 2.5 Auth, database, and cache

- Supabase PostgreSQL.
- Supabase Auth.
- Google OAuth only for MVP.
- `@supabase/ssr` for App Router sessions.
- Row-Level Security on every user-facing table.
- Upstash Redis for:
  - rate limiting;
  - idempotency;
  - short locks;
  - short-lived entitlement cache;
  - safe count-only job status.
- Redis is never the source of truth for plans, billing, templates, or Analytics rows.

### 2.6 Local spreadsheet processing

- Papa Parse for CSV, TSV, and delimited TXT.
- SheetJS for XLSX, XLS, and ODS.
- Dedicated Web Workers.
- Adaptive chunk processing.
- IndexedDB through a small typed wrapper such as `idb`.
- Blob-based local downloads.
- `AbortController` and explicit worker cancellation.
- Optional local ZIP extraction only with ZIP-bomb protections.

### 2.7 Validation, testing, and monitoring

- Zod at every trust boundary.
- Jest.
- React Testing Library.
- `@testing-library/jest-dom`.
- `@testing-library/user-event`.
- MSW or injected deterministic provider mocks.
- Playwright for smoke tests, not as a Jest replacement.
- Privacy-safe monitoring only after deny-by-default data scrubbing is configured.

### 2.8 Payments and AI

- Provider adapter architecture.
- Paytm as the India-first payment adapter.
- Plan amount and duration always come from the server plan catalog.
- AI provider accessed through an `AiMappingProvider`.
- AI is used only to suggest column mappings, not to process every row.

---

## 3. Exact Setup Commands

If the repository does not yet exist:

```bash
npx create-next-app@latest bright-crm \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*"

cd bright-crm
```

If the repository already exists, do not rerun `create-next-app`. Audit and preserve compatible work.

Install runtime dependencies:

```bash
npm install \
  @supabase/ssr \
  @supabase/supabase-js \
  @upstash/redis \
  @upstash/ratelimit \
  @tanstack/react-query \
  @tanstack/react-table \
  @tanstack/react-virtual \
  @hookform/resolvers \
  react-hook-form \
  zod \
  next-themes \
  lucide-react \
  framer-motion \
  recharts \
  papaparse \
  xlsx \
  idb \
  server-only
```

Initialize shadcn/ui:

```bash
npx shadcn@latest init
```

Install the dashboard block as a starting structure:

```bash
npx shadcn@latest add dashboard-01
```

Install only required shadcn components:

```bash
npx shadcn@latest add \
  accordion \
  alert \
  alert-dialog \
  avatar \
  badge \
  breadcrumb \
  button \
  card \
  chart \
  checkbox \
  command \
  dialog \
  drawer \
  dropdown-menu \
  form \
  input \
  label \
  popover \
  progress \
  radio-group \
  scroll-area \
  select \
  separator \
  sheet \
  sidebar \
  skeleton \
  sonner \
  switch \
  table \
  tabs \
  textarea \
  tooltip
```

Install testing dependencies:

```bash
npm install --save-dev \
  jest \
  jest-environment-jsdom \
  @types/jest \
  @types/papaparse \
  @testing-library/react \
  @testing-library/jest-dom \
  @testing-library/user-event \
  msw
```

Optional Playwright:

```bash
npm install --save-dev @playwright/test
npx playwright install
```

Do not install duplicate libraries. Remove unused packages before release.

---

## 4. Repository Structure

All application code belongs under `src/`. All editable user-facing text belongs under `src/content/`.

```text
bright-crm/
  public/
    brand/
    icons/
    placeholders/

  supabase/
    migrations/
    seed.sql

  src/
    app/
      globals.css
      layout.tsx
      error.tsx
      not-found.tsx

      (marketing)/
        layout.tsx
        page.tsx
        features/page.tsx
        pricing/page.tsx
        faq/page.tsx
        privacy/page.tsx
        terms/page.tsx
        refund/page.tsx

      (auth)/
        login/page.tsx
        auth/callback/route.ts
        onboarding/page.tsx

      (dashboard)/
        dashboard/
          layout.tsx
          page.tsx
          process/page.tsx
          templates/page.tsx
          history/page.tsx
          analytics/page.tsx
          billing/page.tsx
          community/page.tsx
          settings/page.tsx

      api/
        me/entitlements/route.ts
        exports/reservations/route.ts
        community/claim/route.ts
        ai/map-columns/route.ts
        templates/route.ts
        templates/[id]/formatting/route.ts
        templates/[id]/duplicate/route.ts
        payments/order/route.ts
        payments/webhook/route.ts
        billing/usage/route.ts
        analytics/datasets/route.ts
        analytics/datasets/[id]/batches/route.ts
        analytics/datasets/[id]/complete/route.ts
        analytics/datasets/[id]/summary/route.ts
        analytics/datasets/[id]/retention/route.ts
        config/public/route.ts

    components/
      auth/
      brand/
      dashboard/
      layout/
      marketing/
      processing/
      theme/
      ui/

    content/
      marketing/
        navigation.ts
        home.ts
        features.ts
        pricing.ts
        faq.ts
        testimonials.ts
      app/
        onboarding.ts
        dashboard.ts
        processing.ts
        errors.ts
      legal/
        privacy.ts
        terms.ts
        refund.ts

    config/
      env.ts
      feature-flags.ts
      processing-safety.ts
      public-config.ts

    domain/
      plans/
      exports/
      templates/
      processing/
      analytics/
      billing/
      community/

    application/
      ports/
      services/
      use-cases/

    infrastructure/
      supabase/
      redis/
      payments/paytm/
      ai/
      ads/
      monitoring/

    workers/
      parser.worker.ts
      processor.worker.ts
      exporter.worker.ts
      protocol.ts

    lib/
      auth/
      errors.ts
      idempotency.ts
      logger.ts
      masking.ts
      query-client.ts
      query-keys.ts
      utils.ts

    test/
      fixtures/
      helpers/
      mocks/
      setup.ts
```

Rules:

- No provider SDK inside UI components.
- No business logic inside route handlers.
- No complete spreadsheet arrays in React state.
- No raw row data in TanStack Query.
- No file names or spreadsheet values in logs.
- Do not use large barrel exports that blur server/client boundaries.

---

## 5. Final Plan and Pricing Model

All plan values are server-controlled.

| Plan             | Price per 30 days |    Monthly exported rows |  Custom templates |                  AI mappings | Ads                   | Cleaned-row cloud storage |
| ---------------- | ----------------: | -----------------------: | ----------------: | ---------------------------: | --------------------- | ------------------------- |
| Free             |                ₹0 |                      100 |                 1 |                           10 | Standard, family-safe | No                        |
| Community Boost  |         ₹0 unlock |                    1,000 |                 1 |                           25 | Standard, family-safe | No                        |
| Starter          |               ₹99 |                   10,000 |                10 |                          100 | Light, family-safe    | No                        |
| Business         |              ₹499 |                10,00,000 |                50 |                          500 | No                    | No                        |
| Analytics Custom |         ₹999 base | Unlimited under fair use | Server-configured | 2,000 or contract-configured | No                    | Yes, explicit opt-in      |

The default Bright CRM template is available to all plans and does not count toward custom-template quotas.

Suggested annual founding prices:

| Plan             | Annual price |
| ---------------- | -----------: |
| Starter          |         ₹990 |
| Business         |       ₹4,990 |
| Analytics Custom |  ₹9,990 base |

### 5.1 Meaning of the row limit

The plan quota measures **rows successfully reserved for export in the current 30-day cycle**.

It does not measure:

- Rows inside the selected file.
- Rows inspected.
- Rows previewed.
- Rows processed locally.
- Blank rows.
- Failed exports using the same reservation.
- Rows the user chooses not to export.

Required marketing wording:

> No fixed file-row limit. Process supported files according to your device’s capacity. Monthly export allowances apply to completed exports.

A large file may exceed the device’s safe capacity even when the account has enough export allowance. A device-capacity error must not be shown as a plan upgrade error.

### 5.2 Export reservation

Before generating a final export:

1. The client determines the chosen export row count locally.
2. It sends only safe metadata and an idempotency key.
3. The server authenticates the user.
4. The server locks and checks the current usage cycle.
5. The server reserves the requested row count transactionally.
6. The server returns a short-lived signed export permit.
7. The browser generates the file locally.
8. Re-downloading the identical reserved export does not count twice.

Never send row values or export bytes in this request.

### 5.3 Community Boost

Community Boost changes the Free allowance from 100 to 1,000 exported rows per cycle.

Rules:

- One claim per Google account.
- Transparent supporter claim, not fake follow verification.
- No social password, cookie, token, screenshot, or private information.
- Redis rate limiting and idempotency.
- The base Free plan remains usable without the boost.

### 5.4 Analytics storage pricing

Analytics Custom includes:

- 100,000 active cleaned rows.
- 1 GB of cleaned-row data and derived indexes.
- ₹49 per additional 10,000 active rows per billing cycle.
- Self-serve maximum: 20,00,000 active rows.
- Above that: custom capacity review.

Show estimated overage before upload confirmation. Never bill failed batches or idempotent retries twice.

---

## 6. AI Column Mapping

AI-assisted column mapping is a core feature.

### 6.1 Purpose

AI suggests which source columns map to the selected template.

Example:

```text
Customer Name     -> name
Mobile Number     -> mobile
Email Address     -> email
Lead Created Date -> created_at
Campaign Name     -> source
Remarks           -> notes
```

The user must review and may change every suggestion before processing.

Manual mapping is always available, even when:

- AI quota is exhausted.
- The provider is unavailable.
- Confidence is low.
- The user rejects the suggestions.
- The file is offline.

### 6.2 Allowed AI payload

AI may receive only:

- Normalized source header names.
- Inferred primitive types.
- Up to three masked sample patterns per source column.
- Destination template fields.
- Destination field types.
- Required/optional flags.
- Safe deterministic alias hints.
- A configured maximum number of columns.

Mask examples:

```text
9876543210       -> PHONE_10_DIGITS
person@gmail.com -> EMAIL_PROVIDER_GMAIL
Deepika R        -> PERSON_NAME
Whitefield       -> CITY_TEXT
2026-07-22       -> DATE_ISO
```

### 6.3 Forbidden AI payload

Never send:

- Full files.
- Complete rows.
- Unmasked names.
- Unmasked emails.
- Unmasked phone numbers.
- Addresses.
- IDs.
- Notes or messages.
- File bytes.
- Real file names.
- Complete cleaned datasets.

### 6.4 AI validation

- Validate request and response with strict Zod schemas.
- Reject unknown destination fields.
- Reject duplicate destination mappings.
- Reject unexpected sample values.
- Reject mappings below the configured confidence threshold unless clearly marked for manual review.
- Do not persist AI requests, responses, or final mappings as AI logs.
- Do not retry indefinitely.
- Provider timeout falls back to manual mapping.

### 6.5 Learning aliases safely

Bright CRM may improve deterministic mapping by storing safe normalized header aliases linked to destination field keys.

Rules:

- Store header aliases only when they contain no personal values.
- Never store sample cell values.
- Require a confidence or user-confirmation rule.
- Scope user-private aliases to the user unless explicitly promoted through reviewed admin logic.
- AI is not called row by row.

---

## 7. Template System

Templates are a core product feature.

### 7.1 Default and custom templates

- Bright CRM provides a platform-owned default CRM template.
- It is read-only and available to all plans.
- Users create custom templates according to plan quota.
- Template quotas are enforced server-side.
- Client plan state is never trusted.

### 7.2 Template fields

A template column contains:

```ts
interface TemplateColumn {
  id: string;
  key: string;
  label: string;
  type:
    | "text"
    | "email"
    | "phone"
    | "number"
    | "integer"
    | "date"
    | "datetime"
    | "time"
    | "boolean";
  required: boolean;
  position: number;
  formattingCodes: string[];
  aliases: string[];
  dedupeEligible: boolean;
}
```

### 7.3 Immutable structure

After template creation, the MVP treats these as immutable:

- Template ID.
- Owner.
- Column keys.
- Column order.
- Data types.
- Required/optional state.
- Creation timestamp.

Editable:

- Display name.
- Formatting rules.
- Aliases.
- Deduplication selection.
- Sort rules.
- Preview labels.

Before creation, show:

> The template structure becomes permanent after creation. You can still edit formatting and mapping preferences.

When structure must change, provide **Duplicate as new template**.

### 7.4 Template workflows

Required:

- Create.
- Validate.
- Confirm immutable structure.
- Save.
- Load.
- Apply to processing job.
- Edit allowed metadata.
- Duplicate as new.
- Import safe template configuration.
- Export safe template configuration.
- Enforce quota.
- Reject cross-user access.

### 7.5 Formatting registry

Implement a typed registry, not one giant conditional block.

| Code | Behavior                             |
| ---- | ------------------------------------ |
| `f`  | UPPERCASE                            |
| `g`  | lowercase                            |
| `h`  | Title Case                           |
| `l`  | Align Left                           |
| `r`  | Align Right                          |
| `z`  | Align Center                         |
| `d`  | Keep Last 10 Digits                  |
| `e`  | Add +91                              |
| `i`  | Integers Only                        |
| `a`  | Today’s Date                         |
| `b`  | Time HH:MM                           |
| `c`  | Time HH:MM:SS                        |
| `n`  | Convert Date/Time to IST             |
| `j`  | Remove Dashes                        |
| `u`  | Remove Underscores                   |
| `x`  | Remove Dots                          |
| `p`  | Format Date as D MMM YYYY            |
| `0`  | Create Blank Column                  |
| `k`  | Dictionary Lookup                    |
| `q`  | Dictionary Lookup with `**default**` |

Rules:

- Multiple codes may be applied in configured order.
- Alignment metadata remains separate from value transformation.
- Preserve dictionary mappings and `**default**`.
- Never mutate source values.
- Handle null, undefined, blank, numeric, date, and malformed values safely.
- Reject unknown codes with a controlled Zod error.
- Apply transformations in preview and final export.
- Apply alignment to XLSX cells.
- Preserve codes through save, load, duplication, import, and export.

---

## 8. Marketing Site

Create these public pages:

- `/`
- `/features`
- `/pricing`
- `/faq`
- `/privacy`
- `/terms`
- `/refund`

### 8.1 Shared header

Desktop:

- Bright CRM logo.
- Home.
- Features.
- Pricing.
- FAQ.
- Animated theme toggle.
- Log in.
- Primary Start Free button.
- Authenticated users see Dashboard and avatar menu.

Mobile:

- Logo.
- Theme toggle.
- Menu button.
- shadcn Sheet navigation.
- Large login CTA.
- Minimum 44×44 targets.
- Safe-area padding.

The header is sticky, transparent at the hero top, and becomes solid with a subtle border after scrolling.

Resolve session state server-side when practical. Use a layout-stable Suspense fallback to avoid auth-state flashing.

### 8.2 Home page order

1. Header.
2. Premium hero.
3. Privacy strip.
4. Animated workflow.
5. Feature grid.
6. Local processing versus optional Analytics explanation.
7. Screenshot placeholders.
8. Verified testimonials or hidden placeholder section.
9. Pricing preview.
10. FAQ preview.
11. Final Google CTA.
12. Footer.

### 8.3 Hero

Headline:

> Turn messy spreadsheets into CRM-ready data.

Supporting copy:

> Map columns with AI, clean your data privately, and export accurate CRM templates in minutes.

Primary CTA:

> Start free with Google

Secondary CTA:

> See how it works

Desktop:

- Live-feeling spreadsheet-to-template demonstration.
- Source columns transform into template fields.
- Mapping badges.
- Validation indicators.
- Subtle progress state.
- One blue glow.
- Entrance under 700 ms.
- Transform and opacity animation only.

Mobile:

- Compact source and destination cards.
- Fewer animated rows.
- No continuous floating decoration.
- No horizontal overflow.
- Primary CTA visible early.
- Static final state for reduced motion or constrained devices.

### 8.4 Animated workflow

Steps:

1. Choose a file.
2. Map columns.
3. Clean privately.
4. Review results.
5. Export.

Desktop uses a horizontal lightweight connector. Mobile uses a vertical sequence without a continuously moving connector.

### 8.5 Feature page

Include:

- Private local processing.
- AI mapping.
- Reusable templates.
- Formatting registry.
- Validation and classification.
- Duplicate detection.
- Adaptive large-file processing.
- Pause, resume, and recovery.
- Local CSV/XLSX export.
- Monthly usage visibility.
- Optional cleaned-data Analytics.
- Mobile and desktop parity.

### 8.6 Screenshot placeholders

Create a reusable `ScreenshotPlaceholder`.

Each placeholder defines:

- Stable aspect ratio.
- ID.
- Label.
- Future asset path.
- Future alt text.
- Neutral skeleton or diagram.

Placeholder IDs:

- `hero-mapping-demo`
- `mapping-editor`
- `processing-progress`
- `review-table`
- `analytics-dashboard`
- `mobile-processing`

When replaced, use `next/image` with explicit sizes and responsive `sizes`.

### 8.7 Testimonials

Do not publish fabricated quotes.

Until verified testimonials exist:

- Hide the section in production, or
- Render clearly marked development placeholders, or
- Use factual founder/product statements.

### 8.8 Pricing page

Show:

- Free.
- Starter.
- Business.
- Analytics Custom.
- Community Boost as a Free unlock, not a fifth paid card.
- Monthly/annual switch.
- Export allowances.
- Template limits.
- AI limits.
- Ad behavior.
- Cloud-storage availability.
- Device-capacity disclaimer.
- Storage overage explanation.
- Billing FAQ.

Required wording:

> No fixed file-row limit. File processing depends on format and available device capacity. Monthly export allowances apply.

Business may be marked **Most Popular**. Starter may be marked **Best for small teams**.

### 8.9 FAQ page

Answer:

- Is my original spreadsheet uploaded?
- What counts toward monthly usage?
- Can I inspect a file larger than my plan allowance?
- Why can a large file fail on mobile?
- Which formats are supported?
- What does AI receive?
- Can I map manually?
- What are templates?
- What is Community Boost?
- Can cleaned data be stored?
- How does Analytics storage billing work?
- Can stored Analytics data be deleted?
- How does Google login work?
- What happens when usage is exhausted?
- Can a paid plan be cancelled?

### 8.10 Content organization

All marketing copy belongs in `src/content/marketing/`.

Components read typed content objects. Do not hardcode long copy inside JSX.

---

## 9. Authentication UX

Google OAuth only.

Do not implement email/password, phone OTP, magic links, or a fake Google account list.

### 9.1 Desktop authentication

Pressing Log in or Start Free opens a centered shadcn Dialog with a familiar Pinterest-style interaction pattern, without copying Pinterest branding.

Contents:

- Bright CRM logo.
- Short value statement.
- One large Continue with Google button.
- Privacy and Terms links.
- Close button.
- Focus trap.
- Escape-to-close.
- Focus restoration.

### 9.2 Mobile authentication

On mobile, open a native-feeling shadcn Drawer/bottom sheet.

Requirements:

- Rounded top corners.
- Drag handle.
- Safe-area bottom padding.
- Large Google button.
- Minimum 44 px targets.
- Explicit close control.
- Screen-reader title and description.
- Scroll-safe on small screens.

Pressing Continue with Google starts Supabase OAuth. Google then displays the available accounts where supported.

Use:

```ts
await supabase.auth.signInWithOAuth({
  provider: "google",
  options: {
    redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
    queryParams: {
      prompt: "select_account",
    },
  },
});
```

Bright CRM never requests a Google password directly.

### 9.3 Fallback route

Keep `/login` as a full-page accessible fallback. Reuse the same `AuthCard`.

### 9.4 Callback

The callback:

1. Exchanges the code through the supported PKCE flow.
2. Validates the next destination against an allowlist.
3. Creates profile, subscription, usage cycle, and entitlement records idempotently.
4. Sends first-time users to onboarding.
5. Sends returning users to `/dashboard`.
6. Rejects open redirects.
7. Logs safe status metadata only.

### 9.5 Auth tests

Cover:

- Desktop Dialog.
- Mobile Drawer.
- Google OAuth call.
- `prompt=select_account`.
- Correct callback URL.
- Fallback login route.
- First-time redirect.
- Returning-user redirect.
- Open-redirect rejection.
- Error state.
- Sign-out.
- Query-cache cleanup.
- Keyboard and screen-reader behavior.

---

## 10. Animated Theme Toggle

Create one shared icon-only light/dark toggle.

### 10.1 UI

- Lucide Sun or Moon only.
- No visible text.
- Exactly 44×44 px.
- shadcn Button.
- Semantic colors.
- Dynamic label:
  - `Switch to light appearance`
  - `Switch to dark appearance`
- Animate icon rotation, scale, and opacity.

### 10.2 Hydration safety

- `suppressHydrationWarning` on `<html>`.
- ThemeProvider at root.
- Do not read resolved theme on the server.
- Before mounting, render a disabled 44×44 shell with an invisible icon.

### 10.3 Circular View Transition

Capture exact click coordinates.

```ts
const radius = Math.hypot(
  Math.max(clickX, window.innerWidth - clickX),
  Math.max(clickY, window.innerHeight - clickY),
);
```

Use a ref lock, determine destination once, and call:

```ts
const transition = document.startViewTransition.call(document, () => {
  flushSync(() => setTheme(destinationTheme));
});
```

After `transition.ready`:

```ts
document.documentElement.animate(
  {
    clipPath: [
      `circle(0px at ${clickX}px ${clickY}px)`,
      `circle(${radius}px at ${clickX}px ${clickY}px)`,
    ],
  },
  {
    duration: 520,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    pseudoElement: "::view-transition-new(root)",
  },
);
```

Fallback immediately when unsupported or when reduced motion is enabled.

Global CSS:

```css
::view-transition-old(root),
::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}

::view-transition-new(root) {
  z-index: 9999;
}

::view-transition-old(root) {
  z-index: 1;
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-old(root),
  ::view-transition-new(root) {
    animation: none !important;
  }
}
```

### 10.4 Theme tests

Cover:

- Both directions.
- Dynamic label.
- Icon-only output.
- 44×44 target.
- Unsupported fallback.
- Reduced-motion fallback.
- Rapid clicks.
- Failed-transition cleanup.
- One theme application per accepted click.
- `document` receiver.
- Click coordinates and radius.
- Hydration shell.

---

## 11. Dashboard

Use shadcn `dashboard-01` only as a structural foundation. Replace all demo styling, metrics, content, and data.

### 11.1 Desktop navigation

- Overview.
- Process File.
- Templates.
- History.
- Analytics.
- Billing.
- Community.
- Settings.

Header:

- Page title or breadcrumb.
- Monthly export usage.
- Theme toggle.
- Avatar menu.
- Notifications only when real notifications exist.

### 11.2 Mobile dashboard

- Compact sticky header.
- shadcn Sheet navigation.
- Large Process File action.
- One-column cards.
- No desktop-size chart grid.
- Safe-area support.
- Sticky bottom actions during processing when useful.
- Wide tables scroll only inside their own region.

### 11.3 Overview cards

- Current plan.
- Exported rows this cycle.
- Remaining rows.
- Reset date.
- AI mappings remaining.
- Template usage.
- Process New File.
- Recent job metadata.
- Privacy status.
- Community Boost card.
- Contextual upgrade card.
- Analytics aggregates for eligible users.

### 11.4 History privacy

For local jobs, history stores metadata only:

- Safe job ID.
- File type.
- Generated label, not original file name.
- Template ID/name.
- Counts.
- Status.
- Timestamps.

Never store row values or original file bytes.

### 11.5 States

Every dashboard screen includes:

- Loading.
- Empty.
- Partial.
- Success.
- Error.
- Permission denied.
- Rate limited.
- Offline.
- Retry.
- Reduced motion.

Use layout-matched skeletons, not generic full-page spinners.

---

## 12. Local Processing Engine

### 12.1 Typed state machine

```text
idle
inspecting
ready
mapping
processing
checkpointing
paused
reviewing
reserving_export
exporting
completed
cancelled
failed
```

Do not model the workflow with unrelated booleans.

### 12.2 Inspection before processing

1. Select file.
2. Validate extension and MIME hints.
3. Validate archive entries.
4. Inspect metadata.
5. Detect sheets.
6. Estimate non-empty rows and columns.
7. Estimate device risk.
8. Show summary.
9. Select template.
10. Confirm processing.
11. Start workers.

Do not immediately process the complete file after selection.

### 12.3 Adaptive batching

Initial guidance:

| Device condition  | Initial batch |
| ----------------- | ------------: |
| Low-memory mobile |       250–500 |
| Standard mobile   |     500–1,000 |
| Tablet            |   1,000–2,500 |
| Desktop           |  5,000–20,000 |

Use:

- Hardware concurrency.
- Device memory when available.
- File size and type.
- Measured worker throughput.
- Serialization cost.
- IndexedDB write speed.
- UI responsiveness.

Start conservatively when device memory is unavailable. Increase only after successful batches. Reduce after slow or failed batches.

### 12.4 Memory rules

- No full workbook in React state.
- Keep raw rows inside workers.
- Use transferable objects when safe.
- Progress updates no more than 10 times per second.
- Virtualize preview above 200 rows.
- Keep bounded preview samples.
- Avoid repeated full-dataset `JSON.stringify`.
- Revoke object URLs.
- Release workers and references after completion or cancellation.

### 12.5 Checkpoints and recovery

For large jobs:

- Process one batch at a time.
- Store temporary processed batches in IndexedDB.
- Release completed objects from memory.
- Store progress checkpoints.
- Support pause, resume, cancel, and retry.
- Export without loading every row into React state.
- Delete temporary data after export, cancellation, logout, or expiry.
- Initial checkpoint expiry: 24 hours.

Checkpoint metadata:

- Job ID.
- Local file fingerprint.
- Template ID.
- Batch index.
- Counts.
- Selected sheet.
- Settings.
- Timestamp.

Never send checkpoint row data to Supabase, Redis, analytics, or logs.

### 12.6 Device-capacity guidance

A device-capacity error must offer:

- Selected-sheet processing.
- Split-file processing.
- CSV conversion guidance.
- Continue on desktop using saved job configuration.
- Retry with smaller batches.

Do not show a paid-plan upgrade for a device-capacity failure.

---

## 13. Validation, Cleaning, and Classification

Implement deterministic pure functions.

Required categories:

- Good.
- Missing required fields.
- Skipped.
- Duplicate.

Rules:

- Blank rows do not count.
- Never mutate source values.
- Normalize whitespace.
- Validate emails.
- Normalize India phone numbers when the selected rule requires it.
- Validate calendar dates.
- Preserve user-selected export column order.
- Keep transformation audit metadata locally for the current job.
- Do not send row-level change logs to telemetry.

Deduplication supports selected normalized keys such as phone, email, or configured combinations.

---

## 14. Supabase Data Model

Minimum tables:

```text
profiles
subscriptions
plan_catalog
plan_entitlements
usage_cycles
export_reservations
templates
template_columns
template_format_versions
template_aliases
community_boost_claims
social_links
payment_orders
payment_events
analytics_datasets
analytics_dataset_batches
analytics_rows
analytics_duplicate_groups
analytics_saved_views
retention_jobs
product_events
admin_audit_log
```

### 14.1 Database rules

- UUID primary keys.
- UTC timestamps.
- `user_id` ownership.
- RLS on every user-facing table.
- No broad public `SELECT`.
- Service-role key only in server code.
- Unique idempotency constraints.
- Transactions for payments, quotas, export reservations, and Analytics completion.
- Immediate permanent row deletion for Analytics dataset delete.
- Do not store original files.

### 14.2 Analytics row shape

```sql
analytics_rows (
  id uuid primary key,
  dataset_id uuid not null,
  owner_id uuid not null,
  row_number bigint not null,
  normalized_phone_hash text,
  normalized_email_hash text,
  dedupe_hash text,
  event_date timestamptz,
  source_text text,
  row_payload jsonb not null,
  payload_bytes integer not null,
  created_at timestamptz not null
)
```

Do not index arbitrary JSONB fields by default.

---

## 15. Redis Rules

Allowed:

- Rate-limit counters.
- Entitlement cache.
- Community claim lock.
- Export reservation lock.
- Payment idempotency.
- Analytics batch lock.
- Count-only job status.

Forbidden:

- Spreadsheet rows.
- AI sample values.
- Original file names.
- Export files.
- Templates as the source of truth.
- Access tokens outside supported secure session handling.
- Payment secrets.

Prefix keys by environment and feature. Use short TTLs.

---

## 16. API Contract

Every route:

1. Authenticates.
2. Authorizes.
3. Rate limits where applicable.
4. Validates with Zod.
5. Calls a use case.
6. Returns typed output.
7. Logs allowlisted metadata only.

Routes:

```text
GET    /api/me/entitlements
POST   /api/exports/reservations
POST   /api/community/claim
POST   /api/ai/map-columns
GET    /api/templates
POST   /api/templates
PATCH  /api/templates/:id/formatting
POST   /api/templates/:id/duplicate
POST   /api/payments/order
POST   /api/payments/webhook
GET    /api/billing/usage
POST   /api/analytics/datasets
POST   /api/analytics/datasets/:id/batches
POST   /api/analytics/datasets/:id/complete
GET    /api/analytics/datasets/:id/summary
DELETE /api/analytics/datasets/:id
PATCH  /api/analytics/datasets/:id/retention
GET    /api/config/public
```

Error format:

```ts
interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    requestId: string;
    fieldErrors?: Record<string, string[]>;
  };
}
```

Never expose stack traces, SQL, tokens, provider payloads, or anti-abuse rules.

Require `Idempotency-Key` for:

- Export reservation.
- Community claim.
- Payment order.
- Payment webhook.
- Analytics dataset creation.
- Analytics batch.
- Analytics completion.
- Billing-sensitive destructive actions.

---

## 17. Provider Abstraction

Use ports:

```ts
export interface PaymentProvider {}
export interface AiMappingProvider {}
export interface RateLimitProvider {}
export interface AdProvider {}
export interface AnalyticsStorageProvider {}
export interface ExportEntitlementRepository {}
export interface TemplateRepository {}
```

Business logic imports interfaces, not SDKs. SDK usage belongs under `src/infrastructure/`.

---

## 18. TanStack Query Rules

Allowed cached server state:

- Profile.
- Entitlements.
- Usage counters.
- Template metadata.
- Subscription and billing state.
- Community Boost state.
- Analytics dataset metadata and aggregates.
- Public configuration.

Forbidden:

- Original files.
- Raw rows.
- Cleaned row arrays.
- Unmasked samples.
- AI prompts.
- Access tokens.
- Payment secrets.

Create a typed query-key factory. Clear user-scoped cache on sign-out. Use conservative retry behavior. Do not blindly retry auth, validation, permission, payment decline, or rate-limit errors.

---

## 19. Tables, Virtualization, and Charts

### 19.1 TanStack Table

Use for:

- Templates.
- Preview.
- Duplicate review.
- Billing history.
- Analytics drill-downs.
- Admin tables.

Required where relevant:

- Typed columns.
- Sorting.
- Filtering.
- Pagination.
- Column visibility.
- Row selection.
- Deterministic row IDs.
- Keyboard accessibility.

### 19.2 TanStack Virtual

Use above 200 rendered rows by default. Overscan 5–15 unless profiling justifies another value.

Test:

- Empty.
- Loading.
- Populated.
- First row.
- Last row.
- Keyboard navigation.
- Resize boundary.

### 19.3 Charts

Use aggregated data only.

- Dynamically import heavy chart sections.
- Show text summaries.
- Support loading, empty, error, and partial data.
- Limit initial dashboard charts to 3–5.
- Disable excessive animation under reduced motion or low-end mode.
- Test labels, totals, summaries, and empty states, not pixels.

---

## 20. Payments

- Paytm is the first adapter.
- Client never controls amount.
- Order amount comes from `plan_catalog`.
- Verify webhook signatures.
- Use idempotency.
- Update subscription transactionally.
- Failed or cancelled payments never grant access.
- Do not optimistically mark payment success.
- Keep payment provider replaceable.

---

## 21. Ads

| Plan             | Ads                  |
| ---------------- | -------------------- |
| Free             | Standard family-safe |
| Community Boost  | Standard family-safe |
| Starter          | Light family-safe    |
| Business         | None                 |
| Analytics Custom | None                 |

Rules:

- Maximum one visible ad on mobile.
- Maximum two visible ads on desktop Free.
- Starter maximum one small banner.
- No interstitial between Process and Result.
- Ads never block controls.
- Ads never delay processing.
- Ad blocker never breaks the product.
- Load third-party ad scripts after core UI and consent.
- House ad or no ad when safe inventory cannot be guaranteed.
- Label ads `Advertisement` or `Sponsored`.

Reject adult content, gambling, alcohol, nicotine, drugs, weapons, graphic violence, deceptive downloads, and misleading financial schemes.

---

## 22. Security and Privacy

Mandatory:

- CSP and security headers.
- CSRF-safe OAuth and payment flows.
- Zod validation.
- RLS and ownership checks.
- Rate limiting.
- Idempotency.
- Safe logging.
- Dependency auditing.
- No service-role key in browser bundles.
- No server secret in `NEXT_PUBLIC_*`.
- No `env.txt` in `public`.
- No spreadsheet values in Sentry, analytics, logs, ads, or payment metadata.
- No open redirect.
- No raw HTML from spreadsheet cells.
- Escape formula-like spreadsheet output to prevent CSV formula injection when required.

Allowed logs:

- Request ID.
- Route name.
- Hashed user ID.
- Plan code.
- Counts.
- Duration.
- Safe status code.

Forbidden logs:

- Headers from spreadsheets.
- Cell values.
- File names.
- Emails and phones.
- AI prompt/response.
- Row payload.
- Payment secret.

---

## 23. Environment Variables

```text
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

SUPABASE_SERVICE_ROLE_KEY=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
AI_PROVIDER_API_KEY=

PAYTM_MID=
PAYTM_MERCHANT_KEY=
PAYTM_WEBSITE=
PAYTM_CALLBACK_URL=

AD_PROVIDER_CLIENT_ID=
SENTRY_DSN=
```

Rules:

- Validate environment variables at startup/build.
- Maintain `.env.example`.
- Separate development, preview, and production credentials.
- Rotate exposed secrets.
- Google OAuth client configuration may be managed through Supabase provider settings; do not duplicate secrets unnecessarily.

---

## 24. Jest and React Testing Library

Jest coverage is mandatory and a release blocker.

### 24.1 Coverage gates

```text
Statements: 90%
Branches:   85%
Functions:  90%
Lines:      90%
```

Payments, authorization, export reservation, entitlement, Analytics ingestion, and billing target at least 95% branch coverage.

### 24.2 API tests

Applicable routes test:

- Success.
- 401.
- 403.
- 400.
- 404.
- 429.
- Idempotent retry.
- Provider/database failure.
- Safe 5xx.
- Cache headers.
- Method handling.
- No sensitive values in logs or response.

### 24.3 AI tests

- Masked request accepted.
- Unmasked personal values rejected.
- Too many columns rejected.
- Unknown destination rejected.
- Duplicate mapping rejected.
- Timeout fallback.
- Manual mapping remains available.
- No request/response persistence.
- One schema request, not row-by-row calls.

### 24.4 Template tests

- Default template available.
- Quota enforced.
- Creation validation.
- Immutable structure protected.
- Allowed metadata editable.
- Duplicate-as-new.
- Cross-user rejection.
- Serialization/deserialization.
- Every formatting code.
- Formatting order.
- Dictionary default.
- Alignment metadata.
- Unknown code rejection.

### 24.5 Processing tests

- Header normalization.
- Alias mapping.
- Phone/email/date cleaning.
- Required-field validation.
- Classification.
- Deduplication.
- Chunk boundaries.
- Adaptive batch increase/decrease.
- Conservative mobile default.
- Pause/resume.
- Cancellation.
- Worker failure.
- Checkpoint recovery.
- IndexedDB cleanup.
- Backpressure.
- Unsupported file.
- ZIP safety.
- Device-capacity versus plan-quota error.
- Virtualized preview.
- Export order.
- Formula-injection protection.

### 24.6 Pricing and export tests

- Free 100.
- Boost 1,000.
- Starter 10,000.
- Business 10,00,000.
- Analytics unlimited fair-use representation.
- Blank rows excluded.
- Reservation transaction.
- Remaining allowance.
- Same idempotency key not double-counted.
- Re-download not double-counted.
- Changed export requires new reservation.
- Reset date display.
- Pricing content comes from configuration.

### 24.7 UI tests

- Marketing header states.
- Mobile Sheet.
- Auth Dialog.
- Auth Drawer.
- Hero CTA.
- Workflow.
- Features.
- Pricing.
- FAQ.
- Screenshot placeholder accessibility.
- Dashboard navigation.
- Loading/empty/error states.
- Keyboard navigation.
- Reduced motion.
- Theme transition receiver and rapid clicks.

### 24.8 Scripts

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage --runInBand",
    "test:api": "jest --runInBand",
    "typecheck": "tsc --noEmit",
    "lint": "next lint",
    "build": "next build"
  }
}
```

Adapt the lint command if the installed Next.js version requires ESLint directly.

---

## 25. Performance Budgets

Marketing targets on a mid-range mobile profile:

- Lighthouse Performance: 90+.
- Accessibility: 95+.
- LCP: under 2.5 s.
- CLS: under 0.1.
- INP: under 200 ms.
- Initial JS: under 180 KB gzipped where practical, excluding unavoidable framework baseline.

Rules:

- Server Components by default.
- Lazy-load below-fold images.
- Dynamic-import chart-heavy sections.
- Do not load TanStack Query globally on static marketing pages unless needed.
- Use `next/font`.
- Avoid layout animation during scroll.
- Pause decorative animation when tab is hidden.
- Do not recalculate aggregates during every render.
- Do not load ad scripts before core product UI.

---

## 26. Accessibility

- WCAG AA contrast.
- Semantic landmarks.
- Keyboard access.
- Visible focus.
- Screen-reader labels.
- Minimum 44×44 targets.
- Dialog and Drawer focus management.
- Accessible table selection.
- Text summaries for charts.
- No information conveyed by color alone.
- Reduced-motion support.
- Error messages linked to fields.
- Live regions for processing progress without excessive announcements.
- Mobile safe-area support.

---

## 27. Implementation Order

### Phase 1 — Foundation

- Audit repository.
- Remove secret leaks.
- Configure strict TypeScript.
- Configure lint, Jest, coverage, and CI.
- Add global design tokens.
- Add theme provider and animated toggle.
- Configure Supabase Google OAuth.
- Add typed plan catalog.

### Phase 2 — Marketing and auth

- Home.
- Features.
- Pricing.
- FAQ.
- Legal pages.
- Header and footer.
- Auth Dialog and Drawer.
- Fallback login.
- Callback.
- Onboarding.

### Phase 3 — Dashboard

- Customize dashboard-01.
- Authenticated shell.
- Overview.
- Usage meter.
- Templates.
- Billing.
- Community.
- Settings.

### Phase 4 — Templates and AI mapping

- Default template.
- Custom template creation.
- Immutable structure.
- Formatting registry.
- Duplicate-as-new.
- Deterministic aliases.
- Safe AI mapping.
- Full Jest coverage.

### Phase 5 — Local processor

- File inspection.
- Workers.
- Adaptive batches.
- Checkpoints.
- Mapping UI.
- Validation.
- Deduplication.
- Virtualized preview.
- Export reservation.
- Local export.

### Phase 6 — Community, ads, and payments

- Community Boost.
- Safe ads.
- Paytm adapter.
- Billing UI.
- Webhook verification.
- Subscription state.

### Phase 7 — Analytics Custom

- Save confirmation.
- Cost estimate.
- Batched ingestion.
- Completion.
- Aggregates.
- Duplicate groups.
- Retention.
- Export.
- Permanent deletion.
- Storage billing.

### Phase 8 — Launch hardening

- Accessibility audit.
- Mobile performance audit.
- Security review.
- RLS verification.
- Payment sandbox and production smoke tests.
- Backup/restore drill.
- Legal review.
- Privacy review.
- Dependency audit.

---

## 28. CI Release Gates

Every pull request runs:

```text
install from lockfile
lint
typecheck
Jest tests
coverage gates
production build
optional Playwright smoke tests
```

Block merge when mandatory steps fail.

Production additionally requires:

- Migration review.
- Environment validation.
- Security-header check.
- Secret scan.
- No unmitigated high-severity vulnerability.
- RLS review for new tables.
- Payment and export-reservation smoke test.

---

## 29. Definition of Done

A feature is done only when:

- It matches this contract.
- Loading, empty, success, error, and retry states exist.
- Mobile and desktop work.
- Keyboard and screen readers work.
- Reduced motion works.
- Server authorization exists.
- Rate limits and idempotency are applied.
- Jest coverage passes.
- No spreadsheet content leaks.
- Performance budgets are respected.
- Copy is accurate.
- Configuration and `.env.example` are updated.

Bright CRM is launch-ready only when:

- Google OAuth works in production.
- Auth Dialog, mobile Drawer, and fallback login work.
- Theme animation works and falls back safely.
- All plans and monthly export allowances are tested.
- AI receives masked schema metadata only.
- Templates are reusable and quota-controlled.
- Original files remain local.
- Payments cannot be forged by the client.
- Export reservations are idempotent.
- Analytics storage is explicit opt-in.
- Analytics deletion is verified.
- Ads are family-safe and non-blocking.
- Mandatory Jest gates pass.

---

## 30. Non-Negotiable Rules

1. Never upload original files or raw spreadsheet rows.
2. Never put spreadsheet content in Redis, TanStack Query, telemetry, or logs.
3. Never expose server secrets.
4. Use Google OAuth only for MVP.
5. Google controls the account chooser.
6. AI maps columns from safe metadata only.
7. Manual mapping always remains available.
8. Templates are a first-class feature.
9. Enforce plan, template, AI, export, and storage limits server-side where enforceable.
10. Monthly allowances apply to exported rows, not file rows.
11. Do not present a device-capacity error as a plan-limit error.
12. Keep heavy processing in workers.
13. Use adaptive batches and recovery checkpoints.
14. Use shadcn/ui as a customized foundation, not an untouched template.
15. Use the animated circular theme toggle with reduced-motion fallback.
16. Free and Starter ads are family-safe and non-disruptive.
17. Business and Analytics Custom are ad-free.
18. Analytics storage is explicit opt-in and transparently billed.
19. Jest is mandatory for APIs and critical domain logic.
20. Do not silently weaken these rules to ship faster.
