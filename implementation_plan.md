# Comprehensive Implementation Plan: B2B Multi-Tenant SAR Generator SaaS

This document outlines the end-to-end design, features, competitive benchmarks, and implementation roadmap for the B2B Multi-Tenant SAR Generator SaaS. It provides a detailed blueprint for building a secure, data-isolated API platform with dedicated portals for SaaS administrators and client institutions.

---

## 1. Competitive Analysis & Industry Benchmarks (Our SaaS vs. TCS BaNCS)

To ensure commercial viability for retail banks and stock brokerages (like Angel One) in India, our platform addresses the limitations of legacy compliance systems:

| Dimension | Legacy Enterprise Systems (e.g., TCS BaNCS / AI WisdomNext) | Our B2B Multi-Tenant SaaS | Our Competitive Edge |
| :--- | :--- | :--- | :--- |
| **Integration Effort** | **Heavy Monolithic Consulting**: Requires weeks of custom engineering to write hardcoded parsing pipelines for each client's alert format. | **Dynamic Self-Service Schema Mapper**: Client developers map custom JSON keys to system variables directly in the Client Portal in minutes. | **Low Setup Friction**: Zero custom backend engineering required to onboard new clients. |
| **Compliance Governance** | **Black-Box AI Models**: Monolithic platforms lack granular transparency, violating the RBI's responsible AI mandates. | **Two-Stage Hybrid Search & Re-ranking**: Matched policy chunks are extracted, re-ranked via a Cross-Encoder, and cited directly in the audit logs. | **Audit Readiness**: Clear, traceable citations for RBI inspectors. |
| **Data Localization** | **Complex Virtual Cloud Environments**: Managing server partitions across public clouds adds security risks. | **Strict Tenant Vector Separation & Pluggable LLM**: Separate ChromaDB collections per tenant. Supports whitelisted connections to the bank's local, India-hosted LLM. | **100% Data Sovereignty**: Compliance with RBI localization rules and DPDP Act. |
| **PII Protection** | **Generic Proxies**: Rely on static network-level PII filters which increase latency and overlook domain-specific PII formats. | **Dynamic Perimeter Masking with Custom Rules**: Tokenizes client-specified keys inside the secure boundary before hitting external LLM endpoints. | **Zero Data Leakage**: Absolute control over customer privacy. |

---

## 2. The Complete End-to-End Operational Flow

### Phase 1: Onboarding, Physical Verification & Configuration
1. **Signup**: A bank's admin signs up on our **Client Portal** with basic corporate info. The status is set to `PENDING_VERIFICATION`, locking all settings and API endpoints.
2. **SaaS Admin Verification**: You log into the **SaaS Super Admin Dashboard**, review their corporate registration details, and click **Approve**.
3. **Activation**: The backend updates their status to `ACTIVE` in PostgreSQL, generates their unique `X-API-Key` and `X-Tenant-ID`, and creates an isolated ChromaDB collection: `tenant_{tenant_id}_rules`.
4. **Workspace Config**: The client logs in, inputs their webhook callback URL, registers their custom JSON schema mapping, and uploads their compliance manual (which is embedded *strictly* into their isolated collection).
5. **Security Handshake (IP Whitelisting & Private LLM)**:
   * **IP Whitelisting**: The client registers their server's IP address (e.g. `52.66.12.34`).
   * **Private LLM**: If they choose "Private LLM", they input their private model URL and access token, and whitelist our SaaS server's IP.

### Phase 2: Ingestion & Analysis Pipeline (Headless API)
6. **Alert Ingestion**: The bank's TMS (or our local `test_ingest.py` running on the backend during testing) POSTs a transaction payload to `POST /api/v1/alerts/ingest` carrying their `X-Tenant-ID` and `X-API-Key`.
7. **Security Gate**: Our server verifies that the API key is valid *and* that the incoming request's IP (via `X-Forwarded-For` proxy headers) matches the client's whitelisted IPs in PostgreSQL.
8. **PII Masking**: The server pulls their schema map, strips sensitive data, maps it to mock tokens (e.g. `User_99281`), and holds the mapping securely in a temporary database/cache.
9. **Isolated Search**: The server searches **only** the vector collection dedicated to that tenant (`tenant_{tenant_id}_rules`), retrieving their specific compliance guidelines.
10. **Inference Query**: The guidelines and transaction logs are formatted into a prompt and sent to the selected LLM (using their private token and whitelisted connection if they chose "Private LLM"). The LLM generates the draft report in sub-seconds.
11. **Review Queue Queueing**: The draft report is placed in the Client Portal's officer review queue.

### Phase 3: Review & Webhook Callback (Return Path)
12. **Review**: The bank's compliance officer reviews the draft in their queue, edits the text, and clicks **Approve & Send**.
13. **PII Re-hydration**: The server retrieves the token mappings from the local database, re-hydrates the PII (customer names, account numbers), and compiles the final report PDF.
14. **Webhook Callback**: The server signs the report (PDF Base64 + Markdown text) using a SHA256 HMAC and POSTs it to the bank's configured webhook callback server.
15. **Downstream Logging**: The bank's server verifies the signature and handles downstream submission. Our server logs token usage and response latency in PostgreSQL (if "SaaS Managed" was selected, billing metrics are updated).

---

## 3. Proposed Dashboard Features

### A. Client Bank/Broker Portal (Client Portal)
* **Verification Landing Page**: Renders a status card displaying their application status (`PENDING_VERIFICATION`, `ACTIVE`, or `REJECTED`).
* **Developer Settings Panel (Post-Approval)**:
  * **Credential Manager**: View and copy the secure `X-API-Key` and `X-Tenant-ID`.
  * **Network Rules Manager**: Input fields to whitelist sending server IP addresses.
  * **Dynamic Schema Mapper**: Self-service interface where their developers map their custom payload keys (PII fields, identifiers, metrics, and transaction behaviors). Includes **Standard Pre-built Templates** (e.g., "Standard Retail Bank Alert Schema" or "SEBI Trading Ledger Schema").
  * **LLM Connection settings**: Select either "SaaS Managed LLM" (uses our Groq API) or "Private LLM" (enables fields to configure their private URL, authorization headers, and firewall rules).
  * **Callback settings**: Register their callback endpoint and retrieve their `X-SaaS-Signature` shared secret.
* **Compliance Handbook Manager (Post-Approval)**:
  * Drag-and-drop manual uploader (.txt / .pdf).
  * **Interactive Policy Chunk Viewer**: Allows client admins to search, review, and toggle (enable/disable) individual text chunks currently indexed in their collection without re-uploading the manual.
* **Review Queue (Officer Panel - Post-Approval)**:
  * Inbox listing pending transaction alert alerts.
  * **Split-Screen Workspace**: Left side displays the raw alert data; middle side displays the retrieved regulatory citations; right side displays the Groq-generated Markdown report draft.
  * **Approval Panel**: Allows officers to edit the report, preview the re-hydrated PDF, and click "Approve & Send" to trigger the webhook callback.
* **Usage & Billing Panel (Post-Approval)**:
  * **Service Tracker**: Shows totals of alerts processed, drafts approved, and false positives cleared.
  * **Billing Details**: Shows token metrics and invoices (visible only when using the "SaaS Managed LLM" option; hidden when using "Private LLM").
  * **Regulatory Audit Exporter**: Button to download a signed ZIP folder containing the entire audit package (original transaction, masking log, matched policy chunks, re-ranking scores, and officer edits) for RBI inspectors.

### B. SaaS Super Admin Dashboard (Our Console)
* **Verification Queue (Manual Onboarding)**:
  * Table of pending applications (`PENDING_VERIFICATION`) with registry information.
  * **Approve / Reject Toggles**: Approve generates keys and provisions isolated collections.
* **Customer Management Directory**:
  * List of all active, suspended, or rejected client institutions.
  * **Controls**: Instantly **Suspend** client API keys, **Delete** accounts (purges their PostgreSQL metadata and deletes their vector database collections), and customize Rate Limits (Requests Per Minute).
* **Global Telemetry Insights**:
  * Real-time charts showing platform-wide traffic (API call volumes), success/error rates, and average latency distribution (breakdown of masking speed vs. RAG query speed vs. LLM inference speed).
  * **Groq API Expense Auditor**: Tracks total tokens consumed globally to calculate hosting/inference costs.
* **Security & Masking Sandbox**:
  * Interactive console where you can input mock transaction JSON payloads and verify that the backend's masking logic strips and maps mock PII.

---

## 4. Local Simulation & Ingestion Setup

To verify the endpoints locally without cloud deployment, we will build a local Ingestion and Callback Simulator:

* **`alert_payload.json`**: A local file in our backend workspace where developers paste mock transaction payloads.
* **`test_ingest.py`**: A CLI script that reads the payload, queries PostgreSQL to fetch the client's API key, injects `X-Forwarded-For: 52.66.12.34` in the headers, and sends a REST POST request to Uvicorn.
* **`test_callback_server.py`**: A simulator running on port 9000 that listens on `/safebank/callback` and `/angelone/callback`, printing reports and verifying signatures in the console.
* **Cleanup**: These testing files are fully isolated and can be deleted from the workspace once the actual production servers connect.

---

## 5. Finalized Implementation Order

### Phase 1: Frontend & Backend Foundation (What We Will Build First)
1. **Relational Database Design**: Set up PostgreSQL models using SQLAlchemy for Tenants, Users, Ingestion Schemas, API Logs, and Audit Logs (including `whitelisted_ips` column).
2. **Authentication & Ingestion APIs**: Implement FastAPI endpoints for sign-up, JWT-based user login, token-based API key and IP whitelisting checks, custom schema registration, and webhook callback URL configuration.
3. **Admin Verification Dashboard**: Build the SaaS Super Admin Panel with the pending verification queue, manual approval controls, and customer suspension toggles.
4. **Developer & Settings Views**: Build the Client Portal developer settings view, including the whitelisted IP forms, interactive JSON schema mapper, and LLM configuration panels.
5. **Backend Local Ingestion Simulator**: Create `alert_payload.json` and the `test_ingest.py` terminal script to test dynamic parsing and database entry insertion directly, matching the whitelisted IP checks.

### Phase 2: RAG Pipeline & AI Orchestration (What We Will Build Second)
6. **PII Masking Module**: Build the dynamic masking engine to scrub sensitive keys based on the tenant's schema map.
7. **Isolated Vector Ingestion**: Implement the `VectorStoreInterface` (ChromaDB) to partition document storage per tenant ID.
8. **Abstract LLM Gateway**: Build the `LLMInterface` supporting the Groq API provider and the Private LLM API whitelisted endpoint provider.
9. **Re-ranking & Narrative Generation**: Set up the Hybrid Search + Cross-Encoder re-ranking pipeline to generate citation-grounded drafts.
10. **Callback Delivery & PDF Rendering**: Write the webhook callback delivery system to sign and POST completed, re-hydrated reports to the client's server.
