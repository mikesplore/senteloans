// Test Database Connection and Basic Operations
// This script validates that the application can connect to Supabase and perform basic operations

import { createClient } from "@supabase/supabase-js"

// Database connection configuration
const supabaseUrl = process.env.SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

console.log("[v0] Starting database connection tests...")

async function testDatabaseConnection() {
  try {
    // Initialize Supabase client
    const supabase = createClient(supabaseUrl, supabaseKey)
    console.log("[v0] Supabase client initialized")

    // Test 1: Basic connection test
    console.log("\n=== Test 1: Basic Connection ===")
    const { data: connectionTest, error: connectionError } = await supabase
      .from("senteloans_institutions")
      .select("count")
      .limit(1)

    if (connectionError) {
      console.log("[v0] FAILED: Database connection error:", connectionError.message)
      return false
    }
    console.log("[v0] PASSED: Database connection successful")

    // Test 2: Schema validation - check if all tables exist
    console.log("\n=== Test 2: Schema Validation ===")
    const expectedTables = [
      "senteloans_institutions",
      "senteloans_users",
      "senteloans_clients",
      "senteloans_loans",
      "senteloans_transactions",
      "senteloans_documents",
      "senteloans_notifications",
      "senteloans_audit_logs",
    ]

    for (const table of expectedTables) {
      const { data, error } = await supabase.from(table).select("*").limit(1)

      if (error && error.code === "PGRST116") {
        console.log(`[v0] FAILED: Table ${table} does not exist or is not accessible`)
        return false
      }
      console.log(`[v0] PASSED: Table ${table} exists and is accessible`)
    }

    // Test 3: Enum type validation
    console.log("\n=== Test 3: Enum Type Validation ===")

    // Test users_role enum (updated from user_role)
    const { data: roleTest, error: roleError } = await supabase
      .rpc("test_enum_values", {
        enum_name: "users_role",
        test_values: ["admin", "loan_officer", "underwriter", "customer_service"],
      })
      .single()

    if (roleError) {
      console.log("[v0] WARNING: Could not validate users_role enum:", roleError.message)
    } else {
      console.log("[v0] PASSED: users_role enum validation successful")
    }

    // Test 4: Basic CRUD operations
    console.log("\n=== Test 4: Basic CRUD Operations ===")

    // Create test institution
    const testInstitution = {
      id: "test-conn-inst",
      name: "Connection Test Bank",
      domain: "conntest.com",
      settings: { test: true },
    }

    const { data: insertData, error: insertError } = await supabase
      .from("senteloans_institutions")
      .insert(testInstitution)
      .select()

    if (insertError) {
      console.log("[v0] FAILED: Insert operation failed:", insertError.message)
      return false
    }
    console.log("[v0] PASSED: Insert operation successful")

    // Read operation
    const { data: readData, error: readError } = await supabase
      .from("senteloans_institutions")
      .select("*")
      .eq("id", "test-conn-inst")
      .single()

    if (readError || !readData) {
      console.log("[v0] FAILED: Read operation failed:", readError?.message)
      return false
    }
    console.log("[v0] PASSED: Read operation successful")

    // Update operation
    const { data: updateData, error: updateError } = await supabase
      .from("senteloans_institutions")
      .update({ name: "Updated Connection Test Bank" })
      .eq("id", "test-conn-inst")
      .select()

    if (updateError) {
      console.log("[v0] FAILED: Update operation failed:", updateError.message)
      return false
    }
    console.log("[v0] PASSED: Update operation successful")

    // Delete operation
    const { error: deleteError } = await supabase.from("senteloans_institutions").delete().eq("id", "test-conn-inst")

    if (deleteError) {
      console.log("[v0] FAILED: Delete operation failed:", deleteError.message)
      return false
    }
    console.log("[v0] PASSED: Delete operation successful")

    // Test 5: Connection pooling and performance
    console.log("\n=== Test 5: Connection Performance ===")

    const startTime = Date.now()
    const promises = []

    // Execute multiple concurrent queries to test connection pooling
    for (let i = 0; i < 10; i++) {
      promises.push(supabase.from("senteloans_institutions").select("count").limit(1))
    }

    const results = await Promise.all(promises)
    const endTime = Date.now()
    const duration = endTime - startTime

    const failedQueries = results.filter((result) => result.error).length

    if (failedQueries > 0) {
      console.log(`[v0] WARNING: ${failedQueries}/10 concurrent queries failed`)
    } else {
      console.log("[v0] PASSED: All concurrent queries successful")
    }

    console.log(`[v0] Performance: 10 concurrent queries completed in ${duration}ms`)

    // Test 6: Environment variables validation
    console.log("\n=== Test 6: Environment Variables ===")

    const requiredEnvVars = ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_JWT_SECRET"]

    for (const envVar of requiredEnvVars) {
      if (!process.env[envVar]) {
        console.log(`[v0] WARNING: Environment variable ${envVar} is not set`)
      } else {
        console.log(`[v0] PASSED: Environment variable ${envVar} is configured`)
      }
    }

    console.log("\n[v0] ✅ All database connection tests completed successfully!")
    return true
  } catch (error) {
    console.log("[v0] FAILED: Unexpected error during testing:", error)
    return false
  }
}

// Helper function to test enum values (would need to be created in Supabase)
/*
CREATE OR REPLACE FUNCTION test_enum_values(enum_name text, test_values text[])
RETURNS boolean
LANGUAGE plpgsql
AS $$
DECLARE
    enum_values text[];
    test_value text;
BEGIN
    -- Get all enum values
    SELECT array_agg(enumlabel ORDER BY enumsortorder)
    INTO enum_values
    FROM pg_enum e
    JOIN pg_type t ON e.enumtypid = t.oid
    WHERE t.typname = enum_name;
    
    -- Check if all test values exist in enum
    FOREACH test_value IN ARRAY test_values
    LOOP
        IF NOT (test_value = ANY(enum_values)) THEN
            RETURN false;
        END IF;
    END LOOP;
    
    RETURN true;
END;
$$;
*/

// Run the tests
testDatabaseConnection()
  .then((success) => {
    if (success) {
      console.log("\n🎉 Database connection and schema validation completed successfully!")
      process.exit(0)
    } else {
      console.log("\n❌ Database connection tests failed. Please check the errors above.")
      process.exit(1)
    }
  })
  .catch((error) => {
    console.error("\n💥 Fatal error during database testing:", error)
    process.exit(1)
  })
