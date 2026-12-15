import crypto from 'crypto'
import fs from 'fs/promises'
import path from 'path'
import { cookies } from 'next/headers'
import {
  isSupabaseConfigured,
  supabaseSelect,
  supabaseUpsert,
} from '@/lib/supabase-rest'

const DATA_DIR = path.join(process.cwd(), 'data')
const AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json')
const CUSTOMERS_FILE = path.join(DATA_DIR, 'customers.json')
const KV_ADMIN_KEY = 'admin_auth'
const KV_CUSTOMERS_KEY = 'customers'

export const SESSION_COOKIE = 'novera_admin_session'
export const USER_SESSION_COOKIE = 'novera_user_session'

interface AdminAuthRecord {
  username: string
  passwordHash: string
  salt: string
  secret: string
}

export interface CustomerRecord {
  id: string
  fullName: string
  phone: string
  email: string
  passwordHash: string
  salt: string
  createdAt: string
}

export interface PublicCustomer {
  id: string
  fullName: string
  phone: string
  email: string
}

function hashPassword(password: string, salt: string): string {
  return crypto
    .pbkdf2Sync(password, salt, 10000, 64, 'sha512')
    .toString('hex')
}

function normalizePhone(input: string): string {
  return input.replace(/[^0-9]/g, '')
}

async function saveAuthRecord(record: AdminAuthRecord): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabaseUpsert(
      'novera_kv',
      {
        key: KV_ADMIN_KEY,
        value: record,
        updated_at: new Date().toISOString(),
      },
      'key'
    )
    return
  }

  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(AUTH_FILE, JSON.stringify(record, null, 2), 'utf-8')
}

async function getOrInitAuthRecord(): Promise<AdminAuthRecord> {
  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseSelect<{ key: string; value: AdminAuthRecord }>(
        'novera_kv',
        `select=key,value&key=eq.${KV_ADMIN_KEY}&limit=1`
      )
      if (rows[0]?.value?.passwordHash) {
        return rows[0].value
      }
    } catch {
      // Fall through to initialize
    }
  } else {
    try {
      const raw = await fs.readFile(AUTH_FILE, 'utf-8')
      return JSON.parse(raw) as AdminAuthRecord
    } catch {
      // Fall through to initialize
    }
  }

  const defaultUser = process.env.ADMIN_USERNAME || 'admin'
  const defaultPass = process.env.ADMIN_PASSWORD || 'novera2026'
  const salt = crypto.randomBytes(16).toString('hex')
  const secret = crypto.randomBytes(32).toString('hex')
  const record: AdminAuthRecord = {
    username: defaultUser,
    passwordHash: hashPassword(defaultPass, salt),
    salt,
    secret,
  }
  await saveAuthRecord(record)
  return record
}

function signToken(payload: string, secret: string): string {
  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex')
  return `${payload}.${sig}`
}

function verifyToken(token: string, secret: string): string | null {
  const lastDot = token.lastIndexOf('.')
  if (lastDot === -1) return null
  const payload = token.slice(0, lastDot)
  const expected = signToken(payload, secret)
  if (token.length !== expected.length) return null
  const valid = crypto.timingSafeEqual(
    Buffer.from(token),
    Buffer.from(expected)
  )
  return valid ? payload : null
}

// ---------- ADMIN AUTH ----------
export async function verifyAdminCredentials(
  username: string,
  password: string
): Promise<boolean> {
  const record = await getOrInitAuthRecord()
  if (username.trim().toLowerCase() !== record.username.toLowerCase()) {
    return false
  }
  const candidate = hashPassword(password, record.salt)
  return crypto.timingSafeEqual(
    Buffer.from(candidate),
    Buffer.from(record.passwordHash)
  )
}

export async function createAdminSession(username: string): Promise<string> {
  const record = await getOrInitAuthRecord()
  const payload = `${username}:${Date.now()}`
  return signToken(payload, record.secret)
}

export async function getAdminSession(): Promise<{ username: string } | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  const record = await getOrInitAuthRecord()
  const payload = verifyToken(token, record.secret)
  if (!payload) return null
  const username = payload.split(':')[0]
  return username ? { username } : null
}

export async function updateAdminPassword(
  newUsername: string,
  newPassword: string
): Promise<void> {
  const record = await getOrInitAuthRecord()
  const salt = crypto.randomBytes(16).toString('hex')
  const updated: AdminAuthRecord = {
    username: newUsername.trim() || record.username,
    passwordHash: hashPassword(newPassword, salt),
    salt,
    secret: crypto.randomBytes(32).toString('hex'),
  }
  await saveAuthRecord(updated)
}

// ---------- CUSTOMER ACCOUNTS ----------
async function readCustomers(): Promise<CustomerRecord[]> {
  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseSelect<{ key: string; value: CustomerRecord[] }>(
        'novera_kv',
        `select=key,value&key=eq.${KV_CUSTOMERS_KEY}&limit=1`
      )
      if (Array.isArray(rows[0]?.value)) {
        return rows[0].value
      }
      return []
    } catch {
      return []
    }
  }

  try {
    const raw = await fs.readFile(CUSTOMERS_FILE, 'utf-8')
    return JSON.parse(raw) as CustomerRecord[]
  } catch {
    return []
  }
}

async function saveCustomers(list: CustomerRecord[]): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabaseUpsert(
      'novera_kv',
      {
        key: KV_CUSTOMERS_KEY,
        value: list,
        updated_at: new Date().toISOString(),
      },
      'key'
    )
    return
  }

  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(CUSTOMERS_FILE, JSON.stringify(list, null, 2), 'utf-8')
}

export async function registerCustomer(input: {
  fullName: string
  phone: string
  email?: string
  password: string
}): Promise<{ ok: true; user: PublicCustomer } | { ok: false; error: string }> {
  const fullName = input.fullName.trim()
  const phone = normalizePhone(input.phone)
  const email = (input.email || '').trim().toLowerCase()
  const password = input.password

  if (!fullName || phone.length < 8) {
    return {
      ok: false,
      error: 'Vui lòng nhập đầy đủ họ tên và số điện thoại hợp lệ.',
    }
  }
  if (password.length < 6) {
    return { ok: false, error: 'Mật khẩu cần tối thiểu 6 ký tự.' }
  }

  const adminRecord = await getOrInitAuthRecord()
  if (
    email &&
    email === adminRecord.username.toLowerCase()
  ) {
    return { ok: false, error: 'Email này không khả dụng.' }
  }

  const customers = await readCustomers()
  const dupPhone = customers.some((c) => normalizePhone(c.phone) === phone)
  if (dupPhone) {
    return {
      ok: false,
      error: 'Số điện thoại này đã được đăng ký. Vui lòng đăng nhập.',
    }
  }
  if (email && customers.some((c) => c.email && c.email === email)) {
    return {
      ok: false,
      error: 'Email này đã được đăng ký. Vui lòng đăng nhập.',
    }
  }

  const salt = crypto.randomBytes(16).toString('hex')
  const created: CustomerRecord = {
    id: `usr-${Date.now()}`,
    fullName,
    phone,
    email,
    passwordHash: hashPassword(password, salt),
    salt,
    createdAt: new Date().toISOString(),
  }

  customers.unshift(created)
  await saveCustomers(customers)

  return {
    ok: true,
    user: {
      id: created.id,
      fullName: created.fullName,
      phone: created.phone,
      email: created.email,
    },
  }
}

export async function verifyCustomerCredentials(
  identifier: string,
  password: string
): Promise<PublicCustomer | null> {
  const trimmed = identifier.trim()
  const normPhone = normalizePhone(trimmed)
  const lowerEmail = trimmed.toLowerCase()
  const customers = await readCustomers()

  const found = customers.find(
    (c) =>
      (normPhone.length >= 8 && normalizePhone(c.phone) === normPhone) ||
      (c.email && c.email.toLowerCase() === lowerEmail)
  )
  if (!found) return null

  const candidate = hashPassword(password, found.salt)
  const valid = crypto.timingSafeEqual(
    Buffer.from(candidate),
    Buffer.from(found.passwordHash)
  )
  if (!valid) return null

  return {
    id: found.id,
    fullName: found.fullName,
    phone: found.phone,
    email: found.email,
  }
}

export async function createUserSession(userId: string): Promise<string> {
  const record = await getOrInitAuthRecord()
  const payload = `${userId}:${Date.now()}`
  return signToken(payload, record.secret)
}

export async function getUserSession(): Promise<PublicCustomer | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(USER_SESSION_COOKIE)?.value
  if (!token) return null
  const record = await getOrInitAuthRecord()
  const payload = verifyToken(token, record.secret)
  if (!payload) return null
  const userId = payload.split(':')[0]
  if (!userId) return null
  const customers = await readCustomers()
  const found = customers.find((c) => c.id === userId)
  if (!found) return null
  return {
    id: found.id,
    fullName: found.fullName,
    phone: found.phone,
    email: found.email,
  }
}
