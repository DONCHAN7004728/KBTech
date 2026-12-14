import unittest
from unittest.mock import patch

import numpy as np

from RagSystem.rag import pipeline
from RagSystem.rag import retriever


class FakeCollection:
    def __init__(self):
        self.documents = []
        self.pipeline = None

    def insert_many(self, documents):
        self.documents.extend(documents)

    def delete_many(self, query):
        self.documents = [
            document
            for document in self.documents
            if document["generation"] == query["generation"]["$ne"]
        ]

    def find(self, query, projection):
        return [
            {"chunk": document["chunk"]}
            for document in self.documents
            if document["generation"] == query["generation"]
        ]

    def count_documents(self, query):
        return sum(
            document["generation"] == query["generation"]
            for document in self.documents
        )

    def aggregate(self, pipeline):
        self.pipeline = pipeline
        return [
            {"chunk": {"text": "relevant"}, "score": 0.8},
            {"chunk": {"text": "irrelevant"}, "score": 0.1},
        ]


class FakeMetadataCollection:
    def __init__(self):
        self.document = None

    def find_one(self, query):
        return self.document

    def replace_one(self, query, document, upsert):
        self.document = document


class MongoVectorStoreTests(unittest.TestCase):
    def setUp(self):
        self.collection = FakeCollection()
        self.metadata = FakeMetadataCollection()
        self.patches = (
            patch.object(retriever, "VECTOR_STORE_BACKEND", "mongodb"),
            patch.object(retriever, "_mongo_collection", return_value=self.collection),
            patch.object(
                retriever, "_mongo_metadata_collection", return_value=self.metadata
            ),
        )
        for patcher in self.patches:
            patcher.start()
            self.addCleanup(patcher.stop)

    def test_build_and_load_persist_chunks_and_embeddings(self):
        chunks = [{"text": "one"}, {"text": "two"}]
        embeddings = np.array([[1.0, 0.0], [0.0, 1.0]], dtype=np.float32)

        store = retriever.build_index(chunks, embeddings)
        loaded_store, loaded_chunks = retriever.load_index()

        self.assertIs(store, self.collection)
        self.assertIs(loaded_store, self.collection)
        self.assertEqual(loaded_chunks, chunks)
        self.assertEqual(self.metadata.document["count"], 2)
        self.assertEqual(
            [document["embedding"] for document in self.collection.documents],
            [[1.0, 0.0], [0.0, 1.0]],
        )
        self.assertTrue(retriever.index_exists())

    def test_rebuild_replaces_old_generation_without_growing_the_collection(self):
        chunks = [{"text": "current"}]
        embeddings = np.array([[1.0, 0.0]], dtype=np.float32)

        retriever.build_index(chunks, embeddings)
        retriever.build_index(chunks, embeddings)

        self.assertEqual(len(self.collection.documents), 1)
        self.assertEqual(
            self.collection.documents[0]["generation"],
            self.metadata.document["generation"],
        )

    def test_search_uses_atlas_vector_search_and_similarity_threshold(self):
        self.metadata.document = {"_id": "active", "generation": "current", "count": 1}
        query = np.array([[0.5, 0.5]], dtype=np.float32)

        results = retriever.search(self.collection, [], query, top_k=3)

        self.assertEqual(len(results), 1)
        self.assertEqual(results[0], {"text": "relevant", "score": 0.8})
        vector_search = self.collection.pipeline[0]["$vectorSearch"]
        self.assertEqual(vector_search["filter"], {"generation": "current"})
        self.assertEqual(vector_search["queryVector"], [0.5, 0.5])
        self.assertEqual(vector_search["limit"], 3)

    def test_pipeline_reuses_existing_mongodb_store_without_downloading_drive(self):
        stored_index = object()
        stored_chunks = [{"text": "already stored"}]
        with (
            patch.object(pipeline, "VECTOR_STORE_BACKEND", "mongodb"),
            patch.object(pipeline, "index_exists", return_value=True),
            patch.object(
                pipeline, "load_index", return_value=(stored_index, stored_chunks)
            ),
            patch.object(pipeline, "download_drive_vector_store") as download,
        ):
            rag_pipeline = pipeline.RAGPipeline()
            result = rag_pipeline.initialize()

        self.assertEqual(result["source"], "mongodb")
        self.assertTrue(rag_pipeline.is_ready())
        self.assertIs(rag_pipeline.index, stored_index)
        self.assertEqual(rag_pipeline.total_chunks, 1)
        download.assert_not_called()


if __name__ == "__main__":
    unittest.main()
