'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ContractTypeSelector } from '@/components/contracts/contract-type-selector'
import { Loader2, Zap } from '@/components/shared/icons'
import { generateContractNumber, contractTypeLabel } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { ContractType, ContractFormData } from '@/types'

export default function NewContractPage() {
  const [step, setStep] = useState<'type' | 'form' | 'generating'>('type')
  const [contractType, setContractType] = useState<ContractType | null>(null)
  const [form, setForm] = useState<ContractFormData>({
    type: 'service',
    contracting_party: '',
    contracted_party: '',
    contracting_document: '',
    contracted_document: '',
    contracting_address: '',
    contracted_address: '',
    contract_value: 0,
    start_date: '',
    end_date: '',
    observations: '',
  })
  const [generating, setGenerating] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleTypeSelect = (type: ContractType) => {
    setContractType(type)
    setForm((prev) => ({ ...prev, type }))
    setStep('form')
  }

  const handleGenerate = async () => {
    setStep('generating')
    setGenerating(true)

    const content = generateContractContent(form)

    const contractData = {
      user_id: (await supabase.auth.getUser()).data.user?.id,
      type: form.type,
      status: 'draft' as const,
      title: `Contrato de ${contractTypeLabel(form.type)} - ${form.contracting_party} & ${form.contracted_party}`,
      content,
      contract_number: generateContractNumber(),
      contract_value: form.contract_value || null,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      contracting_party: form.contracting_party,
      contracted_party: form.contracted_party,
      contracting_document: form.contracting_document,
      contracted_document: form.contracted_document,
      contracting_address: form.contracting_address,
      contracted_address: form.contracted_address,
      observations: form.observations || null,
      ai_generated: false,
    }

    const { data, error } = await supabase.from('contracts').insert(contractData).select().single()

    if (error) {
      toast({ variant: 'destructive', title: 'Erro', description: error.message })
      setGenerating(false)
      setStep('form')
      return
    }

    toast({ title: 'Contrato criado!', description: 'Redirecionando...' })
    router.push(`/contracts/${data.id}`)
  }

  const updateField = (field: keyof ContractFormData, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  if (step === 'type') {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-in fadeIn">
        <div>
          <h2 className="font-heading text-2xl font-bold">Novo Contrato</h2>
          <p className="text-muted-foreground">Selecione o tipo de contrato</p>
        </div>
        <ContractTypeSelector selected={contractType} onSelect={handleTypeSelect} />
        <div className="flex justify-center">
          <Button variant="ghost" onClick={() => router.back()}>Cancelar</Button>
        </div>
      </div>
    )
  }

  if (step === 'generating') {
    return (
      <div className="max-w-lg mx-auto text-center py-20 animate-in fadeIn">
        <div className="flex justify-center mb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10">
            <Loader2 className="h-8 w-8 animate-spin text-accent" />
          </div>
        </div>
        <h2 className="font-heading text-2xl font-bold">Gerando Contrato</h2>
        <p className="mt-2 text-muted-foreground">Criando documento profissional...</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fadeIn">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setStep('type')}>&larr; Voltar</Button>
        <div>
          <h2 className="font-heading text-xl font-bold">Novo Contrato</h2>
          <p className="text-sm text-muted-foreground">{contractTypeLabel(form.type)}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dados do Contrato</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Contratante (Nome/Razão Social)</Label>
              <Input placeholder="Nome do contratante" value={form.contracting_party} onChange={(e) => updateField('contracting_party', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Contratado (Nome/Razão Social)</Label>
              <Input placeholder="Nome do contratado" value={form.contracted_party} onChange={(e) => updateField('contracted_party', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>CPF/CNPJ do Contratante</Label>
              <Input placeholder="000.000.000-00" value={form.contracting_document} onChange={(e) => updateField('contracting_document', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>CPF/CNPJ do Contratado</Label>
              <Input placeholder="000.000.000-00" value={form.contracted_document} onChange={(e) => updateField('contracted_document', e.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Endereço do Contratante</Label>
              <Input placeholder="Endereço completo" value={form.contracting_address} onChange={(e) => updateField('contracting_address', e.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Endereço do Contratado</Label>
              <Input placeholder="Endereço completo" value={form.contracted_address} onChange={(e) => updateField('contracted_address', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Valor (R$)</Label>
              <Input type="number" step="0.01" placeholder="0,00" value={form.contract_value || ''} onChange={(e) => updateField('contract_value', parseFloat(e.target.value) || 0)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Início</Label>
                <Input type="date" value={form.start_date} onChange={(e) => updateField('start_date', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Término</Label>
                <Input type="date" value={form.end_date} onChange={(e) => updateField('end_date', e.target.value)} />
              </div>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Observações</Label>
              <Textarea placeholder="Informações adicionais relevantes..." value={form.observations} onChange={(e) => updateField('observations', e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => setStep('type')}>Cancelar</Button>
        <Button variant="accent" size="lg" onClick={handleGenerate} disabled={generating}>
          <Zap className="mr-2 h-4 w-4" /> Gerar Contrato
        </Button>
      </div>
    </div>
  )
}

function generateContractContent(data: ContractFormData): string {
  const typeLabel = contractTypeLabel(data.type)
  return `
CONTRATO DE ${typeLabel.toUpperCase()}

Contrato nº: ${generateContractNumber()}

---

**CONTRATANTE:** ${data.contracting_party}
CPF/CNPJ: ${data.contracting_document}
Endereço: ${data.contracting_address}

**CONTRATADO:** ${data.contracted_party}
CPF/CNPJ: ${data.contracted_document}
Endereço: ${data.contracted_address}

---

**CLÁUSULA 1 - OBJETO**
O presente contrato tem como objeto a prestação de serviços de ${typeLabel.toLowerCase()} entre as partes, conforme condições estabelecidas neste instrumento.

**CLÁUSULA 2 - VALOR E FORMA DE PAGAMENTO**
O valor ajustado é de R$ ${data.contract_value.toFixed(2)}, a ser pago conforme acordo entre as partes.

**CLÁUSULA 3 - PRAZO**
O prazo de vigência deste contrato é de ${data.start_date} a ${data.end_date}.

**CLÁUSULA 4 - OBRIGAÇÕES DAS PARTES**
4.1. O CONTRATANTE obriga-se a fornecer todas as informações necessárias para a execução do objeto.
4.2. O CONTRATADO obriga-se a executar os serviços com diligência e profissionalismo.

**CLÁUSULA 5 - RESCISÃO**
Qualquer das partes poderá rescindir o presente contrato mediante comunicação prévia por escrito.

**CLÁUSULA 6 - DISPOSIÇÕES GERAIS**
6.1. As partes elegem o foro da comarca do CONTRATANTE para dirimir quaisquer dúvidas.
${data.observations ? `\n**OBSERVAÇÕES:**\n${data.observations}` : ''}

---

**LOCAL E DATA:** _________, ___ de _______________ de ______.

---

**ASSINATURAS:**

_________________________
${data.contracting_party}
CONTRATANTE

_________________________
${data.contracted_party}
CONTRATADO

---

*Documento gerado pelo Pactto em ${new Date().toLocaleDateString('pt-BR')}.*
`.trim()
}
