import { useEffect, useState } from 'react'
import { Category } from '../types/catalog'
import { fetchCategories } from '../api/catalog'

export default function useCategories() {
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let mounted = true
        fetchCategories()
            .then((data) => {
                if (mounted) setCategories(data)
            })
            .catch(() => {
                if (mounted) setCategories([])
            })
            .finally(() => {
                if (mounted) setLoading(false)
            })
        return () => {
            mounted = false
        }
    }, [])

    return { categories, loading }
}
