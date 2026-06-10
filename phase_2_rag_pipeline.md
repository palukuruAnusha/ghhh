# Phase 2 Specification: RAG Pipeline & Webhook Callback

This document outlines the architectural specifications, interfaces, retrieval methodologies, and callback protocols to be built during **Phase 2: RAG Pipeline & Webhook Callback** of the B2B Multi-Tenant SAR Generator SaaS.

---

## 1. PII Masking & Re-hydration Engine (`backend/app/core/masking.py`)

To satisfy the RBI customer confidentiality rules and India's DPDP Act, PII masking runs locally inside the bank's boundary:

* **Masking**: The engine maps names, SSNs/PANs, and account IDs to mock tokens based on the tenant's schema keys.
  * e.g., `"John Doe"` -> `"[USER_TOK_1]"`
* **Local State Storage**: The token mapping (the map) is saved in an encrypted SQLite/PostgreSQL table or local redis cache associated with the alert ID.
* **Re-hydration**: Once the compliance officer approves the report, the server replaces all tokens (`[USER_TOK_1]`) with the original values (`John Doe`) inside the local backend boundary, ensuring raw customer data is never exposed to external LLMs.

---

## 2. Pluggable Interfaces Design

### A. Vector Store Isolation (`backend/app/services/vector_store.py`)
To isolate client guidelines and support database swaps (e.g. from ChromaDB to Qdrant/pgvector), we utilize a decoupled interface:

```python
from abc import ABC, abstractmethod

class VectorStoreInterface(ABC):
    @abstractmethod
    def add_documents(self, tenant_id: str, documents: list[str], ids: list[str]):
        """Index raw compliance guidelines under the tenant's namespace."""
        pass

    @abstractmethod
    def query_similarity(self, tenant_id: str, query: str, n_results: int) -> list[str]:
        """Perform semantic search isolated strictly to the tenant's namespace."""
        pass
```
* **ChromaDB Implementation**: The concrete `ChromaVectorStore` will connect to `tenant_{tenant_id}_rules` collections, guaranteeing that Bank A never queries Broker B's manual.

### B. LLM Gateway (`backend/app/services/llm.py`)
To allow banks to use their whitelisted, India-hosted private LLMs:

```python
from abc import ABC, abstractmethod

class LLMInterface(ABC):
    @abstractmethod
    def generate_completion(self, prompt: str, system_instruction: str, api_config: dict) -> str:
        """Execute chat completions on the chosen LLM endpoint."""
        pass
```
* **Groq Provider**: Connects to the Groq API using the central SaaS key (visible billing).
* **Private LLM Provider**: Connects to the bank's internal OpenAI-compatible endpoint (e.g. local vLLM) using their whitelisted token (no token billing).

---

## 3. Two-Stage Hybrid Search & Re-ranking Pipeline

When an alert is received, the RAG engine performs a two-stage search:

1. **Stage 1: Candidate Generation (Hybrid Retrieval)**:
   * **Dense Retrieval**: Runs semantic vector search on ChromaDB using `all-MiniLM-L6-v2` embeddings.
   * **Sparse Retrieval**: Runs exact keyword search using `rank_bm25` (scans specific legal section numbers).
   * **Fusion**: Merges the top 10 results from both searches using Reciprocal Rank Fusion (RRF).
2. **Stage 2: Re-ranking (Cross-Encoder)**:
   * Passes the search candidates and the query to a local Hugging Face Cross-Encoder (`cross-encoder/ms-marco-MiniLM-L-6-v2`).
   * Scores relevance, discarding everything below a confidence score of `0.70`, keeping only the top 3 match chunks. This protects the LLM from hallucinations and reduces prompt sizes.

---

## 4. Webhook Callback Specification (`backend/app/services/webhook.py`)

When the officer clicks "Approve & Send", the server signs the payload cryptographically and POSTs it back to the client's configured `callback_url`:

* **Signature Generation**: The server calculates a SHA256 HMAC of the request body using the shared `callback_secret`:
  `Signature = HMAC_SHA256(Request_Body, callback_secret)`
* **Webhook Request Headers**:
  ```http
  POST /api/v1/callback/receive HTTP/1.1
  Host: client-bank-server.com
  Content-Type: application/json
  X-SaaS-Signature: <computed-hmac-signature>
  ```
* **Webhook Request Body**: Contains the alert ID, final re-hydrated markdown report text, and a base64-encoded PDF.
* **Error Handling**: If the bank's server is offline, the backend updates the status to `DELIVERY_FAILED` and adds a "Retry Webhook Callback" button on the dashboard for manual re-sending.
