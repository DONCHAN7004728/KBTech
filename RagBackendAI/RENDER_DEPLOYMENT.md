# Render deployment

The RAG index must be built during the **build command**, not during the first
chat request. The repository's `render.yaml` configures that automatically for
new Blueprint deployments.

For the existing Render service, set these values in **Settings** and redeploy:

- Root Directory: `RagBackendAI`
- Build Command: `pip install -r requirements.txt && python manage.py collectstatic --noinput && python build_rag_index.py`
- Start Command: `gunicorn RagBackend.wsgi:application --bind 0.0.0.0:$PORT --workers 1 --threads 2 --timeout 120`
- Health Check Path: `/`

Set `GROQ_API_KEY` (or `GROQ_API_KEY_1`) and, if request logging is needed,
`MONGODB_URI` in Render's environment settings. Never add these values to the
repository.

To load a prebuilt vector store from Google Drive instead of rebuilding it,
upload `index.faiss` and `chunks.pkl` from the same index build. Set both files
to **Anyone with the link — Viewer**, then add their share URLs as Render
environment variables:

- `RAG_INDEX_DRIVE_URL`
- `RAG_CHUNKS_DRIVE_URL`

The backend downloads them into `RagSystem/vector_store/` during the build
command. If neither variable is set, the existing local-cache/dataset-build
behavior is unchanged. The two files must be a matching pair. Anyone with
either public link can download its file, so don't use public links for
confidential knowledge-base content.
