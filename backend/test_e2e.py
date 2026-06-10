import requests
import time
import json
import uuid

RUN_ID = uuid.uuid4().hex[:6].upper()  # Unique suffix per test run

BASE_URL = "http://127.0.0.1:8000/api/v1"

def print_step(msg):
    print(f"\n[{time.strftime('%H:%M:%S')}] > {msg}")
    print("-" * 50)

def main():
    print_step("1. Registering SafeBank Ltd. (Admin User)")
    # Since we don't clear the DB between runs, try to login first, if fail then register
    credentials = {
        "email": f"testbank_{RUN_ID}@safebank.com",
        "password": "supersecretpassword",
        "full_name": "Test Officer",
        "org_name": f"SafeBank {RUN_ID}"
    }
    # Register (always fresh per run)
    res = requests.post(f"{BASE_URL}/auth/register", json=credentials)
    if res.status_code == 400 and "Email already registered" in res.text:
        print("User already exists, falling back to login...")
        res = requests.post(f"{BASE_URL}/auth/login", json={"email": credentials["email"], "password": credentials["password"]})
    
    assert res.status_code in (200, 201), f"Auth Failed: {res.text}"
    token_data = res.json()
    access_token = token_data["access_token"]
    org_id = token_data["org_id"]
    print(f"Success! Token received. Org ID: {org_id}")

    # Set up auth headers
    headers = {"Authorization": f"Bearer {access_token}"}

    print_step("2. Mock TMS Ingesting a Suspicious Alert")
    alert_payload = {
        "transaction_id": f"TXN_{RUN_ID}",
        "amount": 990000,
        "currency": "INR",
        "alert_type": "STRUCTURING",
        "customer_profile": {"name": "Customer X", "risk_score": "HIGH"},
        "transaction_history": []
    }
    
    res = requests.post(f"{BASE_URL}/reports/ingest", json=alert_payload, headers=headers)
    assert res.status_code == 202, f"Ingest Failed: {res.text}"
    report_id = res.json()["report_id"]
    print(f"Success! Alert accepted. Report ID: {report_id}")
    print("Background Mock RAG Pipeline has been triggered...")

    print_step("3. Waiting 5 seconds for Mock AI to process...")
    time.sleep(5)

    print_step("4. Fetching Reports to Verify AI Narrative")
    res = requests.get(f"{BASE_URL}/reports/", headers=headers)
    assert res.status_code == 200, f"Fetch Failed: {res.text}"
    reports = res.json()
    
    # Find our report
    our_report = next((r for r in reports if r["id"] == report_id), None)
    assert our_report is not None, "Report not found in DB!"
    
    print(f"Report Status: {our_report['status']}")
    print(f"Confidence Score: {our_report['confidence_score']}")
    print("\n[Mocked RAG AI Narrative Generated]:")
    print(f"\"{our_report['narrative']}\"")
    
    print("\n[Matched Regulations]:")
    print(json.dumps(our_report["matched_regulations"], indent=2))
    
    print("\nEND-TO-END TEST PASSED! The Backend is solid.")

if __name__ == "__main__":
    main()
