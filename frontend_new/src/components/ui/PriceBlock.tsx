import { formatPrice } from '../../lib/format'

interface Props {
    retail: number
    wholesale?: number | null
    wholesaleMinQty?: number | null
    oldPrice?: number | null
    unitLabel?: string
    size?: 'sm' | 'md' | 'lg'
}

export default function PriceBlock({
    retail,
    wholesale,
    wholesaleMinQty,
    oldPrice,
    unitLabel,
    size = 'md',
}: Props) {
    const hasSale = !!oldPrice && oldPrice > retail
    const hasWholesale = wholesale != null && wholesale > 0

    const retailTextSize =
        size === 'lg' ? { fontSize: 28, lineHeight: 1 }
        : size === 'md' ? { fontSize: 20, lineHeight: 1 }
        : { fontSize: 16, lineHeight: 1 }

    return (
        <div className='flex flex-col gap-2'>
            {/* ── Retail price ───────────────────────────────────────── */}
            <div className='flex items-center gap-2 flex-wrap'>
                <div className='flex items-baseline gap-1.5'>
                    <span
                        className='font-black tabular-nums'
                        style={{ ...retailTextSize, color: hasSale ? '#c2410c' : '#180d07' }}
                    >
                        {formatPrice(retail)}
                    </span>
                    {unitLabel && (
                        <span
                            className='font-semibold'
                            style={{ fontSize: size === 'lg' ? 13 : 11, color: '#8c6e55' }}
                        >
                            / {unitLabel}
                        </span>
                    )}
                </div>

                {hasSale && (
                    <div className='flex items-center gap-1.5'>
                        <span
                            className='font-medium tabular-nums line-through'
                            style={{ fontSize: size === 'lg' ? 16 : 13, color: '#b09278' }}
                        >
                            {formatPrice(oldPrice!)}
                        </span>
                        {oldPrice && (
                            <span
                                className='rounded-lg px-1.5 py-0.5 text-[11px] font-black text-white'
                                style={{ background: '#dc2626' }}
                            >
                                -{Math.round((1 - retail / oldPrice) * 100)}%
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* ── Wholesale price ────────────────────────────────────── */}
            {hasWholesale && (
                <div
                    className='flex items-center gap-2 rounded-xl px-3 py-2'
                    style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}
                >
                    <div
                        className='flex h-5 w-5 shrink-0 items-center justify-center rounded-md'
                        style={{ background: '#dcfce7' }}
                    >
                        <svg width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='#15803d' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'>
                            <path d='M16.5 9.4L7.55 4.24'/><path d='M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z'/><polyline points='3.27 6.96 12 12.01 20.73 6.96'/><line x1='12' y1='22.08' x2='12' y2='12'/>
                        </svg>
                    </div>
                    <div>
                        <span className='text-xs font-semibold' style={{ color: '#166534' }}>
                            Опт{wholesaleMinQty ? ` (от ${wholesaleMinQty} шт)` : ''}:{' '}
                        </span>
                        <span
                            className='font-black tabular-nums'
                            style={{ fontSize: size === 'lg' ? 17 : 14, color: '#15803d' }}
                        >
                            {formatPrice(wholesale!)}
                        </span>
                        {unitLabel && (
                            <span className='ml-0.5 text-[11px] font-medium' style={{ color: '#4ade80' }}>
                                /{unitLabel}
                            </span>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
