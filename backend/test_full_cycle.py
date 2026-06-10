"""
Full End-to-End Test Cycle for Aegis SAR Platform
Simulates the complete flow:
  1. Bank registers
  2. Super admin logs in and approves the bank
  3. Bank logs in, fills all settings (webhook, IP, schema)
  4. Bank ingests a suspicious alert
  5. Wait for AI mock to process
  6. Bank officer reviews and files the SAR
"""
import requests
import json
import time

BASE = "http://127.0.0.1:8000/api/v1"

def step(n, msg):
    print(f"\n{'='*60}")
    print(f"  STEP {n}: {msg}")
    print(f"{'='*60}")

def ok(label, data):
    print(f"  ✅ {label}")
    if isinstance(data, dict):
        for k, v in data.items():
            val = str(v)
            print(f"     {k}: {val[:80]}{'...' if len(val) > 80 else ''}")
    return data

def fail(label, resp):
    print(f"  ❌ {label}")
    print(f"     Status: {resp.status_code}")
    print(f"     Body:   {resp.text[:300]}")
    raise SystemExit(1)


# ─── STEP 1: Register SafeBank Ltd. ────────────────────────────────────────────
step(1, "BANK REGISTRATION — SafeBank Ltd.")

BANK_EMAIL    = "cco@safebank-india.com"
BANK_PASSWORD = "Secure@Bank#2026"
BANK_NAME     = "SafeBank India Ltd."
OFFICER_NAME  = "Priya Sharma"

r = requests.post(f"{BASE}/auth/register", json={
    "email":     BANK_EMAIL,
    "password":  BANK_PASSWORD,
    "full_name": OFFICER_NAME,
    "org_name":  BANK_NAME,
})
if r.status_code == 400 and "already" in r.text:
    print("  ℹ️  Bank already registered. Logging in instead...")
    r = requests.post(f"{BASE}/auth/login", json={"email": BANK_EMAIL, "password": BANK_PASSWORD})

if r.status_code not in (200, 201):
    fail("Registration/Login", r)

bank_data = ok("Bank registered", r.json())
BANK_TOKEN  = bank_data["access_token"]
BANK_ORG_ID = bank_data["org_id"]
BANK_HEADERS = {"Authorization": f"Bearer {BANK_TOKEN}"}

# Verify org status is PENDING
r = requests.get(f"{BASE}/auth/me", headers=BANK_HEADERS)
me = r.json()
print(f"\n  📋 Org Status: {me['org']['status']}")
assert me["org"]["status"] in ("PENDING_VERIFICATION", "ACTIVE"), "Unexpected org status"


# ─── STEP 2: Super Admin Login ─────────────────────────────────────────────────
step(2, "SUPER ADMIN LOGIN")

r = requests.post(f"{BASE}/auth/login", json={"email": "admin@aegis.com", "password": "admin123"})
if r.status_code != 200:
    fail("Admin login", r)

admin_data = ok("Admin logged in", r.json())
ADMIN_TOKEN   = admin_data["access_token"]
ADMIN_HEADERS = {"Authorization": f"Bearer {ADMIN_TOKEN}"}


# ─── STEP 3: Admin Views Verification Queue ────────────────────────────────────
step(3, "ADMIN — VIEWING VERIFICATION QUEUE")

r = requests.get(f"{BASE}/admin/organizations", headers=ADMIN_HEADERS)
if r.status_code != 200:
    fail("Get organizations", r)

all_orgs = r.json()
pending = [o for o in all_orgs if o["status"] == "PENDING_VERIFICATION"]
print(f"  📋 Total orgs: {len(all_orgs)}, Pending: {len(pending)}")
for o in pending:
    print(f"     → {o['name']} ({o['id']}) — {o['email']}")


# ─── STEP 4: Admin Approves SafeBank ──────────────────────────────────────────
step(4, "ADMIN — APPROVING SafeBank India Ltd.")

safebank_org = next((o for o in all_orgs if o["id"] == BANK_ORG_ID), None)
if not safebank_org:
    fail("Org not found in admin list", type("R", (), {"status_code": 404, "text": "not found"})())

if safebank_org["status"] == "ACTIVE":
    print("  ℹ️  SafeBank already ACTIVE — skipping approval")
    approved_org = safebank_org
else:
    r = requests.put(f"{BASE}/admin/organizations/{BANK_ORG_ID}/approve", headers=ADMIN_HEADERS)
    if r.status_code != 200:
        fail("Approve org", r)
    approved_org = ok("SafeBank APPROVED", r.json())
    print(f"\n  🔑 API Key Generated: {approved_org['api_key'][:20]}...")


# ─── STEP 5: Bank Logs Back In (Same token still valid) ───────────────────────
step(5, "BANK — VERIFYING ACTIVE STATUS")

r = requests.get(f"{BASE}/auth/me", headers=BANK_HEADERS)
me = r.json()
ok("Bank /me after approval", {"org_name": me["org"]["name"], "status": me["org"]["status"], "api_key": (me["org"]["api_key"] or "None")[:20] + "..."})
assert me["org"]["status"] == "ACTIVE", f"Expected ACTIVE, got {me['org']['status']}"


# ─── STEP 6: Bank Configures Webhook URL ──────────────────────────────────────
step(6, "BANK — SETTING WEBHOOK CALLBACK URL")

r = requests.put(f"{BASE}/settings/webhook", headers=BANK_HEADERS, json={
    "webhook_url": "https://safebank-india.com/aegis/callback"
})
if r.status_code != 200:
    fail("Set webhook", r)
ok("Webhook URL saved", {"webhook_url": r.json()["webhook_url"]})


# ─── STEP 7: Bank Configures Whitelisted IP ───────────────────────────────────
step(7, "BANK — WHITELISTING SERVER IP")

r = requests.put(f"{BASE}/settings/ip", headers=BANK_HEADERS, json={
    "whitelisted_ip": "52.66.12.34"
})
if r.status_code != 200:
    fail("Set IP", r)
ok("IP whitelisted", {"whitelisted_ip": r.json()["whitelisted_ip"]})


# ─── STEP 8: Bank Saves Schema Mapping ────────────────────────────────────────
step(8, "BANK — CONFIGURING DATA SCHEMA MAPPER")

schema_map = {
    "customer_id":       {"key": "clientRefNumber",      "pii": True},
    "customer_name":     {"key": "primaryAccountHolder", "pii": True},
    "transaction_amount":{"key": "txAmountINR",          "pii": False},
    "transaction_date":  {"key": "executionTimestamp",   "pii": False},
    "alert_type":        {"key": "alertCategory",        "pii": False},
}
r = requests.put(f"{BASE}/settings/schema", headers=BANK_HEADERS, json={"schema_map": schema_map})
if r.status_code != 200:
    fail("Set schema", r)
ok("Schema mapping saved", {"fields_mapped": len(r.json()["schema_map"])})


# ─── STEP 9: Bank TMS Ingests a Suspicious Alert ──────────────────────────────
step(9, "BANK TMS — INGESTING SUSPICIOUS TRANSACTION ALERT")

ALERT = {
    "transaction_id": f"TXN-SB-{int(time.time())}",
    "amount": 987500.00,
    "currency": "INR",
    "alert_type": "STRUCTURING",
    "customer_profile": {
        "name": "Rajesh Kumar Mehta",
        "pan": "AABPK7861M",
        "account_id": "ACC_SB_00291",
        "risk_score": "HIGH",
        "kyc_status": "VERIFIED",
        "account_opened": "2019-03-15",
        "branch": "Mumbai - Fort"
    },
    "transaction_history": [
        {"date": "2026-06-01", "amount": 985000, "type": "NEFT_OUT", "beneficiary": "Priya Enterprises Pvt Ltd"},
        {"date": "2026-06-02", "amount": 989000, "type": "NEFT_OUT", "beneficiary": "Priya Enterprises Pvt Ltd"},
        {"date": "2026-06-03", "amount": 990000, "type": "RTGS_OUT", "beneficiary": "Priya Enterprises Pvt Ltd"},
    ]
}

r = requests.post(f"{BASE}/reports/ingest", headers=BANK_HEADERS, json=ALERT)
if r.status_code != 202:
    fail("Ingest alert", r)
ingest_resp = ok("Alert ingested (202 Accepted)", r.json())
REPORT_ID = ingest_resp["report_id"]


# ─── STEP 10: Wait for Mock RAG Pipeline ─────────────────────────────────────
step(10, "WAITING 5s FOR AI MOCK RAG PIPELINE TO PROCESS...")
for i in range(5, 0, -1):
    print(f"  ⏳ {i}...", end='\r')
    time.sleep(1)
print("  ✅ Done waiting.       ")


# ─── STEP 11: Bank Checks Report Status ──────────────────────────────────────
step(11, "BANK — FETCHING REPORT FROM QUEUE")

r = requests.get(f"{BASE}/reports/{REPORT_ID}", headers=BANK_HEADERS)
if r.status_code != 200:
    fail("Get report", r)

report = ok("Report fetched", {
    "id":               r.json()["id"],
    "status":           r.json()["status"],
    "confidence_score": r.json()["confidence_score"],
    "regulations":      json.dumps(r.json()["matched_regulations"])
})

print(f"\n  📄 AI Generated Narrative:\n")
narrative = r.json()["narrative"] or "Still processing..."
for line in narrative.split(". "):
    print(f"     {line.strip()}.")


# ─── STEP 12: Officer Reviews and Files the SAR ───────────────────────────────
step(12, "COMPLIANCE OFFICER — APPROVING & FILING SAR")

assert r.json()["status"] == "REVIEWED", f"Report not REVIEWED yet, status={r.json()['status']}"

r = requests.put(f"{BASE}/reports/{REPORT_ID}/file", headers=BANK_HEADERS)
if r.status_code != 200:
    fail("File report", r)
filed = ok("SAR FILED ✅", {"id": r.json()["id"], "status": r.json()["status"]})


# ─── FINAL SUMMARY ────────────────────────────────────────────────────────────
print(f"\n{'='*60}")
print(f"  🎉  FULL E2E CYCLE COMPLETE")
print(f"{'='*60}")
print(f"  Bank:        {BANK_NAME}")
print(f"  Officer:     {OFFICER_NAME} ({BANK_EMAIL})")
print(f"  Org ID:      {BANK_ORG_ID}")
print(f"  Report ID:   {REPORT_ID}")
print(f"  Final Status: {filed['status']}")
print(f"\n  All backend APIs are working correctly. ✓")
print(f"  Frontend is live at: http://localhost:5173")
print(f"  Backend docs at:     http://127.0.0.1:8000/docs\n")
