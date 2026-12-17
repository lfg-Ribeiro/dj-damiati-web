# DJ Damiati — Site Oficial & Painel Administrativo

Plataforma web oficial do **DJ Damiati** (Foz do Iguaçu / PR), desenvolvida para apresentação artística, captação de orçamentos via WhatsApp e gestão completa de conteúdo pelo próprio contratante ou equipe.

🌐 **Em produção:** [www.djdamiati.com.br](https://www.djdamiati.com.br)

---

## Principais Funcionalidades

### Site Público

- **Landing Page Responsiva:** Identidade visual em preto (`#09090B` / `#121216`) com acentos em Vermelho Palco (`#EF4444`) e Azul Elétrico (`#3B82F6`), além de ícones/favicon personalizados do mascote.
- **Orçamento Rápido via WhatsApp:** Botões contextuais por modalidade de evento e botão flutuante direcionando diretamente para o atendimento (`5545998558106`).
- **Carrossel Contínuo de Artistas:** Faixa infinita exibindo logotipos de artistas e projetos em destaque, ordenados dinamicamente.
- **Galeria de Fotos Otimizada:** Lightbox com pré-carregamento invisível das imagens adjacentes (`next/image` nas dimensões responsivas exatas) e suporte a deslize (_swipe_) em dispositivos móveis.
- **Central do Contratante / Mídia Kit:** Download direto de Press Kit, Rider Técnico e pacote completo **"Baixar Todas as Fotos (.ZIP)"** montado no próprio navegador via `fflate` (com barra de progresso e sem limite de payload serverless), além de suporte a link externo opcional.
- **SEO & Performance:** Pré-renderização estática com revalidação ISR, `sitemap.xml`, `robots.txt` e metadados OpenGraph apontados para o domínio oficial.
- **Créditos Profissionais no Rodapé:** Assinatura discreta centralizada em `src/config/site.ts` (`DEVELOPER_CREDIT`).

### Painel Administrativo (`/admin`)

- **Acesso Oculto & RBAC:** Atalho discreto na página inicial (5 cliques rápidos no logo **DJ DAMIATI.**) e autenticação segura com **Auth.js v5** (`trustHost` configurado para produção na Vercel).
- **CRUDs Completos:** Gestão de **Agenda** (`/admin/agenda`), **Artistas em Destaque** (`/admin/artistas`), **Modalidades** (`/admin/modalidades`), **Mídia/Vídeos** (`/admin/midia`), **Documentos** (`/admin/documentos`), **Usuários** (`/admin/usuarios`) e **Configurações** (`/admin/configuracoes`).
- **Uploads Seguros:** Envio de imagens, logos e PDFs direto para o **Supabase Storage** via _Signed URLs_ e revalidação imediata de cache após cada alteração.

---

## Stack Tecnológica

- **Framework:** Next.js 16 (App Router + Turbopack)
- **Linguagem:** TypeScript
- **Estilização:** Tailwind CSS v4
- **Banco de Dados & ORM:** PostgreSQL (Supabase `sa-east-1`) + Prisma ORM (com políticas RLS)
- **Armazenamento de Arquivos:** Supabase Storage (`dj-media`)
- **Autenticação & Validação:** Auth.js v5 & Zod
- **Compactação Client-Side:** `fflate`
- **Hospedagem & DNS:** Vercel + Registro.br

---

## Como Executar Localmente

1. **Clone o repositório e instale as dependências:**

   ```bash
   git clone [https://github.com/lfg-Ribeiro/dj-damiati-web.git](https://github.com/lfg-Ribeiro/dj-damiati-web.git)
   cd dj-damiati-web
   npm install
   ```

2. **Configure o arquivo `.env` na raiz do projeto (exemplo):**

   ```env
   DATABASE_URL="sua_url_do_supabase"
   DIRECT_URL="sua_url_direta_do_supabase"
   AUTH_SECRET="sua_chave_secreta"
   AUTH_URL="http://localhost:3000"
   NEXT_PUBLIC_SUPABASE_URL="[https://seu-projeto.supabase.co](https://seu-projeto.supabase.co)"
   SUPABASE_SERVICE_ROLE_KEY="sua_service_role_key"
   SUPABASE_STORAGE_BUCKET="dj-media"
   NEXT_PUBLIC_SITE_URL="http://localhost:3000"
   ```

3. **Sincronize o banco e inicie o servidor:**

   ```bash
   npx prisma generate
   npx prisma db push
   npm run dev
   ```

4. Acesse `http://localhost:3000`.

---

## Estrutura Principal

- `src/app/` — Rotas públicas, rotas `/admin`, API routes (`/api/admin/upload`, `/api/auth/[...nextauth]`), `icon.png`, `apple-icon.png`, `sitemap.ts` e `robots.ts`
- `src/components/site/` — Componentes da landing page, galeria com preload, download ZIP e rodapé
- `src/config/site.ts` — Identidade central e constante `DEVELOPER_CREDIT`
- `src/lib/` — Configuração do Prisma, Auth.js (`src/lib/auth.ts`) e utilitários

---

## Desenvolvimento

Desenvolvido por **[Luan Ribeiro](https://wa.me/5545920025315?text=Ol%C3%A1%2C%20Luan!%20Vi%20o%20site%20do%20DJ%20Damiati%20e%20gostaria%20de%20conversar%20sobre%20um%20projeto.)**.
