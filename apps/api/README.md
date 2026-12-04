# @storyforge/api

Backend NestJS + TypeScript + SQLite nativo (`node:sqlite`) responsável pelo motor narrativo, simulação de mundo persistente, propagação de repercussões regionais/sucessão de poder e integração com Gemini.

## Endpoints principais

- `GET /stories`, `GET /stories/:id`, `POST /stories/generate`, `POST /stories`, `PATCH /stories/:id`, `POST /stories/:id/publish`, `DELETE /stories/:id`
- `GET /sessions`, `POST /sessions`, `GET /sessions/:id`, `DELETE /sessions/:id`, `GET /sessions/:id/events`
- `POST /sessions/:id/actions`, `POST /sessions/:id/actions/stream` (SSE), `POST /sessions/:id/undo`, `POST /sessions/:id/reset`
- `GET /profile`, `PUT /profile`

## Variáveis de ambiente

Copie `.env.example` para `.env` e configure `GEMINI_API_KEY` (opcional — sem ela o motor usa fallback local).
