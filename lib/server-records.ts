import fs from 'fs/promises'
import path from 'path'
import { OrderMode } from '@/lib/data'
import {
  isSupabaseConfigured,
  supabaseDelete,
  supabaseSelect,
  supabaseUpsert,
} from '@/lib/supabase-rest'

const DATA_DIR = path.join(process.cwd(), 'data')
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json')
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json')

export type OrderStatus =
  | 'moi'
  | 'da_lien_he'
  | 'da_coc'
  | 'hoan_tat'
  | 'huy'

export interface OrderItemRecord {
  id: string
  name: string
  price: number
  mode: OrderMode
  size: string
  color: string
  quantity: number
}

export interface OrderRecord {
  id: string
  code: string
  createdAt: string
  customerName: string
  phone: string
  address: string
  paymentMethod: 'showroom' | 'vietqr'
  rentalStartDate?: string
  rentalEndDate?: string
  eventDate?: string
  items: OrderItemRecord[]
  subtotal: number
  promoCode?: string | null
  discountPercent: number
  discountAmount: number
  total: number
  depositAmount: number
  status: OrderStatus
  adminNote?: string
  paymentProofUrl?: string
  paymentProofUploadedAt?: string
}

export type BookingStatus = 'moi' | 'da_xac_nhan' | 'hoan_tat' | 'huy'

export interface BookingRecord {
  id: string
  code: string
  createdAt: string
  fullName: string
  phone: string
  serviceType: string
  category: string
  visitDate: string
  metrics: {
    height: number
    bust: number
    waist: number
    hip: number
    recommendedSize: string
  }
  note: string
  status: BookingStatus
}

// ---------- ORDERS ----------
export async function readOrders(): Promise<OrderRecord[]> {
  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseSelect<{ payload: OrderRecord }>(
        'novera_orders',
        'select=payload&order=created_at.desc'
      )
      return rows.map((r) => r.payload)
    } catch {
      return []
    }
  }

  try {
    const raw = await fs.readFile(ORDERS_FILE, 'utf-8')
    return JSON.parse(raw) as OrderRecord[]
  } catch {
    return []
  }
}

export async function saveOrder(order: OrderRecord): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabaseUpsert(
      'novera_orders',
      {
        id: order.id,
        code: order.code,
        phone: order.phone,
        status: order.status,
        payload: order,
        created_at: order.createdAt,
      },
      'id'
    )
    return
  }

  const orders = await readOrders()
  const idx = orders.findIndex((o) => o.id === order.id)
  if (idx >= 0) orders[idx] = order
  else orders.unshift(order)
  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), 'utf-8')
}

export async function deleteOrderById(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabaseDelete('novera_orders', `id=eq.${encodeURIComponent(id)}`)
    return
  }

  const orders = await readOrders()
  const filtered = orders.filter((o) => o.id !== id)
  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(ORDERS_FILE, JSON.stringify(filtered, null, 2), 'utf-8')
}

// ---------- BOOKINGS ----------
export async function readBookings(): Promise<BookingRecord[]> {
  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseSelect<{ payload: BookingRecord }>(
        'novera_bookings',
        'select=payload&order=created_at.desc'
      )
      return rows.map((r) => r.payload)
    } catch {
      return []
    }
  }

  try {
    const raw = await fs.readFile(BOOKINGS_FILE, 'utf-8')
    return JSON.parse(raw) as BookingRecord[]
  } catch {
    return []
  }
}

export async function saveBooking(booking: BookingRecord): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabaseUpsert(
      'novera_bookings',
      {
        id: booking.id,
        code: booking.code,
        phone: booking.phone,
        status: booking.status,
        payload: booking,
        created_at: booking.createdAt,
      },
      'id'
    )
    return
  }

  const bookings = await readBookings()
  const idx = bookings.findIndex((b) => b.id === booking.id)
  if (idx >= 0) bookings[idx] = booking
  else bookings.unshift(booking)
  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), 'utf-8')
}

export async function deleteBookingById(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabaseDelete('novera_bookings', `id=eq.${encodeURIComponent(id)}`)
    return
  }

  const bookings = await readBookings()
  const filtered = bookings.filter((b) => b.id !== id)
  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(BOOKINGS_FILE, JSON.stringify(filtered, null, 2), 'utf-8')
}

// ---------- TELEGRAM ALERT ----------
export async function sendTelegramAlert(
  botToken: string | undefined,
  chatId: string | undefined,
  message: string
): Promise<void> {
  if (!botToken?.trim() || !chatId?.trim()) return
  try {
    await fetch(
      `https://api.telegram.org/bot${botToken.trim()}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId.trim(),
          text: message,
        }),
      }
    )
  } catch {
    // Ignore alert failures
  }
}
