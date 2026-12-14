# rag/loader.py — Dataset Loader
# ─────────────────────────────────────────────────────────────
import os
from urllib.parse import urljoin

import pdfplumber
import pandas as pd
import requests

from ..config import COMPANY_WEBSITE_URL, EXCEL_CACHE_FILE

def load_dataset(pdf_dir: str, web_links_file: str) -> list[dict]:
    """
    Loads text from PDFs, Web links, and previously cached Q&A from Excel.
    """
    all_pages = []

    # 1. Load PDFs
    if os.path.exists(pdf_dir):
        # Walk recursively so each topic can keep its own PDF folder.
        for root, _, files in os.walk(pdf_dir):
            for pdf_file in sorted(files):
                if not pdf_file.lower().endswith('.pdf'):
                    continue
                pdf_path = os.path.join(root, pdf_file)
                relative_source = os.path.relpath(pdf_path, pdf_dir)
                print(f"[RAG Loader] Loading PDF: {relative_source}")
                all_pages.extend(load_pdf(pdf_path, source_name=relative_source))

    # 2. Load WebLinks file
    if os.path.isdir(web_links_file):
        link_files = []
        for root, _, files in os.walk(web_links_file):
            link_files.extend(os.path.join(root, name) for name in files
                              if name.lower() == 'weblinks.txt')
    elif os.path.isfile(web_links_file):
        link_files = [web_links_file]
    else:
        link_files = []

    for links_path in sorted(link_files):
        print(f"[RAG Loader] Loading WebLinks: {links_path}")
        with open(links_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
        if content.strip():
            all_pages.append({
                "page": "Web",
                "text": _clean_text(content),
                "source": os.path.relpath(links_path, pdf_dir)
            })

    # 3. Load public company content from the KBTech website.
    all_pages.extend(load_company_website(COMPANY_WEBSITE_URL))

    # 4. Load New Data from Excel Cache (Dynamic Learning)
    if os.path.exists(EXCEL_CACHE_FILE):
        try:
            print(f"[RAG Loader] Loading learned data from {EXCEL_CACHE_FILE}")
            df = pd.read_excel(EXCEL_CACHE_FILE)
            for _, row in df.iterrows():
                # Combine Q&A as a single knowledge block
                combined_text = f"Question: {row['Question']}\nAnswer: {row['Answer']}"
                all_pages.append({
                    "page": "Interaction",
                    "text": _clean_text(combined_text),
                    "source": "User-History-Cache"
                })
        except Exception as e:
            print(f"[RAG Loader] Error loading Excel: {e}")

    return all_pages


def load_company_website(website_url: str) -> list[dict]:
    """Fetch the website's public, structured company knowledge documents."""
    if not website_url:
        return []

    knowledge_url = urljoin(
        website_url.rstrip("/") + "/", "company-knowledge.json"
    )
    response = requests.get(knowledge_url, timeout=60)
    response.raise_for_status()
    payload = response.json()
    pages = payload.get("pages") if isinstance(payload, dict) else None
    if not isinstance(pages, list) or not pages:
        raise ValueError(
            f"Company knowledge at {knowledge_url} must contain a non-empty pages list."
        )

    documents = []
    for item in pages:
        if not isinstance(item, dict):
            raise ValueError(f"Invalid company knowledge entry at {knowledge_url}.")
        title = item.get("title")
        content = item.get("content")
        page_path = item.get("path")
        if not isinstance(title, str) or not title.strip():
            raise ValueError(f"Company knowledge entry at {knowledge_url} has no title.")
        if not isinstance(content, str) or not content.strip():
            raise ValueError(
                f"Company knowledge entry '{title}' at {knowledge_url} has no content."
            )
        if page_path is not None and (
            not isinstance(page_path, str)
            or not page_path.startswith("/")
            or page_path.startswith("//")
        ):
            raise ValueError(
                f"Company knowledge entry '{title}' at {knowledge_url} "
                "has an invalid page path."
            )
        page_source = (
            urljoin(website_url.rstrip("/") + "/", page_path.lstrip("/"))
            if page_path
            else knowledge_url
        )
        documents.append({
            "page": title.strip(),
            "text": _clean_text(content),
            "source": page_source,
        })

    print(f"[RAG Loader] Loaded {len(documents)} company pages from {knowledge_url}")
    return documents

def load_pdf(pdf_path: str, source_name: str) -> list[dict]:
    pages = []
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for i, page in enumerate(pdf.pages, start=1):
                text = page.extract_text()
                if text and text.strip():
                    clean = _clean_text(text)
                    if len(clean) > 50:
                        pages.append({
                            "page": i,
                            "text": clean,
                            "source": source_name
                        })
    except Exception as e:
        print(f"[RAG Loader] Error reading PDF {pdf_path}: {e}")
    return pages

def _clean_text(text: str) -> str:
    import re
    text = re.sub(r'\s+', ' ', text)
    text = re.sub(r'[^\x00-\x7F]+', ' ', text)
    return text.strip()
