import os
import pickle
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import faiss
import numpy as np

from RagSystem.rag import drive_store


class DriveVectorStoreTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.store_dir = Path(self.temp_dir.name)
        self.index_file = self.store_dir / "index.faiss"
        self.chunks_file = self.store_dir / "chunks.pkl"
        self.store_patches = (
            patch.object(drive_store, "VECTOR_STORE_DIR", self.store_dir),
            patch.object(drive_store, "FAISS_INDEX_FILE", self.index_file),
            patch.object(drive_store, "CHUNKS_FILE", self.chunks_file),
        )
        for store_patch in self.store_patches:
            store_patch.start()
            self.addCleanup(store_patch.stop)

    def tearDown(self):
        self.temp_dir.cleanup()

    def _fake_download(self, *, index_vectors=1, chunks_count=1):
        def download(url, output, quiet, fuzzy):
            if quiet or not fuzzy:
                raise AssertionError("Expected visible downloads from a share URL.")
            output_path = Path(output)
            if url == "index-url":
                index = faiss.IndexFlatIP(2)
                vectors = np.ones((index_vectors, 2), dtype=np.float32)
                index.add(vectors)
                faiss.write_index(index, str(output_path))
            else:
                chunks = [{"text": f"chunk {number}"} for number in range(chunks_count)]
                with output_path.open("wb") as chunks_file:
                    pickle.dump(chunks, chunks_file)
            return str(output_path)

        return download

    def test_downloads_matching_pair_and_uses_local_copy_next_time(self):
        env = {
            "RAG_INDEX_DRIVE_URL": "index-url",
            "RAG_CHUNKS_DRIVE_URL": "chunks-url",
        }
        with patch.dict(os.environ, env, clear=False), patch.object(
            drive_store.gdown, "download", side_effect=self._fake_download()
        ) as download:
            self.assertTrue(drive_store.download_drive_vector_store())
            self.assertTrue(self.index_file.is_file())
            self.assertTrue(self.chunks_file.is_file())

            self.assertFalse(drive_store.download_drive_vector_store())
            self.assertEqual(download.call_count, 2)

    def test_requires_both_public_links(self):
        with patch.dict(
            os.environ,
            {"RAG_INDEX_DRIVE_URL": "index-url", "RAG_CHUNKS_DRIVE_URL": ""},
            clear=False,
        ):
            with self.assertRaisesRegex(ValueError, "Set both"):
                drive_store.download_drive_vector_store()

    def test_rejects_mismatched_index_and_chunks(self):
        env = {
            "RAG_INDEX_DRIVE_URL": "index-url",
            "RAG_CHUNKS_DRIVE_URL": "chunks-url",
        }
        with patch.dict(os.environ, env, clear=False), patch.object(
            drive_store.gdown,
            "download",
            side_effect=self._fake_download(index_vectors=2, chunks_count=1),
        ):
            with self.assertRaisesRegex(ValueError, "do not match"):
                drive_store.download_drive_vector_store()

        self.assertFalse(self.index_file.exists())
        self.assertFalse(self.chunks_file.exists())


if __name__ == "__main__":
    unittest.main()
