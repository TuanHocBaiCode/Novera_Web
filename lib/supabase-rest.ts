export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  )
}

function getConfig() {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '')
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim()
  const bucket = (process.env.SUPABASE_BUCKET || 'novera-media').trim()
  return { url, key, bucket }
}

function baseHeaders(extra?: Record<string, string>): Record<string, string> {
  const { key } = getConfig()
  // Supabase's new sb_secret_ keys are NOT JWTs and must ONLY be passed in `apikey`,
  // whereas legacy service_role JWTs (eyJ...) also use `Authorization: Bearer`.
  const isLegacyJwt = key.startsWith('eyJ')
  return {
    apikey: key,
    ...(isLegacyJwt ? { Authorization: `Bearer ${key}` } : {}),
    ...extra,
  }
}

export async function supabaseSelect<T>(
  table: string,
  query: string
): Promise<T[]> {
  const { url } = getConfig()
  const res = await fetch(`${url}/rest/v1/${table}?${query}`, {
    headers: baseHeaders({ Accept: 'application/json' }),
    cache: 'no-store',
  })
  if (!res.ok) {
    throw new Error(`Supabase select ${table} failed: ${res.status}`)
  }
  return (await res.json()) as T[]
}

export async function supabaseUpsert(
  table: string,
  row: Record<string, unknown>,
  onConflict?: string
): Promise<void> {
  const { url } = getConfig()
  const qs = onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : ''
  const res = await fetch(`${url}/rest/v1/${table}${qs}`, {
    method: 'POST',
    headers: baseHeaders({
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    }),
    body: JSON.stringify(row),
  })
  if (!res.ok) {
    throw new Error(`Supabase upsert ${table} failed: ${res.status}`)
  }
}

export async function supabaseDelete(
  table: string,
  query: string
): Promise<void> {
  const { url } = getConfig()
  const res = await fetch(`${url}/rest/v1/${table}?${query}`, {
    method: 'DELETE',
    headers: baseHeaders({ Prefer: 'return=minimal' }),
  })
  if (!res.ok) {
    throw new Error(`Supabase delete ${table} failed: ${res.status}`)
  }
}

export async function supabaseUploadImage(
  fileName: string,
  buffer: Buffer,
  contentType: string
): Promise<string> {
  const { url, bucket } = getConfig()
  const objectPath = `uploads/${fileName}`
  const res = await fetch(
    `${url}/storage/v1/object/${encodeURIComponent(bucket)}/${objectPath}`,
    {
      method: 'POST',
      headers: baseHeaders({
        'Content-Type': contentType || 'image/jpeg',
        'x-upsert': 'true',
      }),
      body: new Uint8Array(buffer),
    }
  )
  if (!res.ok) {
    throw new Error(`Supabase upload failed: ${res.status}`)
  }
  return `${url}/storage/v1/object/public/${bucket}/${objectPath}`
}
