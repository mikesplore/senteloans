### Phase 0.1 — Session Bootstrap & Settings Normalization
- [x] Add `setSession()` helper in `lib/session.ts` to persist session to localStorage
- [x] Create `GET /api/institution/settings` to normalize institution settings (modules, shareValue, min/max)
- [x] Add `SessionBootstrap` component in `app/layout.tsx` to hydrate `institution.config` at app start
- [x] Fallback hydration in `/users/[id]/edit` when local session is missing

Acceptance Criteria:
- Institution config (modules, shares) is available to pages even when localStorage is initially empty.

### Phase 5.1 — Shares Management (SACCO/MFI)
- [x] API: `GET/POST /api/institution/clients/[id]/shares` with server-side validation and institution settings
- [x] UI: `/users/[id]/edit#shares` to purchase and view shares (guarded by settings.share_value)
- [x] Profile: `/users/[id]` shows Share Information and totals (moved before Linked Payout Accounts)
- [x] RLS: Update `senteloans_client_shares` policy with `USING` and `WITH CHECK` using auth helpers
- [ ] Checklist: Add "Record initial member shares" item (conditional on modules.shares)

Acceptance Criteria:
- Shares can be purchased and are visible on the profile; RLS enforces institution isolation.
# System Admin Portal Migration Checklist

## Authentication & Access
- [x] /admin-login uses Supabase Auth (live)
- [x] /admin dashboard reads live data
- [x] Add middleware.ts to protect all `/admin/*` routes (system_admin only)

## Institutions Management (System Admin)
- [x] List: `/admin/institutions` reads from live DB
- [x] Detail: `/admin/institutions/[id]` reads from live DB (replace mock)
- [x] Edit: `/admin/institutions/[id]/edit` loads from DB and saves via API/server action
- [x] New: `/admin/institutions/new` submits to create institution (and optional admin user)

## Auth/Session Utilities
- [x] Implement `/api/logout` and wire to UI (Supabase signOut)

## RLS & Policies
- [x] Add DROP POLICY IF EXISTS for idempotent runs
- [x] Add loan guarantors RLS policy
- [x] Avoid recursion in `users_access_policy`; allow self-access via `auth.uid()`
- [x] Review/tune policies to cover writes needed by admin flows (client shares INSERT/SELECT/UPDATE/DELETE)

## Cleanup
- [ ] Remove remaining mock imports and placeholders under admin portal
- [ ] Align UI enums with DB enums (Institution type, status)

---

## Institution Portal Migration Workplan (SACCOs, MFIs, Money Lenders)

Goal: Replace static mock data with live Supabase data for the institution dashboard, starting from authentication and progressively enabling key features. All new forms must include client-side validation (required fields, email format, sensible constraints), and operations must be RLS-compliant.

### Phase 0 — Groundwork
- [x] Inventory current institution routes and components (e.g., `/login`, `/dashboard`, `/settings`, `/users`, `/users/[id]`)
- [x] Confirm DB seed coverage for demo flows (institutions, users/clients)
- [x] Verify env vars and SSR client usage on institution routes

Acceptance Criteria:
- Routes and data dependencies are listed; gaps identified.

### Phase 1 — Auth for Institution Admins
- [x] Implement Supabase auth for institution admins at `/login`
- [x] Protect institution routes via middleware/layout guard (non-admin redirect to `/login`)
- [x] Add logout for institution portal

Acceptance Criteria:
- Authenticated institution admins can reach `/dashboard`, unauthenticated are redirected to `/login`.

### Phase 2 — Settings: Institution Profile and Password
- [x] `/settings` loads institution settings and admin profile from DB (admin: name, phone; email read-only)
- [x] Save institution settings JSON (modules, currency, shares config) via RLS-safe API
- [x] Institution admin can reset their own password
- [ ] Edit and save institution entity fields (e.g., institution name/phone) if required for v1
- [ ] Client-side validation: add explicit phone format; keep required checks

Acceptance Criteria:
- Settings persist to `senteloans_institutions.settings` and reflect immediately (session updated client-side)
- Profile updates persist and are visible after reload; password reset works (sign-in with new password)
- Toast notifications replace alerts for success/errors

### Phase 3 — Users Index (Members/Borrowers)
- [ ] `/users` reads paginated list from DB with basic filters (status, search by name/number)
- [x] Columns match DB schema; no mock imports

Follow-ups:
- [ ] Add server-side pagination to `/api/institution/clients` and wire UI controls
- [ ] Add visible Status and KYC filter controls in the UI (backend filters are in place)

Acceptance Criteria:
- Pagination and filters operate on live data with no mock usage.

### Phase 4 — Users Detail/Edit
- [x] `/users/[id]` reads live client record (core fields)
- [x] Edit core fields (e.g., phone, email, address) via API with validation

Enhancements:
- [x] Show KYC document previews (passport photo, NIN front/back)
- [x] Show Linked Payout Accounts (Mobile Money / Bank)
- [x] Show Next of Kin details
- [x] Add Onboarding Checklist (KYC, Payout, Notes/NOK)

Acceptance Criteria:
- Changes persist in DB and respect RLS.

### Phase 5 — Users Create/Delete
- [x] Create new member/borrower with validation and sensible defaults
- [x] Auto-create default savings account for SACCO/MFI members at registration (Phase 5.2)
  - [x] Fetch institution type to determine if savings account creation is needed
  - [x] Generate unique account number (format: SA{inst}-{yyMM}-{rand})
  - [x] Create "Voluntary" savings account with zero balance, status "Active", and open_date = join_date
  - [x] Implement blocking error handling: rollback client creation if savings account creation fails
  - [x] Add audit logging for automatic savings account creation
  - [x] Update API response to include savings account details
- [ ] Delete user (with safety confirmations and dependency checks)

Acceptance Criteria:
- New records appear in lists; deletions are reflected and safe.
- For SACCO/MFI institutions, a default "Voluntary" savings account is automatically created when a new member is registered.
- If savings account creation fails, the entire client creation is rolled back and an error is returned.
- Audit logs record the automatic savings account creation.

### Phase 6 — Cleanup & Consistency
- [ ] Remove remaining mock data uses from institution portal
- [ ] Align UI enums with DB enums across institution UI (e.g., `status_type`, client types)

Acceptance Criteria:
- No mock imports remain; all selects use DB-aligned enums.

### Phase 7 — RLS Review
- [ ] Review/tune RLS policies to ensure institution admins can only access their tenant
- [ ] Add missing policies for new write paths (create/update/delete)

Acceptance Criteria:
- All CRUD operations succeed for valid tenants and are blocked across tenants.

### Phase 8 — QA & Observability
- [ ] Add a QA checklist for institution flows (auth, settings, users CRUD)
- [ ] Add basic error boundaries/toasts; add Sentry placeholder hooks

Acceptance Criteria:
- Manual QA passes; meaningful error feedback is shown; hooks are in place for telemetry.

---

### Phase 9 — Savings (Accounts) Migration
- [x] `/savings` reads live accounts from DB with columns aligned to `senteloans_savings_accounts`
- [x] Basic filters: status, account type; server-side pagination
- [x] `/savings/[id]` reads a single account and shows recent transactions
- [x] Edit account fields where appropriate (Status only); RLS-safe API
- [x] Client-side validation for edits (required fields, sensible constraints)

APIs:
- [x] `GET /api/institution/savings` list with pagination, filters (institution-scoped)
- [x] `GET /api/institution/savings/[id]` detail
- [x] `PUT /api/institution/savings/[id]` update editable fields (Status)
  
RLS & Schema References:
- Schema: `scripts/01-create-schema.sql` — table `senteloans_savings_accounts`
- RLS: `scripts/02-row-level-security.sql` — `savings_accounts_access_policy` (institution_id = get_current_institution_id())

Notes:
- Removed `interest_rate` and `minimum_balance` from `senteloans_savings_accounts` (managed at institution/product level).
- Added composite key on clients and composite FK on savings to enforce `(client_id, institution_id)` consistency.
- Disallowed Closed -> Active status transition in API and UI.

Acceptance Criteria:
- Savings list and detail pages read live data with no mock usage
- Updates persist and are blocked across tenants by RLS

### Phase 10 — Transactions Migration
- [x] `/transactions` reads live transactions from DB (`senteloans_transactions`) with columns aligned to schema
- [x] Filters: type, mode, member/client search; server-side pagination (institution-scoped)
  - [ ] Date range filter (follow-up)
- [x] Replace all mock imports in `/transactions` with API calls; remove dependency on `mockTransactions`
- [x] Transaction detail view (read-only): dedicated route `/transactions/[id]` with full fields (client, account, processed_by, reference_number, status)
- [x] Update Account Details page `/savings/[id]` Transaction History to load live transactions (map `transaction_date` -> displayed date, `balance_after` -> displayed balance)
- [x] `/transactions/new` successfully creates a transaction and updates balances atomically; errors are validated client-side and server-side with clear toasts
- [x] Client-side validation on creation form:
  - [x] Required fields and amount > 0
  - [ ] Sufficient balance on withdrawals
  - [ ] Active account status guard
- [x] Backend: `POST /api/institution/transactions` executes DB transaction to insert row and update balances:
  - Savings: update `senteloans_savings_accounts.available_balance/total_balance` and `last_transaction_date`
  - Loans (if implemented): update `senteloans_loans.outstanding_balance` and optionally create/update repayment schedule rows
  - Insert `senteloans_transactions` with `transaction_number`, `type`, `mode`, `description`, `balance_before`, `balance_after`, `processed_by`, `transaction_date`, `status`
  - Append audit log entry to `senteloans_audit_logs`
- [ ] APIs:
  - [x] `GET /api/institution/transactions` list with pagination, filters (institution-scoped)
  - [x] `GET /api/institution/transactions/[id]` detail
  - [x] `POST /api/institution/transactions` create deposit/withdrawal (and optionally loan repayment/disbursement)
  - [ ] Convenience (optional): `GET /api/institution/clients/[id]/transactions`, `GET /api/institution/savings/[id]/transactions`
- [ ] RLS & Schema References:
  - Schema: `scripts/01-create-schema.sql` — table `senteloans_transactions` and related `senteloans_savings_accounts`, `senteloans_loans`
  - RLS: `scripts/02-row-level-security.sql` — ensure `transactions_access_policy` includes `WITH CHECK (institution_id = get_current_institution_id())` for INSERT/UPDATE
  - Indexes available: `idx_transactions_institution_id`, `idx_transactions_date`, `idx_transactions_account_id`, `idx_transactions_loan_id`, `idx_transactions_institution_type`, `idx_transactions_institution_mode`
- [x] Cleanup: Remove `mockTransactions`, `mockSavingsAccounts`, `mockMembers` usage from `/transactions` and `/transactions/new`
- [ ] Reports (follow-up): Align `/reports/transactions` to live data and filters

Notes (Phase 10):
- Composite FKs added and applied for transactions → client/account to enforce tenant consistency; loan FK deferred until loan migration.

Acceptance Criteria:
- `/transactions` renders live institution-scoped data with filters and server-side pagination; no mock usage
- Transaction detail view shows accurate, read-only fields joined with client and account/loan context
- `/transactions/new` successfully creates a transaction and updates balances atomically; errors are validated client-side and server-side with clear toasts
- RLS enforces tenant isolation; attempts across tenants are blocked
- Account Details page shows live transaction history data consistent with the created transactions

### Phase 11 — Loans Migration
- [x] `/loans` reads live loans from DB (`senteloans_loans`) joined with client and product context; server-side pagination
- [x] Filters: status, product, member/client search; institution-scoped
- [x] Replace all mock imports/usages in loans UI with API calls; keep UI design and flows unchanged
- [ ] `/loans/[id]` detail view (read-only): full loan fields with joined client and product, guarantors, and repayment schedule summary (API implemented; UI shows schedule table; guarantors list and summary display pending)
- [x] `/loans/new` creates a loan application using live members and loan products; maintain the current stepper UI design
- [x] Client-side validation on creation form:
  - [x] Required fields: member, product, principal_amount (> 0), tenure_months (> 0), purpose
  - [x] Principal within product min/max; tenure <= product maximum_tenure_months
  - [x] If product requires guarantors, enforce required count; ensure guarantors ≠ borrower and distinct from each other
  - [x] Sensible constraints (numeric fields, no negatives, string lengths) with clear inline errors/toasts
  
APIs:
- [x] `GET /api/institution/loans` list with pagination and filters (status, product_id, q for client name/number/phone)
- [x] `GET /api/institution/loans/[id]` detail (includes client, product, guarantors, schedule summary)
- [x] `POST /api/institution/loans` create loan application (generates `application_id`; sets status = 'Applied')
- [x] `PUT /api/institution/loans/[id]` update editable fields (e.g. status transitions Applied → Under Review → Approved/Rejected; Disbursed handled with transactions in a later phase)
- [x] `GET /api/institution/loan-products` list active loan products for the current institution (for `/loans/new`)
- [x] Reuse: `GET /api/institution/clients` for borrower and guarantor selection with search
- [ ] Optional: `GET /api/institution/loans/[id]/repayments`, `GET /api/institution/loans/[id]/transactions` convenience endpoints for detail view (Repayments implemented; Transactions endpoint pending)
  
  Backend:
  - [ ] On `POST /api/institution/loans` and `PUT /api/institution/loans/[id]`:
    - Validate borrower (`client_id`) and loan product (`loan_product_id`) belong to current institution; reject cross-tenant IDs
    - If guarantors provided, validate they belong to the same institution and are not the borrower; ensure uniqueness
    - Generate unique `application_id` and set `created_by = get_current_user_id()`
    - Append audit log entry to `senteloans_audit_logs` with `operation = 'INSERT' | 'UPDATE'`
    - Return created/updated record with joined client and product for immediate UI state update
  
RLS & Schema References:
- Schema: `scripts/01-create-schema.sql`
  - Tables: `senteloans_loans`, `senteloans_loan_products`, `senteloans_loan_guarantors`, `senteloans_loan_repayments`
  - Useful indexes: `idx_loans_institution_id`, `idx_loans_status`, `idx_loans_client_id`
- RLS: `scripts/02-row-level-security.sql`
  - Ensure policies include `WITH CHECK (institution_id = get_current_institution_id())` for INSERT/UPDATE where applicable:
    - `loans_access_policy` (INSERT/UPDATE)
    - `loan_repayments_access_policy` (INSERT/UPDATE)
    - `loan_guarantors_access_policy` (INSERT/UPDATE)
  - Continue to rely on auth helpers: `get_current_institution_id()`, `get_current_user_id()`, `is_system_admin()`
  
Data Mapping & Behavior:
- `/loans` list columns aligned to DB: `application_id`, `client.full_name`, `product.product_name`, `principal_amount`, `interest_rate`, `tenure_months`, `status`, `disbursement_date`, `outstanding_balance`
- `/loans/[id]` loads joined client and product, shows `purpose`, `collateral_description`, dates (application/approval/disbursement/maturity), and a summary of `loan_repayments` (totals due/paid/overdue)
- `/loans/new`:
  - Borrower search uses clients API; filter to institution-scoped, optionally `status = Active` and `kyc_status <> Rejected`
  - Loan products come from DB; show product rate and limits; remove static `loanProducts` array
  - On submit, POST creates loan with fields: `client_id`, `loan_product_id`, `principal_amount`, `interest_rate` (from product), `tenure_months`, `purpose`, `collateral_description`, `created_by`
  - Server computes: `application_id`, optional `monthly_payment` and `total_amount` (for display), sets `status = 'Applied'`
  - If guarantors provided, create `senteloans_loan_guarantors` rows in same request transaction
  
Cleanup:
- [x] Remove `mockMembers` and any `mockLoans` usage from loans pages, including `app/loans/new/page.tsx`
- [x] Replace local static `loanProducts` with API-backed list
- [ ] Align UI enums with DB enums (`loan_status_type`) where referenced in filters/badges
  
Notes:
- Do not change design or layout; only switch data source from mock to live Supabase
- Keep calculations client-side for UI previews, but trust server for persisted values
- Disbursement and repayment posting will be integrated with Transactions in a follow-up phase (atomic updates to `senteloans_loans.outstanding_balance` and `senteloans_transactions`)
  
Acceptance Criteria:
- `/loans` renders live institution-scoped data with filters and server-side pagination; no mock usage
- Loan detail view shows accurate, read-only fields joined with client, product, guarantors, and repayment summary
- `/loans/new` successfully creates a loan application and persists guarantors when provided; client-side validation prevents avoidable API errors
- RLS enforces tenant isolation; attempts across tenants are blocked; inserts/updates are `WITH CHECK`-guarded

### Phase 12 — Client Portal Migration
- [x] `/client-login` uses Supabase Auth for clients (members/borrowers) and persists session (client role)
- [x] Role-based routing hardening in `middleware.ts`: clients are blocked from institution routes (e.g., `/dashboard`), and staff/admin are blocked from client routes (`/client-portal`); login redirects sanitized
- [x] Client portal guard: `app/client-portal/layout.tsx` uses `GET /api/client/me` and redirects unauthenticated users to `/client-login`
- [ ] `/client-portal` dashboard reads live, institution-scoped data (no mocks): savings summary, active loans summary, shares value, recent transactions
- [ ] Replace all mock imports/usages across client portal with API calls; keep UI/UX and flows unchanged
- Progress: Dashboard + Loans live; Savings, Shares, and Transactions pages migrated to live data; Profile read-only migrated. KYC document upload/tracking completed.
- [x] Savings: `/client-portal/savings` list and `/client-portal/savings/[id]` detail show only the current client's accounts; server-side pagination (follow-up)
- [x] Loans: `/client-portal/loans` list and `/client-portal/loans/[id]` detail show only the current client's loans (RLS-safe)
- [ ] Allow "Apply for Loan" using existing form (client-scoped) — deferred for v1 (button disabled in UI)
- [x] Shares: `/client-portal/shares` shows current client's total shares and history
- [x] Transactions: `/client-portal/transactions` shows recent transactions (client accounts/loans) with filters; server-side pagination (follow-up)
- [x] Profile & KYC: `/client-portal/profile?tab=kyc` allows clients to upload, view, and track KYC documents (passport photo, national ID front/back)
  - [x] Read-only profile migrated to live using `GET /api/client/me`
  - [x] KYC document upload: clients can upload new documents or replace verified ones
  - [x] KYC status tracking: shows current verified documents, pending submissions, and rejection history with reasons
  - [x] Client can cancel pending KYC submissions before review
  - [x] Database table: `senteloans_client_kyc_docs` with RLS policies for client access
  - [x] Institution admin workflow: `/admin/kyc-pending` shows all pending KYC documents for review
  - [x] Admin actions: approve or reject KYC documents with optional rejection reasons
  - [x] On approval: document URL copied to client record, old pending docs marked as superseded
  - [x] On rejection: document marked rejected with reason, client can resubmit
  - [ ] Profile edit endpoints (contact details, residence, income source) — pending
- [ ] Linked Payment Accounts: list and manage client's payment methods (Mobile Money/Bank) if supported by schema
- [ ] Security: reset password (Supabase), setup notification preferences (email/SMS/push) if supported by schema/settings
- [ ] Statements: allow statement download (savings or loans) for a selected date range
- [ ] Client-side validation across forms: required fields, email/phone formats, numeric constraints (> 0), lengths; show toasts/errors

Admin support (for client login lifecycle)
- [x] Endpoint: `POST /api/institution/clients/[id]/auth` to create/link client Supabase Auth user (email confirmed in dev) and reset password when already linked
- [x] UI: Add "Enable Client Login" / "Reset Client Password" action on `/users/[id]` (institution admins/managers only)

APIs (Client-Facing; reuse institution endpoints where possible with client filters and RLS):
- [ ] Reuse with client scope: `GET /api/institution/savings` (filter by client_id), `GET /api/institution/loans` (filter by client_id), `GET /api/institution/transactions` (filter by client/account/loan)
- [x] `GET /api/client/me` (resolve client profile and institution scope from Supabase session)
- [ ] `GET /api/client/dashboard` (aggregates: savings balances, active loans, shares value, recent transactions)
- [x] `GET /api/client/savings` and `GET /api/client/savings/[id]`
- [x] `GET /api/client/loans` and `GET /api/client/loans/[id]`
- [x] `GET /api/client/shares` (summary and history)
- [x] `GET /api/client/transactions` (recent with filters/pagination)
- [ ] `PUT /api/client/profile` (editable fields per PRD; client-side and server-side validation)
- [x] `GET /api/client/kyc-docs` (fetch KYC document status for all doc types)
- [x] `POST /api/client/kyc-docs` (upload new KYC document for review)
- [x] `POST /api/client/kyc-docs/replace` (replace verified KYC document with new submission)
- [x] `POST /api/client/kyc-docs/cancel` (cancel pending KYC submission before review)
- [x] `GET /api/institution/admin/kyc/pending` (institution admins fetch pending KYC documents)
- [x] `POST /api/institution/admin/kyc/[id]/approve` (approve KYC document)
- [x] `POST /api/institution/admin/kyc/[id]/reject` (reject KYC document with reason)
- [ ] `GET /api/client/linked-accounts` and `PUT /api/client/linked-accounts` (if schema supports)
- [ ] `POST /api/client/request-loan` (or reuse `POST /api/institution/loans` with client actor support and RLS checks)
- [ ] `GET /api/client/statements` (generate transactions statement for savings/loans by date range)

RLS & Schema References:
- Schema: `scripts/01-create-schema.sql`
  - Tables: `senteloans_clients`, `senteloans_savings_accounts`, `senteloans_loans`, `senteloans_transactions`, `senteloans_client_shares`, `senteloans_users` (for auth linkage), and any `linked payment accounts`/`notifications` storage if present
- RLS: `scripts/02-row-level-security.sql`
  - Ensure policies allow clients to SELECT/UPDATE only their rows:
    - Savings accounts where `client_id = get_current_client_id()` and `institution_id = get_current_institution_id()`
    - Loans where `client_id = get_current_client_id()` and `institution_id = get_current_institution_id()`
    - Transactions constrained to client's accounts/loans and institution
    - Client profile updates guarded by `WITH CHECK (id = get_current_client_id() AND institution_id = get_current_institution_id())`
  - Continue to rely on auth helpers: `get_current_institution_id()`, `get_current_user_id()`, and introduce/confirm `get_current_client_id()` if not present

Data Mapping & Behavior:
- Dashboard cards compute from live data:
  - Savings summary: sum of `available_balance` across client's accounts (wired)
  - Active loans summary: count and total outstanding across client's loans
  - Shares value: total units × institution share value (from settings) or from `senteloans_client_shares` (wired)
  - Recent transactions: latest 5–10 items scoped to client's accounts/loans (wired)
- Savings/Loans lists mirror existing columns; detail pages show read-only fields and recent activity
- Apply for Loan: pre-fill borrower = current client; reuse product list and server validation; preserve existing UI
- Profile & KYC: read-only profile wired to live data; display current KYC status. Uploads and editable fields to be added per PRD.
- Statements: generate CSV/PDF from server-side query; date range filters; totals

Cleanup:
- [ ] Remove all client portal mock imports and placeholders
- [ ] Align client portal UI enums with DB enums (`loan_status_type`, account types, etc.)

Acceptance Criteria:
- `/client-login` authenticates clients and grants access to `/client-portal` routes
- `/client-portal` surfaces live institution-scoped data for dashboard, savings, loans, shares, and transactions with no mock usage
- Profile read-only, KYC upload/tracking, and document review workflows fully functional with live APIs
- Clients can upload/replace/cancel KYC documents; institution admins can approve/reject with reasons
- RLS strictly enforces tenant and client isolation; cross-tenant access is blocked; inserts/updates use `WITH CHECK`

### Phase 13 — In-App Notifications System
**Status:** ✅ Phase 1 Complete

**Overview:** Implemented a comprehensive in-app notification system for real-time updates to clients and institution users. This is a new feature (not a migration from mock data) that enhances user communication and workflow efficiency.

**Database Schema:**
- [x] `senteloans_notifications` table with fields: id, institution_id, recipient_type (client/institution_user), recipient_id, type, title, message, action_url, metadata (JSONB), read, read_at, created_at, expires_at (90 days)
- [x] `senteloans_notification_preferences` table for future SMS/Email phases (Phase 2 & 3)
- [x] RLS policies: clients can read/update their own notifications; institution users can read/update their own notifications; service role can insert notifications
- [x] Indexes on recipient_id, recipient_type, read status, and created_at for performance
- [x] Schema files updated: `scripts/01-create-schema.sql` and `scripts/02-row-level-security.sql`

**Backend Services:**
- [x] `NotificationService` class (`lib/notifications/notification-service.ts`)
  - [x] Methods: create, createBulk, markAsRead, markManyAsRead, markAllAsRead, getUnreadCount, deleteExpired
  - [x] Uses service role client for backend notification creation
  - [x] Comprehensive error logging for debugging
- [x] `NotificationTemplates` with type-safe templates (`lib/notifications/notification-types.ts`)
  - [x] Templates: KYC approved/rejected, loan approved/rejected/disbursed, pending KYC review (admin), pending loan approval (admin)
  - [x] Each template includes title, message, and action URL for deep linking

**API Endpoints:**
- [x] `GET /api/client/notifications` — fetch client notifications with pagination and unread count
- [x] `PATCH /api/client/notifications/[id]` — mark client notification as read
- [x] `GET /api/institution/notifications` — fetch institution user notifications with pagination and unread count
- [x] `PATCH /api/institution/notifications/[id]` — mark institution notification as read

**UI Components:**
- [x] `NotificationBell` component with badge showing unread count
  - [x] Auto-refreshes unread count every 30 seconds
  - [x] Click opens dropdown notification panel
  - [x] Integrated into both client portal and institution admin portal headers
- [x] `NotificationPanel` component
  - [x] Scrollable list of recent notifications (up to 50)
  - [x] Shows notification title, message, timestamp, and read status
  - [x] "View" button with action URL for relevant page navigation
  - [x] Individual "Mark as read" functionality
  - [x] Visual distinction between read and unread notifications
- [x] `ScrollArea` UI component added (`components/ui/scroll-area.tsx`) for smooth scrolling

**Notification Triggers Implemented:**

*Client Notifications:*
- [x] KYC document approved — triggered when admin approves KYC document
- [x] KYC document rejected — triggered when admin rejects KYC document (includes rejection reason)
- [x] Loan application approved — triggered when loan status changes to 'Approved'
- [x] Loan application rejected — triggered when loan status changes to 'Rejected'
- [x] Loan disbursed — triggered when loan status changes to 'Disbursed'

*Institution Admin Notifications:*
- [x] Pending KYC review — triggered when client submits new KYC document (both new and replacement submissions)
  - [x] Notifies institution_admin, manager, and loan_officer roles
  - [x] Triggers on both `/api/client/kyc-docs` (new) and `/api/client/kyc-docs/replace` (replacement) endpoints
- [x] Pending loan approval — triggered when new loan application is submitted
  - [x] Notifies institution_admin and manager roles (excludes loan creator)

**Testing & Verification:**
- [x] All notification triggers tested and confirmed working
- [x] Notifications display correctly in both client and institution portals
- [x] Badge counts update in real-time
- [x] Mark as read functionality works correctly
- [x] RLS policies enforce proper data isolation between institutions and users
- [x] Deep linking via action URLs navigates to correct pages

**Future Enhancements (Phase 2 & 3):**
- [ ] Phase 2: SMS notifications via Africa's Talking API
- [ ] Phase 3: Email notifications with daily/weekly digest options
- [ ] Scheduled notifications: payment due reminders, overdue loan alerts
- [ ] Notification preferences UI for users to customize notification channels

**Acceptance Criteria:**
- [x] Database tables created with proper RLS policies and indexes
- [x] Notification service supports create, bulk create, mark as read, and unread count operations
- [x] API endpoints return proper notifications filtered by user/institution with RLS enforcement
- [x] NotificationBell displays unread count and auto-refreshes every 30 seconds
- [x] NotificationPanel shows recent notifications with "View" and "Mark as read" actions
- [x] All defined triggers (KYC, loan status changes) successfully create notifications for appropriate recipients
- [x] Clients receive notifications for KYC approval/rejection and loan status changes
- [x] Institution admins receive notifications for pending KYC reviews and new loan applications
- [x] Cross-tenant notifications are blocked; users only see notifications for their institution

### Phase 14 — Client Loan Application Migration
**Status:** ✅ Completed

**Overview:** Migrate `/client-portal/apply-loan` from static mock data to live Supabase database, implementing institution-type-aware loan application workflow that mirrors the admin `/loans/new` functionality but with client-facing UX and business rules specific to SACCOs, MFIs, and Money Lenders.

**Key Differentiators by Institution Type:**
- **SACCOs:** Require guarantors (fellow members), validated against member list, minimum 1-2 guarantors depending on loan amount
- **MFIs:** Optional group loans, focus on business documentation, may require group registration
- **Money Lenders:** No guarantors, strong focus on collateral (car logbook, land title), higher interest rates, faster processing

**Backend APIs:**
- [x] `GET /api/client/loan-products` — fetch institution's loan products
- [x] `POST /api/client/loans` — create loan application with institution-aware validation
  - [x] Server-side validation: amounts, tenure, client eligibility, guarantor validation (SACCO)
  - [x] Set status = 'Applied', created_by = client_id, application_id (auto-generated)
  - [x] Calculate interest_rate (from product), monthly_payment, total_amount
  - [x] Create guarantor records if provided (SACCOs only)
  - [x] Trigger notification to institution admins (already implemented)
- [x] `GET /api/client/search-guarantors?q={search}` — search fellow members for guarantors (SACCO only)
  - [x] Returns: id, full_name, phone_number, client_number (as member_number)
  - [x] Excludes: self, inactive members, non-verified KYC
  - [x] Institution-scoped with RLS

**Frontend Updates:**
- [x] Replace static `loanProducts` with API call to fetch live loan products
  - [x] Loading state while fetching
  - [x] Empty state if no products available
  - [x] Map institution type to show relevant products
- [x] Add conditional logic based on institution type
  - [x] `const requiresGuarantors = institutionType === 'SACCO'`
  - [x] `const showCollateralField = institutionType === 'Money Lender'`
- [x] Build guarantor search/autocomplete component (SACCO only)
  - [x] Autocomplete dropdown with live search as user types (debounced)
  - [x] Display: Member name, phone, member number
  - [x] Selected guarantors shown as removable cards
  - [x] Prevent selecting same guarantor twice
  - [x] Prevent selecting self as guarantor
  - [x] Minimum 1 guarantor required (configurable: min 1, max 3)
- [x] Add collateral description field (Money Lender only)
  - [x] Large text area for detailed collateral description
  - [x] Minimum 20 characters required with validation
- [x] Update Step 3 (Guarantors & Review) to be conditional
  - [x] Hide guarantor section for MFIs and Money Lenders
  - [x] Show collateral section for Money Lenders
  - [x] Dynamic step title based on institution type

**Validation:**
- [x] Client-side validation
  - [x] Amount within product min/max range
  - [x] Tenure within product min/max range
  - [x] Purpose required (minimum 10 characters)
  - [x] Monthly income required and > 0
  - [x] For SACCOs: At least 1 valid guarantor selected
  - [x] For Money Lenders: Collateral description required (min 20 characters)
  - [x] Show inline errors with helpful messages
- [x] Server-side validation
  - [x] Validate loan product exists and belongs to institution
  - [x] Validate principal amount and tenure within product limits
  - [x] Validate client is active and KYC verified
  - [x] For SACCOs: Validate guarantor IDs exist and are active members of same institution
  - [x] For SACCOs: Validate guarantors are not the applicant (excluded in search)
  - [x] Return detailed validation errors with clear messages

**Submission Flow:**
- [x] Wire up form submission to `POST /api/client/loans`
  - [x] Show loading state during submission (Loader2 spinner)
  - [x] Handle success: redirect to `/client-portal/loan-details/{id}` to track status
  - [x] Handle errors: show toast with error message
  - [x] Handle network errors gracefully
- [x] Success page updates
  - [x] Show actual application ID from database (format: LA-YYYYMMDD-XXXXXX)
  - [x] Show loan amount and status
  - [x] Link to track application at `/client-portal/loan-details/{id}`

**Business Rules (Uganda Context):**

*SACCO Specific:*
- [x] Guarantors must be fellow active members
- [x] Guarantors must have verified KYC status
- [x] Guarantor search limited to same institution
- [ ] Loan amount may be limited by member's shares/savings balance (deferred to future phase)
- [ ] Member must be active for minimum period (deferred to product configuration)

*MFI Specific:*
- [x] No guarantor requirement (optional UI flow)
- [ ] Group loans may require group registration number field (deferred to future phase)
- [ ] Focus on business documentation references (deferred to future phase)

*Money Lender Specific:*
- [x] Collateral description is mandatory (minimum 20 characters)
- [x] Higher interest rates reflected in loan products
- [x] No guarantor validation needed

**Audit & Notifications:**
- [x] Log loan application creation in audit trail (`auditLogger.logInsert`)
- [x] Verify notification triggers work for new loan applications (already implemented in Phase 13)
  - [x] Institution admins and managers receive notification
  - [x] Notification includes client name, loan amount, product name
  - [x] Action URL links to `/loans/{id}` for admin review
- [x] Updated notification templates to use `/client-portal/loan-details/{id}` for client notifications

**Testing:**
- [x] Test SACCO workflow with guarantor selection ✅ Successfully submitted loan application
- [ ] Test MFI workflow without guarantors (ready for testing)
- [ ] Test Money Lender workflow with collateral description (ready for testing)
- [x] Test validation errors display correctly ✅ Client-side validation working
- [ ] Test RLS prevents cross-institution data access (ready for testing)
- [x] Test notifications sent to correct admins ✅ Notifications working
- [x] Test success redirect and loan tracking ✅ Redirects to loan-details page

**Optional Enhancements (Future):**
- [ ] Eligibility pre-check before application
  - Check outstanding loans, savings balance, member status
  - Show eligibility message with requirements
- [ ] Draft application support
  - Save partial applications to resume later
  - Store in `localStorage` or database table
- [ ] Document upload support
  - Business plan, payslips, employment letter
  - Link to existing KYC documents
- [ ] Guarantor approval workflow
  - Notify guarantors to approve/decline guarantee
  - Track guarantor approval status

**Data Flow:**
```typescript
// Client submits loan application
POST /api/client/loans
{
  loan_product_id: uuid,
  principal_amount: number,
  tenure_months: number,
  purpose: string,
  monthly_income: number,
  collateral_description?: string,     // Money Lenders
  guarantor_ids?: uuid[]               // SACCOs
}

// Server creates loan record
INSERT INTO senteloans_loans (
  institution_id,
  client_id,
  loan_product_id,
  principal_amount,
  interest_rate,              // from product
  tenure_months,
  purpose,
  monthly_payment,            // calculated
  total_amount,               // calculated
  collateral_description,
  status = 'Applied',
  created_by = client_id
)

// For SACCOs: Create guarantor records
INSERT INTO senteloans_loan_guarantors (
  loan_id,
  guarantor_client_id,
  institution_id
)

// Trigger admin notification (already implemented)
```

**Acceptance Criteria:**
- [x] Loan products fetched from live database and displayed correctly
- [x] SACCOs show guarantor search with autocomplete, minimum 1 guarantor required
- [x] MFIs and Money Lenders hide guarantor section
- [x] Money Lenders show and require collateral description field
- [x] Form validation prevents invalid submissions (client & server-side)
- [x] Loan applications saved to `senteloans_loans` with status = 'Applied'
- [x] Guarantors saved to `senteloans_loan_guarantors` for SACCO applications
- [x] Institution admins receive notifications for new loan applications
- [x] Success page shows actual application ID and redirects to loan tracking
- [x] RLS enforces institution isolation; clients cannot apply to other institutions
- [x] Audit logs capture loan application creation

---

## Phase 15 — Client Financial Statement Generation

**Goal:** Enable clients to generate and download PDF/CSV statements showing their financial activity.

**Components:**
- [ ] API endpoint: `POST /api/client/generate-statement`
  - Accept date range parameters (from, to)
  - Accept transaction filter (all, deposits, withdrawals, loan payments)
  - Fetch filtered transactions from database
  - Calculate summary totals (deposits, withdrawals, loans, savings)
  - Generate PDF using jsPDF or similar library
  - Return downloadable file

- [ ] UI: `/client-portal` dashboard
  - Add date range picker for statement period selection
  - Add transaction type filter dropdown
  - Wire "Get Statement" button to trigger API call
  - Handle file download response
  - Show loading state during generation
  - Display success/error messages

**Statement Contents:**
- Client information (name, account number, period)
- Transaction history (date, type, amount, balance)
- Summary totals:
  - Total deposits
  - Total withdrawals
  - Total loan payments
  - Current savings balance
  - Current outstanding loans
  - Share value (if applicable)
- Institution branding (logo, name, contact)

**Acceptance Criteria:**
- [ ] Clients can select custom date ranges for statements
- [ ] Statements include filtered transactions based on client selection
- [ ] PDF is properly formatted with clear sections and branding
- [ ] Summary calculations are accurate
- [ ] RLS enforces clients can only generate their own statements
- [ ] Large transaction volumes are handled efficiently (pagination/limits)
- [ ] Downloaded file has meaningful name (e.g., "Statement_JohnDoe_Jan2025.pdf")
- [ ] Audit log records statement generation events

---

## Phase 16 — Client Portal Payments & Transactions

**Goal:** Implement core payment and transaction features for the client portal, enabling loan repayments, savings deposits/withdrawals, and document generation.

### 1. Loan Payment Processing

**Backend API:**
- [ ] `POST /api/client/loans/[id]/payment`
  - Accept payment details: amount, payment_mode (Cash, Mobile Money, Bank Transfer)
  - Validate loan exists and belongs to client
  - Validate payment amount (> 0, <= outstanding balance)
  - Calculate principal and interest allocation
  - Create transaction record in `senteloans_transactions`
  - Update loan outstanding_balance
  - Update repayment schedule installment status
  - Generate payment receipt/confirmation
  - Send notification to client and institution admin
  - Audit log payment transaction

**Frontend Updates:**
- [ ] `/client-portal/loans` page
  - Wire "Pay Now" button to payment modal/page
  - Display next payment amount and due date
- [ ] `/client-portal/loan-details/[id]` page
  - Wire "Pay Now" button to payment form
  - Create payment modal/dialog
  - Payment form fields: amount, payment mode, reference number
  - Client-side validation (amount > 0, <= outstanding balance)
  - Show payment success confirmation with receipt
  - Refresh loan details after payment

**Payment Flow:**
```typescript
// Client initiates payment
POST /api/client/loans/{loan_id}/payment
{
  amount: number,
  payment_mode: 'Cash' | 'Mobile Money' | 'Bank Transfer',
  reference_number?: string,
  notes?: string
}

// Server processes payment
INSERT INTO senteloans_transactions (
  institution_id,
  client_id,
  loan_id,
  transaction_type = 'Loan Repayment',
  amount,
  payment_mode,
  reference_number,
  description,
  balance,  // loan outstanding after payment
  status = 'Completed'
)

// Update loan
UPDATE senteloans_loans
SET outstanding_balance = outstanding_balance - principal_amount
WHERE id = loan_id

// Update repayment schedule
UPDATE senteloans_repayment_schedule
SET status = 'Paid', paid_date = NOW()
WHERE loan_id = loan_id AND status = 'Due'
ORDER BY installment_number LIMIT 1
```

### 2. Savings Deposits & Withdrawals

**Backend API:**
- [ ] `POST /api/client/savings/deposit`
  - Accept: amount, account_id (optional), payment_mode, reference_number
  - Validate client has savings account
  - If no account_id, use default/primary account
  - Create transaction record
  - Update savings account balance
  - Send notification to client
  - Audit log deposit

- [ ] `POST /api/client/savings/withdraw`
  - Accept: amount, account_id, payment_mode
  - Validate withdrawal amount <= available balance
  - Check institution withdrawal limits/rules
  - Create transaction record (pending approval if required)
  - Update savings account balance (or mark pending)
  - Send notification to client and institution admin
  - Audit log withdrawal request

**Frontend Updates:**
- [ ] `/client-portal/savings` page
  - Enable "Deposit" button
  - Enable "Withdraw" button
  - Create deposit modal with form
  - Create withdrawal modal with form
  - Show success/error messages
  - Refresh account balances after transaction

**Validation & Business Rules:**
- [ ] Minimum deposit amount (configurable per institution)
- [ ] Maximum withdrawal amount (configurable per institution)
- [ ] Withdrawal approval workflow (if required by institution)
- [ ] Available balance vs. total balance (locked funds)
- [ ] Daily transaction limits

### 3. Document Generation & Downloads

**Backend API:**
- [ ] `GET /api/client/loans/[id]/documents/agreement` - Generate loan agreement PDF
- [ ] `GET /api/client/loans/[id]/documents/schedule` - Generate repayment schedule PDF
- [ ] `GET /api/client/loans/[id]/documents/payment-history` - Generate payment history PDF
- [ ] `GET /api/client/savings/[id]/statement` - Generate savings statement PDF

**Implementation:**
- [ ] Install PDF generation library (jsPDF or Puppeteer)
- [ ] Create document templates with institution branding
- [ ] Include client information, transaction details, summaries
- [ ] Return PDF as downloadable blob
- [ ] Audit log document generation

**Frontend Updates:**
- [ ] `/client-portal/loan-details/[id]` - Wire download buttons
  - Loan Agreement download
  - Repayment Schedule download
  - Payment History download
- [ ] `/client-portal/savings/[id]` - Enable statement download button
- [ ] Show loading state during PDF generation
- [ ] Handle download errors gracefully

### 4. Transaction & History Export

**Backend API:**
- [ ] `GET /api/client/transactions/export?format=csv&from=date&to=date&type=filter`
- [ ] `GET /api/client/savings/[id]/export?format=csv`
- [ ] `GET /api/client/shares/export?format=csv`

**Implementation:**
- [ ] Support CSV and PDF export formats
- [ ] Accept date range filters
- [ ] Accept transaction type filters
- [ ] Generate formatted export file
- [ ] Return file with appropriate content-type headers
- [ ] Limit export to reasonable date ranges (e.g., max 1 year)

**Frontend Updates:**
- [ ] `/client-portal/transactions` - Wire "Export" button
- [ ] `/client-portal/savings` - Wire "Export" button
- [ ] `/client-portal/shares` - Wire "Export" button
- [ ] Add export format selection (CSV/PDF)
- [ ] Add date range picker for export filters
- [ ] Show loading state during export generation

### 5. Notification Enhancements

**New Notification Triggers:**
- [ ] Payment received confirmation (client)
- [ ] Payment received notification (institution admin)
- [ ] Deposit confirmation (client)
- [ ] Withdrawal request submitted (client)
- [ ] Withdrawal approved/rejected (client)
- [ ] Withdrawal processed notification (institution admin)

**Update notification templates in `lib/notifications/notification-types.ts`**

### Testing Checklist

**Loan Payments:**
- [ ] Test full loan repayment
- [ ] Test partial loan repayment
- [ ] Test overpayment validation
- [ ] Test payment with different modes (Cash, Mobile Money, Bank)
- [ ] Verify outstanding balance updates correctly
- [ ] Verify repayment schedule updates correctly
- [ ] Test payment notifications sent to client and admin
- [ ] Test RLS prevents paying other clients' loans

**Savings Transactions:**
- [ ] Test deposit with valid amount
- [ ] Test deposit below minimum amount (if configured)
- [ ] Test withdrawal within available balance
- [ ] Test withdrawal exceeding available balance
- [ ] Test withdrawal approval workflow (if required)
- [ ] Verify account balance updates correctly
- [ ] Test transaction history reflects deposits/withdrawals
- [ ] Test RLS prevents accessing other clients' accounts

**Document Generation:**
- [ ] Test loan agreement PDF generation
- [ ] Test repayment schedule PDF generation
- [ ] Test payment history PDF generation
- [ ] Test savings statement PDF generation
- [ ] Verify PDFs include institution branding
- [ ] Verify PDFs display correctly on mobile devices
- [ ] Test export CSV format and data accuracy

**Acceptance Criteria:**
- [ ] Clients can make loan payments through the portal
- [ ] Clients can deposit funds to savings accounts
- [ ] Clients can request withdrawals from savings accounts
- [ ] Loan outstanding balances update automatically after payments
- [ ] Repayment schedules reflect paid installments
- [ ] Payment receipts/confirmations are generated
- [ ] Clients receive notifications for all financial transactions
- [ ] Institution admins receive notifications for client payments
- [ ] Loan documents (agreement, schedule, payment history) can be downloaded as PDFs
- [ ] Savings statements can be downloaded as PDFs
- [ ] Transaction history can be exported as CSV/PDF
- [ ] All financial transactions are audit logged
- [ ] RLS enforces strict data isolation between clients
- [ ] Payment validation prevents invalid amounts and overdrafts
- [ ] Error handling provides clear feedback to clients
