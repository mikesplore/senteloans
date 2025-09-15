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
- [ ] Review/tune policies to cover writes needed by admin flows

## Cleanup
- [ ] Remove remaining mock imports and placeholders under admin portal
- [ ] Align UI enums with DB enums (Institution type, status)
