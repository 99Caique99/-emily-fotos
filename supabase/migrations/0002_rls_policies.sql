-- Emily Fotos — RBAC via Row Level Security
-- Regra geral: admin tem acesso total; cliente só vê o que está vinculado a
-- ele via gallery_clients. Isso é a "linha de defesa" no banco — as rotas de
-- API (route handlers) repetem essa checagem em código como segunda camada.

alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.galleries enable row level security;
alter table public.gallery_clients enable row level security;
alter table public.photos enable row level security;
alter table public.downloads enable row level security;
alter table public.login_attempts enable row level security;

-- ---------------------------------------------------------------------------
-- Funções auxiliares (security definer): rodam com o dono da tabela e por
-- isso não disparam recursão de RLS ao consultar `profiles`/`clients` de
-- dentro de uma policy de outra tabela.
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.current_client_id()
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select id from public.clients where profile_id = auth.uid() limit 1;
$$;

create or replace function public.client_has_gallery_access(p_gallery_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.gallery_clients gc
    join public.clients c on c.id = gc.client_id
    where gc.gallery_id = p_gallery_id and c.profile_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- inserts/deletes de profiles só acontecem via service role (criação de conta
-- admin/cliente é fluxo controlado pelo backend), então não há policy de
-- insert/delete para usuários comuns.

-- ---------------------------------------------------------------------------
-- clients
-- ---------------------------------------------------------------------------
create policy "clients_admin_all" on public.clients
  for all using (public.is_admin()) with check (public.is_admin());

create policy "clients_select_own" on public.clients
  for select using (profile_id = auth.uid());

-- ---------------------------------------------------------------------------
-- galleries
-- ---------------------------------------------------------------------------
create policy "galleries_admin_all" on public.galleries
  for all using (public.is_admin()) with check (public.is_admin());

create policy "galleries_select_linked_client" on public.galleries
  for select using (public.client_has_gallery_access(id));

-- ---------------------------------------------------------------------------
-- gallery_clients
-- ---------------------------------------------------------------------------
create policy "gallery_clients_admin_all" on public.gallery_clients
  for all using (public.is_admin()) with check (public.is_admin());

create policy "gallery_clients_select_own" on public.gallery_clients
  for select using (client_id = public.current_client_id());

-- ---------------------------------------------------------------------------
-- photos
-- ---------------------------------------------------------------------------
create policy "photos_admin_all" on public.photos
  for all using (public.is_admin()) with check (public.is_admin());

create policy "photos_select_linked_client" on public.photos
  for select using (public.client_has_gallery_access(gallery_id));

-- ---------------------------------------------------------------------------
-- downloads
-- ---------------------------------------------------------------------------
create policy "downloads_admin_all" on public.downloads
  for all using (public.is_admin()) with check (public.is_admin());

create policy "downloads_select_own" on public.downloads
  for select using (client_id = public.current_client_id());

-- inserts de downloads são feitos pelo backend com a service role key
-- (garante que o registro reflete exatamente o que foi assinado/liberado),
-- por isso não existe policy de insert para o papel "client" aqui.

-- ---------------------------------------------------------------------------
-- login_attempts: nunca exposto a clientes; só o backend (service role) lê/
-- escreve, e a função de rate limiting (0004) roda como security definer.
-- ---------------------------------------------------------------------------
create policy "login_attempts_admin_select" on public.login_attempts
  for select using (public.is_admin());
