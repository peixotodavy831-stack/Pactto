'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Loader2, User, Building2, Upload } from '@/components/shared/icons'
import { toast } from '@/hooks/use-toast'

export default function ProfilePage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [document, setDocument] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setName(user.user_metadata?.full_name || '')
        setEmail(user.email || '')
      }

      const { data: companyData } = await supabase
        .from('companies')
        .select('*')
        .limit(1)
        .single()

      if (companyData) {
        setCompany(companyData.name)
        setDocument(companyData.document || '')
      }
      setLoading(false)
    }
    load()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const { error: userError } = await supabase.auth.updateUser({
      data: { full_name: name },
    })

    if (userError) {
      toast({ variant: 'destructive', title: 'Erro', description: userError.message })
      setSaving(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()

    if (company && user) {
      const { data: existing } = await supabase
        .from('companies')
        .select('id')
        .limit(1)
        .single()

      if (existing) {
        await supabase.from('companies').update({ name: company, document }).eq('id', existing.id)
      } else {
        await supabase.from('companies').insert({ user_id: user.id, name: company, document })
      }
    }

    toast({ title: 'Perfil atualizado!' })
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="max-w-lg mx-auto text-center py-20">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-accent" />
      </div>
    )
  }

  const initials = name.charAt(0).toUpperCase() || email.charAt(0).toUpperCase() || 'U'

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fadeIn">
      <div>
        <h2 className="font-heading text-2xl font-bold">Perfil</h2>
        <p className="text-muted-foreground">Gerencie suas informações pessoais</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary text-primary-foreground text-lg">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{name || 'Usuário'}</p>
              <p className="text-sm text-muted-foreground">{email}</p>
            </div>
            <Button variant="outline" size="sm" className="ml-auto">
              <Upload className="mr-2 h-4 w-4" /> Alterar Foto
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dados Pessoais</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label>Nome completo</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={email} disabled className="bg-surface" />
              <p className="text-xs text-muted-foreground">Email não pode ser alterado</p>
            </div>
            <Separator />
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Empresa</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Nome da Empresa</Label>
                <Input placeholder="Minha Empresa Ltda" value={company} onChange={(e) => setCompany(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>CNPJ</Label>
                <Input placeholder="00.000.000/0001-00" value={document} onChange={(e) => setDocument(e.target.value)} />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" variant="accent" disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar Alterações
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
