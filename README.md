# poro

## Monorepo (web + iOS + Android)

```
apps/customer   app do cliente (Expo)
apps/admin      app do lojista (Expo): login, pedidos, catálogo
packages/core   domínio puro (tipos, cálculo, formatação, contratos de repositório)
packages/ui     tema e componentes React Native compartilhados
```

```bash
npm install                 # na raiz
npm run customer -- web     # ou ios / android
npm run admin -- web
npm run typecheck && npm run lint
```

Contas demo: cliente `demo@poro.app` / `demo1234`, dono da rede `admin@poro.app` / `admin123`, gerente da Filial Batel `gerente@poro.app` / `gerente123`.

### Modelo de filiais

Uma rede (tenant) com várias filiais. O catálogo é central; preço, estoque e disponibilidade são por filial. Cada filial tem endereço, horários, taxa por zona de entrega, pedido mínimo e retirada. O cliente escolhe a filial (padrão: a que atende o endereço padrão); fora da área ou com a filial fechada o pedido é bloqueado (retirada continua possível). No admin, o dono alterna entre "Toda a rede" e cada filial e gerencia a equipe; o gerente fica preso à própria filial e não vê a equipe. Código de domínio em `packages/core/src/branches.ts`.

Os mocks do cliente e do admin não compartilham dados (origens e armazenamento distintos); isso só passa a funcionar com o banco.

Os dados são locais (AsyncStorage/memória) até haver banco:
- Cliente: `apps/customer/src/data/local-auth.ts` (login/cadastro) e `apps/customer/src/store/data.ts` (endereços, carteira, pedidos, favoritos, listas, notificações). Pedidos avançam de status por tempo (simulação).
- Admin: `apps/admin/src/data/mock-*.ts`. Troque os repositórios (`packages/core/src/orders.ts`, `auth.ts`, `extras.ts`) pelos do Supabase em `apps/admin/src/data/index.ts` e `apps/customer/src/data/index.ts`.
- Contatos de suporte e links: `apps/customer/src/config.ts`. Desligar `SHOW_DEMO_LOGIN` (cliente e admin) antes de publicar.

Requer Node 22.13+ ou 24.3+ (React Native 0.88).

### Publicação

- Web: um projeto Vercel por app, com Root Directory `apps/customer` ou `apps/admin` (cada um tem `vercel.json`, saída `dist`).
- Lojas: dentro de cada app, `npx eas-cli@latest build --platform all --profile production` e depois `npx eas-cli@latest submit --platform all`.
- Antes de publicar: trocar `com.poro.app` / `com.poro.admin` em cada `app.json` e substituir os ícones/splash em `assets/images`.

## MVP original (legado)

Projeto estático pronto para deploy na Vercel.

### Estrutura

- `index.html`: entrada principal usada pela Vercel
- `poro-mvp.html`: arquivo original do MVP
- `vercel.json`: configuração simples de deploy estático

## Publicação na Vercel

1. Importe este repositório na Vercel.
2. Deixe o framework como `Other`.
3. Não é necessário comando de build.
4. O deploy servirá `index.html` na raiz do domínio.
