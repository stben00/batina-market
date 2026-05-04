import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiSearch, FiShoppingCart } from '../../lib/icons'
import { useCart } from '../../contexts/CartContext'
import { formatPrice } from '../../lib/format'

const TICKER_ITEMS = [
    '🚚 Бесплатная доставка от 5 000 ₸',
    '🌿 100% натуральный состав',
    '📦 Опт от 10 кг — специальная цена',
    '⭐ Прямые поставки из Средней Азии',
    '🔄 Свежий завоз каждую неделю',
    '🤝 Работаем с бизнесом',
]

export default function Header() {
    const { totalCount, totalPrice, open } = useCart()
    const [q, setQ] = useState('')
    const navigate = useNavigate()

    const submit = (e: React.FormEvent) => {
        e.preventDefault()
        navigate(q.trim() ? `/catalog?q=${encodeURIComponent(q.trim())}` : '/catalog')
    }

    return (
        <header className='sticky top-0 z-40'>
            {/* ── Announcement ticker ───────────────────────────────── */}
            <div className='overflow-hidden' style={{ background: '#180d07', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div className='mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 md:px-6'>
                    <div className='flex-1 overflow-hidden'>
                        <div className='ticker-track whitespace-nowrap'>
                            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((t, i) => (
                                <span key={i} className='mr-10 text-[11px] font-semibold' style={{ color: 'rgba(253,211,77,0.85)' }}>
                                    {t}
                                </span>
                            ))}
                        </div>
                    </div>
                    <a
                        href='tel:+77770403772'
                        className='ml-4 shrink-0 text-[11px] font-bold transition-colors hover:text-white'
                        style={{ color: 'rgba(253,211,77,0.9)' }}
                    >
                        +7 777 040 3772
                    </a>
                </div>
            </div>

            {/* ── Main nav ──────────────────────────────────────────── */}
            <div
                className='border-b bg-white/95 backdrop-blur-md'
                style={{ borderColor: 'rgba(230,93,13,0.12)', boxShadow: '0 1px 0 rgba(44,20,8,0.06)' }}
            >
                <div className='mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 md:px-6'>
                    {/* Logo */}
                    <Link to='/' className='flex shrink-0 items-center gap-2.5'>
                        <span
                            className='inline-flex h-9 w-9 items-center justify-center rounded-xl text-[15px] font-black text-white'
                            style={{ background: 'linear-gradient(135deg, #c2410c, #ea580c)' }}
                        >
                            B
                        </span>
                        <div className='leading-none'>
                            <div className='text-[15px] font-black tracking-tight' style={{ color: '#180d07' }}>BATINA</div>
                            <div className='text-[9px] font-bold uppercase tracking-[0.18em]' style={{ color: '#c2410c' }}>MARKET</div>
                        </div>
                    </Link>

                    {/* Search */}
                    <form onSubmit={submit} className='relative hidden flex-1 md:block'>
                        <FiSearch className='pointer-events-none absolute left-4 top-1/2 -translate-y-1/2' size={16} style={{ color: '#b09278' }} />
                        <input
                            value={q}
                            onChange={e => setQ(e.target.value)}
                            placeholder='Найти: финики, миндаль, паприка, соус...'
                            className='h-11 w-full rounded-xl border pl-11 pr-4 text-sm outline-none transition-all'
                            style={{ background: '#faf7f2', borderColor: '#e6d9cc', color: '#2e1e12' }}
                            onFocus={e => {
                                e.currentTarget.style.borderColor = '#ea580c'
                                e.currentTarget.style.background = '#fff'
                                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(230,93,13,0.12)'
                            }}
                            onBlur={e => {
                                e.currentTarget.style.borderColor = '#e6d9cc'
                                e.currentTarget.style.background = '#faf7f2'
                                e.currentTarget.style.boxShadow = 'none'
                            }}
                        />
                    </form>

                    <div className='flex items-center gap-2'>
                        {/* WhatsApp link desktop */}
                        <a
                            href='https://wa.me/77770403772'
                            target='_blank'
                            rel='noopener noreferrer'
                            className='hidden items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all hover:scale-105 lg:flex'
                            style={{ background: '#f0fdf4', color: '#15803d' }}
                        >
                            <svg width='15' height='15' viewBox='0 0 24 24' fill='currentColor'>
                                <path d='M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z'/>
                            </svg>
                            WhatsApp
                        </a>

                        {/* Cart */}
                        <button
                            type='button'
                            onClick={open}
                            className='inline-flex h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-bold text-white transition-all hover:scale-[1.02] active:scale-95'
                            style={{ background: 'linear-gradient(135deg, #c2410c, #ea580c)' }}
                        >
                            <FiShoppingCart size={17} />
                            <span className='hidden sm:inline'>Корзина</span>
                            {totalCount > 0 && (
                                <span className='rounded-lg bg-white/20 px-2 py-0.5 text-xs font-bold'>
                                    {totalCount} · {formatPrice(totalPrice)}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                {/* Mobile search */}
                <form onSubmit={submit} className='mx-auto max-w-7xl px-4 pb-3 md:hidden'>
                    <div className='relative'>
                        <FiSearch className='pointer-events-none absolute left-4 top-1/2 -translate-y-1/2' size={16} style={{ color: '#b09278' }} />
                        <input
                            value={q}
                            onChange={e => setQ(e.target.value)}
                            placeholder='Поиск по товарам...'
                            className='h-11 w-full rounded-xl border pl-11 pr-4 text-sm outline-none'
                            style={{ background: '#faf7f2', borderColor: '#e6d9cc', color: '#2e1e12' }}
                        />
                    </div>
                </form>
            </div>
        </header>
    )
}
