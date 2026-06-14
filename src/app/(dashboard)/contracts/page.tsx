'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  FileText, Plus, Search, ArrowRight,
} from '@/components/shared/icons'
import { formatCurrency, formatDateShort, contractTypeLabel, statusLabel, statusColor } from '@/lib/utils'
import Link from 'next/link'
import type { Contract } from '@/types'

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Contract[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('contracts')
        .select('*')
        .order('created_at', { ascending: false })
      if (data) setContracts(data)
      setLoading(false)
    }
    load()
  }, [])

  const filtered = contracts.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.contracting_party.toLowerCase().includes(search.toLowerCase()) ||
      c.contracted_party.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 animate-in fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold">Contratos</h2>
          <p className="text-muted-foreground">{contracts.length} contratos criados</p>
        </div>
        <Link href="/contracts/new">
          <Button variant="accent">
            <Plus className="mr-2 h-4 w-4" /> Novo Contrato
          </Button>
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar contratos..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground/40" />
            <p className="mt-4 font-medium">Nenhum contrato encontrado</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {search ? 'Tente buscar por outro termo' : 'Crie seu primeiro contrato'}
            </p>
            {!search && (
              <Link href="/contracts/new">
                <Button variant="accent" className="mt-4">
                  <Plus className="mr-2 h-4 w-4" /> Criar Contrato
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((contract) => (
            <Link key={contract.id} href={`/contracts/${contract.id}`}>
              <Card className="card-hover cursor-pointer">
                <CardContent className="flex items-center gap-4 p-4 sm:p-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium truncate">{contract.title}</p>
                      <Badge className={statusColor(contract.status)}>{statusLabel(contract.status)}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground truncate">
                      {contractTypeLabel(contract.type)} &middot; {contract.contracting_party} &rarr; {contract.contracted_party}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Criado em {formatDateShort(contract.created_at)}
                    </p>
                  </div>
                  <div className="hidden sm:flex items-center gap-4">
                    {contract.contract_value && (
                      <span className="text-sm font-semibold">{formatCurrency(contract.contract_value)}</span>
                    )}
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
