# rag/retriever.py — FAISS or MongoDB Atlas Vector Store & Search
# ─────────────────────────────────────────────────────────────
# Persists chunk embeddings in FAISS or MongoDB Atlas.
# On subsequent runs, loads the existing vector store.
#
# MongoDB Atlas mode uses its Vector Search index for retrieval.
#
# Edit this file if:
#   - You want to use a different vector DB (Chroma, Pinecone)
#   - You want to add metadata filtering
# ─────────────────────────────────────────────────────────────

import os
import pickle
import uuid
from functools import lru_cache

import numpy as np
import faiss
from pymongo import MongoClient
from pymongo.collection import Collection

# Use relative import to avoid conflict with 'config' package in site-packages
from ..config import (
    CHUNKS_FILE,
    FAISS_INDEX_FILE,
    MIN_SIMILARITY,
    RAG_MONGODB_COLLECTION,
    RAG_MONGODB_DB_NAME,
    RAG_MONGODB_INDEX_NAME,
    RAG_MONGODB_URI,
    TOP_K_RESULTS,
    VECTOR_STORE_BACKEND,
    VECTOR_STORE_DIR,
)


@lru_cache(maxsize=1)
def _mongo_collection() -> Collection:
    client = MongoClient(RAG_MONGODB_URI, serverSelectionTimeoutMS=5000)
    database = client.get_default_database(default=RAG_MONGODB_DB_NAME)
    return database[RAG_MONGODB_COLLECTION]


def _mongo_metadata_collection() -> Collection:
    return _mongo_collection().database[f"{RAG_MONGODB_COLLECTION}_metadata"]


# ── Build & Save ──────────────────────────────────────────────
def build_index(chunks: list[dict], embeddings: np.ndarray) -> faiss.Index | Collection:
    """
    Persists chunk embeddings in the configured store and returns its index.

    MongoDB stores a new generation before switching the active-generation
    pointer, so a failed rebuild leaves the previous generation usable.
    """
    if len(chunks) != embeddings.shape[0]:
        raise ValueError(
            f"Chunk/embedding count mismatch: {len(chunks)} chunks, "
            f"{embeddings.shape[0]} embeddings."
        )

    if VECTOR_STORE_BACKEND == "mongodb":
        collection = _mongo_collection()
        generation = uuid.uuid4().hex
        documents = [
            {
                "_id": f"{generation}:{number}",
                "generation": generation,
                "embedding": embedding.astype(np.float32).tolist(),
                "chunk": chunk,
            }
            for number, (chunk, embedding) in enumerate(zip(chunks, embeddings))
        ]
        if documents:
            collection.insert_many(documents)

        metadata = _mongo_metadata_collection()
        metadata.replace_one(
            {"_id": "active"},
            {"_id": "active", "generation": generation, "count": len(documents)},
            upsert=True,
        )
        active = metadata.find_one({"_id": "active"})
        if active and active["generation"] == generation:
            collection.delete_many({"generation": {"$ne": generation}})
        print(
            f"[RAG Retriever] Stored {len(documents)} vectors in "
            f"MongoDB collection {RAG_MONGODB_COLLECTION}"
        )
        return collection

    dim   = embeddings.shape[1]
    index = faiss.IndexFlatIP(dim)
    index.add(embeddings.astype(np.float32))

    # Save index and chunks
    os.makedirs(VECTOR_STORE_DIR, exist_ok=True)
    # Ensure FAISS gets a string path, not a Path object
    faiss.write_index(index, str(FAISS_INDEX_FILE))

    with open(CHUNKS_FILE, "wb") as f:
        pickle.dump(chunks, f)

    print(f"[RAG Retriever] Index built: {index.ntotal} vectors | dim={dim}")
    print(f"[RAG Retriever] Saved to {VECTOR_STORE_DIR}/")
    return index


# ── Load Existing Store ───────────────────────────────────────
def load_index() -> tuple[faiss.Index | Collection | None, list[dict] | None]:
    """
    Loads the configured vector index and its chunks.

    Returns (index, chunks) if files exist.
    Returns (None, None) if not yet built.
    """
    if VECTOR_STORE_BACKEND == "mongodb":
        metadata = _mongo_metadata_collection().find_one({"_id": "active"})
        if not metadata:
            return None, None
        generation = metadata["generation"]
        collection = _mongo_collection()
        chunks = [
            document["chunk"]
            for document in collection.find(
                {"generation": generation}, {"_id": 0, "chunk": 1}
            )
        ]
        if len(chunks) != metadata["count"]:
            raise RuntimeError(
                "MongoDB vector-store data is incomplete: "
                f"expected {metadata['count']} chunks, found {len(chunks)}."
            )
        print(f"[RAG Retriever] Loaded {len(chunks)} vectors from MongoDB")
        return collection, chunks

    if not os.path.exists(FAISS_INDEX_FILE) or not os.path.exists(CHUNKS_FILE):
        return None, None

    try:
        # Ensure FAISS gets a string path, not a Path object
        index = faiss.read_index(str(FAISS_INDEX_FILE))
        with open(CHUNKS_FILE, "rb") as f:
            chunks = pickle.load(f)
        print(f"[RAG Retriever] Loaded index: {index.ntotal} vectors")
        return index, chunks
    except Exception as e:
        print(f"[RAG Retriever] Load error: {e}")
        return None, None


def index_exists() -> bool:
    """Returns True if a pre-built vector index exists in the configured store."""
    if VECTOR_STORE_BACKEND == "mongodb":
        metadata = _mongo_metadata_collection().find_one({"_id": "active"})
        if not metadata:
            return False
        return _mongo_collection().count_documents(
            {"generation": metadata["generation"]}
        ) == metadata["count"] and metadata["count"] > 0

    return os.path.exists(FAISS_INDEX_FILE) and os.path.exists(CHUNKS_FILE)


# ── Search ────────────────────────────────────────────────────
def search(index: faiss.Index | Collection | None, chunks: list[dict] | None,
           query_embedding: np.ndarray,
           top_k: int = TOP_K_RESULTS) -> list[dict]:
    """
    Searches the configured vector store for the top_k most similar chunks.

    Returns a list of result dicts, sorted by similarity:
        [
          {
            "chunk_id"  : 42,
            "page"      : 15,
            "text" : "For mild malaria, use Chloroquine 25mg/kg...",
            "score"     : 0.87,
          },
          ...
        ]

    Only returns chunks above MIN_SIMILARITY threshold.
    """
    if VECTOR_STORE_BACKEND == "mongodb":
        if index is None:
            return []
        metadata = _mongo_metadata_collection().find_one({"_id": "active"})
        if not metadata:
            return []
        pipeline = [
            {
                "$vectorSearch": {
                    "index": RAG_MONGODB_INDEX_NAME,
                    "path": "embedding",
                    "queryVector": query_embedding[0].astype(np.float32).tolist(),
                    "numCandidates": max(top_k * 20, top_k),
                    "limit": top_k,
                    "filter": {"generation": metadata["generation"]},
                }
            },
            {"$project": {"chunk": 1, "score": {"$meta": "vectorSearchScore"}}},
        ]
        results = []
        for document in _mongo_collection().aggregate(pipeline):
            score = float(document["score"])
            if score < MIN_SIMILARITY:
                continue
            chunk = document["chunk"].copy()
            chunk["score"] = round(score, 4)
            results.append(chunk)
        return results

    if index is None or chunks is None:
        return []

    query_vec = query_embedding.astype(np.float32)

    # FAISS search — returns (scores, indices)
    scores, indices = index.search(query_vec, top_k)

    results = []
    for score, idx in zip(scores[0], indices[0]):
        if idx == -1:                     # FAISS returns -1 for empty slots
            continue
        if float(score) < MIN_SIMILARITY: # Filter low-relevance results
            continue

        chunk = chunks[idx].copy()
        chunk["score"] = round(float(score), 4)
        results.append(chunk)

    return results
