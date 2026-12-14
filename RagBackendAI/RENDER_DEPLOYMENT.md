# Render deployment

The RAG index must be built during the **build command**, not during the first
chat request. The repository's `render.yaml` configures that automatically for
new Blueprint deployments.

For the existing Render service, set these values in **Settings** and redeploy:

- Root Directory: `RagBackendAI`
- Build Command: `pip install -r requirements.txt && python manage.py collectstatic --noinput && python build_rag_index.py`
- Start Command: `uvicorn RagBackend.asgi:application --host 0.0.0.0 --port $PORT --workers 1`
- Health Check Path: `/`

The `$PORT` variable is provided by Render's Linux environment. To run locally
from Windows CMD, use a numeric port instead:

```bat
uvicorn RagBackend.asgi:application --host 0.0.0.0 --port 8000 --workers 1
```

Set `GROQ_API_KEY` (or `GROQ_API_KEY_1`) and, if request logging is needed,
`MONGODB_URI` in Render's environment settings. Never add these values to the
repository.

To store RAG embeddings and chunks in a separate MongoDB Atlas database, set
`RAG_MONGODB_URI` to that database's connection string. Optionally set
`RAG_MONGODB_DB_NAME` (defaults to `rag_vectors`),
`RAG_MONGODB_COLLECTION` (defaults to `chunks`), and
`RAG_MONGODB_INDEX_NAME` (defaults to `rag_vector_index`). This URI is
independent of `MONGODB_URI`, which remains for request logging. With
`RAG_MONGODB_URI` unset, the existing local FAISS store is used.

Before querying the Atlas-backed store, create a Vector Search index on the
configured collection, using the configured index name, with this definition
(`all-MiniLM-L6-v2` produces 384-dimensional embeddings):

```json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 384,
      "similarity": "cosine"
    },
    {
      "type": "filter",
      "path": "generation"
    }
  ]
}
```

The RAG service builds and persists the vectors from its dataset when the
MongoDB store is empty. Do not configure public Google Drive FAISS files for
this mode. Rebuilds retain older generations so a failed or concurrent rebuild
cannot remove the currently active vectors; remove old generations only during
planned database maintenance.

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
