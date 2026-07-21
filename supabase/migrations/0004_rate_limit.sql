-- Emily Fotos — rate limiting de login
--
-- Estratégia: conta tentativas malsucedidas por e-mail E por IP nos últimos
-- `p_janela_minutos` minutos. O Route Handler de login chama esta função
-- ANTES de tentar autenticar; se retornar true, responde 429 sem nem chamar
-- o Supabase Auth. Fica em SQL (em vez de um serviço externo tipo Redis)
-- para não depender de mais uma peça de infraestrutura no free tier.
create or replace function public.login_esta_bloqueado(
  p_email text,
  p_ip text,
  p_max_tentativas int default 5,
  p_janela_minutos int default 15
)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select (
    select count(*) from public.login_attempts
    where sucesso = false
      and criado_em > now() - make_interval(mins => p_janela_minutos)
      and (email = lower(p_email) or ip = p_ip)
  ) >= p_max_tentativas;
$$;

-- Registra uma tentativa (sucesso ou falha). Chamada pelo backend depois de
-- cada tentativa de login, independentemente do resultado.
create or replace function public.registrar_tentativa_login(
  p_email text,
  p_ip text,
  p_sucesso boolean
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.login_attempts (email, ip, sucesso)
  values (lower(p_email), p_ip, p_sucesso);
$$;

-- Limpeza opcional: tentativas antigas não precisam ficar guardadas para
-- sempre. Pode ser chamada por um cron/Edge Function futura; aqui só
-- deixamos a função pronta.
create or replace function public.limpar_tentativas_login_antigas()
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.login_attempts where criado_em < now() - interval '30 days';
$$;
