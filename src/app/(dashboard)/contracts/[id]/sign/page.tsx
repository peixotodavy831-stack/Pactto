'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Loader2, FileSignature, Check, ArrowLeft } from '@/components/shared/icons'
import { formatDate } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { Contract, Signature } from '@/types'

export default function SignContractPage() {
  const params = useParams()
  const router = useRouter()
  const [contract, setContract] = useState<Contract | null>(null)
  const [loading, setLoading] = useState(true)
  const [signing, setSigning] = useState(false)
  const [signed, setSigned] = useState(false)
  const [signerName, setSignerName] = useState('')
  const [signerEmail, setSignerEmail] = useState('')
  const [signerCpf, setSignerCpf] = useState('')
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('contracts')
        .select('*')
        .eq('id', params.id)
        .single()
      if (data) setContract(data)
      setLoading(false)
    }
    load()
  }, [params.id])

  const handleSign = async (e: React.FormEvent) => {
    e.preventDefault()
    setSigning(true)

    const signatureData: Partial<Signature> = {
      contract_id: params.id as string,
      signer_name: signerName,
      signer_email: signerEmail,
      signer_cpf: signerCpf,
      signature_data: `Assinado digitalmente por ${signerName} em ${new Date().toISOString()}`,
      signed_at: new Date().toISOString(),
      ip_address: '',
      user_agent: navigator.userAgent,
    }

    const { error: sigError } = await supabase.from('signatures').insert(signatureData)

    if (sigError) {
      toast({ variant: 'destructive', title: 'Erro', description: sigError.message })
      setSigning(false)
      return
    }

    const { error: updateError } = await supabase
      .from('contracts')
      .update({ status: 'signed', updated_at: new Date().toISOString() })
      .eq('id', params.id)

    if (updateError) {
      toast({ variant: 'destructive', title: 'Erro', description: updateError.message })
    }

    setSigned(true)
    setSigning(false)
  }

  if (loading) {
    return (
      <div className="max-w-lg mx-auto text-center py-20">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-accent" />
      </div>
    )
  }

  if (!contract) {
    return (
      <div className="max-w-lg mx-auto text-center py-20">
        <h2 className="font-heading text-xl font-bold">Contrato não encontrado</h2>
        <Button variant="ghost" className="mt-4" onClick={() => router.push('/contracts')}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
        </Button>
      </div>
    )
  }

  if (signed) {
    return (
      <div className="max-w-lg mx-auto text-center py-20 animate-in fadeIn">
        <div className="flex justify-center mb-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <Check className="h-10 w-10 text-green-600" />
          </div>
        </div>
        <h2 className="font-heading text-2xl font-bold">Contrato Assinado!</h2>
        <p className="mt-2 text-muted-foreground">
          O contrato foi assinado digitalmente com sucesso.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-lg bg-surface px-4 py-2 text-sm">
          <FileSignature className="h-4 w-4 text-accent" />
          {formatDate(new Date().toISOString())}
        </div>
        <div className="mt-8">
          <Button variant="accent" onClick={() => router.push(`/contracts/${params.id}`)}>
            Ver Contrato
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fadeIn">
      <div>
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{contract.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none whitespace-pre-wrap font-mono text-sm leading-relaxed bg-surface rounded-lg p-4 max-h-96 overflow-y-auto">
            {contract.content}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assinar Digitalmente</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSign} className="space-y-4">
            <div className="space-y-2">
              <Label>Nome completo</Label>
              <Input
                placeholder="Seu nome completo"
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                placeholder="seu@email.com"
                value={signerEmail}
                onChange={(e) => setSignerEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>CPF</Label>
              <Input
                placeholder="000.000.000-00"
                value={signerCpf}
                onChange={(e) => setSignerCpf(e.target.value)}
              />
            </div>

            <Separator />

            <div className="rounded-lg bg-surface p-4">
              <p className="text-sm text-muted-foreground">
                Ao assinar, você concorda com os termos do contrato e declara que leu e entendeu todas as cláusulas. A assinatura digital tem validade jurídica conforme a legislação brasileira.
              </p>
            </div>

            <Button type="submit" variant="accent" size="lg" className="w-full" disabled={signing}>
              {signing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <FileSignature className="mr-2 h-4 w-4" />
              )}
              {signing ? 'Assinando...' : 'Assinar Documento'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
