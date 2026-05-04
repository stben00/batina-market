const API_BASE = process.env.REACT_APP_API_URL || ''

export function mediaUrl(path: string | null | undefined): string | undefined {
    if (!path) return undefined
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('blob:')) return path
    return `${API_BASE}${path}`
}
