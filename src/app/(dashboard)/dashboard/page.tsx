'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  FileText, FileSignature, Clock, TrendingUp, Plus, ArrowRight,
} from '@/components/shared/icons'
import { formatCurrency, timeAgo, contractTypeLabel, statusLabel, statusColor } from '@/lib/utils'
import Link from 'next/link'
import type { Contract } from '@/types'

export default function DashboardPage() {
  const [contracts, setContracts] = useState<Contract[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function loadData() {
      const { data } = await supabase
        .from('contracts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5)
      if (data) setContracts(data)
      setLoading(false)
    }
    loadData()
  }, [])

  const stats = {
    total: contracts.length,
    signed: contracts.filter((c) => c.status === 'signed').length,
    pending: contracts.filter((c) => c.status === 'pending').length,
    draft: contracts.filter((c) => c.status === 'draft').length,
  }

  return (
    <div className="space-y-8 animate-in fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold">Dashboard</h2>
          <p className="text-muted-foreground">Visão geral dos seus contratos</p>
        </div>
        <Link href="/contracts/new">
          <Button variant="accent">
            <Plus className="mr-2 h-4 w-4" /> Novo Contrato
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total de Contratos', value: stats.total, icon: FileText, color: 'text-accent' },
          { label: 'Assinados', value: stats.signed, icon: FileSignature, color: 'text-green-600' },
          { label: 'Pendentes', value: stats.pending, icon: Clock, color: 'text-yellow-600' },
          { label: 'Rascunhos', value: stats.draft, icon: TrendingUp, color: 'text-muted-foreground' },
        ].map((stat) => (
          <Card key={stat.label} className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="mt-1 font-heading text-3xl font-bold">{stat.value}</p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-lg bg-surface ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Atividade Recente</CardTitle>
          <Link href="/contracts">
            <Button variant="ghost" size="sm">
              Ver todos <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : contracts.length === 0 ? (
            <div className="py-12 text-center">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground/40" />
              <p className="mt-4 font-medium">Nenhum contrato ainda</p>
              <p className="mt-1 text-sm text-muted-foreground">Crie seu primeiro contrato agora</p>
              <Link href="/contracts/new">
                <Button variant="accent" className="mt-4">
                  <Plus className="mr-2 h-4 w-4" /> Criar Contrato
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {contracts.map((contract) => (
                <Link
                  key={contract.id}
                  href={`/contracts/${contract.id}`}
                  className="flex items-center justify-between py-3 hover:bg-surface/50 -mx-6 px-6 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">{contract.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {contractTypeLabel(contract.type)} &middot; {timeAgo(contract.created_at)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {contract.contract_value && (
                      <span className="text-sm font-medium">{formatCurrency(contract.contract_value)}</span>
                    )}
                    <Badge className={statusColor(contract.status)}>{statusLabel(contract.status)}</Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
