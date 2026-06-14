import { NextResponse } from 'next/server'
import { generateContractNumber, contractTypeLabel } from '@/lib/utils'

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const { type, contracting_party, contracted_party, contracting_document, contracted_document, contract_value, start_date, end_date, observations } = data

    const typeLabel = contractTypeLabel(type || 'service')

    const content = `
CONTRATO DE ${typeLabel.toUpperCase()}

Contrato nº: ${generateContractNumber()}

---

**CONTRATANTE:** ${contracting_party || 'Não informado'}
CPF/CNPJ: ${contracting_document || 'Não informado'}

**CONTRATADO:** ${contracted_party || 'Não informado'}
CPF/CNPJ: ${contracted_document || 'Não informado'}

---

**CLÁUSULA 1 - OBJETO**
O presente contrato tem como objeto a prestação de serviços de ${typeLabel.toLowerCase()} entre as partes, conforme condições estabelecidas neste instrumento.

**CLÁUSULA 2 - VALOR E FORMA DE PAGAMENTO**
O valor ajustado é de R$ ${(contract_value || 0).toFixed(2)}, a ser pago conforme acordo entre as partes.

**CLÁUSULA 3 - PRAZO**
O prazo de vigência deste contrato é de ${start_date || 'a definir'} a ${end_date || 'a definir'}.

**CLÁUSULA 4 - OBRIGAÇÕES DAS PARTES**
4.1. O CONTRATANTE obriga-se a fornecer todas as informações necessárias para a execução do objeto contratado.
4.2. O CONTRATADO obriga-se a executar os serviços com diligência, profissionalismo e dentro dos prazos estabelecidos.

**CLÁUSULA 5 - RESCISÃO**
Qualquer das partes poderá rescindir o presente contrato mediante comunicação prévia por escrito com antecedência mínima de 30 dias.

**CLÁUSULA 6 - DISPOSIÇÕES GERAIS**
6.1. As partes elegem o foro da comarca do CONTRATANTE para dirimir quaisquer dúvidas oriundas deste contrato.
${observations ? `\n**OBSERVAÇÕES:**\n${observations}` : ''}

---

**LOCAL E DATA:** _________, ___ de _______________ de ______.

---

**ASSINATURAS:**

_________________________
${contracting_party || 'CONTRATANTE'}
CONTRATANTE

_________________________
${contracted_party || 'CONTRATADO'}
CONTRATADO

---

*Documento gerado pelo Pactto em ${new Date().toLocaleDateString('pt-BR')}.*
`.trim()

    return NextResponse.json({ content, contract_number: generateContractNumber() })
  } catch {
    return NextResponse.json({ error: 'Erro ao gerar contrato' }, { status: 500 })
  }
}
