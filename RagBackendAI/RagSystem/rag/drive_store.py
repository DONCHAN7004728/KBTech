import os
import pickle
import tempfile
from pathlib import Path

import faiss
import gdown

from ..config import CHUNKS_FILE, FAISS_INDEX_FILE, VECTOR_STORE_DIR


def download_drive_vector_store() -> bool:
    """Download a matching public Google Drive index pair when local files are missing."""
    index_url = os.getenv("RAG_INDEX_DRIVE_URL", "").strip()
    chunks_url = os.getenv("RAG_CHUNKS_DRIVE_URL", "").strip()

    if not index_url and not chunks_url:
        return False
    if not index_url or not chunks_url:
        raise ValueError("Set both RAG_INDEX_DRIVE_URL and RAG_CHUNKS_DRIVE_URL.")
    if FAISS_INDEX_FILE.is_file() and CHUNKS_FILE.is_file():
        return False

    VECTOR_STORE_DIR.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(
        prefix=".drive-download-", dir=str(VECTOR_STORE_DIR)
    ) as temp_dir:
        temp_path = Path(temp_dir)
        index_download = temp_path / "index.faiss"
        chunks_download = temp_path / "chunks.pkl"

        _download(index_url, index_download, "FAISS index")
        _download(chunks_url, chunks_download, "chunk data")

        index = faiss.read_index(str(index_download))
        with chunks_download.open("rb") as chunks_file:
            chunks = pickle.load(chunks_file)
        if not isinstance(chunks, list):
            raise ValueError("The downloaded chunks.pkl must contain a list.")
        if index.ntotal != len(chunks):
            raise ValueError(
                f"Drive files do not match: index has {index.ntotal} vectors "
                f"but chunks.pkl has {len(chunks)} chunks."
            )

        os.replace(index_download, FAISS_INDEX_FILE)
        os.replace(chunks_download, CHUNKS_FILE)

    return True


def _download(url: str, destination: Path, label: str) -> None:
    result = gdown.download(url=url, output=str(destination), quiet=False, fuzzy=True)
    if result is None or not destination.is_file() or destination.stat().st_size == 0:
        raise RuntimeError(
            f"Could not download the {label} from Google Drive. "
            "Check that its share setting is Anyone with the link (Viewer)."
        )
