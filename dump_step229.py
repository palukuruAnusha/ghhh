import json
import os

with open(r'C:\Users\nkk77\.gemini\antigravity-ide\brain\e64039ef-d739-4230-ad0d-d60719170260\.system_generated\logs\transcript.jsonl', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Dump raw step 229 (HeroSection first view) to a file
for i, line in enumerate(lines):
    try:
        data = json.loads(line)
        step = data.get('step_index', -1)
        if step == 229:
            content = data.get('content', '')
            with open('step229_raw.txt', 'w', encoding='utf-8', errors='replace') as f:
                f.write(content)
            print(f"Written {len(content)} chars")
            print("First 500 chars:")
            print(content[:500])
            break
    except Exception as e:
        print(f"Error: {e}")
