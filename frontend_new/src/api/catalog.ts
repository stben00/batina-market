import axios from './axios'
import {
    Banner,
    Category,
    ProductDetail,
    ProductFilters,
    ProductListItem
} from '../types/catalog'

const API = '/api/public/v1/catalog'

export async function fetchCategories(): Promise<Category[]> {
    const { data } = await axios.get(`${API}/categories/`)
    return data
}

export async function fetchProducts(filters: ProductFilters = {}): Promise<ProductListItem[]> {
    const { data } = await axios.get(`${API}/products/`, { params: cleanParams(filters) })
    // Django-ninja paginate возвращает { items, count }, на всякий случай поддержим оба формата
    if (Array.isArray(data)) return data
    return data.items ?? []
}

export async function fetchProductBySlug(slug: string): Promise<ProductDetail> {
    const { data } = await axios.get(`${API}/products/${slug}/`)
    return data
}

export async function fetchBanners(): Promise<Banner[]> {
    const { data } = await axios.get(`${API}/banners/`)
    return data
}

export interface OrderPayload {
    name: string
    phone: string
    email?: string
    comment?: string
    items: { product_id: number; quantity: number }[]
}

export async function createOrder(payload: OrderPayload) {
    const { data } = await axios.post('/api/public/v1/orders/', payload)
    return data
}

function cleanParams<T extends object>(params: T): Partial<T> {
    const out: Partial<T> = {}
    for (const k of Object.keys(params) as (keyof T)[]) {
        const v = params[k]
        if (v === undefined || v === null || v === '') continue
        out[k] = v
    }
    return out
}
