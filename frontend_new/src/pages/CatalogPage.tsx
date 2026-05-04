import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import useCategories from '../hooks/useCategories'
import { fetchProducts } from '../api/catalog'
import { Category, ProductFilters, ProductListItem } from '../types/catalog'
import ProductGrid from '../components/catalog/ProductGrid'
import CategoryNav from '../components/catalog/CategoryNav'
import { cn } from '../lib/format'

type SortKey = NonNullable<ProductFilters['sort']>

const SORT_LABELS: Record<SortKey, string> = {
    popular: '🔥 Популярные',
    new: '✨ Новинки',
    price_asc: '↑ Дешевле',
    price_desc: '↓ Дороже',
}

const FLAG_FILTERS = [
    { key: 'is_new', label: '✨ Новинки' },
    { key: 'is_on_sale', label: '🔥 Со скидкой' },
    { key: 'is_featured', label: '⭐ Рекомендуем' },
    { key: 'is_popular', label: '📈 Популярные' },
]

export default function CatalogPage() {
    const { categorySlug } = useParams()
    const [searchParams, setSearchParams] = useSearchParams()
    const { categories } = useCategories()
    const [products, setProducts] = useState<ProductListItem[]>([])
    const [loading, setLoading] = useState(true)
    const [mobileOpen, setMobileOpen] = useState(false)

    const q = searchParams.get('q') || ''
    const subcategorySlug = searchParams.get('sub') || ''
    const sort = (searchParams.get('sort') as SortKey) || 'popular'
    const onlyNew = searchParams.get('is_new') === 'true'
    const onlySale = searchParams.get('is_on_sale') === 'true'
    const onlyFeatured = searchParams.get('is_featured') === 'true'
    const onlyPopular = searchParams.get('is_popular') === 'true'
    const inStock = searchParams.get('in_stock') !== 'false'

    const currentCategory: Category | undefined = useMemo(
        () => categories.find((c) => c.slug === categorySlug),
        [categories, categorySlug]
    )

    const activeFlags = FLAG_FILTERS.filter(({ key }) => searchParams.get(key) === 'true')
    const hasActiveFilters = activeFlags.length > 0 || !inStock

    useEffect(() => {
        let mounted = true
        setLoading(true)
        fetchProducts({
            q: q || undefined,
            category: categorySlug,
            subcategory: subcategorySlug || undefined,
            sort,
            is_new: onlyNew || undefined,
            is_on_sale: onlySale || undefined,
            is_featured: onlyFeatured || undefined,
            is_popular: onlyPopular || undefined,
            in_stock: inStock ? true : undefined,
            limit: 60,
        })
            .then((data) => { if (mounted) setProducts(data) })
            .catch(() => { if (mounted) setProducts([]) })
            .finally(() => { if (mounted) setLoading(false) })
        return () => { mounted = false }
    }, [q, categorySlug, subcategorySlug, sort, onlyNew, onlySale, onlyFeatured, onlyPopular, inStock])

    const updateParam = (key: string, value: string | null) => {
        const next = new URLSearchParams(searchParams)
        if (value === null || value === '' || value === 'false') next.delete(key)
        else next.set(key, value)
        setSearchParams(next, { replace: true })
    }

    const toggleFlag = (key: string, active: boolean) => updateParam(key, active ? 'true' : null)

    const clearAll = () => {
        const next = new URLSearchParams()
        if (q) next.set('q', q)
        setSearchParams(next, { replace: true })
    }

    const FilterPanel = () => (
        <div className='space-y-4'>
            {/* Flag filters */}
            <div className='rounded-2xl bg-white p-5 shadow-[var(--shadow-card)]'>
                <h3 className='mb-4 text-[11px] font-bold uppercase tracking-widest text-ink-400'>
                    Фильтры
                </h3>
                <div className='space-y-1.5'>
                    {FLAG_FILTERS.map(({ key, label }) => {
                        const active = searchParams.get(key) === 'true'
                        return (
                            <button
                                key={key}
                                onClick={() => toggleFlag(key, !active)}
                                className={cn(
                                    'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                                    active
                                        ? 'bg-brand-600 text-white shadow-sm'
                                        : 'bg-ink-50 text-ink-700 hover:bg-ink-100'
                                )}
                            >
                                <span>{label}</span>
                                {active && <span className='text-white/70 text-xs'>✓</span>}
                            </button>
                        )
                    })}
                    <button
                        onClick={() => updateParam('in_stock', inStock ? 'false' : null)}
                        className={cn(
                            'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                            inStock
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'bg-ink-50 text-ink-700 hover:bg-ink-100'
                        )}
                    >
                        <span>✅ Только в наличии</span>
                        {inStock && <span className='text-white/70 text-xs'>✓</span>}
                    </button>
                </div>
                {hasActiveFilters && (
                    <button
                        onClick={clearAll}
                        className='mt-3 w-full rounded-xl border border-ink-200 py-2 text-xs font-semibold text-ink-500 hover:bg-ink-50 transition-colors'
                    >
                        Сбросить фильтры
                    </button>
                )}
            </div>

            {/* Subcategories */}
            {currentCategory && currentCategory.subcategories.length > 0 && (
                <div className='rounded-2xl bg-white p-5 shadow-[var(--shadow-card)]'>
                    <h3 className='mb-4 text-[11px] font-bold uppercase tracking-widest text-ink-400'>
                        {currentCategory.title}
                    </h3>
                    <ul className='space-y-0.5'>
                        <li>
                            <button
                                className={cn(
                                    'w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors',
                                    !subcategorySlug
                                        ? 'bg-ink-900 text-white'
                                        : 'text-ink-600 hover:bg-ink-100'
                                )}
                                onClick={() => updateParam('sub', null)}
                            >
                                Все
                            </button>
                        </li>
                        {currentCategory.subcategories.map((sub) => (
                            <li key={sub.id}>
                                <button
                                    className={cn(
                                        'w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors',
                                        subcategorySlug === sub.slug
                                            ? 'bg-ink-900 text-white'
                                            : 'text-ink-600 hover:bg-ink-100'
                                    )}
                                    onClick={() => updateParam('sub', sub.slug)}
                                >
                                    {sub.title}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* All categories */}
            <div className='rounded-2xl bg-white p-5 shadow-[var(--shadow-card)]'>
                <h3 className='mb-4 text-[11px] font-bold uppercase tracking-widest text-ink-400'>Разделы</h3>
                <ul className='space-y-0.5'>
                    <li>
                        <Link
                            to='/catalog'
                            className={cn(
                                'flex w-full items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                                !categorySlug ? 'bg-ink-900 text-white' : 'text-ink-600 hover:bg-ink-100'
                            )}
                        >
                            Все товары
                        </Link>
                    </li>
                    {categories.map((cat) => (
                        <li key={cat.id}>
                            <Link
                                to={`/catalog/${cat.slug}`}
                                className={cn(
                                    'flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                                    categorySlug === cat.slug
                                        ? 'bg-ink-900 text-white'
                                        : 'text-ink-600 hover:bg-ink-100'
                                )}
                            >
                                {cat.icon && <span className='text-base'>{cat.icon}</span>}
                                {cat.title}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )

    return (
        <div className='mx-auto max-w-7xl space-y-5 px-4 py-6 md:px-6 md:py-8'>
            <CategoryNav categories={categories} />

            <div className='flex flex-col gap-6 lg:flex-row'>
                {/* Desktop sidebar */}
                <aside className='hidden lg:block lg:w-60 lg:shrink-0'>
                    <FilterPanel />
                </aside>

                {/* Main */}
                <div className='flex-1 space-y-4 min-w-0'>
                    {/* Header row */}
                    <div className='flex flex-wrap items-start justify-between gap-3'>
                        <div>
                            <h1 className='text-2xl font-bold text-ink-900'>
                                {q
                                    ? `Поиск: «${q}»`
                                    : currentCategory
                                        ? currentCategory.title
                                        : 'Весь каталог'}
                            </h1>
                            <p className='mt-0.5 text-sm text-ink-500'>
                                {loading ? 'Загрузка…' : `${products.length} товар(ов)`}
                            </p>
                        </div>

                        <div className='flex flex-wrap items-center gap-2'>
                            {/* Mobile filter toggle */}
                            <button
                                onClick={() => setMobileOpen(true)}
                                className='inline-flex h-9 items-center gap-2 rounded-full border border-ink-200 bg-white px-4 text-xs font-semibold text-ink-700 lg:hidden'
                            >
                                Фильтры
                                {hasActiveFilters && (
                                    <span className='h-2 w-2 rounded-full bg-brand-600' />
                                )}
                            </button>

                            {/* Sort pills */}
                            {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                                <button
                                    key={key}
                                    onClick={() => updateParam('sort', key === 'popular' ? null : key)}
                                    className={cn(
                                        'h-9 rounded-full border px-3 text-xs font-semibold transition-colors',
                                        sort === key
                                            ? 'border-ink-900 bg-ink-900 text-white'
                                            : 'border-ink-200 bg-white text-ink-700 hover:border-ink-400'
                                    )}
                                >
                                    {SORT_LABELS[key]}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Active filter chips */}
                    {hasActiveFilters && (
                        <div className='flex flex-wrap items-center gap-2'>
                            {activeFlags.map(({ key, label }) => (
                                <span
                                    key={key}
                                    className='inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700'
                                >
                                    {label}
                                    <button
                                        onClick={() => toggleFlag(key, false)}
                                        className='ml-0.5 leading-none hover:text-brand-900'
                                        aria-label='Убрать фильтр'
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                            {!inStock && (
                                <span className='inline-flex items-center gap-1.5 rounded-full bg-ink-100 px-3 py-1 text-xs font-semibold text-ink-700'>
                                    Включая не в наличии
                                    <button
                                        onClick={() => updateParam('in_stock', null)}
                                        className='ml-0.5 hover:text-ink-900'
                                    >
                                        ×
                                    </button>
                                </span>
                            )}
                            <button
                                onClick={clearAll}
                                className='text-xs text-ink-400 underline underline-offset-2 hover:text-ink-700'
                            >
                                Сбросить всё
                            </button>
                        </div>
                    )}

                    <ProductGrid products={products} loading={loading} />
                </div>
            </div>

            {/* Mobile filter drawer */}
            {mobileOpen && (
                <>
                    <div
                        className='fixed inset-0 z-50 bg-ink-900/50 backdrop-blur-sm lg:hidden'
                        onClick={() => setMobileOpen(false)}
                    />
                    <div className='fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto bg-ink-50 shadow-2xl lg:hidden'>
                        <div className='flex items-center justify-between border-b border-ink-200 px-5 py-4'>
                            <h2 className='font-bold text-ink-900'>Фильтры</h2>
                            <button
                                onClick={() => setMobileOpen(false)}
                                className='flex h-8 w-8 items-center justify-center rounded-full bg-ink-200 text-ink-600 text-lg leading-none'
                            >
                                ×
                            </button>
                        </div>
                        <div className='p-4'>
                            <FilterPanel />
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
