export const CONTRACT_TYPES = [
  { value: 'service', label: 'Prestação de Serviço', description: 'Contrato para prestação de serviços em geral' },
  { value: 'freelancer', label: 'Freelancer', description: 'Contrato para trabalhos freelance e projetos' },
  { value: 'sale', label: 'Compra e Venda', description: 'Contrato de compra e venda de produtos' },
  { value: 'lease', label: 'Locação', description: 'Contrato de locação de bens ou imóveis' },
  { value: 'partnership', label: 'Parceria Comercial', description: 'Contrato de parceria e joint venture' },
] as const

export const SIDEBAR_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { href: '/contracts', label: 'Contratos', icon: 'FileText' },
  { href: '/ai-review', label: 'AI Review', icon: 'Sparkles' },
  { href: '/profile', label: 'Perfil', icon: 'User' },
  { href: '/settings', label: 'Configurações', icon: 'Settings' },
] as const

export const APP_NAME = 'Pactto'
export const APP_TAGLINE = 'Contratos profissionais em menos de 2 minutos'
export const APP_DESCRIPTION = 'Crie, gerencie e assine contratos profissionais de forma simples e rápida. Pactto é a plataforma de contratos para freelancers e pequenas empresas.'
