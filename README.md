# Storyforge (sua-historia)

Plataforma de histórias interativas com IA, escolhas livres, mundo persistente e repercussão política/regional entre estados.
A especificação completa de produto e arquitetura está em [`docs/projeto_motor_historias_interativas.html`](docs/projeto_motor_historias_interativas.html).

## Estrutura

```text
sua-historia/
├── .agents/skills/front-react/   # Skill com as convenções obrigatórias do front
├── apps/
│   ├── web/                      # Front React (Vite + TS + styled-components) — responsivo
│   └── api/                      # Backend NestJS + SQLite (node:sqlite) + Motor Narrativo + Gemini
├── packages/
│   └── shared/                   # Tipos, constantes e utilitários compartilhados
├── docs/                         # Documento de produto / arquitetura (HTML)
└── package.json                  # npm workspaces
```

Dentro de `apps/web/src` a organização segue a skill:

```text
@types/  assets/  components/  constants/  hooks/  providers/  routes/  services/  utils/  view/
```

## Comandos

```bash
npm install        # instala tudo (workspaces)
npm run dev:all    # sobe a API (:3000) e o front (:5173) juntos
npm run dev        # sobe apenas o front em http://localhost:5173
npm run dev:api    # sobe apenas a API em http://localhost:3000
npm test           # testes (Vitest + Testing Library — web e api)
npm run lint       # ESLint (web e api)
npm run typecheck  # TypeScript (web e api)
npm run build      # build de produção (web e api)
```

## Configuração da IA

Copie `apps/api/.env.example` para `apps/api/.env` e informe sua `GEMINI_API_KEY`. Sem a chave configurada, o motor funciona com fallback determinístico local.

## Convenções

Leia [`.agents/skills/front-react/SKILL.md`](.agents/skills/front-react/SKILL.md) antes de criar telas, componentes ou hooks.
