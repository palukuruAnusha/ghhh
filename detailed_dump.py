import json
import os

with open(r'C:\Users\nkk77\.gemini\antigravity-ide\brain\e64039ef-d739-4230-ad0d-d60719170260\.system_generated\logs\transcript.jsonl', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# The view_file at step 73 read LandingPage.jsx
# The view_file at step 75 likely read NavBar.jsx (FRONTEND FILE MENTION)
# Let's find those specific step responses which contain file content

# In the transcript, a VIEW_FILE step from MODEL contains tool_calls with the args
# But the FILE CONTENT is in the NEXT system step, or embedded in MODEL content

# Let's look at ALL steps around 56 and 73-86 in detail
print("=== DETAILED look at steps 55-90 ===")
for i, line in enumerate(lines):
    try:
        data = json.loads(line)
        step = data.get('step_index', 9999)
        if step < 55 or step > 90:
            continue
        src = data.get('source', '')
        typ = data.get('type', '')
        content = data.get('content', '')
        tool_calls = data.get('tool_calls', [])
        
        print(f"\nStep {step} [{src}] {typ}")
        if tool_calls:
            for tc in tool_calls:
                name = tc.get('name','')
                args = tc.get('args', {})
                print(f"  Tool: {name}, args keys: {list(args.keys())}")
                for k,v in args.items():
                    if isinstance(v, str) and len(v) > 20:
                        print(f"    {k}: {v[:100]}")
        if content and len(content) > 50:
            print(f"  Content preview: {content[:300]}")
    except Exception as e:
        print(f"Error: {e}")
