# Implementation Plan: Pure Frontend & Backend Database Foundation (Without RAG)

This plan details the design and implementation roadmap for building the **Pure Frontend & Backend Database Foundation** of our B2B Multi-Tenant platform. It excludes all RAG and AI components, focusing entirely on UI, databases, APIs, and credentials. 

To ensure rapid visual verification, we will **tackle the Frontend Dashboard views first**, followed by the Backend Database schemas and REST APIs.

---

## 1. Frontend Architecture & Views (Tackled First)

We will build the frontend dashboards using **React + Vite** and premium Vanilla CSS styling.

### A. Tenant Bank/Broker Portal (Client Portal)
1. **Verification Landing Screen**: Displays a loading card showing `PENDING_VERIFICATION` status for newly registered banks, blocking all active workspaces.
2. **Developer & Settings Panel (Post-Approval)**:
   * **Credentials Card**: Copyable displays for `X-API-Key` and `X-Tenant-ID`.
   * **Callback Settings**: Inputs to configure the Callback URL and Secret.
   * **Network Whitelist**: Input form to register whitelisted server IP addresses.
   * **LLM Config Toggle**: UI to switch between "SaaS Managed" (token billing enabled) and "Private LLM" (enables fields for private LLM URL and private access key, hiding token billing).
3. **Dynamic Ingestion Schema Mapper UI**: Form interface allowing developers to map custom JSON keys to platform parameters (e.g. telling the engine which keys are PII, transactions, or metrics).
4. **Officer Review Queue**: Table list of transaction alerts. Click an alert to open a **Split-screen Workspace** containing transaction details on the left, empty placeholder templates on the right, and an "Approve & Send Webhook" button.
5. **Usage & Billing Panel**: Renders client transaction volume counters and token billing analytics (billing charts are hidden when Private LLM is selected).

### B. SaaS Super Admin Dashboard (Our Console)
1. **Verification Queue Page**: Review board showing pending requests with registry details, with "Approve" (activates tenant) and "Reject" buttons.
2. **Tenant Directory Page**: Table of all active and suspended banks, with action buttons to "Suspend" or "Delete" client profiles.
3. **Telemetry & Insight Charts**: Renders request volume graphs, average API latencies, and global Groq token cost trackers.

---

## 2. Backend & Relational Database Design (Tackled Second)

### A. Database Models (PostgreSQL via SQLAlchemy)
* **`tenants`**: ID, Name, Domain, API Key Hash, Callback URL, Callback Secret, LLM Provider, Private LLM URL, Private LLM Token, IP Whitelist, Status, Created Timestamp.
* **`users`**: ID, Tenant ID (foreign key), Username, Password Hash, Role ('super_admin', 'tenant_admin', 'compliance_officer').
* **`tenant_schemas`**: Tenant ID (foreign key), PII keys list (JSON), Identity keys list (JSON), Metric keys list (JSON), Behavior keys list (JSON).
* **`api_logs`**: Log ID, Tenant ID (foreign key), Endpoint, Input Tokens, Output Tokens, Latency (ms), Status Code, Timestamp.
* **`compliance_audit_logs`**: Audit ID, Tenant ID (foreign key), User ID (foreign key), Action, Details, Timestamp.

### B. Ingest & Management REST APIs (FastAPI)
* **Client Registration Hook**: `POST /api/v1/auth/register` (adds tenant in pending verification state).
* **Super Admin Verification Gate**: `POST /api/v1/super-admin/tenants/{tenant_id}/verify` (manual approval).
* **SaaS Gateway Authorization**: Interceptor middleware checking headers `X-Tenant-ID` and `X-API-Key` against the DB, validating whitelisted IPs via `X-Forwarded-For` proxy headers.
* **Settings & Schema Updater**: Endpoints to configure callback URLs, dynamic JSON schemas, and private LLM keys in PostgreSQL.
* **Alert Webhook Gateway (Ingestion)**: `POST /api/v1/alerts/ingest` (validates client access, runs dynamic JSON field mapping extraction, and inserts alert into the PostgreSQL queue table).
* **Human-in-the-Loop Approval & Callback**: `POST /api/v1/alerts/{alert_id}/approve` (compiles final report data, signs payload using callback secret SHA256 HMAC, and POSTs payload to client's webhook callback URL).

---

## 3. Local Verification Setup (Simulator Scripting)

* **`alert_payload.json`**: Developer pastes mock JSON alerts locally.
* **`test_ingest.py`**: Python script that reads the payload, queries PostgreSQL to retrieve the client's API key, injects whitelisted origin IP headers (`X-Forwarded-For`), and triggers a POST request to Uvicorn.
* **`test_callback_server.py`**: Local server listening on port 9000 for paths `/safebank/callback` and `/angelone/callback`, printing reports and verifying cryptographic signatures.
