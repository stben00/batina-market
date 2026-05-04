import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiArrowLeft } from '../lib/icons'
import { fetchProductBySlug } from '../api/catalog'
import { ProductDetail } from '../types/catalog'
import { useCart } from '../contexts/CartContext'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import PriceBlock from '../components/ui/PriceBlock'
import QuantityStepper from '../components/ui/QuantityStepper'
import Skeleton from '../components/ui/Skeleton'
import PlaceholderImage from '../assets/placeholder.png'
import { mediaUrl } from '../lib/mediaUrl'

export default function ProductPage() {
    const { slug } = useParams<{ slug: string }>()
    const [product, setProduct] = useState<ProductDetail | null>(null)
    const [loading, setLoading] = useState(true)
    const [notFound, setNotFound] = useState(false)
    const [mainImageIdx, setMainImageIdx] = useState(0)
    const { cart, add, increment, decrement } = useCart()

    useEffect(() => {
        if (!slug) return
        let mounted = true
        setLoading(true)
        setMainImageIdx(0)
        fetchProductBySlug(slug)
            .then((data) => { if (mounted) { setProduct(data); setNotFound(false) } })
            .catch(() => { if (mounted) setNotFound(true) })
            .finally(() => { if (mounted) setLoading(false) })
        return () => { mounted = false }
    }, [slug])

    if (loading) {
        return (
            <div className='mx-auto max-w-7xl grid gap-8 px-4 py-6 md:px-6 lg:grid-cols-2'>
                <Skeleton className='aspect-square w-full rounded-2xl' />
                <div className='space-y-4 pt-2'>
                    <Skeleton className='h-3 w-24' />
                    <Skeleton className='h-8 w-3/4' />
                    <Skeleton className='h-4 w-full' />
                    <Skeleton className='h-4 w-5/6' />
                    <Skeleton className='h-10 w-1/3' />
                    <Skeleton className='h-12 w-36' />
                </div>
            </div>
        )
    }

    if (notFound || !product) {
        return (
            <div className='mx-auto max-w-7xl px-4 py-6 md:px-6'>
                <div className='rounded-2xl bg-white px-8 py-16 text-center shadow-[var(--shadow-card)]'>
                    <div className='mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-ink-50 text-4xl'>
                        😔
                    </div>
                    <h2 className='text-xl font-bold text-ink-900'>Товар не найден</h2>
                    <p className='mt-2 text-sm text-ink-500'>Возможно, он был удалён или адрес изменился</p>
                    <Link
                        to='/catalog'
                        className='mt-6 inline-flex h-10 items-center rounded-full bg-ink-900 px-6 text-sm font-bold text-white hover:bg-brand-600'
                    >
                        ← Вернуться в каталог
                    </Link>
                </div>
            </div>
        )
    }

    const images = product.images.length ? product.images : []
    const heroImage = mediaUrl(images[mainImageIdx]?.url || product.main_image) || PlaceholderImage
    const inCart = cart.find((i) => i.id === product.id)

    return (
        <div className='mx-auto max-w-7xl space-y-8 px-4 py-6 md:px-6 md:py-8'>
            {/* Breadcrumb */}
            <nav className='flex items-center gap-2 text-sm text-ink-500'>
                <Link to='/catalog' className='hover:text-ink-900'>Каталог</Link>
                {product.category && (
                    <>
                        <span>/</span>
                        <Link to={`/catalog/${product.category.slug}`} className='hover:text-ink-900'>
                            {product.category.title}
                        </Link>
                    </>
                )}
                {product.subcategory && (
                    <>
                        <span>/</span>
                        <span className='text-ink-400'>{product.subcategory.title}</span>
                    </>
                )}
            </nav>

            <div className='grid gap-8 lg:grid-cols-2'>
                {/* Gallery */}
                <div className='space-y-3'>
                    <div className='relative aspect-square overflow-hidden rounded-2xl bg-white shadow-[var(--shadow-card)]'>
                        <img
                            src={heroImage}
                            alt={product.title}
                            className='h-full w-full object-cover'
                        />
                        <div className='absolute left-4 top-4 flex flex-wrap gap-1.5'>
                            {product.is_new && <Badge tone='new'>Новинка</Badge>}
                            {product.is_on_sale && (
                                <Badge tone='sale'>
                                    {product.discount_percent ? `-${product.discount_percent}%` : 'Скидка'}
                                </Badge>
                            )}
                            {product.is_featured && <Badge tone='featured'>★ Рекомендуем</Badge>}
                        </div>
                    </div>
                    {images.length > 1 && (
                        <div className='flex gap-2 overflow-x-auto pb-1'>
                            {images.map((img, idx) => (
                                <button
                                    key={img.id}
                                    type='button'
                                    onClick={() => setMainImageIdx(idx)}
                                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                                        idx === mainImageIdx
                                            ? 'border-brand-500 shadow-md'
                                            : 'border-transparent opacity-70 hover:opacity-100'
                                    }`}
                                >
                                    <img
                                        src={mediaUrl(img.url)}
                                        alt={img.alt || product.title}
                                        className='h-full w-full object-cover'
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Info */}
                <div className='space-y-5'>
                    <div>
                        <h1 className='text-3xl font-black leading-tight text-ink-900'>{product.title}</h1>
                        {product.sku && (
                            <div className='mt-1.5 text-xs text-ink-400'>Артикул: {product.sku}</div>
                        )}
                    </div>

                    {product.short_description && (
                        <p className='text-sm leading-relaxed text-ink-600'>{product.short_description}</p>
                    )}

                    <PriceBlock
                        retail={product.retail_price}
                        wholesale={product.wholesale_price}
                        wholesaleMinQty={product.wholesale_min_qty}
                        oldPrice={product.old_price}
                        unitLabel={product.unit_label}
                        size='lg'
                    />

                    {/* Meta badges */}
                    <div className='flex flex-wrap items-center gap-2'>
                        {product.in_stock ? (
                            <Badge tone='success'>✓ В наличии</Badge>
                        ) : (
                            <Badge tone='warning'>Нет в наличии</Badge>
                        )}
                        {product.weight_grams && (
                            <span className='rounded-full bg-ink-100 px-3 py-1 text-xs font-semibold text-ink-600'>
                                ⚖️ {product.weight_grams} г
                            </span>
                        )}
                        {product.unit_label && (
                            <span className='rounded-full bg-ink-100 px-3 py-1 text-xs font-semibold text-ink-600'>
                                📦 {product.unit_label}
                            </span>
                        )}
                    </div>

                    {/* CTA */}
                    <div className='flex items-center gap-3'>
                        {inCart ? (
                            <QuantityStepper
                                value={inCart.quantity}
                                onIncrement={() => increment(product.id)}
                                onDecrement={() => decrement(product.id)}
                                size='md'
                            />
                        ) : (
                            <Button
                                size='lg'
                                onClick={() => add(product)}
                                disabled={!product.in_stock}
                            >
                                В корзину
                            </Button>
                        )}
                    </div>

                    {/* Description */}
                    {product.description && (
                        <div className='rounded-2xl border border-ink-100 bg-white p-5 shadow-[var(--shadow-card)]'>
                            <h3 className='mb-3 text-sm font-bold uppercase tracking-wider text-ink-400'>
                                Описание
                            </h3>
                            <p className='whitespace-pre-line text-sm leading-relaxed text-ink-700'>
                                {product.description}
                            </p>
                        </div>
                    )}

                    {/* Back link */}
                    <Link
                        to={product.category ? `/catalog/${product.category.slug}` : '/catalog'}
                        className='inline-flex items-center gap-1.5 text-sm text-ink-500 transition-colors hover:text-ink-900'
                    >
                        <FiArrowLeft size={14} />
                        {product.category ? `Все в «${product.category.title}»` : 'В каталог'}
                    </Link>
                </div>
            </div>
        </div>
    )
}
