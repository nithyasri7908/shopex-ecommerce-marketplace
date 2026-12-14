export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or storage restriction errors gracefully
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage restriction errors gracefully
  }
}

export const STORAGE_KEYS = {
  CART: 'shopnex_cart_v1',
  WISHLIST: 'shopnex_wishlist_v1',
  AUTH_USER: 'shopnex_auth_user_v1',
  USERS_DB: 'shopnex_users_db_v1',
  PREFERENCES: 'shopnex_preferences_v1',
  ORDERS: 'shopnex_orders_v1',
} as const;
