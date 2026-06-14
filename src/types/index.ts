export type ContractType = 'service' | 'freelancer' | 'sale' | 'lease' | 'partnership'

export type ContractStatus = 'draft' | 'pending' | 'signed' | 'expired' | 'cancelled'

export type NotificationType = 'contract_viewed' | 'contract_signed' | 'contract_expired' | 'signature_request'

export interface Company {
  id: string
  user_id: string
  name: string
  document: string
  logo_url: string | null
  created_at: string
  updated_at: string
}

export interface Contract {
  id: string
  user_id: string
  company_id: string | null
  type: ContractType
  status: ContractStatus
  title: string
  content: string
  contract_number: string
  contract_value: number | null
  start_date: string | null
  end_date: string | null
  contracting_party: string
  contracted_party: string
  contracting_document: string
  contracted_document: string
  contracting_address: string | null
  contracted_address: string | null
  observations: string | null
  ai_generated: boolean
  created_at: string
  updated_at: string
}

export interface Signature {
  id: string
  contract_id: string
  signer_name: string
  signer_email: string
  signer_cpf: string
  signature_data: string | null
  signed_at: string | null
  ip_address: string | null
  user_agent: string | null
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  title: string
  message: string
  contract_id: string | null
  read: boolean
  created_at: string
}

export interface AuditLog {
  id: string
  user_id: string
  action: string
  entity_type: string
  entity_id: string
  metadata: Record<string, unknown>
  ip_address: string | null
  created_at: string
}

export interface ContractFormData {
  type: ContractType
  contracting_party: string
  contracted_party: string
  contracting_document: string
  contracted_document: string
  contracting_address: string
  contracted_address: string
  contract_value: number
  start_date: string
  end_date: string
  observations: string
  ai_generated?: boolean
}

export interface AIReviewResult {
  risks: {
    level: 'low' | 'medium' | 'high'
    description: string
  }[]
  missing_clauses: string[]
  inconsistencies: string[]
  improvements: string[]
  overall_score: number
  summary: string
}
