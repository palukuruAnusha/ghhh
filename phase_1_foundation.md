# Phase 1 Specification: Frontend & Backend Foundation

This document outlines the architectural specifications, API endpoints, database schemas, and frontend views to be built during **Phase 1: Frontend & Backend Foundation** of the B2B Multi-Tenant SAR Generator SaaS.

---

## 1. Database Schema Design (PostgreSQL)

We will set up the following relational database tables using SQLAlchemy models:

```sql
-- Tenants Table (Account registry & verification status)
CREATE TABLE tenants (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    domain VARCHAR(100) UNIQUE NOT NULL,
    api_key_hash VARCHAR(64) UNIQUE,
    callback_url TEXT,
    callback_secret VARCHAR(64),
    llm_provider VARCHAR(20) DEFAULT 'saas_managed', -- 'saas_managed' or 'private'
    private_llm_url TEXT,
    private_llm_token TEXT,
    status VARCHAR(20) DEFAULT 'pending_verification', -- 'pending_verification', 'active', 'suspended'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users Table (SaaS Admin, Tenant Admin, and Compliance Officers)
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    tenant_id VARCHAR(36), -- NULL for SaaS Super Admins
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(128) NOT NULL,
    role VARCHAR(20) NOT NULL, -- 'super_admin', 'tenant_admin', 'compliance_officer'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

-- Tenant Dynamic Ingestion Schema
CREATE TABLE tenant_schemas (
    tenant_id VARCHAR(36) PRIMARY KEY,
    pii_keys TEXT NOT NULL,         -- JSON array of PII keys to mask (e.g. '["name", "pan"]')
    identity_keys TEXT NOT NULL,    -- JSON array of identifier keys (e.g. '["trader_id"]')
    metric_keys TEXT NOT NULL,      -- JSON array of quantifiable metrics (e.g. '["amount"]')
    behavior_keys TEXT NOT NULL,    -- JSON array of context behavior keys (e.g. '["trade_type"]')
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

-- API Logs Table (Telemetry, Billing, Token Audit)
CREATE TABLE api_logs (
    id SERIAL PRIMARY KEY,
    tenant_id VARCHAR(36) NOT NULL,
    endpoint VARCHAR(255) NOT NULL,
    input_tokens INTEGER DEFAULT 0,
    output_tokens INTEGER DEFAULT 0,
    latency_ms INTEGER NOT NULL,
    status_code INTEGER NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

-- Compliance Audit Logs (For regulatory inspections)
CREATE TABLE compliance_audit_logs (
    id SERIAL PRIMARY KEY,
    tenant_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    action VARCHAR(50) NOT NULL, -- 'approve_report', 'edit_report', 'reject_report'
    details TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 2. API Endpoints Specification (FastAPI)

### A. Authentication & Sign-Up
* `POST /api/v1/auth/register`
  * *Input*: `organization_name`, `domain`, `admin_username`, `admin_password`.
  * *Action*: Registers new tenant with status `pending_verification`, creates their User record, and locks all operational dashboard sections.
* `POST /api/v1/auth/login`
  * *Input*: `username`, `password`.
  * *Output*: JWT Access Token, User role (`super_admin`, `tenant_admin`, `compliance_officer`), and `tenant_id` state.

### B. SaaS Super Admin Control
* `GET /api/v1/super-admin/tenants/pending`
  * *Output*: List of all pending applications waiting for review.
* `POST /api/v1/super-admin/tenants/{tenant_id}/verify`
  * *Input*: `decision` ('approve' or 'reject').
  * *Action*: Updates status to `ACTIVE`, cryptographically generates their `X-API-Key` and `X-Tenant-ID`, and returns them.
* `POST /api/v1/super-admin/tenants/{tenant_id}/suspend`
  * *Action*: Toggles tenant status to `suspended` (instantly rejecting incoming alert tokens).

### C. Tenant Portal Workspace Settings
* `GET /api/v1/tenant/settings`
  * *Output*: Current API Key, callback settings, and LLM configuration keys.
* `POST /api/v1/tenant/settings/callback`
  * *Input*: `callback_url`, `callback_secret`.
* `POST /api/v1/tenant/settings/llm`
  * *Input*: `llm_provider` ('saas_managed' or 'private'), `private_llm_url` (optional), `private_llm_token` (optional).
* `POST /api/v1/tenant/schema`
  * *Input*: Declarative JSON mappings (`pii_keys`, `identity_keys`, `metric_keys`, `behavior_keys`).

---

## 3. Frontend Portal Views (React + Vite)

### A. SaaS Super Admin Console
1. **Verification Queue View**: A table listing pending requests. Click "Verify Details" to open a modal showing corporate documents, with "Approve" (generates keys) and "Reject" buttons.
2. **Global Telemetry Panel**: Charts showing daily API calls, average latencies, and billing logs.
3. **Tenant Management List**: Directory of all active and suspended banks, with toggles to suspend or delete them.

### B. Client Bank/Broker Portal
1. **Verification Landing Screen**: Displays a pending verification card to users whose accounts are not yet active.
2. **Developer Workspace Settings**:
   * API Key card (with show/hide and copy-to-clipboard options).
   * Form to enter their Callback URL and Secret.
   * **Dynamic Schema Mapper**: Text fields to enter JSON keys to map.
   * **LLM Config**: Toggle to select "SaaS Managed" or "Private LLM" (reveals URL and Token input fields).
   * **API Testing Sandbox**: Console pane with a JSON editor where developers can paste a mock alert payload, click "Trigger Test Alert", and verify the alert is received and processed.
3. **Usage & Billing Panel**: Renders service request stats and billing graphs (token costs are hidden when using the Private LLM setting).
