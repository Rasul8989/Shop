export const STORAGE_KEYS = {
    cart: 'shop-cart',
    favorites: 'shop-favorites',
} as const

export function loadFromStorage(key: string, fallback: unknown): unknown {
    try {
        const raw = localStorage.getItem(key)
        return raw ? JSON.parse(raw) : fallback
    } catch {
        return fallback
    }
}

export function saveToStorage(key: string, value: unknown): void {
    try {
        if (Array.isArray(value) && value.length === 0 && key === STORAGE_KEYS.cart) {
            localStorage.removeItem(key)
            return
        }

        localStorage.setItem(key, JSON.stringify(value))
    } catch {
        return
    }
}
