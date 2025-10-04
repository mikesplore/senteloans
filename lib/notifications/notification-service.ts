// Notification service for creating and managing notifications
import { createServiceClient } from '@/lib/supabase/server'
import type { CreateNotificationInput, NotificationMetadata } from './notification-types'

export class NotificationService {
  /**
   * Create a new notification for a user
   */
  async create(input: CreateNotificationInput): Promise<{ ok: boolean; notificationId?: string; error?: string }> {
    try {
      const supabase = createServiceClient()

      const { data, error } = await supabase
        .from('senteloans_notifications')
        .insert({
          institution_id: input.institutionId,
          recipient_type: input.recipientType,
          recipient_id: input.recipientId,
          type: input.type,
          title: input.title,
          message: input.message,
          action_url: input.actionUrl || null,
          metadata: input.metadata || {},
        })
        .select('id')
        .single()

      if (error) {
        console.error('[NotificationService] Create error:', error)
        return { ok: false, error: error.message }
      }

      return { ok: true, notificationId: data.id }
    } catch (e: any) {
      console.error('[NotificationService] Unexpected error:', e)
      return { ok: false, error: e?.message || 'Unexpected error' }
    }
  }

  /**
   * Create multiple notifications at once (bulk)
   */
  async createBulk(inputs: CreateNotificationInput[]): Promise<{ ok: boolean; count?: number; error?: string }> {
    try {
      const supabase = createServiceClient()

      const records = inputs.map((input) => ({
        institution_id: input.institutionId,
        recipient_type: input.recipientType,
        recipient_id: input.recipientId,
        type: input.type,
        title: input.title,
        message: input.message,
        action_url: input.actionUrl || null,
        metadata: input.metadata || {},
      }))

      const { data, error } = await supabase.from('senteloans_notifications').insert(records).select('id')

      if (error) {
        console.error('[NotificationService] Bulk create error:', error)
        return { ok: false, error: error.message }
      }

      return { ok: true, count: data?.length || 0 }
    } catch (e: any) {
      console.error('[NotificationService] Bulk create unexpected error:', e)
      return { ok: false, error: e?.message || 'Unexpected error' }
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string): Promise<{ ok: boolean; error?: string }> {
    try {
      const supabase = createServiceClient()

      const { error } = await supabase
        .from('senteloans_notifications')
        .update({ read: true, read_at: new Date().toISOString() })
        .eq('id', notificationId)

      if (error) {
        console.error('[NotificationService] Mark as read error:', error)
        return { ok: false, error: error.message }
      }

      return { ok: true }
    } catch (e: any) {
      console.error('[NotificationService] Mark as read unexpected error:', e)
      return { ok: false, error: e?.message || 'Unexpected error' }
    }
  }

  /**
   * Mark multiple notifications as read
   */
  async markManyAsRead(notificationIds: string[]): Promise<{ ok: boolean; count?: number; error?: string }> {
    try {
      const supabase = createServiceClient()

      const { data, error } = await supabase
        .from('senteloans_notifications')
        .update({ read: true, read_at: new Date().toISOString() })
        .in('id', notificationIds)
        .select('id')

      if (error) {
        console.error('[NotificationService] Mark many as read error:', error)
        return { ok: false, error: error.message }
      }

      return { ok: true, count: data?.length || 0 }
    } catch (e: any) {
      console.error('[NotificationService] Mark many as read unexpected error:', e)
      return { ok: false, error: e?.message || 'Unexpected error' }
    }
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(
    recipientId: string,
    recipientType: 'client' | 'institution_user',
  ): Promise<{ ok: boolean; count?: number; error?: string }> {
    try {
      const supabase = createServiceClient()

      const { data, error } = await supabase
        .from('senteloans_notifications')
        .update({ read: true, read_at: new Date().toISOString() })
        .eq('recipient_id', recipientId)
        .eq('recipient_type', recipientType)
        .eq('read', false)
        .select('id')

      if (error) {
        console.error('[NotificationService] Mark all as read error:', error)
        return { ok: false, error: error.message }
      }

      return { ok: true, count: data?.length || 0 }
    } catch (e: any) {
      console.error('[NotificationService] Mark all as read unexpected error:', e)
      return { ok: false, error: e?.message || 'Unexpected error' }
    }
  }

  /**
   * Delete expired notifications (cleanup job)
   */
  async deleteExpired(): Promise<{ ok: boolean; count?: number; error?: string }> {
    try {
      const supabase = createServiceClient()

      const { data, error } = await supabase
        .from('senteloans_notifications')
        .delete()
        .lt('expires_at', new Date().toISOString())
        .select('id')

      if (error) {
        console.error('[NotificationService] Delete expired error:', error)
        return { ok: false, error: error.message }
      }

      return { ok: true, count: data?.length || 0 }
    } catch (e: any) {
      console.error('[NotificationService] Delete expired unexpected error:', e)
      return { ok: false, error: e?.message || 'Unexpected error' }
    }
  }

  /**
   * Get unread count for a user
   */
  async getUnreadCount(
    recipientId: string,
    recipientType: 'client' | 'institution_user',
  ): Promise<{ ok: boolean; count?: number; error?: string }> {
    try {
      const supabase = createServiceClient()

      const { count, error } = await supabase
        .from('senteloans_notifications')
        .select('*', { count: 'exact', head: true })
        .eq('recipient_id', recipientId)
        .eq('recipient_type', recipientType)
        .eq('read', false)

      if (error) {
        console.error('[NotificationService] Get unread count error:', error)
        return { ok: false, error: error.message }
      }

      return { ok: true, count: count || 0 }
    } catch (e: any) {
      console.error('[NotificationService] Get unread count unexpected error:', e)
      return { ok: false, error: e?.message || 'Unexpected error' }
    }
  }
}

// Export singleton instance
export const notificationService = new NotificationService()
