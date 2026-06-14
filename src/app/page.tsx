'use client'

import Link from 'next/link'
import { ArrowRight, FileText, FileSignature, Shield, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { APP_NAME, APP_TAGLINE } from '@/lib/constants'

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-white/80 backdrop-blur-md">
        <div className="container-app flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <span className="text-sm font-bold text-white">P</span>
            </div>
            <span className="font-heading text-xl font-semibold">{APP_NAME}</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost">Entrar</Button>
            </Link>
            <Link href="/register">
              <Button variant="accent">Criar Conta</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-accent/5 to-transparent pointer-events-none" />
        <div className="container-app relative">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-4 py-1.5 text-sm font-medium text-accent mb-6">
              <Zap className="h-4 w-4" /> Contratos profissionais em menos de 2 minutos
            </div>
            <h1 className="font-heading text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl text-balance">
              Crie contratos profissionais{' '}
              <span className="text-accent">em minutos</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
              {APP_TAGLINE}. Plataforma completa para freelancers e pequenas empresas.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button size="xl" variant="accent" className="w-full sm:w-auto">
                  Começar Grátis <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="xl" variant="outline" className="w-full sm:w-auto">
                  Ver Demonstração
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 border-t border-border">
        <div className="container-app">
          <div className="grid gap-8 md:grid-cols-3">
            {[
              { icon: Zap, title: 'Geração Instantânea', desc: 'Crie contratos com IA em segundos. Preencha os dados e pronto.' },
              { icon: FileSignature, title: 'Assinatura Digital', desc: 'Assine digitalmente com validade jurídica. Simples e seguro.' },
              { icon: Shield, title: 'Juridicamente Válido', desc: 'Contratos em conformidade com a legislação brasileira.' },
            ].map((feature) => (
              <div key={feature.title} className="group rounded-xl border border-border bg-white p-8 card-hover">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10 text-accent mb-4">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="font-heading text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container-app text-center">
          <h2 className="font-heading text-3xl font-bold sm:text-4xl">Pronto para começar?</h2>
          <p className="mt-4 text-lg text-primary-foreground/70 max-w-xl mx-auto">
            Junte-se a milhares de freelancers que já usam o Pactto para proteger seus negócios.
          </p>
          <div className="mt-8">
            <Link href="/register">
              <Button size="xl" variant="secondary" className="bg-white text-primary hover:bg-white/90">
                Criar Conta Grátis <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="container-app text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} {APP_NAME}. Todos os direitos reservados.
        </div>
      </footer>
    </div>
  )
}
