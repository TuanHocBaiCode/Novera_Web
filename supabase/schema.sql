-- Chạy toàn bộ đoạn SQL này trong Supabase Dashboard -> SQL Editor -> New Query -> Run

-- 1. Bảng lưu cấu hình website (site_content) & tài khoản Admin (admin_auth)
create table if not exists public.novera_kv (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Bảng lưu Đơn hàng Mua / Cho thuê
create table if not exists public.novera_orders (
  id text primary key,
  code text not null,
  phone text not null,
  status text not null default 'moi',
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_novera_orders_phone on public.novera_orders (phone);
create index if not exists idx_novera_orders_created on public.novera_orders (created_at desc);

-- 3. Bảng lưu Lịch hẹn Atelier
create table if not exists public.novera_bookings (
  id text primary key,
  code text not null,
  phone text not null,
  status text not null default 'moi',
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_novera_bookings_phone on public.novera_bookings (phone);
create index if not exists idx_novera_bookings_created on public.novera_bookings (created_at desc);

-- 4. Bật Row Level Security & cấp quyền cho service_role
alter table public.novera_kv enable row level security;
alter table public.novera_orders enable row level security;
alter table public.novera_bookings enable row level security;

grant usage on schema public to service_role;
grant all on table public.novera_kv to service_role;
grant all on table public.novera_orders to service_role;
grant all on table public.novera_bookings to service_role;

-- 5. Tạo Storage Bucket công khai cho ảnh upload từ Admin
insert into storage.buckets (id, name, public)
values ('novera-media', 'novera-media', true)
on conflict (id) do nothing;

-- Cho phép mọi người xem ảnh trong bucket novera-media
drop policy if exists "Public read novera-media" on storage.objects;
create policy "Public read novera-media"
on storage.objects for select
using (bucket_id = 'novera-media');
