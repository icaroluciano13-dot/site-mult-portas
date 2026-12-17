-- ============================================================
-- Mult Portas — complemento para o guia no GitHub Pages
-- Rode este arquivo inteiro no SQL Editor do projeto Supabase
-- (depois do schema inicial profiles/marketing_days/messages/user_state).
--
-- O cadastro e o login já funcionam sem ele. Este complemento libera:
--   1) coluna branch (filial) em profiles, com preenchimento do que já
--      estiver guardado em appearance.branch;
--   2) a conta interna de manutenção (usuário "admin", acessada logando
--      admin/admin no formulário normal) como administradora no RLS,
--      para o controle de contas listar e editar os funcionários.
-- ============================================================

alter table public.profiles
  add column if not exists branch text
  check (branch in ('Araraquara', 'São Carlos'));

update public.profiles
set branch = appearance ->> 'branch'
where branch is null
  and appearance ->> 'branch' in ('Araraquara', 'São Carlos');

-- Admin = role admin OU a conta interna de manutenção.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and active
      and (role = 'admin' or username = 'admin')
  );
$$;

-- Garante o acesso da Data API para usuários logados (o RLS continua
-- decidindo linha a linha; anônimo segue sem acesso).
grant select, insert, update, delete
  on public.profiles, public.user_state, public.marketing_days, public.messages
  to authenticated;
