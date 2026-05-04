import { FormEvent, useState } from 'react'
import { FiX } from '../../lib/icons'
import { useCart } from '../../contexts/CartContext'
import { createOrder } from '../../api/catalog'
import { formatPrice } from '../../lib/format'
import Button from '../ui/Button'
import QuantityStepper from '../ui/QuantityStepper'
import PlaceholderImage from '../../assets/placeholder.png'
import { mediaUrl } from '../../lib/mediaUrl'

export default function CartDrawer() {
    const { cart, isOpen, close, totalPrice, increment, decrement, remove, clear, effectiveUnitPrice } = useCart()
    const [name, setName] = useState('')
    const [phone, setPhone] = useState('')
    const [comment, setComment] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [submitted, setSubmitted] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        setError(null)
        if (cart.length === 0) return
        if (!name.trim() || !phone.trim()) {
            setError('Укажите имя и телефон')
            return
        }
        try {
            setSubmitting(true)
            await createOrder({
                name: name.trim(),
                phone: phone.trim(),
                comment: comment.trim(),
                items: cart.map((i) => ({ product_id: i.id, quantity: i.quantity }))
            })
            setSubmitted(true)
            clear()
        } catch (err: unknown) {
            setError('Не удалось отправить заказ. Попробуйте снова.')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <>
            <div
                aria-hidden={!isOpen}
                onClick={close}
                className={`fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-sm transition-opacity ${
                    isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
            />
            <aside
                aria-hidden={!isOpen}
                className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ${
                    isOpen ? 'translate-x-0' : 'translate-x-full'
                }`}
            >
                <div className='flex items-center justify-between border-b border-ink-100 px-5 py-4'>
                    <h2 className='text-lg font-bold'>Корзина</h2>
                    <button
                        type='button'
                        onClick={close}
                        className='inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-600 hover:bg-ink-100'
                    >
                        <FiX />
                    </button>
                </div>

                {submitted ? (
                    <div className='flex flex-1 flex-col items-center justify-center p-8 text-center'>
                        <div className='mb-3 text-4xl'>✅</div>
                        <h3 className='text-lg font-bold'>Спасибо за заказ!</h3>
                        <p className='mt-1 text-sm text-ink-500'>
                            Мы перезвоним в ближайшее время для подтверждения.
                        </p>
                        <Button
                            className='mt-6'
                            onClick={() => {
                                setSubmitted(false)
                                close()
                            }}
                        >
                            Вернуться к покупкам
                        </Button>
                    </div>
                ) : cart.length === 0 ? (
                    <div className='flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center'>
                        <div className='text-4xl'>🛒</div>
                        <p className='text-ink-500'>Корзина пока пуста</p>
                        <Button variant='secondary' onClick={close}>
                            К каталогу
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className='flex-1 overflow-y-auto px-5 py-3'>
                            <ul className='divide-y divide-ink-100'>
                                {cart.map((item) => {
                                    const unit = effectiveUnitPrice(item)
                                    const wholesaleActive =
                                        item.wholesale_price != null &&
                                        item.wholesale_min_qty != null &&
                                        item.quantity >= item.wholesale_min_qty
                                    return (
                                        <li key={item.id} className='flex gap-3 py-3'>
                                            <img
                                                src={mediaUrl(item.image) || PlaceholderImage}
                                                alt={item.title}
                                                className='h-16 w-16 rounded-xl object-cover'
                                            />
                                            <div className='flex-1'>
                                                <div className='flex items-start justify-between gap-2'>
                                                    <p className='line-clamp-2 text-sm font-semibold text-ink-900'>
                                                        {item.title}
                                                    </p>
                                                    <button
                                                        type='button'
                                                        onClick={() => remove(item.id)}
                                                        className='text-xs text-ink-400 hover:text-red-600'
                                                    >
                                                        Убрать
                                                    </button>
                                                </div>
                                                <div className='mt-1 text-xs text-ink-500'>
                                                    {formatPrice(unit)}{' '}
                                                    {wholesaleActive && (
                                                        <span className='ml-1 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700'>
                                                            опт
                                                        </span>
                                                    )}
                                                </div>
                                                <div className='mt-2 flex items-center justify-between'>
                                                    <QuantityStepper
                                                        size='sm'
                                                        value={item.quantity}
                                                        onIncrement={() => increment(item.id)}
                                                        onDecrement={() => decrement(item.id)}
                                                    />
                                                    <span className='text-sm font-bold text-ink-900'>
                                                        {formatPrice(unit * item.quantity)}
                                                    </span>
                                                </div>
                                            </div>
                                        </li>
                                    )
                                })}
                            </ul>
                        </div>

                        <form onSubmit={handleSubmit} className='border-t border-ink-100 p-5'>
                            <div className='mb-3 flex items-baseline justify-between'>
                                <span className='text-sm text-ink-500'>Итого</span>
                                <span className='text-xl font-bold'>{formatPrice(totalPrice)}</span>
                            </div>
                            <div className='space-y-2'>
                                <input
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder='Ваше имя'
                                    className='h-11 w-full rounded-xl border border-ink-200 px-4 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100'
                                    required
                                />
                                <input
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder='Телефон'
                                    type='tel'
                                    className='h-11 w-full rounded-xl border border-ink-200 px-4 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100'
                                    required
                                />
                                <textarea
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder='Комментарий к заказу (необязательно)'
                                    rows={2}
                                    className='w-full rounded-xl border border-ink-200 px-4 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100'
                                />
                            </div>
                            {error && <p className='mt-2 text-xs text-red-600'>{error}</p>}
                            <Button type='submit' fullWidth className='mt-3' disabled={submitting}>
                                {submitting ? 'Отправка…' : 'Оформить заказ'}
                            </Button>
                        </form>
                    </>
                )}
            </aside>
        </>
    )
}
