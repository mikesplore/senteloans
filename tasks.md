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
- [ ] Delete user (with safety confirmations and dependency checks)

Acceptance Criteria:
- New records appear in lists; deletions are reflected and safe.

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
- Progress: Dashboard + Loans live; Savings, Shares, and Transactions pages migrated to live data; Profile read-only migrated. Remaining: profile edits/KYC uploads, linked accounts, statements, pagination enhancements.
- [x] Savings: `/client-portal/savings` list and `/client-portal/savings/[id]` detail show only the current client's accounts; server-side pagination (follow-up)
- [x] Loans: `/client-portal/loans` list and `/client-portal/loans/[id]` detail show only the current client's loans (RLS-safe)
- [ ] Allow "Apply for Loan" using existing form (client-scoped) — deferred for v1 (button disabled in UI)
- [x] Shares: `/client-portal/shares` shows current client's total shares and history
- [x] Transactions: `/client-portal/transactions` shows recent transactions (client accounts/loans) with filters; server-side pagination (follow-up)
- [ ] Profile & KYC: `/client-portal/profile` shows/edit core fields and KYC progress (read-only or editable per PRD); upload/view KYC docs
  - Progress: Read-only profile migrated to live using `GET /api/client/me`; edit endpoints and KYC uploads pending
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
- [ ] `POST /api/client/kyc-docs` (upload and track KYC documents; progress state)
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
- Profile, KYC, linked accounts, notifications, and loan application use live APIs with client-side validation and toasts
- RLS strictly enforces tenant and client isolation; cross-tenant access is blocked; inserts/updates use `WITH CHECK`
