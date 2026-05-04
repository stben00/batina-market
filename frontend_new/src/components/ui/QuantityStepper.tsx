import { cn } from '../../lib/format'

interface Props {
    value: number
    onIncrement: () => void
    onDecrement: () => void
    min?: number
    size?: 'sm' | 'md'
    className?: string
}

export default function QuantityStepper({
    value,
    onIncrement,
    onDecrement,
    min = 1,
    size = 'md',
    className
}: Props) {
    const h = size === 'sm' ? 'h-9' : 'h-10'
    const btn =
        'flex items-center justify-center w-9 text-ink-700 hover:bg-ink-100 active:bg-ink-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors'
    return (
        <div
            className={cn(
                'inline-flex items-stretch rounded-full border border-ink-200 bg-white overflow-hidden select-none',
                h,
                className
            )}
        >
            <button
                type='button'
                onClick={onDecrement}
                disabled={value <= min}
                className={btn}
                aria-label='Уменьшить количество'
            >
                −
            </button>
            <div className='flex items-center justify-center min-w-10 px-2 font-semibold tabular-nums'>
                {value}
            </div>
            <button
                type='button'
                onClick={onIncrement}
                className={btn}
                aria-label='Увеличить количество'
            >
                +
            </button>
        </div>
    )
}
