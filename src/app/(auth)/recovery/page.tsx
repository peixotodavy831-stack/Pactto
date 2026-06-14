'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, ArrowLeft } from '@/components/shared/icons'
import { toast } from '@/hooks/use-toast'
import Link from 'next/link'

export default function RecoveryPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const supabase = createClient()

  const handleRecovery = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    })

    if (error) {
      toast({ variant: 'destructive', title: 'Erro', description: error.message })
      setLoading(false)
      return
    }

    setSent(true)
    setLoading(false)
  }

  if (sent) {
    return (
      <div className="w-full max-w-sm text-center animate-in fadeIn">
        <h1 className="font-heading text-2xl font-bold">Email enviado!</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Verifique sua caixa de entrada para redefinir sua senha.
        </p>
        <Link href="/login">
          <Button variant="ghost" className="mt-6">
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar ao login
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="w-full max-w-sm animate-in fadeIn">
      <div className="text-center mb-8">
        <h1 className="font-heading text-2xl font-bold">Recuperar Senha</h1>
        <p className="mt-2 text-sm text-muted-foreground">Receba um link para redefinir sua senha</p>
      </div>

      <form onSubmit={handleRecovery} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <Button type="submit" variant="accent" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Enviar link'}
        </Button>
      </form>

      <div className="mt-6 text-center">
        <Link href="/login" className="text-sm text-accent hover:underline">
          <ArrowLeft className="inline h-4 w-4 mr-1" /> Voltar ao login
        </Link>
      </div>
    </div>
  )
}
