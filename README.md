# KBTech integrated application

The browser calls the Django Backend, and Django calls the RAG service. The
RAG service is not exposed to the browser directly.

## Local setup

1. Copy `Backend/.env.example` to `Backend/.env` and set MongoDB plus the RAG URL.
2. Copy `RagBackendAI/.env.example` to `RagBackendAI/.env` and set a Groq key. To store RAG vectors in a separate MongoDB Atlas database, set `RAG_MONGODB_URI` (see [RAG deployment setup](RagBackendAI/RENDER_DEPLOYMENT.md)).
3. Copy `Frontend/.env.example` to `Frontend/.env` (or set it to your deployed backend URL).
4. Start RAG: `cd RagBackendAI; python manage.py runserver 8001`.
5. Start API: `cd Backend/KBTechBackend; python manage.py runserver 8000`.
6. Start UI: `cd Frontend; pnpm.cmd dev`.

## API contract

- `POST /api/auth/signup/` creates an account and returns a session token.
- `POST /api/auth/login/` returns a session token.
- `GET /api/auth/me/` validates the bearer token and returns the current user.
- `POST /api/ai/chat/` forwards a chat message to RAG and persists authenticated-user history.
