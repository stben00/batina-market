import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Banner, ProductListItem } from '../types/catalog'
import { fetchBanners, fetchProducts } from '../api/catalog'
import useCategories from '../hooks/useCategories'
import ProductCard from '../components/catalog/ProductCard'
import { DEMO_POPULAR, DEMO_GIFT_PRODUCTS, CATEGORY_GRADIENTS, DEFAULT_GRADIENT } from '../data/demoProducts'
import { mediaUrl } from '../lib/mediaUrl'

/* ─────────────────────── tiny SVG icons ─────────────────────────────────── */

const IconLeaf = () => (
    <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
        <path d='M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z'/>
        <path d='M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12'/>
    </svg>
)
const IconTruck = () => (
    <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
        <rect x='1' y='3' width='15' height='13' rx='1'/><polygon points='16 8 20 8 23 11 23 16 16 16 16 8'/>
        <circle cx='5.5' cy='18.5' r='2.5'/><circle cx='18.5' cy='18.5' r='2.5'/>
    </svg>
)
const IconPackage = () => (
    <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
        <path d='M16.5 9.4L7.55 4.24'/><path d='M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z'/>
        <polyline points='3.27 6.96 12 12.01 20.73 6.96'/><line x1='12' y1='22.08' x2='12' y2='12'/>
    </svg>
)
const IconStar = () => (
    <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
        <polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2'/>
    </svg>
)
const IconShield = () => (
    <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
        <path d='M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'/>
    </svg>
)
const IconCheck = () => (
    <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'>
        <polyline points='20 6 9 17 4 12'/>
    </svg>
)
const IconStar5 = ({ filled }: { filled: boolean }) => (
    <svg width='14' height='14' viewBox='0 0 24 24' fill={filled ? '#f59e0b' : 'none'} stroke='#f59e0b' strokeWidth='1.5'>
        <polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2'/>
    </svg>
)

/* ─────────────────────── data ───────────────────────────────────────────── */

const CATEGORY_ICONS: Record<string, string> = {
    sousy: '🫙', sauces: '🫙', specii: '🌶️', spices: '🌶️', pryanosti: '🌶️',
    sukhofrukty: '🍇', 'dried-fruits': '🍇', sukhofrukt: '🍇',
    orekhi: '🥜', nuts: '🥜', sladosti: '🍬', sweets: '🍬',
    bakalea: '🌾', bakaleya: '🌾', grocery: '🌾',
    podarki: '🎁', 'gift-sets': '🎁', nabory: '🎁',
}

const MARQUEE = [
    '🌶️ Специи', '🥜 Орехи', '🍇 Сухофрукты', '🫙 Соусы',
    '🍬 Сладости', '🌾 Бакалея', '🎁 Наборы', '🔥 Скидки',
    '📦 Опт', '⭐ Хиты', '🌿 Натуральное',
]

const REVIEWS = [
    { name: 'Айгерим М.', city: 'Алматы', rating: 5, text: 'Заказываю курагу и миндаль уже полгода. Качество стабильное, всегда свежее. Очень рада, что нашла этот магазин — теперь без BATINA не обходится ни одна неделя.' },
    { name: 'Бекзат Р.', city: 'Алматы', rating: 5, text: 'Взял оптом финики и изюм для своей кондитерской. Менеджер всё помог оформить, привезли быстро. Качество выше, чем на рынке, а цена честная.' },
    { name: 'Наталья С.', city: 'Алматы', rating: 5, text: 'Подарочный набор со специями произвёл настоящий фурор! Красивая упаковка, вкуснейшее содержимое. Коллеги просили где купила — всем дала ссылку.' },
    { name: 'Тимур А.', city: 'Нур-Султан', rating: 4, text: 'Кешью и фундук — лучшие из всех, что я пробовал здесь. Хрустящие, не горчат. Единственное пожелание — чуть больше вкусов к орехам. В целом — рекомендую.' },
]

const WHY_POINTS = [
    { icon: <IconLeaf />, title: 'Натуральный состав', desc: 'Без консервантов, усилителей вкуса и ГМО.' },
    { icon: <IconTruck />, title: 'Прямые поставки', desc: 'Работаем напрямую с фермерами Средней Азии.' },
    { icon: <IconShield />, title: 'Контроль качества', desc: 'Каждая партия проходит проверку перед фасовкой.' },
    { icon: <IconPackage />, title: 'Честный вес', desc: 'Фасуем сами — точно, без недовеса.' },
    { icon: <IconStar />,   title: '10 лет опыта', desc: 'Стабильный ассортимент и проверенные поставщики.' },
    { icon: <IconLeaf />,   title: 'Свежий завоз', desc: 'Ассортимент обновляется каждую неделю.' },
]

/* ─────────────────────── component ─────────────────────────────────────── */

export default function HomePage() {
    const { categories } = useCategories()
    const [banners, setBanners] = useState<Banner[]>([])
    const [popular, setPopular] = useState<ProductListItem[]>([])
    const [sale, setSale] = useState<ProductListItem[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let m = true
        Promise.all([
            fetchBanners().catch(() => []),
            fetchProducts({ is_popular: true, limit: 8 }).catch(() => []),
            fetchProducts({ is_on_sale: true, limit: 4 }).catch(() => []),
        ]).then(([b, p, s]) => {
            if (!m) return
            setBanners(b); setPopular(p); setSale(s)
            setLoading(false)
        })
        return () => { m = false }
    }, [])

    const displayPopular = popular.length > 0 ? popular : DEMO_POPULAR
    const displaySale = sale.filter(p => p.is_on_sale)

    return (
        <div>

            {/* ══════════════════════════════════════════════════════════
                HERO
            ══════════════════════════════════════════════════════════ */}
            <section
                className='relative overflow-hidden fade-up'
                style={{
                    background: 'linear-gradient(150deg, #0e0600 0%, #1c0d02 35%, #140900 70%, #0a0400 100%)',
                    minHeight: 580,
                }}
            >
                {/* ambient glow */}
                <div className='pointer-events-none absolute inset-0' aria-hidden>
                    <div style={{ position:'absolute', top:'-120px', right:'-60px', width:600, height:600, borderRadius:'50%', background:'radial-gradient(circle, rgba(234,88,12,0.18) 0%, transparent 65%)' }} />
                    <div style={{ position:'absolute', bottom:'-80px', left:'30%', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle, rgba(217,119,6,0.12) 0%, transparent 65%)' }} />
                </div>

                {/* dot grid */}
                <div
                    className='pointer-events-none absolute inset-0 opacity-[0.035]'
                    style={{ backgroundImage:'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize:'28px 28px' }}
                    aria-hidden
                />

                <div className='relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:px-8 md:py-24 lg:py-28'>
                    {/* Text */}
                    <div>
                        <div
                            className='fade-up mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest'
                            style={{ background:'rgba(234,88,12,0.16)', color:'#fb923c', border:'1px solid rgba(234,88,12,0.28)' }}
                        >
                            <span className='pulse-dot inline-block h-1.5 w-1.5 rounded-full' style={{ background:'#f97316' }} />
                            Свежий завоз каждую неделю
                        </div>

                        <h1
                            className='fade-up fade-up-d1 max-w-lg font-black leading-[1.03] tracking-tight text-white'
                            style={{ fontSize:'clamp(38px, 5.5vw, 72px)' }}
                        >
                            Восточный<br />
                            <span style={{ color:'#fbbf24' }}>базар</span>{' '}
                            у вас<br />
                            <span style={{ color:'#fb923c' }}>дома</span>
                        </h1>

                        <p
                            className='fade-up fade-up-d2 mt-5 max-w-md leading-relaxed'
                            style={{ fontSize:16, color:'rgba(255,255,255,0.58)' }}
                        >
                            Сухофрукты, орехи, специи и соусы — прямые поставки
                            из Средней Азии. Розница и опт по одному заказу.
                        </p>

                        <div className='fade-up fade-up-d3 mt-8 flex flex-wrap gap-3'>
                            <Link
                                to='/catalog'
                                className='inline-flex h-13 items-center rounded-xl px-7 text-[15px] font-black text-white shadow-2xl transition-all hover:scale-[1.03] active:scale-95'
                                style={{ height:52, background:'linear-gradient(135deg, #b45309 0%, #c2410c 45%, #ea580c 100%)' }}
                            >
                                Смотреть каталог →
                            </Link>
                            <a
                                href='https://wa.me/77770403772'
                                target='_blank'
                                rel='noopener noreferrer'
                                className='inline-flex h-13 items-center gap-2.5 rounded-xl px-7 text-[15px] font-bold text-white transition-all hover:bg-white/10 active:scale-95'
                                style={{ height:52, border:'1.5px solid rgba(255,255,255,0.16)' }}
                            >
                                <svg width='18' height='18' viewBox='0 0 24 24' fill='#4ade80'><path d='M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z'/></svg>
                                Заказать оптом
                            </a>
                        </div>

                        {/* Stats */}
                        <div className='mt-10 flex flex-wrap gap-8 border-t pt-8' style={{ borderColor:'rgba(255,255,255,0.08)' }}>
                            {[['500+','товаров'],['10 лет','опыта'],['Опт','от 10 кг'],['9–21','работаем']].map(([n,l]) => (
                                <div key={n}>
                                    <div className='text-xl font-black text-white'>{n}</div>
                                    <div className='mt-0.5 text-[11px] font-semibold uppercase tracking-wider' style={{ color:'rgba(255,255,255,0.32)' }}>{l}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Visual panel — category tiles */}
                    <div className='hidden md:grid grid-cols-2 gap-3'>
                        {(['orekhi','sukhofrukty','specii','sousy'] as const).map((slug, i) => {
                            const g = CATEGORY_GRADIENTS[slug] ?? DEFAULT_GRADIENT
                            const icons: Record<string, string> = { orekhi:'🥜', sukhofrukty:'🍇', specii:'🌶️', sousy:'🫙' }
                            const names: Record<string, string> = { orekhi:'Орехи', sukhofrukty:'Сухофрукты', specii:'Специи', sousy:'Соусы' }
                            return (
                                <Link
                                    key={slug}
                                    to={`/catalog/${slug}`}
                                    className='group flex flex-col justify-between overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:scale-[1.03] hover:shadow-xl'
                                    style={{ background: g.bg, aspectRatio:'1/1' }}
                                >
                                    <span className='text-5xl'>{icons[slug]}</span>
                                    <div>
                                        <div className='text-lg font-black' style={{ color: g.accent }}>{names[slug]}</div>
                                        <div className='mt-1 flex items-center gap-1 text-xs font-semibold opacity-50 group-hover:opacity-80 transition-opacity' style={{ color: g.accent }}>
                                            Смотреть <span>→</span>
                                        </div>
                                    </div>
                                </Link>
                            )
                        })}
                    </div>
                </div>
            </section>

            {/* ── Marquee strip ───────────────────────────────────────── */}
            <div
                className='overflow-hidden border-y py-3'
                style={{ background:'#110600', borderColor:'rgba(234,88,12,0.18)' }}
            >
                <div className='ticker-track whitespace-nowrap'>
                    {[...MARQUEE, ...MARQUEE, ...MARQUEE].map((item, i) => (
                        <span key={i} className='mr-10 text-[13px] font-bold' style={{ color:'#fb923c' }}>
                            {item}
                        </span>
                    ))}
                </div>
            </div>

            {/* ══════════════════════════════════════════════════════════
                MAIN CONTENT
            ══════════════════════════════════════════════════════════ */}
            <div className='mx-auto max-w-7xl space-y-20 px-4 py-14 md:px-8 md:py-16'>

                {/* ── 4 perks ─────────────────────────────────────────── */}
                <section className='grid grid-cols-2 gap-4 md:grid-cols-4'>
                    {[
                        { icon:<IconLeaf />,    c:'#15803d', bg:'#f0fdf4', title:'Натуральный состав', desc:'Без консервантов' },
                        { icon:<IconTruck />,   c:'#c2410c', bg:'#fff7ed', title:'Доставка по городу', desc:'Быстро и в срок' },
                        { icon:<IconPackage />, c:'#7c3aed', bg:'#faf5ff', title:'Опт от 10 кг',       desc:'Специальные цены' },
                        { icon:<IconShield />,  c:'#b45309', bg:'#fffbeb', title:'Гарантия качества', desc:'Проверяем каждую партию' },
                    ].map(p => (
                        <div
                            key={p.title}
                            className='flex items-start gap-3.5 rounded-2xl bg-white p-5 transition-all hover:-translate-y-1'
                            style={{ boxShadow:'var(--shadow-sm)' }}
                        >
                            <span
                                className='flex h-11 w-11 shrink-0 items-center justify-center rounded-xl'
                                style={{ background: p.bg, color: p.c }}
                            >
                                {p.icon}
                            </span>
                            <div>
                                <div className='text-sm font-bold' style={{ color:'#180d07' }}>{p.title}</div>
                                <div className='mt-0.5 text-xs leading-snug' style={{ color:'#8c6e55' }}>{p.desc}</div>
                            </div>
                        </div>
                    ))}
                </section>

                {/* ── Categories ──────────────────────────────────────── */}
                {categories.length > 0 && (
                    <section>
                        <div className='mb-7 flex items-end justify-between'>
                            <div>
                                <p className='mb-1 text-xs font-bold uppercase tracking-widest' style={{ color:'#c2410c' }}>Весь ассортимент</p>
                                <h2 className='text-3xl font-black md:text-4xl' style={{ color:'#180d07' }}>Категории</h2>
                            </div>
                            <Link to='/catalog' className='text-sm font-bold transition-colors hover:text-brand-700' style={{ color:'#c2410c' }}>
                                Все товары →
                            </Link>
                        </div>

                        <div className='-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-6 xl:grid-cols-7'>
                            {categories.slice(0,7).map(cat => {
                                const icon = cat.icon || CATEGORY_ICONS[cat.slug] || '🌿'
                                const g = CATEGORY_GRADIENTS[cat.slug] ?? DEFAULT_GRADIENT
                                return (
                                    <Link
                                        key={cat.id}
                                        to={`/catalog/${cat.slug}`}
                                        className='group relative flex shrink-0 flex-col justify-between overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:scale-[1.04] hover:shadow-xl'
                                        style={{ background: g.bg, width:150, height:160, minWidth:150 }}
                                    >
                                        <span className='text-4xl'>{icon}</span>
                                        <div>
                                            <div className='text-sm font-black leading-tight' style={{ color: g.accent }}>
                                                {cat.title}
                                            </div>
                                            <div className='mt-0.5 text-[11px] font-semibold opacity-50 group-hover:opacity-80 transition-opacity' style={{ color: g.accent }}>
                                                Смотреть →
                                            </div>
                                        </div>
                                    </Link>
                                )
                            })}
                            <Link
                                to='/catalog'
                                className='group flex shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed transition-all duration-200 hover:border-brand-400 hover:bg-cream-100'
                                style={{ borderColor:'#d0baa8', background:'#fdfaf5', width:150, height:160, minWidth:150 }}
                            >
                                <div className='flex h-12 w-12 items-center justify-center rounded-xl text-2xl transition-transform group-hover:scale-110' style={{ background:'#faf4e8' }}>
                                    🗂️
                                </div>
                                <div className='text-center'>
                                    <div className='text-sm font-black' style={{ color:'#4f3829' }}>Все</div>
                                    <div className='text-xs' style={{ color:'#8c6e55' }}>категории</div>
                                </div>
                            </Link>
                        </div>
                    </section>
                )}

                {/* ── Popular products ────────────────────────────────── */}
                <section>
                    <div className='mb-7 flex items-end justify-between'>
                        <div>
                            <p className='mb-1 text-xs font-bold uppercase tracking-widest' style={{ color:'#c2410c' }}>Хиты продаж</p>
                            <h2 className='text-3xl font-black md:text-4xl' style={{ color:'#180d07' }}>Популярные товары</h2>
                        </div>
                        <Link to='/catalog?is_popular=true' className='text-sm font-bold hover:text-brand-700' style={{ color:'#c2410c' }}>
                            Все →
                        </Link>
                    </div>
                    {loading ? (
                        <div className='grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4'>
                            {Array.from({ length: 8 }).map((_, i) => (
                                <div key={i} className='overflow-hidden rounded-2xl bg-white' style={{ boxShadow:'var(--shadow-sm)' }}>
                                    <div className='aspect-square animate-pulse' style={{ background:'#f3ede6' }} />
                                    <div className='space-y-2 p-4'>
                                        <div className='h-2.5 w-16 animate-pulse rounded' style={{ background:'#f3ede6' }} />
                                        <div className='h-3 w-full animate-pulse rounded' style={{ background:'#f3ede6' }} />
                                        <div className='h-3 w-3/4 animate-pulse rounded' style={{ background:'#f3ede6' }} />
                                        <div className='h-4 w-1/2 animate-pulse rounded' style={{ background:'#f3ede6' }} />
                                        <div className='h-9 w-full animate-pulse rounded-xl' style={{ background:'#f3ede6' }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className='grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4'>
                            {displayPopular.map(p => <ProductCard key={p.id} product={p} />)}
                        </div>
                    )}
                </section>

                {/* ── Banners ─────────────────────────────────────────── */}
                {banners.length > 0 && (
                    <section className='grid gap-4 md:grid-cols-3'>
                        {banners.slice(0,3).map((b, i) => (
                            <a
                                key={b.id}
                                href={b.link || '#'}
                                className={`group relative overflow-hidden rounded-2xl ${i===0 && banners.length>=3 ? 'md:col-span-2' : ''}`}
                                style={{ background:'#1c1008' }}
                            >
                                <div className={`relative ${i===0 && banners.length>=3 ? 'aspect-[16/7]' : 'aspect-[4/3]'}`}>
                                    {b.image
                                        ? <img src={mediaUrl(b.image)} alt={b.title} className='absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105' />
                                        : <div className='absolute inset-0' style={{ background:'linear-gradient(135deg, #2e1400, #1a0800)' }} />
                                    }
                                    <div className='absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent' />
                                    <div className='absolute inset-x-0 bottom-0 p-5 text-white'>
                                        <div className='text-base font-bold'>{b.title}</div>
                                        {b.subtitle && <div className='mt-0.5 text-sm opacity-70'>{b.subtitle}</div>}
                                    </div>
                                </div>
                            </a>
                        ))}
                    </section>
                )}

                {/* ── Why BATINA ──────────────────────────────────────── */}
                <section className='grid gap-6 lg:grid-cols-2 lg:items-start'>
                    {/* Left: heading + big stat */}
                    <div>
                        <p className='mb-2 text-xs font-bold uppercase tracking-widest' style={{ color:'#c2410c' }}>Наши преимущества</p>
                        <h2 className='text-3xl font-black leading-tight md:text-4xl' style={{ color:'#180d07' }}>
                            Почему выбирают<br /><span style={{ color:'#c2410c' }}>BATINA</span>
                        </h2>
                        <p className='mt-4 max-w-sm text-sm leading-relaxed' style={{ color:'#6d5040' }}>
                            Более 10 лет мы поставляем натуральные продукты из Средней Азии.
                            Нас выбирают за честность, свежесть и качество.
                        </p>

                        {/* big numbers */}
                        <div className='mt-8 grid grid-cols-3 gap-4'>
                            {[['500+','товаров'],['10','лет'],['5 000+','клиентов']].map(([n,l]) => (
                                <div key={n} className='rounded-2xl p-4' style={{ background:'#faf4e8', border:'1px solid #e8d0aa' }}>
                                    <div className='text-2xl font-black' style={{ color:'#c2410c' }}>{n}</div>
                                    <div className='mt-0.5 text-xs font-semibold' style={{ color:'#8c6e55' }}>{l}</div>
                                </div>
                            ))}
                        </div>

                        <div className='mt-8 flex flex-wrap gap-3'>
                            <Link
                                to='/catalog'
                                className='inline-flex h-11 items-center rounded-xl px-6 text-sm font-black text-white shadow-lg transition-all hover:scale-[1.02] active:scale-95'
                                style={{ background:'linear-gradient(135deg, #c2410c, #ea580c)' }}
                            >
                                В каталог →
                            </Link>
                            <a
                                href='tel:+77770403772'
                                className='inline-flex h-11 items-center gap-2 rounded-xl border px-6 text-sm font-bold transition-all hover:bg-cream-100'
                                style={{ borderColor:'#d0baa8', color:'#4f3829' }}
                            >
                                Позвонить
                            </a>
                        </div>
                    </div>

                    {/* Right: 6 cards */}
                    <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
                        {WHY_POINTS.map(({ icon, title, desc }) => (
                            <div
                                key={title}
                                className='flex gap-3.5 rounded-2xl bg-white p-4 transition-all hover:-translate-y-0.5'
                                style={{ boxShadow:'var(--shadow-sm)', border:'1px solid #f3ede6' }}
                            >
                                <div
                                    className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl'
                                    style={{ background:'#fff7ed', color:'#c2410c' }}
                                >
                                    {icon}
                                </div>
                                <div>
                                    <div className='text-sm font-bold' style={{ color:'#180d07' }}>{title}</div>
                                    <div className='mt-0.5 text-xs leading-relaxed' style={{ color:'#8c6e55' }}>{desc}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── Gift sets ───────────────────────────────────────── */}
                <section>
                    <div
                        className='relative overflow-hidden rounded-3xl'
                        style={{ background:'linear-gradient(135deg, #1c0d00 0%, #2a1200 50%, #150900 100%)' }}
                    >
                        {/* Glow */}
                        <div className='pointer-events-none absolute right-0 top-0 h-72 w-72 opacity-25' style={{ background:'radial-gradient(circle at 100% 0%, #f59e0b, transparent 60%)' }} aria-hidden />

                        <div className='relative px-8 py-12 md:px-14 md:py-14'>
                            <div className='mb-8 flex items-end justify-between'>
                                <div>
                                    <span
                                        className='mb-3 inline-block rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-widest'
                                        style={{ background:'rgba(251,191,36,0.14)', color:'#fbbf24', border:'1px solid rgba(251,191,36,0.22)' }}
                                    >
                                        🎁 Подарочные наборы
                                    </span>
                                    <h2 className='text-3xl font-black text-white md:text-4xl'>
                                        Подарить вкусно —<br />
                                        <span style={{ color:'#fbbf24' }}>легко</span>
                                    </h2>
                                    <p className='mt-3 max-w-md text-sm leading-relaxed' style={{ color:'rgba(255,255,255,0.55)' }}>
                                        Готовые наборы в красивой упаковке — для семьи, коллег или деловых партнёров.
                                    </p>
                                </div>
                                <Link
                                    to='/catalog/podarki'
                                    className='hidden shrink-0 items-center rounded-xl px-5 py-2.5 text-sm font-bold transition-all hover:scale-105 md:inline-flex'
                                    style={{ background:'rgba(251,191,36,0.14)', color:'#fbbf24', border:'1px solid rgba(251,191,36,0.22)' }}
                                >
                                    Все наборы →
                                </Link>
                            </div>

                            <div className='grid gap-4 sm:grid-cols-3'>
                                {DEMO_GIFT_PRODUCTS.map(p => {
                                    const g = CATEGORY_GRADIENTS['podarki']!
                                    return (
                                        <Link
                                            key={p.id}
                                            to={`/p/${p.slug}`}
                                            className='group flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl'
                                            style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)' }}
                                        >
                                            <div className='flex items-center justify-center' style={{ aspectRatio:'4/3', background: g.bg }}>
                                                <span className='text-5xl opacity-60 drop-shadow-lg'>🎁</span>
                                            </div>
                                            <div className='p-4'>
                                                {p.is_new && (
                                                    <span className='mb-2 inline-block rounded-lg px-2 py-0.5 text-[10px] font-black text-white' style={{ background:'#2563eb' }}>Новинка</span>
                                                )}
                                                <div className='text-sm font-bold text-white'>{p.title}</div>
                                                <div className='mt-1 text-xs leading-snug' style={{ color:'rgba(255,255,255,0.5)' }}>{p.short_description}</div>
                                                <div className='mt-3 text-base font-black' style={{ color:'#fbbf24' }}>
                                                    от {p.retail_price.toLocaleString('ru')} ₸
                                                </div>
                                            </div>
                                        </Link>
                                    )
                                })}
                            </div>

                            <div className='mt-8 flex gap-3'>
                                <Link
                                    to='/catalog/podarki'
                                    className='inline-flex h-11 items-center rounded-xl px-6 text-sm font-black text-white shadow-lg transition-all hover:scale-[1.02] active:scale-95'
                                    style={{ background:'linear-gradient(135deg, #b45309, #d97706)' }}
                                >
                                    🎁 Выбрать набор
                                </Link>
                                <a
                                    href='tel:+77770403772'
                                    className='inline-flex h-11 items-center rounded-xl px-6 text-sm font-bold text-white transition-all hover:bg-white/10 active:scale-95'
                                    style={{ border:'1.5px solid rgba(255,255,255,0.18)' }}
                                >
                                    Собрать свой
                                </a>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Sale ────────────────────────────────────────────── */}
                {displaySale.length > 0 && (
                    <section>
                        <div className='mb-7 flex items-end justify-between'>
                            <div>
                                <p className='mb-1 text-xs font-bold uppercase tracking-widest' style={{ color:'#c2410c' }}>Выгодно</p>
                                <h2 className='text-3xl font-black md:text-4xl' style={{ color:'#180d07' }}>Акции и скидки</h2>
                            </div>
                            <Link to='/catalog?is_on_sale=true' className='text-sm font-bold hover:text-brand-700' style={{ color:'#c2410c' }}>
                                Все →
                            </Link>
                        </div>
                        <div className='grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4'>
                            {displaySale.map(p => <ProductCard key={p.id} product={p} />)}
                        </div>
                    </section>
                )}

                {/* ── Wholesale / B2B ─────────────────────────────────── */}
                <section
                    className='relative grid overflow-hidden rounded-3xl gap-10 px-8 py-14 md:grid-cols-2 md:items-center md:px-14 md:py-16'
                    style={{ background:'linear-gradient(135deg, #0e0901 0%, #1e1002 55%, #110800 100%)' }}
                >
                    <div className='pointer-events-none absolute right-0 top-0 opacity-20' style={{ width:360, height:360, background:'radial-gradient(circle at 100% 0%, #d97706, transparent 60%)' }} aria-hidden />

                    <div className='relative'>
                        <span
                            className='mb-5 inline-block rounded-full px-3.5 py-1.5 text-[11px] font-black uppercase tracking-widest'
                            style={{ background:'rgba(251,191,36,0.12)', color:'#fbbf24', border:'1px solid rgba(251,191,36,0.2)' }}
                        >
                            📦 Для бизнеса
                        </span>
                        <h2
                            className='font-black leading-tight text-white'
                            style={{ fontSize:'clamp(26px, 3vw, 44px)' }}
                        >
                            Оптовые<br />
                            <span style={{ color:'#fbbf24' }}>поставки</span>
                        </h2>
                        <p className='mt-4 text-sm leading-relaxed' style={{ color:'rgba(255,255,255,0.5)' }}>
                            Кафе, рестораны, магазины — специальные цены от 10 кг,
                            полный пакет документов, личный менеджер.
                        </p>
                        <ul className='mt-5 space-y-2.5'>
                            {['Цены ниже розничных на 15–25%','Полный документооборот','Персональный менеджер','Стабильные еженедельные поставки'].map(t => (
                                <li key={t} className='flex items-start gap-2.5 text-sm' style={{ color:'rgba(255,255,255,0.65)' }}>
                                    <span className='mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full' style={{ background:'rgba(251,191,36,0.15)', color:'#fbbf24' }}>
                                        <IconCheck />
                                    </span>
                                    {t}
                                </li>
                            ))}
                        </ul>
                        <div className='mt-8 flex flex-wrap gap-3'>
                            <a
                                href='https://wa.me/77770403772'
                                target='_blank'
                                rel='noopener noreferrer'
                                className='inline-flex h-12 items-center gap-2 rounded-xl px-7 text-sm font-black text-white shadow-xl transition-all hover:scale-[1.02] active:scale-95'
                                style={{ background:'linear-gradient(135deg, #b45309, #d97706)' }}
                            >
                                Получить прайс
                            </a>
                            <a
                                href='tel:+77770403772'
                                className='inline-flex h-12 items-center rounded-xl px-7 text-sm font-bold text-white transition-all hover:bg-white/10 active:scale-95'
                                style={{ border:'1.5px solid rgba(255,255,255,0.18)' }}
                            >
                                Обсудить условия
                            </a>
                        </div>
                    </div>

                    <div className='relative grid grid-cols-2 gap-3'>
                        {[
                            { icon:'⚖️', val:'от 10 кг', label:'минимальный заказ' },
                            { icon:'🏷️', val:'-15–25%',  label:'скидка для опта' },
                            { icon:'🚚', val:'бесплатно',label:'доставка при опте' },
                            { icon:'📋', val:'100%',      label:'документооборот' },
                        ].map(({ icon, val, label }) => (
                            <div
                                key={label}
                                className='flex flex-col gap-2 rounded-2xl p-5'
                                style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)' }}
                            >
                                <span className='text-2xl'>{icon}</span>
                                <div className='text-base font-black text-white'>{val}</div>
                                <div className='text-xs' style={{ color:'rgba(255,255,255,0.4)' }}>{label}</div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── Reviews ─────────────────────────────────────────── */}
                <section>
                    <div className='mb-8 text-center'>
                        <p className='mb-2 text-xs font-bold uppercase tracking-widest' style={{ color:'#c2410c' }}>Отзывы</p>
                        <h2 className='text-3xl font-black md:text-4xl' style={{ color:'#180d07' }}>Нам доверяют</h2>
                        <p className='mt-2 text-sm' style={{ color:'#8c6e55' }}>Что говорят наши постоянные покупатели</p>
                    </div>
                    <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
                        {REVIEWS.map((r, i) => (
                            <div
                                key={i}
                                className='flex flex-col gap-3 rounded-2xl bg-white p-5 transition-all hover:-translate-y-1'
                                style={{ boxShadow:'var(--shadow-sm)', border:'1px solid #f3ede6' }}
                            >
                                <div className='flex gap-0.5'>
                                    {Array.from({ length:5 }).map((_,j) => <IconStar5 key={j} filled={j < r.rating} />)}
                                </div>
                                <p className='flex-1 text-sm leading-relaxed' style={{ color:'#4f3829' }}>
                                    "{r.text}"
                                </p>
                                <div className='flex items-center gap-2.5 border-t pt-3' style={{ borderColor:'#f3ede6' }}>
                                    <div
                                        className='flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white'
                                        style={{ background:'linear-gradient(135deg, #c2410c, #ea580c)' }}
                                    >
                                        {r.name[0]}
                                    </div>
                                    <div>
                                        <div className='text-sm font-bold' style={{ color:'#180d07' }}>{r.name}</div>
                                        <div className='text-[11px]' style={{ color:'#b09278' }}>{r.city}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── Final CTA ───────────────────────────────────────── */}
                <section
                    className='flex flex-col items-center justify-center rounded-3xl px-6 py-14 text-center md:py-16'
                    style={{
                        background:'linear-gradient(135deg, #faf4e8 0%, #f5e6cb 50%, #faf4e8 100%)',
                        border:'1px solid #e8d0aa',
                    }}
                >
                    <span className='mb-4 text-4xl'>🥜</span>
                    <h2 className='text-3xl font-black md:text-4xl' style={{ color:'#180d07' }}>
                        Готовы сделать заказ?
                    </h2>
                    <p className='mt-3 max-w-md text-sm leading-relaxed' style={{ color:'#6d5040' }}>
                        Выберите товары из каталога или напишите нам — поможем подобрать, упаковать и доставить.
                    </p>
                    <div className='mt-8 flex flex-wrap justify-center gap-3'>
                        <Link
                            to='/catalog'
                            className='inline-flex h-12 items-center rounded-xl px-8 text-sm font-black text-white shadow-xl transition-all hover:scale-[1.03] active:scale-95'
                            style={{ background:'linear-gradient(135deg, #c2410c, #ea580c)' }}
                        >
                            Открыть каталог
                        </Link>
                        <a
                            href='https://wa.me/77770403772'
                            target='_blank'
                            rel='noopener noreferrer'
                            className='inline-flex h-12 items-center gap-2 rounded-xl border px-8 text-sm font-bold transition-all hover:bg-cream-200 active:scale-95'
                            style={{ borderColor:'#d0baa8', color:'#4f3829' }}
                        >
                            <svg width='16' height='16' viewBox='0 0 24 24' fill='#15803d'><path d='M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z'/></svg>
                            Написать в WhatsApp
                        </a>
                    </div>
                </section>

            </div>
        </div>
    )
}
