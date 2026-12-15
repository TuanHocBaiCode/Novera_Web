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
const KV_KEY = 'admin_auth'
export const SESSION_COOKIE = 'novera_admin_session'

interface AdminAuthRecord {
  username: string
  passwordHash: string
  salt: string
  secret: string
}

function hashPassword(password: string, salt: string): string {
  return crypto
    .pbkdf2Sync(password, salt, 10000, 64, 'sha512')
    .toString('hex')
}

async function saveAuthRecord(record: AdminAuthRecord): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabaseUpsert(
      'novera_kv',
      {
        key: KV_KEY,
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
        `select=key,value&key=eq.${KV_KEY}&limit=1`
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
