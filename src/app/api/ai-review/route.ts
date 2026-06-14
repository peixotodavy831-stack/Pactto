import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { content } = await request.json()

    if (!content) {
      return NextResponse.json({ error: 'Conteúdo do contrato é obrigatório' }, { status: 400 })
    }

    // OpenAI integration ready
    // const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    // const response = await openai.chat.completions.create({
    //   model: 'gpt-4',
    //   messages: [
    //     {
    //       role: 'system',
    //       content: `You are a legal contract analyst. Analyze the contract and return a JSON with:
    //         - risks: array of { level: 'low'|'medium'|'high', description: string }
    //         - missing_clauses: string[]
    //         - inconsistencies: string[]
    //         - improvements: string[]
    //         - overall_score: number (0-100)
    //         - summary: string`
    //     },
    //     { role: 'user', content }
    //   ],
    //   response_format: { type: 'json_object' }
    // })
    // const result = JSON.parse(response.choices[0].message.content)

    const result = {
      risks: [
        { level: 'medium' as const, description: 'Cláusula de rescisão não especifica prazos e multas claramente.' },
        { level: 'low' as const, description: 'Ausência de cláusula de confidencialidade para dados sensíveis.' },
        { level: 'high' as const, description: 'Foro eleito não especificado para resolução de conflitos.' },
      ],
      missing_clauses: [
        'Cláusula de confidencialidade',
        'Cláusula de propriedade intelectual',
        'Cláusula de tolerância',
        'Cláusula de multa contratual',
      ],
      inconsistencies: [
        'Prazo de vigência não especificado claramente no objeto do contrato',
        'Valor por extenso não informado',
        'Forma de pagamento não detalhada',
      ],
      improvements: [
        'Incluir forma de pagamento detalhada (parcelas, vencimentos)',
        'Adicionar endereço completo das partes',
        'Especificar prazos de entrega ou execução',
        'Incluir cláusula de rescisão com prazos de aviso prévio',
      ],
      overall_score: 55,
      summary: 'O contrato apresenta estrutura básica, mas possui carência significativa de cláusulas essenciais para proteção jurídica. Recomenda-se fortemente a inclusão de cláusulas de confidencialidade, propriedade intelectual, multas contratuais e definição clara do foro. O score baixo reflete a ausência desses elementos críticos.',
    }

    return NextResponse.json(result)
  } catch {
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}
