'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Bell, FileSignature, Eye, Clock, Check, CheckCheck } from '@/components/shared/icons'
import { timeAgo } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import Link from 'next/link'
import type { Notification } from '@/types'

const notificationIcons: Record<string, React.ElementType> = {
  contract_viewed: Eye,
  contract_signed: FileSignature,
  contract_expired: Clock,
  signature_request: Bell,
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
      if (data) setNotifications(data)
      setLoading(false)
    }
    load()
  }, [])

  const markAsRead = async (id: string) => {
    const { error } = await supabase.from('notifications').update({ read: true }).eq('id', id)
    if (!error) {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
    }
  }

  const markAllAsRead = async () => {
    const ids = notifications.filter((n) => !n.read).map((n) => n.id)
    if (ids.length === 0) return
    const { error } = await supabase.from('notifications').update({ read: true }).in('id', ids)
    if (!error) {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      toast({ title: 'Notificações marcadas como lidas' })
    }
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold">Notificações</h2>
          <p className="text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} não lidas` : 'Todas lidas'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllAsRead}>
            <CheckCheck className="mr-2 h-4 w-4" /> Marcar todas como lidas
          </Button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Bell className="mx-auto h-12 w-12 text-muted-foreground/40" />
            <p className="mt-4 font-medium">Nenhuma notificação</p>
            <p className="mt-1 text-sm text-muted-foreground">As notificações aparecerão aqui</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => {
            const Icon = notificationIcons[notification.type] || Bell
            return (
              <div
                key={notification.id}
                className={`flex items-start gap-4 rounded-xl border border-border p-4 transition-colors ${
                  !notification.read ? 'bg-accent/5 border-accent/20' : 'bg-white'
                }`}
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                  !notification.read ? 'bg-accent/10 text-accent' : 'bg-surface text-muted-foreground'
                }`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{notification.title}</p>
                      <p className="text-sm text-muted-foreground mt-0.5">{notification.message}</p>
                    </div>
                    {!notification.read && (
                      <button
                        onClick={() => markAsRead(notification.id)}
                        className="shrink-0 rounded-full p-1 hover:bg-surface transition-colors"
                        title="Marcar como lida"
                      >
                        <Check className="h-4 w-4 text-muted-foreground" />
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{timeAgo(notification.created_at)}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
