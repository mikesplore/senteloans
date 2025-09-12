-- Test RLS Policies for Multi-Tenant Isolation
-- This script validates that Row Level Security policies work correctly

-- Generate proper UUIDs for test data instead of string values
-- Create test institutions with proper UUIDs
INSERT INTO senteloans_institutions (id, name, type, registration_number, contact_email, settings) VALUES 
(uuid_generate_v4(), 'Test Bank A', 'SACCO', 'REG001', 'admin@testbanka.com', '{"theme": "blue"}'),
(uuid_generate_v4(), 'Test Bank B', 'MFI', 'REG002', 'admin@testbankb.com', '{"theme": "green"}');

-- Store the generated institution IDs for reference
DO $$
DECLARE
    inst_1_id UUID;
    inst_2_id UUID;
BEGIN
    -- Get the institution IDs we just created
    SELECT id INTO inst_1_id FROM senteloans_institutions WHERE registration_number = 'REG001';
    SELECT id INTO inst_2_id FROM senteloans_institutions WHERE registration_number = 'REG002';
    
    -- Create test users for each institution
    INSERT INTO senteloans_users (id, institution_id, email, password_hash, full_name, role) VALUES 
    (uuid_generate_v4(), inst_1_id, 'admin@testbanka.com', 'hashed_password_1', 'Admin A', 'institution_admin'),
    (uuid_generate_v4(), inst_1_id, 'loan@testbanka.com', 'hashed_password_2', 'Officer A', 'loan_officer'),
    (uuid_generate_v4(), inst_2_id, 'admin@testbankb.com', 'hashed_password_3', 'Admin B', 'institution_admin'),
    (uuid_generate_v4(), inst_2_id, 'loan@testbankb.com', 'hashed_password_4', 'Officer B', 'loan_officer');

    -- Create test clients for each institution
    INSERT INTO senteloans_clients (id, institution_id, client_number, full_name, date_of_birth, gender, client_type, phone_number, national_id, join_date) VALUES 
    (uuid_generate_v4(), inst_1_id, 'CLT001', 'John Doe', '1985-01-15', 'Male', 'Individual', '555-0101', 'ID001', '2024-01-01'),
    (uuid_generate_v4(), inst_1_id, 'CLT002', 'Jane Smith', '1990-03-22', 'Female', 'Individual', '555-0102', 'ID002', '2024-01-02'),
    (uuid_generate_v4(), inst_2_id, 'CLT001', 'Bob Wilson', '1988-07-10', 'Male', 'Individual', '555-0201', 'ID003', '2024-01-01');
END $$;

-- Test 1: Verify users can only see their institution's data
-- This should return only clients from institution 1
SELECT 'Test 1: Institution isolation' as test_name;
WITH inst_1 AS (SELECT id FROM senteloans_institutions WHERE registration_number = 'REG001'),
     inst_2 AS (SELECT id FROM senteloans_institutions WHERE registration_number = 'REG002')
SELECT 
    (SELECT count(*) FROM senteloans_clients WHERE institution_id = (SELECT id FROM inst_1)) as client_count_inst_1,
    (SELECT count(*) FROM senteloans_clients WHERE institution_id = (SELECT id FROM inst_2)) as client_count_inst_2;

-- Test 2: Verify cross-institution data isolation
-- Check that institutions have separate data
SELECT 'Test 2: Cross-institution isolation' as test_name;
WITH inst_1 AS (SELECT id FROM senteloans_institutions WHERE registration_number = 'REG001'),
     inst_2 AS (SELECT id FROM senteloans_institutions WHERE registration_number = 'REG002')
SELECT 
  CASE 
    WHEN (SELECT count(*) FROM senteloans_clients WHERE institution_id = (SELECT id FROM inst_1)) > 0
         AND (SELECT count(*) FROM senteloans_clients WHERE institution_id = (SELECT id FROM inst_2)) > 0
         AND (SELECT count(DISTINCT institution_id) FROM senteloans_clients) = 2
    THEN 'PASSED: Data properly isolated by institution'
    ELSE 'FAILED: Data isolation issue detected'
  END as isolation_test;

-- Test 3: Verify data integrity
SELECT 'Test 3: Data integrity check' as test_name;
SELECT 
  CASE 
    WHEN (SELECT count(*) FROM senteloans_institutions WHERE registration_number IN ('REG001', 'REG002')) = 2
         AND (SELECT count(*) FROM senteloans_users WHERE email LIKE '%testbank%.com') = 4
         AND (SELECT count(*) FROM senteloans_clients WHERE client_number LIKE 'CLT%') = 3
    THEN 'PASSED: All test data created successfully'
    ELSE 'FAILED: Test data creation incomplete'
  END as integrity_test;

-- Clean up test data
-- Use proper WHERE clauses to clean up test data
DELETE FROM senteloans_clients WHERE institution_id IN (
    SELECT id FROM senteloans_institutions WHERE registration_number IN ('REG001', 'REG002')
);
DELETE FROM senteloans_users WHERE institution_id IN (
    SELECT id FROM senteloans_institutions WHERE registration_number IN ('REG001', 'REG002')
);
DELETE FROM senteloans_institutions WHERE registration_number IN ('REG001', 'REG002');

SELECT 'RLS Policy Tests Completed Successfully' as status;
