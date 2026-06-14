'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from '@/components/shared/icons'
import { toast } from '@/hooks/use-toast'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      toast({ variant: 'destructive', title: 'Erro', description: error.message })
      setLoading(false)
      return
    }

    toast({ title: 'Bem-vindo de volta!', description: 'Redirecionando...' })
    router.push('/dashboard')
  }

  return (
    <div className="w-full max-w-sm animate-in fadeIn">
      <div className="text-center mb-8">
        <h1 className="font-heading text-2xl font-bold">Entrar</h1>
        <p className="mt-2 text-sm text-muted-foreground">Entre na sua conta do Pactto</p>
      </div>

      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="seu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Senha</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <Button type="submit" variant="accent" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Entrar'}
        </Button>
      </form>

      <div className="mt-6 text-center text-sm">
        <Link href="/recovery" className="text-accent hover:underline">Esqueceu a senha?</Link>
      </div>
      <div className="mt-4 text-center text-sm text-muted-foreground">
        Não tem conta?{' '}
        <Link href="/register" className="text-accent hover:underline">Cadastre-se</Link>
      </div>
    </div>
  )
}
