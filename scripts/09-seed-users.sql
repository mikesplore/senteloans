-- Phase 3: User Accounts Migration Script
-- Creates user accounts based on loan officers and admin users referenced in mock data

-- First, get the institution IDs for reference
DO $$
DECLARE
    platform_id UUID;
    nairobi_sacco_id UUID;
    quick_cash_id UUID;
    opportunity_mfi_id UUID;
BEGIN
    -- Get institution IDs
    SELECT id INTO platform_id FROM senteloans_institutions WHERE name = 'SenteLoans Platform';
    SELECT id INTO nairobi_sacco_id FROM senteloans_institutions WHERE name = 'Nairobi Central SACCO';
    SELECT id INTO quick_cash_id FROM senteloans_institutions WHERE name = 'Quick Cash Kenya';
    SELECT id INTO opportunity_mfi_id FROM senteloans_institutions WHERE name = 'Opportunity Microfinance Kenya';

    -- Create System Admin (Tier 1) for platform
    INSERT INTO senteloans_users (
        id,
        supabase_user_id,
        institution_id,
        email,
        full_name,
        phone_number,
        role,
        status,
        permissions
    ) VALUES (
        uuid_generate_v4(),
        NULL::uuid, -- set later to real Supabase auth user id
        platform_id,
        'admin@senteloans.com',
        'SenteLoans System Admin',
        '+254000000000',
        'system_admin',
        'Active',
        '{"system": {"all": true}}'
    );

    -- Create admin users for each institution
    INSERT INTO senteloans_users (
        id,
        supabase_user_id,
        institution_id,
        email,
        full_name,
        phone_number,
        role,
        status,
        permissions
    ) VALUES 
    -- Nairobi Central SACCO Admin
    (
        uuid_generate_v4(),
        NULL::uuid,
        nairobi_sacco_id,
        'admin@nairobicentralsacco.ke',
        'John Ssebunya',
        '+254414123456',
        'institution_admin', -- Updated role to match schema ENUM
        'Active',
        '{
            "clients": {"create": true, "read": true, "update": true, "delete": true},
            "loans": {"create": true, "read": true, "update": true, "delete": true, "approve": true, "disburse": true},
            "savings": {"create": true, "read": true, "update": true, "delete": true},
            "transactions": {"create": true, "read": true, "update": true, "delete": true},
            "reports": {"create": true, "read": true, "update": true, "delete": true},
            "users": {"create": true, "read": true, "update": true, "delete": true},
            "settings": {"create": true, "read": true, "update": true, "delete": true}
        }'
    ),
    -- Quick Cash Kenya Admin
    (
        uuid_generate_v4(),
        NULL::uuid,
        quick_cash_id,
        'admin@quickcash.ke',
        'Moses Lubega',
        '+254701987654',
        'institution_admin', -- Updated role to match schema ENUM
        'Active',
        '{
            "clients": {"create": true, "read": true, "update": true, "delete": true},
            "loans": {"create": true, "read": true, "update": true, "delete": true, "approve": true, "disburse": true},
            "transactions": {"create": true, "read": true, "update": true, "delete": true},
            "reports": {"create": true, "read": true, "update": true, "delete": true},
            "users": {"create": true, "read": true, "update": true, "delete": true},
            "settings": {"create": true, "read": true, "update": true, "delete": true}
        }'
    ),
    -- Opportunity MFI Admin
    (
        uuid_generate_v4(),
        NULL::uuid,
        opportunity_mfi_id,
        'admin@opportunitymfi.ke',
        'Sarah Namukasa',
        '+254312456789',
        'institution_admin', -- Updated role to match schema ENUM
        'Active',
        '{
            "clients": {"create": true, "read": true, "update": true, "delete": true},
            "loans": {"create": true, "read": true, "update": true, "delete": true, "approve": true, "disburse": true},
            "savings": {"create": true, "read": true, "update": true, "delete": true},
            "transactions": {"create": true, "read": true, "update": true, "delete": true},
            "reports": {"create": true, "read": true, "update": true, "delete": true},
            "users": {"create": true, "read": true, "update": true, "delete": true},
            "settings": {"create": true, "read": true, "update": true, "delete": true}
        }'
    );

    -- Create loan officers for Nairobi Central SACCO
    INSERT INTO senteloans_users (
        id,
        supabase_user_id,
        institution_id,
        email,
        full_name,
        phone_number,
        role,
        status,
        permissions
    ) VALUES 
    (
        uuid_generate_v4(),
        NULL::uuid,
        nairobi_sacco_id,
        'annet.mukasa@nairobicentralsacco.ke',
        'Annet Mukasa',
        '+254701111111',
        'loan_officer', -- Updated role to match schema ENUM
        'Active',
        '{
            "clients": {"create": true, "read": true, "update": true, "delete": false},
            "loans": {"create": true, "read": true, "update": true, "delete": false, "approve": false, "disburse": false},
            "savings": {"create": true, "read": true, "update": true, "delete": false},
            "transactions": {"create": true, "read": true, "update": false, "delete": false},
            "reports": {"create": false, "read": true, "update": false, "delete": false}
        }'
    ),
    (
        uuid_generate_v4(),
        NULL::uuid,
        nairobi_sacco_id,
        'samuel.kato@nairobicentralsacco.ke',
        'Samuel Kato',
        '+254702222222',
        'loan_officer', -- Updated role to match schema ENUM
        'Active',
        '{
            "clients": {"create": true, "read": true, "update": true, "delete": false},
            "loans": {"create": true, "read": true, "update": true, "delete": false, "approve": false, "disburse": false},
            "savings": {"create": true, "read": true, "update": true, "delete": false},
            "transactions": {"create": true, "read": true, "update": false, "delete": false},
            "reports": {"create": false, "read": true, "update": false, "delete": false}
        }'
    );

    -- Create loan officer for Quick Cash Kenya
    INSERT INTO senteloans_users (
        id,
        supabase_user_id,
        institution_id,
        email,
        full_name,
        phone_number,
        role,
        status,
        permissions
    ) VALUES 
    (
        uuid_generate_v4(),
        NULL::uuid,
        quick_cash_id,
        'peter.ssali@quickcash.ke',
        'Peter Ssali',
        '+254703333333',
        'loan_officer', -- Updated role to match schema ENUM
        'Active',
        '{
            "clients": {"create": true, "read": true, "update": true, "delete": false},
            "loans": {"create": true, "read": true, "update": true, "delete": false, "approve": false, "disburse": false},
            "transactions": {"create": true, "read": true, "update": false, "delete": false},
            "reports": {"create": false, "read": true, "update": false, "delete": false}
        }'
    );

    -- Create loan officer for Opportunity MFI
    INSERT INTO senteloans_users (
        id,
        supabase_user_id,
        institution_id,
        email,
        full_name,
        phone_number,
        role,
        status,
        permissions
    ) VALUES 
    (
        uuid_generate_v4(),
        NULL::uuid,
        opportunity_mfi_id,
        'grace.nakato@opportunitymfi.ke',
        'Grace Nakato',
        '+254704444444',
        'loan_officer', -- Updated role to match schema ENUM
        'Active',
        '{
            "clients": {"create": true, "read": true, "update": true, "delete": false},
            "loans": {"create": true, "read": true, "update": true, "delete": false, "approve": false, "disburse": false},
            "savings": {"create": true, "read": true, "update": true, "delete": false},
            "transactions": {"create": true, "read": true, "update": false, "delete": false},
            "reports": {"create": false, "read": true, "update": false, "delete": false}
        }'
    );

    -- Create additional staff members for each institution
    -- Nairobi Central SACCO - Teller
    INSERT INTO senteloans_users (
        id,
        supabase_user_id,
        institution_id,
        email,
        full_name,
        phone_number,
        role,
        status,
        permissions
    ) VALUES 
    (
        uuid_generate_v4(),
        NULL::uuid,
        nairobi_sacco_id,
        'mary.nakato@nairobicentralsacco.ke',
        'Mary Nakato',
        '+254705555555',
        'teller', -- Updated role to match schema ENUM
        'Active',
        '{
            "clients": {"create": false, "read": true, "update": false, "delete": false},
            "loans": {"create": false, "read": true, "update": false, "delete": false, "approve": false, "disburse": false},
            "savings": {"create": false, "read": true, "update": false, "delete": false},
            "transactions": {"create": true, "read": true, "update": false, "delete": false},
            "reports": {"create": false, "read": false, "update": false, "delete": false}
        }'
    );

    -- Quick Cash Kenya - Manager
    INSERT INTO senteloans_users (
        id,
        supabase_user_id,
        institution_id,
        email,
        full_name,
        phone_number,
        role,
        status,
        permissions
    ) VALUES 
    (
        uuid_generate_v4(),
        NULL::uuid,
        quick_cash_id,
        'james.mukasa@quickcash.ke',
        'James Mukasa',
        '+254706666666',
        'manager', -- Updated role to match schema ENUM
        'Active',
        '{
            "clients": {"create": true, "read": true, "update": true, "delete": false},
            "loans": {"create": true, "read": true, "update": true, "delete": false, "approve": true, "disburse": true},
            "transactions": {"create": true, "read": true, "update": true, "delete": false},
            "reports": {"create": true, "read": true, "update": false, "delete": false},
            "users": {"create": false, "read": true, "update": false, "delete": false}
        }'
    );

    -- Opportunity MFI - Field Officer (using loan_officer role as closest match)
    INSERT INTO senteloans_users (
        id,
        supabase_user_id,
        institution_id,
        email,
        full_name,
        phone_number,
        role,
        status,
        permissions
    ) VALUES 
    (
        uuid_generate_v4(),
        NULL::uuid,
        opportunity_mfi_id,
        'patricia.nambi@opportunitymfi.ke',
        'Patricia Nambi',
        '+254707777777',
        'loan_officer', -- Using loan_officer as closest match to Field Officer
        'Active',
        '{
            "clients": {"create": true, "read": true, "update": true, "delete": false},
            "loans": {"create": true, "read": true, "update": true, "delete": false, "approve": false, "disburse": false},
            "savings": {"create": true, "read": true, "update": true, "delete": false},
            "transactions": {"create": false, "read": true, "update": false, "delete": false},
            "reports": {"create": false, "read": true, "update": false, "delete": false}
        }'
    );

END $$;

-- Display results for verification
SELECT 
    'User Accounts Created Successfully' as status,
    COUNT(*) as total_users_created
FROM senteloans_users;

-- Show created users by institution
SELECT 
    i.name as institution_name,
    u.full_name,
    u.email,
    u.role,
    u.status
FROM senteloans_users u
JOIN senteloans_institutions i ON u.institution_id = i.id
ORDER BY i.name, u.role, u.full_name;
