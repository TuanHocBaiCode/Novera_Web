import fs from 'fs/promises'
import path from 'path'
import { DEFAULT_SITE_CONTENT, SiteContent } from '@/lib/content-types'
import {
  isSupabaseConfigured,
  supabaseSelect,
  supabaseUpsert,
} from '@/lib/supabase-rest'

const DATA_DIR = path.join(process.cwd(), 'data')
const CONTENT_FILE = path.join(DATA_DIR, 'site-content.json')
const KV_KEY = 'site_content'

function mergeWithDefaults(parsed: Partial<SiteContent>): SiteContent {
  return {
    ...DEFAULT_SITE_CONTENT,
    ...parsed,
    brand: {
      ...DEFAULT_SITE_CONTENT.brand,
      ...(parsed.brand || {}),
    },
    decorGiaTien:
      Array.isArray(parsed.decorGiaTien) && parsed.decorGiaTien.length > 0
        ? parsed.decorGiaTien
        : DEFAULT_SITE_CONTENT.decorGiaTien,
    decorSuKien:
      Array.isArray(parsed.decorSuKien) && parsed.decorSuKien.length > 0
        ? parsed.decorSuKien
        : DEFAULT_SITE_CONTENT.decorSuKien,
  }
}

export async function readSiteContent(): Promise<SiteContent> {
  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseSelect<{ key: string; value: Partial<SiteContent> }>(
        'novera_kv',
        `select=key,value&key=eq.${KV_KEY}&limit=1`
      )
      if (rows[0]?.value) {
        return mergeWithDefaults(rows[0].value)
      }
      return DEFAULT_SITE_CONTENT
    } catch {
      return DEFAULT_SITE_CONTENT
    }
  }

  try {
    const raw = await fs.readFile(CONTENT_FILE, 'utf-8')
    return mergeWithDefaults(JSON.parse(raw) as Partial<SiteContent>)
  } catch {
    return DEFAULT_SITE_CONTENT
  }
}

export async function writeSiteContent(content: SiteContent): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabaseUpsert(
      'novera_kv',
      {
        key: KV_KEY,
        value: content,
        updated_at: new Date().toISOString(),
      },
      'key'
    )
    return
  }

  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(CONTENT_FILE, JSON.stringify(content, null, 2), 'utf-8')
}

export async function resetSiteContent(): Promise<SiteContent> {
  await writeSiteContent(DEFAULT_SITE_CONTENT)
  return DEFAULT_SITE_CONTENT
}
