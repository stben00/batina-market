import { Link } from 'react-router-dom'
import { FiPlus } from '../../lib/icons'
import { ProductListItem } from '../../types/catalog'
import { useCart } from '../../contexts/CartContext'
import QuantityStepper from '../ui/QuantityStepper'
import PriceBlock from '../ui/PriceBlock'
import { CATEGORY_GRADIENTS, DEFAULT_GRADIENT } from '../../data/demoProducts'
import { mediaUrl } from '../../lib/mediaUrl'

interface Props { product: ProductListItem }

const CATEGORY_EMOJIS: Record<string, string> = {
    specii: '🌶️', spices: '🌶️',
    sousy: '🫙', sauces: '🫙',
    sukhofrukty: '🍇', sukhofrukt: '🍇',
    orekhi: '🥜', nuts: '🥜',
    sladosti: '🍬', sweets: '🍬',
    bakalea: '🌾', bakaleya: '🌾',
    podarki: '🎁', nabory: '🎁',
}

export default function ProductCard({ product }: Props) {
    const { cart, add, increment, decrement } = useCart()
    const inCart = cart.find((i) => i.id === product.id)
    const catSlug = product.category?.slug ?? ''
    const grad = CATEGORY_GRADIENTS[catSlug] ?? DEFAULT_GRADIENT

    return (
        <article
            className='group flex flex-col overflow-hidden rounded-2xl bg-white transition-all duration-300 hover:-translate-y-1.5'
            style={{ boxShadow: 'var(--shadow-sm)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.setProperty('box-shadow', 'var(--shadow-lg)') }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.setProperty('box-shadow', 'var(--shadow-sm)') }}
        >
            {/* Image */}
            <Link to={`/p/${product.slug}`} className='relative block overflow-hidden' style={{ aspectRatio: '1 / 1' }}>
                {product.main_image ? (
                    <img
                        src={mediaUrl(product.main_image)}
                        alt={product.title}
                        loading='lazy'
                        className='h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.07]'
                    />
                ) : (
                    /* Stylised gradient placeholder */
                    <div
                        className='flex h-full w-full items-center justify-center transition-transform duration-500 group-hover:scale-[1.05]'
                        style={{ background: grad.bg }}
                    >
                        <span className='text-5xl opacity-60 drop-shadow-lg select-none'>
                            {CATEGORY_EMOJIS[catSlug] ?? '🌿'}
                        </span>
                    </div>
                )}

                {/* Hover overlay */}
                <div className='absolute inset-0 bg-black/0 transition-all duration-300 group-hover:bg-black/10' />

                {/* Badges */}
                {(product.is_new || product.is_on_sale || product.is_featured) && (
                    <div className='absolute left-2.5 top-2.5 flex flex-col gap-1'>
                        {product.is_on_sale && product.discount_percent && (
                            <span className='rounded-lg px-2 py-0.5 text-[11px] font-black text-white' style={{ background: '#dc2626' }}>
                                -{product.discount_percent}%
                            </span>
                        )}
                        {product.is_on_sale && !product.discount_percent && (
                            <span className='rounded-lg px-2 py-0.5 text-[11px] font-black text-white' style={{ background: '#dc2626' }}>
                                Акция
                            </span>
                        )}
                        {product.is_new && (
                            <span className='rounded-lg px-2 py-0.5 text-[11px] font-black text-white' style={{ background: '#2563eb' }}>
                                Новинка
                            </span>
                        )}
                        {product.is_featured && !product.is_new && !product.is_on_sale && (
                            <span className='rounded-lg px-2 py-0.5 text-[11px] font-black' style={{ background: '#fef3c7', color: '#92400e' }}>
                                Хит
                            </span>
                        )}
                    </div>
                )}

                {/* Unit label */}
                {product.unit_label && (
                    <div
                        className='absolute right-2.5 top-2.5 rounded-lg px-2 py-0.5 text-[10px] font-bold backdrop-blur-sm'
                        style={{ background: 'rgba(255,255,255,0.88)', color: '#4f3829' }}
                    >
                        {product.unit_label}
                    </div>
                )}

                {/* Out of stock */}
                {!product.in_stock && (
                    <div className='absolute inset-0 flex items-center justify-center' style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(2px)' }}>
                        <span className='rounded-xl bg-white px-3 py-1.5 text-xs font-bold shadow-sm' style={{ color: '#8c6e55' }}>
                            Нет в наличии
                        </span>
                    </div>
                )}
            </Link>

            {/* Body */}
            <div className='flex flex-1 flex-col gap-2.5 p-4'>
                {product.category && (
                    <span className='text-[10px] font-bold uppercase tracking-widest' style={{ color: '#c2410c' }}>
                        {product.category.title}
                    </span>
                )}

                <Link to={`/p/${product.slug}`} className='flex-1'>
                    <h3 className='line-clamp-2 text-sm font-bold leading-snug text-ink-900 transition-colors hover:text-brand-700'>
                        {product.title}
                    </h3>
                </Link>

                {/* Price */}
                <PriceBlock
                    retail={product.retail_price}
                    wholesale={product.wholesale_price}
                    wholesaleMinQty={product.wholesale_min_qty}
                    oldPrice={product.old_price}
                    unitLabel={product.unit_label}
                    size='sm'
                />

                {/* Cart */}
                {inCart ? (
                    <QuantityStepper
                        value={inCart.quantity}
                        onIncrement={() => increment(product.id)}
                        onDecrement={() => decrement(product.id)}
                    />
                ) : (
                    <button
                        type='button'
                        onClick={() => add(product)}
                        disabled={!product.in_stock}
                        className='inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl text-[13px] font-bold text-white transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-40'
                        style={{ background: product.in_stock ? 'linear-gradient(135deg, #c2410c, #ea580c)' : '#e6d9cc' }}
                    >
                        <FiPlus size={14} />
                        В корзину
                    </button>
                )}
            </div>
        </article>
    )
}
