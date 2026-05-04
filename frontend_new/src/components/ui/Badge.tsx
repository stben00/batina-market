import { ReactNode } from 'react'
import { cn } from '../../lib/format'

type Tone = 'new' | 'sale' | 'featured' | 'popular' | 'neutral' | 'success' | 'warning'

const tones: Record<Tone, string> = {
    new: 'bg-blue-50 text-blue-700 ring-1 ring-blue-100',
    sale: 'bg-red-50 text-red-700 ring-1 ring-red-100',
    featured: 'bg-amber-50 text-amber-800 ring-1 ring-amber-100',
    popular: 'bg-purple-50 text-purple-700 ring-1 ring-purple-100',
    neutral: 'bg-ink-100 text-ink-700',
    success: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100',
    warning: 'bg-orange-50 text-orange-800 ring-1 ring-orange-100'
}

export default function Badge({
    children,
    tone = 'neutral',
    className
}: {
    children: ReactNode
    tone?: Tone
    className?: string
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
                tones[tone],
                className
            )}
        >
            {children}
        </span>
    )
}
