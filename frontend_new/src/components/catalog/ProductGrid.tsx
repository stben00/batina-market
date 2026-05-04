import { Link } from 'react-router-dom'
import { ProductListItem } from '../../types/catalog'
import ProductCard from './ProductCard'
import Skeleton from '../ui/Skeleton'

interface Props {
    products: ProductListItem[]
    loading?: boolean
    emptyText?: string
}

export default function ProductGrid({ products, loading, emptyText = 'Товары не найдены' }: Props) {
    if (loading) {
        return (
            <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'>
                {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className='overflow-hidden rounded-2xl bg-white shadow-[var(--shadow-card)]'>
                        <Skeleton className='aspect-square w-full rounded-none' />
                        <div className='space-y-2 p-3.5'>
                            <Skeleton className='h-3 w-14' />
                            <Skeleton className='h-4 w-5/6' />
                            <Skeleton className='h-4 w-3/4' />
                            <Skeleton className='h-5 w-2/5' />
                            <Skeleton className='mt-1 h-9 w-full rounded-xl' />
                        </div>
                    </div>
                ))}
            </div>
        )
    }

    if (products.length === 0) {
        return (
            <div className='rounded-2xl bg-white px-8 py-16 text-center shadow-[var(--shadow-card)]'>
                <div className='mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-ink-50 text-4xl'>
                    🔍
                </div>
                <h3 className='text-lg font-bold text-ink-900'>{emptyText}</h3>
                <p className='mt-1.5 text-sm text-ink-500'>
                    Попробуйте изменить фильтры или выбрать другую категорию
                </p>
                <Link
                    to='/catalog'
                    className='mt-5 inline-flex h-10 items-center rounded-full bg-ink-900 px-6 text-sm font-bold text-white transition-colors hover:bg-brand-600'
                >
                    Смотреть всё
                </Link>
            </div>
        )
    }

    return (
        <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'>
            {products.map((p) => (
                <ProductCard key={p.id} product={p} />
            ))}
        </div>
    )
}
