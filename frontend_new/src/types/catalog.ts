export interface CategoryMini {
    id: number
    title: string
    slug: string
}

export interface Subcategory {
    id: number
    title: string
    slug: string
    sort_order: number
}

export interface Category {
    id: number
    title: string
    slug: string
    icon: string
    image: string | null
    sort_order: number
    subcategories: Subcategory[]
}

export interface ProductImage {
    id: number
    url: string
    alt: string
    is_main: boolean
    sort_order: number
}

export interface ProductListItem {
    id: number
    title: string
    slug: string
    short_description: string
    retail_price: number
    wholesale_price: number | null
    wholesale_min_qty: number | null
    old_price: number | null
    unit: string
    unit_label: string
    stock: number
    in_stock: boolean
    is_featured: boolean
    is_new: boolean
    is_on_sale: boolean
    is_popular: boolean
    discount_percent: number | null
    category: CategoryMini | null
    subcategory: CategoryMini | null
    main_image: string | null
}

export interface ProductDetail extends ProductListItem {
    description: string
    sku: string | null
    weight_grams: number | null
    images: ProductImage[]
}

export interface Banner {
    id: number
    title: string
    subtitle: string
    image: string
    link: string
}

export interface Paginated<T> {
    items: T[]
    count: number
}

export interface ProductFilters {
    q?: string
    category?: string
    subcategory?: string
    is_featured?: boolean
    is_new?: boolean
    is_on_sale?: boolean
    is_popular?: boolean
    in_stock?: boolean
    min_price?: number
    max_price?: number
    sort?: 'popular' | 'new' | 'price_asc' | 'price_desc'
    limit?: number
    offset?: number
}
