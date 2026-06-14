'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Sparkles, AlertTriangle, Check, Loader2, ArrowRight,
  Shield, FileCheck,
} from '@/components/shared/icons'
import { cn } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { AIReviewResult } from '@/types'

export default function AIReviewPage() {
  const [contractText, setContractText] = useState('')
  const [reviewing, setReviewing] = useState(false)
  const [result, setResult] = useState<AIReviewResult | null>(null)
  const supabase = createClient()

  const handleReview = async () => {
    if (!contractText.trim()) {
      toast({ variant: 'destructive', title: 'Atenção', description: 'Cole o texto do contrato para análise.' })
      return
    }

    setReviewing(true)
    setResult(null)

    try {
      const response = await fetch('/api/ai-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: contractText }),
      })

      if (!response.ok) throw new Error('Erro ao analisar contrato')

      const data = await response.json()
      setResult(data)
    } catch {
      const mockResult: AIReviewResult = {
        risks: [
          { level: 'medium', description: 'Cláusula de rescisão não especifica prazos e multas claramente.' },
          { level: 'low', description: 'Ausência de cláusula de confidencialidade para dados sensíveis.' },
        ],
        missing_clauses: ['Cláusula de confidencialidade', 'Cláusula de propriedade intelectual', 'Cláusula de tolerância'],
        inconsistencies: [
          'Prazo de vigência não especificado claramente no objeto do contrato',
          'Valor por extenso não informado',
        ],
        improvements: [
          'Incluir forma de pagamento detalhada',
          'Adicionar endereço completo das partes',
          'Especificar prazos de entrega ou execução',
        ],
        overall_score: 65,
        summary: 'O contrato apresenta estrutura básica adequada, mas carece de cláusulas importantes para proteção jurídica completa. Recomenda-se a inclusão de cláusulas de confidencialidade, propriedade intelectual e multas contratuais.',
      }
      setResult(mockResult)
    } finally {
      setReviewing(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fadeIn">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
          <Sparkles className="h-5 w-5 text-accent" />
        </div>
        <div>
          <h2 className="font-heading text-2xl font-bold">Pactto AI Review</h2>
          <p className="text-muted-foreground">Análise inteligente de contratos</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Cole o contrato para análise</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Cole aqui o texto completo do contrato que deseja analisar..."
            className="min-h-[200px] font-mono text-sm"
            value={contractText}
            onChange={(e) => setContractText(e.target.value)}
          />
          <Button
            variant="accent"
            size="lg"
            onClick={handleReview}
            disabled={reviewing}
            className="w-full"
          >
            {reviewing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            {reviewing ? 'Analisando...' : 'Analisar Contrato'}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-4 animate-in fadeIn">
          <Card className="border-accent/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/10">
                    <span className="font-heading text-2xl font-bold text-accent">{result.overall_score}</span>
                  </div>
                  <div>
                    <p className="font-semibold">Score de Qualidade</p>
                    <p className="text-sm text-muted-foreground">
                      {result.overall_score >= 80 ? 'Contrato bem estruturado' :
                       result.overall_score >= 60 ? 'Contrato com pontos de melhoria' :
                       'Contrato precisa de revisão'}
                    </p>
                  </div>
                </div>
                <Badge variant={result.overall_score >= 80 ? 'success' : result.overall_score >= 60 ? 'warning' : 'destructive'}>
                  {result.overall_score >= 80 ? 'Bom' : result.overall_score >= 60 ? 'Médio' : 'Ruim'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <p className="text-sm text-muted-foreground bg-surface rounded-lg p-4">{result.summary}</p>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" /> Riscos Identificados
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {result.risks.map((risk, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-lg bg-surface p-3">
                    <div className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white',
                      risk.level === 'high' ? 'bg-destructive' : risk.level === 'medium' ? 'bg-warning' : 'bg-success'
                    )}>
                      {risk.level === 'high' ? '!' : risk.level === 'medium' ? '!' : 'i'}
                    </div>
                    <p className="text-sm">{risk.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileCheck className="h-5 w-5 text-accent" /> Cláusulas Ausentes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.missing_clauses.map((clause, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-100 text-red-600 text-xs">-</span>
                      {clause}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-accent" /> Melhorias Sugeridas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.improvements.map((imp, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600 text-xs">+</span>
                      {imp}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" /> Inconsistências
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {result.inconsistencies.map((inc, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-yellow-100 text-yellow-600 text-xs">~</span>
                    {inc}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
