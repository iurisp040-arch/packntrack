# Pack'n'Track — Gestão Financeira

Sistema de controle financeiro com PDV, gestão de beneficiários e formatador de pedidos.

## Stack
- **React 18** + **Vite**
- **Supabase** (banco de dados + auth)
- **CSS customizado** (sem Tailwind — compatível com Lovable)

---

## Setup local

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Edite .env com suas credenciais do Supabase

# 3. Rodar em desenvolvimento
npm run dev

# 4. Build para produção
npm run build
```

---

## Supabase — Tabelas necessárias

Execute os arquivos em `supabase/migrations/` no SQL Editor do seu projeto Supabase:

| Arquivo | O que cria |
|---|---|
| `001_create_cf_produtos.sql` | Tabela de produtos do PDV (nova feature) |

As tabelas `cf_lancamentos`, `cf_beneficiarios` e `cf_tipos` já existem no projeto original.

---

## Subir no GitHub

```bash
git init
git add .
git commit -m "feat: migração para React/Vite com produtos PDV do Supabase"
git branch -M main
git remote add origin https://github.com/SEU_USER/packntrack.git
git push -u origin main
```

---

## Importar no Lovable

1. Acesse [lovable.dev](https://lovable.dev)
2. Clique em **"Import from GitHub"**
3. Selecione o repositório `packntrack`
4. Lovable detecta automaticamente o Vite + React
5. Configure as variáveis de ambiente:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

---

## Bugs corrigidos nesta versão

| # | Problema original | Solução |
|---|---|---|
| 1 | `toast()` declarada 2x | Hook `useToast` único |
| 2 | `DOMContentLoaded` registrado 2x | Substituído por `useEffect` no componente Clock |
| 3 | Produtos PDV hardcoded | Tabela `cf_produtos` no Supabase + CRUD completo |
| 4 | Classes CSS `pdv-card-img`/`pdv-card-body` inexistentes | Refatorado com `.pdv-card-emoji`, `.pdv-card-name`, `.pdv-card-price` |
| 5 | `renderPDVGrid` usando classes antigas | Componente React com classes corretas |

---

## Estrutura de arquivos

```
src/
├── lib/
│   └── supabase.js          # Cliente Supabase + helpers (fmt, fmtD, etc)
├── hooks/
│   ├── useAppData.js        # Dados globais + CRUD (inclui cf_produtos)
│   └── useToast.js          # Toast único
├── components/
│   ├── layout/index.jsx     # Sidebar + Topbar
│   ├── ui/index.jsx         # Toast, LoadingBar, Modal, Clock, MemorySlots
│   └── financial/Modals.jsx # LancModal, BenefModal, TipoModal
├── pages/
│   ├── Financeiro.jsx       # Dashboard, Beneficiários, Tipos, Config
│   └── PDV.jsx              # PDV com produtos do Supabase
├── styles/
│   └── global.css           # Variáveis + estilos globais
├── App.jsx                  # Orquestrador principal
└── main.jsx                 # Entry point
supabase/
└── migrations/
    └── 001_create_cf_produtos.sql
```
