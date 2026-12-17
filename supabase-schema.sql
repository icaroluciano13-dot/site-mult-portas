-- ============================================================
-- Mult Portas — schema Supabase
-- Rode este arquivo inteiro no SQL Editor do seu projeto.
-- Depois preencha config.js com a URL e a anon key do projeto.
-- Nunca coloque a service_role key no site.
-- ============================================================

create extension if not exists pgcrypto;
create extension if not exists citext;

-- ---------- perfis ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username citext not null unique,
  nome text not null,
  role text not null default 'vendedor' check (role in ('vendedor', 'admin')),
  active boolean not null default true,
  appearance jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- marketing diário ----------
create table if not exists public.marketing_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  interagindo integer not null default 0 check (interagindo >= 0),
  nao_interagindo integer not null default 0 check (nao_interagindo >= 0),
  via_fone integer not null default 0 check (via_fone >= 0),
  presencial_novo integer not null default 0 check (presencial_novo >= 0),
  presencial_cliente integer not null default 0 check (presencial_cliente >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, day)
);

create index if not exists marketing_days_user_day_idx
  on public.marketing_days (user_id, day desc);

-- ---------- mensagens rápidas ----------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  category text not null default 'Geral',
  body text not null,
  favorite boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists messages_user_order_idx
  on public.messages (user_id, sort_order);

-- ---------- updated_at automático ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists marketing_days_set_updated_at on public.marketing_days;
create trigger marketing_days_set_updated_at
  before update on public.marketing_days
  for each row execute function public.set_updated_at();

drop trigger if exists messages_set_updated_at on public.messages;
create trigger messages_set_updated_at
  before update on public.messages
  for each row execute function public.set_updated_at();

-- ---------- perfil automático ao criar usuário no Auth ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, nome)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'nome', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- quem é admin ----------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and active
  );
$$;

-- Impede vendedor de se promover ou se reativar sozinho.
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    new.role := old.role;
    new.active := old.active;
    new.username := old.username;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_fields on public.profiles;
create trigger profiles_protect_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- ---------- RLS ----------
alter table public.profiles enable row level security;
alter table public.marketing_days enable row level security;
alter table public.messages enable row level security;

-- profiles: cada um vê/edita o seu; admin vê e edita todos.
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_insert_own_or_admin" on public.profiles;
create policy "profiles_insert_own_or_admin"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin"
  on public.profiles for update
  to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin"
  on public.profiles for delete
  to authenticated
  using (public.is_admin());

-- marketing_days: dono ou admin.
drop policy if exists "marketing_select_own_or_admin" on public.marketing_days;
create policy "marketing_select_own_or_admin"
  on public.marketing_days for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "marketing_insert_own_or_admin" on public.marketing_days;
create policy "marketing_insert_own_or_admin"
  on public.marketing_days for insert
  to authenticated
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "marketing_update_own_or_admin" on public.marketing_days;
create policy "marketing_update_own_or_admin"
  on public.marketing_days for update
  to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "marketing_delete_own_or_admin" on public.marketing_days;
create policy "marketing_delete_own_or_admin"
  on public.marketing_days for delete
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- messages: dono ou admin.
drop policy if exists "messages_select_own_or_admin" on public.messages;
create policy "messages_select_own_or_admin"
  on public.messages for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "messages_insert_own_or_admin" on public.messages;
create policy "messages_insert_own_or_admin"
  on public.messages for insert
  to authenticated
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "messages_update_own_or_admin" on public.messages;
create policy "messages_update_own_or_admin"
  on public.messages for update
  to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "messages_delete_own_or_admin" on public.messages;
create policy "messages_delete_own_or_admin"
  on public.messages for delete
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- ============================================================
-- Depois de criar o primeiro usuário admin no Auth, promova ele:
-- update public.profiles set role = 'admin' where username = 'seu.usuario';
-- ============================================================

-- ---------- estado dos módulos (atendimentos, pedidos, estudo etc.) ----------
create table if not exists public.user_state (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.user_state enable row level security;
drop policy if exists "user_state_select_own_or_admin" on public.user_state;
create policy "user_state_select_own_or_admin" on public.user_state for select
  to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists "user_state_insert_own_or_admin" on public.user_state;
create policy "user_state_insert_own_or_admin" on public.user_state for insert
  to authenticated with check (user_id = auth.uid() or public.is_admin());
drop policy if exists "user_state_update_own_or_admin" on public.user_state;
create policy "user_state_update_own_or_admin" on public.user_state for update
  to authenticated using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
drop policy if exists "user_state_delete_own_or_admin" on public.user_state;
create policy "user_state_delete_own_or_admin" on public.user_state for delete
  to authenticated using (user_id = auth.uid() or public.is_admin());
