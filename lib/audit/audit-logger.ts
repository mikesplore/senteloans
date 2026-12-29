import { createClient as createAdminClient, type SupabaseClient } from "@supabase/supabase-js"

/** Row shape for the audit table. Only the audit table is typed here. */
export interface AuditLogRow {
  table_name: string
  operation: "INSERT" | "UPDATE" | "DELETE"
  record_id: string
  old_values: Record<string, unknown> | null
  new_values: Record<string, unknown> | null
  user_id: string | null
  institution_id: string
  ip_address: string | null
  user_agent: string | null
  created_at: string
}

export interface AuditLogEntry {
  table_name: string
  operation: "INSERT" | "UPDATE" | "DELETE"
  record_id: string
  old_values?: Record<string, unknown>
  new_values?: Record<string, unknown>
  user_id?: string
  institution_id: string
  ip_address?: string
  user_agent?: string
  timestamp?: Date
}

export class AuditLogger {
  private supabase: SupabaseClient | null = null

  private getClient() {
    if (this.supabase) return this.supabase
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !key) return null
    this.supabase = createAdminClient(url, key)
    return this.supabase
  }

  async logOperation(entry: AuditLogEntry): Promise<void> {
    try {
      const supabase = this.getClient()
      if (!supabase) return
      const row: AuditLogRow = {
        table_name: entry.table_name,
        operation: entry.operation,
        record_id: entry.record_id,
        old_values: entry.old_values || null,
        new_values: entry.new_values || null,
        user_id: entry.user_id || null,
        institution_id: entry.institution_id,
        ip_address: entry.ip_address || null,
        user_agent: entry.user_agent || null,
        created_at: (entry.timestamp ?? new Date()).toISOString(),
      }
      const { error } = await supabase.from("senteloans_audit_logs").insert(row)

      if (error) {
        console.error("Audit logging failed:", error)
        // Don't throw - audit logging shouldn't break main operations
      }
    } catch (error) {
      console.error("Audit logging error:", error)
      // Don't throw - audit logging shouldn't break main operations
    }
  }

  async logInsert(
    tableName: string,
    recordId: string,
    newValues: Record<string, any>,
    institutionId: string,
    userId?: string,
    metadata?: { ip_address?: string; user_agent?: string },
  ): Promise<void> {
    await this.logOperation({
      table_name: tableName,
      operation: "INSERT",
      record_id: recordId,
      new_values: newValues,
      institution_id: institutionId,
      user_id: userId,
      ip_address: metadata?.ip_address,
      user_agent: metadata?.user_agent,
    })
  }

  async logUpdate(
    tableName: string,
    recordId: string,
    oldValues: Record<string, any>,
    newValues: Record<string, any>,
    institutionId: string,
    userId?: string,
    metadata?: { ip_address?: string; user_agent?: string },
  ): Promise<void> {
    await this.logOperation({
      table_name: tableName,
      operation: "UPDATE",
      record_id: recordId,
      old_values: oldValues,
      new_values: newValues,
      institution_id: institutionId,
      user_id: userId,
      ip_address: metadata?.ip_address,
      user_agent: metadata?.user_agent,
    })
  }

  async logDelete(
    tableName: string,
    recordId: string,
    oldValues: Record<string, any>,
    institutionId: string,
    userId?: string,
    metadata?: { ip_address?: string; user_agent?: string },
  ): Promise<void> {
    await this.logOperation({
      table_name: tableName,
      operation: "DELETE",
      record_id: recordId,
      old_values: oldValues,
      institution_id: institutionId,
      user_id: userId,
      ip_address: metadata?.ip_address,
      user_agent: metadata?.user_agent,
    })
  }
}

// Singleton instance
export const auditLogger = new AuditLogger()
