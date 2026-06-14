import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const supabase = await createServerSupabaseClient()

    const { error } = await supabase.from('signatures').insert({
      contract_id: data.contract_id,
      signer_name: data.signer_name,
      signer_email: data.signer_email,
      signer_cpf: data.signer_cpf,
      signature_data: `Assinado digitalmente por ${data.signer_name} em ${new Date().toISOString()}`,
      signed_at: new Date().toISOString(),
      ip_address: request.headers.get('x-forwarded-for') || '',
      user_agent: request.headers.get('user-agent') || '',
    })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    await supabase
      .from('contracts')
      .update({ status: 'signed', updated_at: new Date().toISOString() })
      .eq('id', data.contract_id)

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}
