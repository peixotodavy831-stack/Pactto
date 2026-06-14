'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Edit3, Download, Share2, Send, ArrowLeft, FileText,
  Trash2, Loader2, Check, Link,
} from '@/components/shared/icons'
import { formatCurrency, formatDate, contractTypeLabel, statusLabel, statusColor, formatDateShort } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { Contract, Signature } from '@/types'
import LinkComponent from 'next/link'

export default function ContractDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [contract, setContract] = useState<Contract | null>(null)
  const [signatures, setSignatures] = useState<Signature[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: contractData } = await supabase
        .from('contracts')
        .select('*')
        .eq('id', params.id)
        .single()

      if (contractData) {
        setContract(contractData)
        const { data: sigData } = await supabase
          .from('signatures')
          .select('*')
          .eq('contract_id', params.id)
        if (sigData) setSignatures(sigData)
      }
      setLoading(false)
    }
    load()
  }, [params.id])

  const handleDelete = async () => {
    const confirmed = window.confirm('Tem certeza que deseja excluir este contrato?')
    if (!confirmed) return

    const { error } = await supabase.from('contracts').delete().eq('id', params.id)
    if (error) {
      toast({ variant: 'destructive', title: 'Erro', description: error.message })
      return
    }
    toast({ title: 'Contrato excluído' })
    router.push('/contracts')
  }

  const handleShare = () => {
    const url = `${window.location.origin}/contracts/${params.id}/sign`
    navigator.clipboard.writeText(url)
    toast({ title: 'Link copiado!', description: 'Link para assinatura copiado para a área de transferência.' })
  }

  const handleDownload = () => {
    if (!contract) return
    const content = contract.content || 'Conteúdo não disponível'
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${contract.contract_number || 'contrato'}.txt`
    a.click()
    URL.revokeObjectURL(url)
    toast({ title: 'Download iniciado!' })
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    )
  }

  if (!contract) {
    return (
      <div className="max-w-lg mx-auto text-center py-20">
        <FileText className="mx-auto h-12 w-12 text-muted-foreground/40" />
        <h2 className="mt-4 font-heading text-xl font-bold">Contrato não encontrado</h2>
        <LinkComponent href="/contracts">
          <Button variant="accent" className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
          </Button>
        </LinkComponent>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fadeIn">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <LinkComponent href="/contracts">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </LinkComponent>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-xl font-bold">{contract.title}</h2>
              <Badge className={statusColor(contract.status)}>{statusLabel(contract.status)}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {contract.contract_number} &middot; {contractTypeLabel(contract.type)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" /> PDF
          </Button>
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="mr-2 h-4 w-4" /> Compartilhar
          </Button>
          {contract.status === 'draft' && (
            <LinkComponent href={`/contracts/${params.id}/sign`}>
              <Button variant="accent" size="sm">
                <Send className="mr-2 h-4 w-4" /> Enviar para Assinatura
              </Button>
            </LinkComponent>
          )}
          <Button variant="ghost" size="sm" onClick={handleDelete} className="text-destructive">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Contratante', value: contract.contracting_party },
          { label: 'Contratado', value: contract.contracted_party },
          { label: 'Valor', value: contract.contract_value ? formatCurrency(contract.contract_value) : 'Não informado' },
          { label: 'Início', value: contract.start_date ? formatDateShort(contract.start_date) : '-' },
          { label: 'Término', value: contract.end_date ? formatDateShort(contract.end_date) : '-' },
          { label: 'Criado em', value: formatDate(contract.created_at) },
        ].map((item) => (
          <div key={item.label} className="rounded-lg bg-surface p-3">
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className="mt-1 text-sm font-medium">{item.value}</p>
          </div>
        ))}
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="prose prose-sm max-w-none whitespace-pre-wrap font-mono text-sm leading-relaxed">
            {contract.content || 'Conteúdo do contrato não disponível.'}
          </div>
        </CardContent>
      </Card>

      {signatures.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <h3 className="font-heading font-semibold mb-4">Assinaturas</h3>
            <div className="space-y-3">
              {signatures.map((sig) => (
                <div key={sig.id} className="flex items-center gap-3 rounded-lg bg-green-50 p-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-700">
                    <Check className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{sig.signer_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {sig.signed_at ? `Assinado em ${formatDate(sig.signed_at)}` : 'Pendente'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
