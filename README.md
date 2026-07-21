# Emily Fotos

Plataforma para uma fotógrafa profissional entregar fotos (JPG + RAW) aos seus clientes: painel admin para gerenciar clientes/galerias/uploads, e painel do cliente para visualizar e baixar as fotos com segurança.

## Stack

- **Next.js 16 (App Router, TypeScript)** — as páginas React são o frontend; as Route Handlers em `app/api/**` são o backend (organizadas em camadas: `lib/services`, `lib/validators`, `lib/supabase`).
- **Supabase** — Postgres (dados), Auth (login), Storage (arquivos), tudo no free tier.
- **Tailwind CSS + Framer Motion** — visual minimalista, tons neutros com um único destaque em âmbar, animações suaves.
- **client-zip** — monta o "baixar tudo em ZIP" inteiramente no navegador (sem servidor segurando arquivos RAW gigantes em memória).

## Estrutura de pastas

```
app/
  setup/                   # bootstrap do primeiro admin (só funciona enquanto não existir nenhum)
  (auth)/login/            # tela de login (admin + cliente)
  (auth)/esqueci-senha/    # solicitar link de redefinição de senha
  (auth)/redefinir-senha/  # criar nova senha (callback do link enviado por e-mail)
  (admin)/admin/           # painel da fotógrafa (protegido por role=admin), inclui /administradores
  (client)/minhas-galerias/# painel do cliente (protegido por role=client)
  api/                     # Route Handlers = "backend": auth, setup, admins, clients, galleries, photos, downloads, stats
lib/
  supabase/                # 3 clients Supabase: server (RLS + cookies), browser (RLS), admin (service role)
  services/                # regras de negócio: auth, client, gallery, photo, download, storage-usage, stats
  validators/               # validação de entrada (zod) — upload, login, formulários
  utils/                    # watermark (canvas), zip-download (client-zip), formatação
  types/                    # tipos do schema do banco
components/
  ui/                      # Button, Input, Modal, Badge, ProgressBar, EmptyState
  admin/ client/ layout/    # componentes específicos de cada painel
supabase/migrations/        # SQL: schema, RLS (RBAC), buckets de Storage, rate limiting de login
proxy.ts                     # refresh de sessão + redirecionamento por papel (RBAC de rota)
netlify.toml                 # build + plugin oficial do Next.js na Netlify
```

## Como rodar localmente

### 1. Criar o projeto Supabase (gratuito)

1. Crie uma conta em [supabase.com](https://supabase.com) e um novo projeto (free tier).
2. Em **SQL Editor**, rode, nesta ordem, o conteúdo de cada arquivo em `supabase/migrations/`:
   `0001_schema.sql` → `0002_rls_policies.sql` → `0003_storage_buckets.sql` → `0004_rate_limit.sql`.
   (Ou use a CLI do Supabase: `supabase link` + `supabase db push`.)
3. Em **Project Settings > API**, copie a `Project URL`, a chave `anon public` e a chave `service_role`.

### 2. Configurar o projeto

```bash
npm install
cp .env.example .env.local
# preencha NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY
npm run dev
```

### 3. Criar a conta da fotógrafa (primeiro admin)

Acesse `http://localhost:3000/setup` — essa tela só existe **enquanto nenhum admin foi criado ainda**: preencha nome, e-mail e senha e você já entra logada como administradora. Depois desse primeiro acesso, a rota `/setup` se desativa sozinha (a API recusa criar um segundo admin por ali) e a tela de login passa a mostrar o link "Primeiro acesso" só se ainda não existir nenhum admin.

Para adicionar **outros** administradores depois (ex: uma sócia, uma assistente), use a aba **Administradores** dentro do painel — dá pra convidar alguém novo por e-mail (gera senha provisória) ou promover um cliente que já tenha login próprio.

### 4. "Esqueci minha senha"

O fluxo usa o Supabase Auth diretamente do navegador (`supabase.auth.resetPasswordForEmail` / `updateUser`), sem passar pelo nosso backend — é assim que o próprio Supabase recomenda, e reduz a superfície de ataque (o backend nunca vê a senha nova). Duas coisas para funcionar em produção:

1. No Supabase Dashboard, em **Authentication > URL Configuration**, adicione a URL do seu site publicado (ex: `https://emily-fotos.netlify.app`) em **Site URL** e `https://SEU-SITE/redefinir-senha` em **Redirect URLs** — sem isso o link do e-mail não redireciona de volta pro app.
2. O free tier do Supabase envia e-mails de autenticação (recuperação de senha, convite) com um limite baixo por hora usando o servidor de e-mail deles por padrão. Se for usar em produção com volume, configure um provedor SMTP próprio em **Authentication > Emails > SMTP Settings** (qualquer um com camada gratuita, como Resend ou Brevo, serve).

## Como publicar gratuitamente (Netlify)

1. Suba o código para um repositório no GitHub.
2. Em [netlify.com](https://netlify.com), **Add new site > Import an existing project** e aponte para o repositório — a Netlify detecta o Next.js automaticamente e usa o `@netlify/plugin-nextjs` (já declarado em `netlify.toml`) para publicar tanto as páginas quanto as Route Handlers (backend) como Netlify Functions, num único deploy.
3. Em **Site configuration > Environment variables**, adicione as 4 variáveis do `.env.local`.
4. Deploy. Depois, configure a URL do site publicado no Supabase conforme o passo 4 acima (necessário para login normal também, não só para redefinir senha).

## Variáveis de ambiente

| Variável | Onde conseguir | Observação |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings > API | pública |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings > API | pública, protegida por RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings > API | **secreta** — só no servidor (env vars da Netlify), nunca no navegador |
| `NEXT_PUBLIC_STORAGE_LIMITE_GB` | você define | usado só para calcular o aviso de espaço no dashboard |

## Segurança — o que já está implementado

- Autenticação via Supabase Auth com cookies **httpOnly** (`@supabase/ssr`) — nenhum token em `localStorage`.
- RBAC em duas camadas: **RLS no Postgres** (`supabase/migrations/0002_rls_policies.sql`) + checagem explícita em cada Route Handler (`lib/services/route-guard.ts`), já que os services usam a `service_role` key (que ignora RLS) para poder assinar URLs e gerenciar Storage.
- Senha de login gerenciada pelo Supabase Auth (nunca em texto puro); senha extra de galeria com hash `bcrypt`.
- Validação de tipo/tamanho de arquivo no navegador **e** no servidor (`lib/validators/upload.validator.ts`) antes de emitir qualquer URL de upload.
- Buckets de Storage **privados** — toda leitura/escrita passa por uma signed URL de curta duração gerada depois da checagem de RBAC; não existem links diretos/permanentes.
- Rate limiting de login: 5 tentativas falhas por e-mail/IP em 15 minutos bloqueiam novas tentativas (`supabase/migrations/0004_rate_limit.sql`).
- `proxy.ts` (Proxy — a evolução do antigo `middleware.ts` a partir do Next.js 16) bloqueia `/admin/*` para quem não é admin e `/minhas-galerias/*` para quem não é cliente, antes mesmo da página carregar.
- `/setup` só cria conta admin enquanto **nenhum** admin existir — a checagem é refeita na API (`app/api/setup/route.ts`), não só na tela, então nem chamando o endpoint direto dá pra criar um segundo admin por ali. Depois do primeiro admin, novos admins só são criados por quem já é admin (aba **Administradores** no painel).
- `/esqueci-senha` sempre responde com a mesma mensagem genérica, exista ou não aquele e-mail cadastrado — evita que alguém use o formulário para descobrir quais e-mails têm conta.

## Limitações do free tier — importante

O free tier do Supabase tem um limite de armazenamento relativamente pequeno (na ordem de 1GB, dependendo do plano vigente na Supabase), e **arquivos RAW pesam 30–100MB cada** — ou seja, o espaço acaba rápido. Para lidar com isso:

- O dashboard admin (`/admin`) mostra uma barra de uso de espaço com aviso quando passar de 80%/95% do limite configurado em `NEXT_PUBLIC_STORAGE_LIMITE_GB`.
- Qualquer galeria pode ser **excluída com um clique** em `/admin/galerias` — isso remove os arquivos do Storage e libera espaço imediatamente.
- Se o volume de RAW crescer muito, vale considerar fazer upgrade do plano Supabase (pago) ou arquivar RAWs de galerias antigas fora da plataforma depois que o cliente já baixou.

## O que fica para uma próxima etapa (fora do escopo inicial)

- Envio automático de e-mail com o convite/senha provisória do cliente (hoje a senha aparece na tela para a fotógrafa copiar e enviar manualmente).
