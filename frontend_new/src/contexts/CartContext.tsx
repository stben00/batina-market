import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react'
import { ProductListItem } from '../types/catalog'

export interface CartItem {
    id: number
    slug: string
    title: string
    retail_price: number
    wholesale_price: number | null
    wholesale_min_qty: number | null
    unit_label: string
    image: string | null
    quantity: number
}

interface CartContextType {
    cart: CartItem[]
    totalCount: number
    totalPrice: number
    add: (product: ProductListItem, qty?: number) => void
    increment: (id: number) => void
    decrement: (id: number) => void
    remove: (id: number) => void
    clear: () => void
    isOpen: boolean
    open: () => void
    close: () => void
    toggle: () => void
    effectiveUnitPrice: (item: CartItem) => number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

const STORAGE_KEY = 'cart:v2'

export const CartProvider = ({ children }: { children: ReactNode }) => {
    const [cart, setCart] = useState<CartItem[]>(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY)
            return raw ? (JSON.parse(raw) as CartItem[]) : []
        } catch {
            return []
        }
    })
    const [isOpen, setIsOpen] = useState(false)

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
    }, [cart])

    const effectiveUnitPrice = (item: CartItem): number => {
        if (item.wholesale_price && item.wholesale_min_qty && item.quantity >= item.wholesale_min_qty) {
            return item.wholesale_price
        }
        return item.retail_price
    }

    const add = (product: ProductListItem, qty: number = 1) => {
        setCart((prev) => {
            const idx = prev.findIndex((i) => i.id === product.id)
            if (idx >= 0) {
                const updated = [...prev]
                updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + qty }
                return updated
            }
            return [
                ...prev,
                {
                    id: product.id,
                    slug: product.slug,
                    title: product.title,
                    retail_price: product.retail_price,
                    wholesale_price: product.wholesale_price,
                    wholesale_min_qty: product.wholesale_min_qty,
                    unit_label: product.unit_label,
                    image: product.main_image,
                    quantity: qty
                }
            ]
        })
        setIsOpen(true)
    }

    const increment = (id: number) => {
        setCart((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: i.quantity + 1 } : i)))
    }
    const decrement = (id: number) => {
        setCart((prev) =>
            prev
                .map((i) => (i.id === id ? { ...i, quantity: i.quantity - 1 } : i))
                .filter((i) => i.quantity > 0)
        )
    }
    const remove = (id: number) => setCart((prev) => prev.filter((i) => i.id !== id))
    const clear = () => setCart([])

    const totals = useMemo(() => {
        let totalCount = 0
        let totalPrice = 0
        for (const item of cart) {
            totalCount += item.quantity
            totalPrice += effectiveUnitPrice(item) * item.quantity
        }
        return { totalCount, totalPrice }
    }, [cart])

    return (
        <CartContext.Provider
            value={{
                cart,
                ...totals,
                add,
                increment,
                decrement,
                remove,
                clear,
                isOpen,
                open: () => setIsOpen(true),
                close: () => setIsOpen(false),
                toggle: () => setIsOpen((v) => !v),
                effectiveUnitPrice
            }}
        >
            {children}
        </CartContext.Provider>
    )
}

export const useCart = () => {
    const ctx = useContext(CartContext)
    if (!ctx) throw new Error('useCart must be used inside CartProvider')
    return ctx
}
