-- Emily Fotos — schema principal
-- Convenção: nomes de tabela/coluna em português (domínio do negócio),
-- para casar com o vocabulário da fotógrafa e dos clientes.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles: estende auth.users com o papel do usuário (admin | client).
-- Toda linha aqui tem o mesmo id do auth.users correspondente.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'client')),
  nome text not null,
  telefone text,
  criado_em timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- clients: ficha de cliente cadastrada pelo admin. Pode ou não já ter
-- login (profile_id fica nulo até o cliente aceitar o convite e criar conta).
-- ---------------------------------------------------------------------------
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles (id) on delete set null,
  nome text not null,
  email text not null unique,
  telefone text,
  evento text,
  criado_por uuid not null references public.profiles (id),
  criado_em timestamptz not null default now()
);

create index if not exists clients_profile_id_idx on public.clients (profile_id);

-- ---------------------------------------------------------------------------
-- galleries: um evento/ensaio. Senha extra (opcional) é guardada como hash,
-- nunca em texto plano. Expiração opcional revoga acesso automaticamente.
-- ---------------------------------------------------------------------------
create table if not exists public.galleries (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text,
  data_evento date,
  senha_extra_hash text,
  expira_em timestamptz,
  admin_id uuid not null references public.profiles (id),
  criado_em timestamptz not null default now()
);

-- gallery_clients: vínculo N:N — uma galeria pode atender mais de um cliente
-- (ex: casamento com noivo e noiva com logins separados).
create table if not exists public.gallery_clients (
  gallery_id uuid not null references public.galleries (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  primary key (gallery_id, client_id)
);

-- ---------------------------------------------------------------------------
-- photos: um arquivo por linha. JPG e RAW da mesma foto são duas linhas
-- independentes (permite que só o JPG tenha preview, e cada um seja baixado
-- e contabilizado separadamente, como pedido).
-- ---------------------------------------------------------------------------
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  gallery_id uuid not null references public.galleries (id) on delete cascade,
  nome_arquivo text not null,
  tipo text not null check (tipo in ('jpg', 'raw')),
  storage_path_original text not null,
  storage_path_preview text,
  tamanho_bytes bigint not null default 0,
  largura int,
  altura int,
  criado_em timestamptz not null default now()
);

create index if not exists photos_gallery_id_idx on public.photos (gallery_id);

-- ---------------------------------------------------------------------------
-- downloads: log de cada download efetivo (não apenas geração de signed URL),
-- usado para o indicador "já baixado" e para as estatísticas do dashboard.
-- ---------------------------------------------------------------------------
create table if not exists public.downloads (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.photos (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  tipo_baixado text not null check (tipo_baixado in ('jpg', 'raw')),
  criado_em timestamptz not null default now()
);

create index if not exists downloads_photo_id_idx on public.downloads (photo_id);
create index if not exists downloads_client_id_idx on public.downloads (client_id);

-- ---------------------------------------------------------------------------
-- login_attempts: alimenta o rate limiting do endpoint de login
-- (ver 0004_rate_limit.sql).
-- ---------------------------------------------------------------------------
create table if not exists public.login_attempts (
  id bigint generated always as identity primary key,
  email text not null,
  ip text not null,
  sucesso boolean not null,
  criado_em timestamptz not null default now()
);

create index if not exists login_attempts_email_idx on public.login_attempts (email, criado_em desc);
create index if not exists login_attempts_ip_idx on public.login_attempts (ip, criado_em desc);
