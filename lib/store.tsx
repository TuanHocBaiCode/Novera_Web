'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import { OrderMode } from '@/lib/data'
import { DEFAULT_SITE_CONTENT, SiteContent } from '@/lib/content-types'
import { sounds } from '@/lib/sound'

export type BrightTheme = 'pearl' | 'ivory' | 'rose'

export interface CartItem {
  id: string
  name: string
  image: string
  price: number
  mode: OrderMode
  size: string
  color: string
  quantity: number
}

export interface CustomerUser {
  id: string
  fullName: string
  phone: string
  email: string
}

interface StoreContextValue {
  siteContent: SiteContent
  setSiteContent: (content: SiteContent) => void
  refreshContent: () => Promise<void>
  isAdmin: boolean
  adminUser: string | null
  currentUser: CustomerUser | null
  refreshAuth: () => Promise<void>
  logout: () => Promise<void>
  theme: BrightTheme
  setTheme: (t: BrightTheme) => void
  soundEnabled: boolean
  setSoundEnabled: (v: boolean) => void
  cart: CartItem[]
  addToCart: (item: Omit<CartItem, 'quantity'>) => void
  removeFromCart: (id: string, mode: OrderMode, size: string) => void
  updateQuantity: (
    id: string,
    mode: OrderMode,
    size: string,
    delta: number
  ) => void
  clearCart: () => void
  wishlist: string[]
  toggleWishlist: (id: string) => void
  isCartOpen: boolean
  setCartOpen: (open: boolean) => void
  isWishlistOpen: boolean
  setWishlistOpen: (open: boolean) => void
  isOracleOpen: boolean
  setOracleOpen: (open: boolean) => void
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined)

const CART_KEY = 'novera_cart_v1'
const WISHLIST_KEY = 'novera_wishlist_v1'
const THEME_KEY = 'novera_theme_v1'

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [siteContent, setSiteContent] =
    useState<SiteContent>(DEFAULT_SITE_CONTENT)
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminUser, setAdminUser] = useState<string | null>(null)
  const [currentUser, setCurrentUser] = useState<CustomerUser | null>(null)

  const [theme, setThemeState] = useState<BrightTheme>('pearl')
  const [soundEnabled, setSoundEnabledState] = useState(false)
  const [cart, setCart] = useState<CartItem[]>([])
  const [wishlist, setWishlist] = useState<string[]>([])
  const [hydrated, setHydrated] = useState(false)

  const [isCartOpen, setCartOpen] = useState(false)
  const [isWishlistOpen, setWishlistOpen] = useState(false)
  const [isOracleOpen, setOracleOpen] = useState(false)

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch('/api/content', { cache: 'no-store' })
      if (res.ok) {
        const data = (await res.json()) as SiteContent
        setSiteContent(data)
      }
    } catch {
      // Keep default content on network error
    }
  }, [])

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        if (data.authenticated && data.role === 'admin') {
          setIsAdmin(true)
          setAdminUser(data.username || 'admin')
          setCurrentUser(null)
        } else if (data.authenticated && data.role === 'user' && data.user) {
          setIsAdmin(false)
          setAdminUser(null)
          setCurrentUser(data.user)
        } else {
          setIsAdmin(false)
          setAdminUser(null)
          setCurrentUser(null)
        }
      }
    } catch {
      setIsAdmin(false)
      setAdminUser(null)
      setCurrentUser(null)
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } finally {
      setIsAdmin(false)
      setAdminUser(null)
      setCurrentUser(null)
    }
  }, [])

  useEffect(() => {
    refreshContent()
    refreshAuth()
  }, [refreshContent, refreshAuth])

  // Hydrate cart/wishlist/theme from localStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_KEY)
      const savedWishlist = localStorage.getItem(WISHLIST_KEY)
      const savedTheme = localStorage.getItem(THEME_KEY) as BrightTheme | null
      if (savedCart) setCart(JSON.parse(savedCart))
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist))
      if (savedTheme && ['pearl', 'ivory', 'rose'].includes(savedTheme)) {
        setThemeState(savedTheme)
      }
    } catch {}
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {}
  }, [cart, hydrated])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist))
    } catch {}
  }, [wishlist, hydrated])

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement
      root.classList.remove('theme-pearl', 'theme-ivory', 'theme-rose')
      root.classList.add(`theme-${theme}`)
    }
    if (hydrated) {
      try {
        localStorage.setItem(THEME_KEY, theme)
      } catch {}
    }
  }, [theme, hydrated])

  const setTheme = (next: BrightTheme) => {
    setThemeState(next)
    if (soundEnabled) sounds.playSweep()
  }

  const setSoundEnabled = (on: boolean) => {
    setSoundEnabledState(on)
    sounds.enable(on)
    if (on) {
      setTimeout(() => sounds.playChord(), 40)
    }
  }

  const addToCart = (newItem: Omit<CartItem, 'quantity'>) => {
    setCart((prev) => {
      const existing = prev.find(
        (i) =>
          i.id === newItem.id &&
          i.mode === newItem.mode &&
          i.size === newItem.size &&
          i.color === newItem.color
      )
      if (existing) {
        return prev.map((i) =>
          i.id === newItem.id &&
          i.mode === newItem.mode &&
          i.size === newItem.size &&
          i.color === newItem.color
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      }
      return [...prev, { ...newItem, quantity: 1 }]
    })
    if (soundEnabled) sounds.playSuccess()
  }

  const removeFromCart = (id: string, mode: OrderMode, size: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.id === id && i.mode === mode && i.size === size))
    )
    if (soundEnabled) sounds.playClick()
  }

  const updateQuantity = (
    id: string,
    mode: OrderMode,
    size: string,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.id === id && i.mode === mode && i.size === size
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0)
    )
    if (soundEnabled) sounds.playClick()
  }

  const clearCart = () => {
    setCart([])
    if (soundEnabled) sounds.playClick()
  }

  const toggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(id)
      if (soundEnabled) {
        if (exists) sounds.playClick()
        else sounds.playSuccess()
      }
      return exists ? prev.filter((item) => item !== id) : [...prev, id]
    })
  }

  return (
    <StoreContext.Provider
      value={{
        siteContent,
        setSiteContent,
        refreshContent,
        isAdmin,
        adminUser,
        currentUser,
        refreshAuth,
        logout,
        theme,
        setTheme,
        soundEnabled,
        setSoundEnabled,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        wishlist,
        toggleWishlist,
        isCartOpen,
        setCartOpen,
        isWishlistOpen,
        setWishlistOpen,
        isOracleOpen,
        setOracleOpen,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider')
  }
  return ctx
}
