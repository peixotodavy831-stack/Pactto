'use client'

import { CONTRACT_TYPES } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { ContractType } from '@/types'

interface Props {
  selected: ContractType | null
  onSelect: (type: ContractType) => void
}

export function ContractTypeSelector({ selected, onSelect }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {CONTRACT_TYPES.map((type) => (
        <button
          key={type.value}
          onClick={() => onSelect(type.value as ContractType)}
          className={cn(
            'rounded-xl border-2 p-4 text-left transition-all duration-200 hover:border-accent hover:bg-accent/5',
            selected === type.value
              ? 'border-accent bg-accent/5 shadow-sm'
              : 'border-border bg-white'
          )}
        >
          <p className="font-medium">{type.label}</p>
          <p className="mt-1 text-xs text-muted-foreground">{type.description}</p>
        </button>
      ))}
    </div>
  )
}
