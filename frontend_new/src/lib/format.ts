export const formatPrice = (value: number | null | undefined): string => {
    if (value === null || value === undefined) return '—'
    return new Intl.NumberFormat('ru-RU', {
        maximumFractionDigits: 0
    }).format(Math.round(value)) + ' ₸'
}

export const cn = (...values: Array<string | false | null | undefined>): string =>
    values.filter(Boolean).join(' ')
