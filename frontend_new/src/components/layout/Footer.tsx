import { Link } from 'react-router-dom'

const NAV_BUYERS = [
    { label: 'Каталог',         to: '/catalog' },
    { label: 'Новинки',         to: '/catalog?is_new=true' },
    { label: 'Акции',           to: '/catalog?is_on_sale=true' },
    { label: 'Популярное',      to: '/catalog?is_popular=true' },
    { label: 'Подарочные наборы', to: '/catalog/podarki' },
]

const NAV_BUSINESS = [
    { label: 'Оптовые условия',    to: '/catalog' },
    { label: 'Корпоративные наборы', to: '/catalog/podarki' },
    { label: 'Доставка по городу', to: '/catalog' },
    { label: 'Счета и документы',  to: '/catalog' },
]

export default function Footer() {
    return (
        <footer style={{ background: '#180d07' }}>
            <div className='mx-auto max-w-7xl px-4 pt-14 pb-8 md:px-6'>
                <div className='grid gap-10 sm:grid-cols-2 md:grid-cols-4'>

                    {/* Brand */}
                    <div className='sm:col-span-2 md:col-span-1'>
                        <Link to='/' className='inline-flex items-center gap-2.5'>
                            <span
                                className='inline-flex h-9 w-9 items-center justify-center rounded-xl text-[15px] font-black text-white'
                                style={{ background: 'linear-gradient(135deg, #c2410c, #ea580c)' }}
                            >
                                B
                            </span>
                            <div className='leading-none'>
                                <div className='text-[15px] font-black tracking-tight text-white'>BATINA</div>
                                <div className='text-[9px] font-bold uppercase tracking-[0.18em]' style={{ color: '#fb923c' }}>MARKET</div>
                            </div>
                        </Link>

                        <p className='mt-4 max-w-xs text-sm leading-relaxed' style={{ color: 'rgba(255,255,255,0.45)' }}>
                            Сухофрукты, орехи, специи, соусы и сладости — свежий ассортимент каждый день. Прямые поставки из Средней Азии.
                        </p>

                        <div className='mt-5 space-y-2.5'>
                            <a
                                href='tel:+77770403772'
                                className='flex items-center gap-2.5 text-sm font-semibold text-white transition-colors hover:text-brand-400'
                            >
                                <span
                                    className='flex h-8 w-8 items-center justify-center rounded-lg'
                                    style={{ background: 'rgba(255,255,255,0.07)' }}
                                >
                                    📞
                                </span>
                                +7 777 040 3772
                            </a>
                            <div className='flex items-center gap-2.5 text-sm' style={{ color: 'rgba(255,255,255,0.4)' }}>
                                <span className='flex h-8 w-8 items-center justify-center rounded-lg' style={{ background: 'rgba(255,255,255,0.07)' }}>
                                    🕐
                                </span>
                                Пн–Вс, 9:00–21:00
                            </div>
                        </div>

                        {/* Social */}
                        <div className='mt-5 flex gap-2'>
                            <a
                                href='https://wa.me/77770403772'
                                target='_blank'
                                rel='noopener noreferrer'
                                className='flex h-9 w-9 items-center justify-center rounded-xl transition-all hover:scale-110'
                                style={{ background: '#25d366' }}
                                aria-label='WhatsApp'
                            >
                                <svg width='16' height='16' viewBox='0 0 24 24' fill='white'>
                                    <path d='M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z'/>
                                </svg>
                            </a>
                            <a
                                href='https://t.me/batinamarket'
                                target='_blank'
                                rel='noopener noreferrer'
                                className='flex h-9 w-9 items-center justify-center rounded-xl transition-all hover:scale-110'
                                style={{ background: '#229ED9' }}
                                aria-label='Telegram'
                            >
                                <svg width='16' height='16' viewBox='0 0 24 24' fill='white'>
                                    <path d='M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.96 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z'/>
                                </svg>
                            </a>
                        </div>
                    </div>

                    {/* Покупателям */}
                    <div>
                        <h4 className='mb-4 text-[11px] font-bold uppercase tracking-widest' style={{ color: 'rgba(255,255,255,0.3)' }}>
                            Покупателям
                        </h4>
                        <ul className='space-y-2.5'>
                            {NAV_BUYERS.map(l => (
                                <li key={l.label}>
                                    <Link
                                        to={l.to}
                                        className='text-sm transition-colors hover:text-white'
                                        style={{ color: 'rgba(255,255,255,0.5)' }}
                                    >
                                        {l.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Для бизнеса */}
                    <div>
                        <h4 className='mb-4 text-[11px] font-bold uppercase tracking-widest' style={{ color: 'rgba(255,255,255,0.3)' }}>
                            Для бизнеса
                        </h4>
                        <ul className='space-y-2.5'>
                            {NAV_BUSINESS.map(l => (
                                <li key={l.label}>
                                    <Link
                                        to={l.to}
                                        className='text-sm transition-colors hover:text-white'
                                        style={{ color: 'rgba(255,255,255,0.5)' }}
                                    >
                                        {l.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Оптом */}
                    <div>
                        <h4 className='mb-4 text-[11px] font-bold uppercase tracking-widest' style={{ color: 'rgba(255,255,255,0.3)' }}>
                            Заказать оптом
                        </h4>
                        <p className='text-sm leading-relaxed' style={{ color: 'rgba(255,255,255,0.45)' }}>
                            Специальные условия для кафе, ресторанов и магазинов. Гибкие цены, счета, документы.
                        </p>
                        <div className='mt-5 space-y-2'>
                            <a
                                href='https://wa.me/77770403772'
                                target='_blank'
                                rel='noopener noreferrer'
                                className='inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-white transition-all hover:scale-[1.02] active:scale-95'
                                style={{ background: '#25d366' }}
                            >
                                <svg width='15' height='15' viewBox='0 0 24 24' fill='white'><path d='M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z'/></svg>
                                Написать в WhatsApp
                            </a>
                            <a
                                href='tel:+77770403772'
                                className='inline-flex w-full items-center justify-center rounded-xl py-2.5 text-sm font-bold transition-all hover:bg-white/10 active:scale-95'
                                style={{ border: '1px solid rgba(255,255,255,0.14)', color: 'rgba(255,255,255,0.7)' }}
                            >
                                Позвонить
                            </a>
                        </div>
                    </div>
                </div>

                {/* Bottom */}
                <div
                    className='mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-6'
                    style={{ borderColor: 'rgba(255,255,255,0.07)' }}
                >
                    <p className='text-xs' style={{ color: 'rgba(255,255,255,0.25)' }}>
                        © {new Date().getFullYear()} BATINA MARKET. Все права защищены.
                    </p>
                    <p className='text-xs' style={{ color: 'rgba(255,255,255,0.18)' }}>
                        Сделано с ❤️ в Казахстане
                    </p>
                </div>
            </div>
        </footer>
    )
}
