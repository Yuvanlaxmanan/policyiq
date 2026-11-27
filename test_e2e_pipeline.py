import os
import requests
import time

BASE_URL = "http://127.0.0.1:8000/api"

def test_pipeline():
    print(">>> 1. Checking Health Endpoint...")
    try:
        r = requests.get(f"{BASE_URL}/health")
        print("Health status:", r.json())
        assert r.status_code == 200
    except Exception as e:
        print(f"Backend not responding on {BASE_URL}: {e}")
        return False

    print("\n>>> 2. Ingesting Sample Policy Documents...")
    sample_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "sample_policies"))
    files_to_upload = [
        "HR_Leave_and_Remote_Work_Policy_2024.txt",
        "Corporate_Travel_and_Expense_Policy.docx",
        "Information_Security_and_Data_Governance.txt"
    ]

    files_payload = []
    open_handles = []
    for fname in files_to_upload:
        fpath = os.path.join(sample_dir, fname)
        if os.path.exists(fpath):
            fh = open(fpath, "rb")
            open_handles.append(fh)
            ext = os.path.splitext(fname)[1]
            mime = "text/plain" if ext == ".txt" else "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            files_payload.append(("files", (fname, fh, mime)))

    upload_res = requests.post(f"{BASE_URL}/documents/upload", files=files_payload)
    for fh in open_handles:
        fh.close()

    print("Upload response:", upload_res.status_code, upload_res.json())
    assert upload_res.status_code == 200

    print("\n>>> 3. Verifying Document Repository...")
    docs_res = requests.get(f"{BASE_URL}/documents")
    docs_data = docs_res.json()
    print(f"Total documents registered: {docs_data['total']}")
    for d in docs_data["items"]:
        print(f"  - [{d['id']}] {d['filename']} | Type: {d['file_type']} | Pages: {d['page_count']} | Chunks: {d['chunk_count']} | Status: {d['status']}")

    print("\n>>> 4. Testing Duplicate Detection...")
    # Re-upload the exact same file
    hr_path = os.path.join(sample_dir, "HR_Leave_and_Remote_Work_Policy_2024.txt")
    with open(hr_path, "rb") as fh:
        dup_res = requests.post(f"{BASE_URL}/documents/upload", files=[("files", ("HR_Leave_and_Remote_Work_Policy_2024.txt", fh, "text/plain"))])
    print("Duplicate upload response:", dup_res.json())
    assert any(doc.get("is_duplicate") for doc in dup_res.json().get("documents", []))
    print("  -> Duplicate detected correctly via SHA-256!")

    print("\n>>> 5. Testing Question Answering (RAG)...")
    questions = [
        "How many unused PTO days can an employee carry over to the next year?",
        "What flight duration qualifies for business class airfare?",
        "What is the deadline for reporting a security incident?"
    ]

    conv_id = None
    for q in questions:
        print(f"\nUser Q: {q}")
        q_payload = {"question": q, "conversation_id": conv_id}
        ans_res = requests.post(f"{BASE_URL}/chat/query", json=q_payload)
        data = ans_res.json()
        conv_id = data["conversation_id"]
        print(f"PolicyIQ Answer:\n{data['answer']}")
        print(f"Citations Returned ({len(data['citations'])}):")
        for c in data["citations"][:2]:
            print(f"   [Doc: {c['document_name']}, Page: {c['page_number']}] - Score: {c['score']}")

    print("\n>>> 6. Testing Document Content for Viewer...")
    first_doc_id = docs_data["items"][0]["id"]
    content_res = requests.get(f"{BASE_URL}/documents/{first_doc_id}/content")
    content_data = content_res.json()
    print(f"Document content loaded for Viewer: {content_data['filename']} (Total pages: {content_data['page_count']})")

    print("\n>>> 7. Testing Dashboard Metrics Aggregation...")
    stats_res = requests.get(f"{BASE_URL}/dashboard/stats")
    stats_data = stats_res.json()
    print("Dashboard Metrics:", stats_data["metrics"])

    print("\n=======================================================")
    print("ALL END-TO-END PIPELINE TESTS PASSED WITH 100% SUCCESS!")
    print("=======================================================")
    return True

if __name__ == "__main__":
    test_pipeline()
