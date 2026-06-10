import json
import re
import os

with open(r'C:\Users\nkk77\.gemini\antigravity-ide\brain\e64039ef-d739-4230-ad0d-d60719170260\.system_generated\logs\transcript.jsonl', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Format is: "N: original_line"
# Map: step -> (filepath, filename)
restore_targets = {
    57:  'c:/Users/nkk77/Desktop/sar-rag/frontend/src/pages/portal/Overview.jsx',
    75:  'c:/Users/nkk77/Desktop/sar-rag/frontend/src/pages/LandingPage.jsx',
    177: 'c:/Users/nkk77/Desktop/sar-rag/frontend/src/index.css',
    229: 'c:/Users/nkk77/Desktop/sar-rag/frontend/src/components/sections/HeroSection.jsx',
    237: 'c:/Users/nkk77/Desktop/sar-rag/frontend/src/components/layout/Navbar.jsx',
}

def extract_code(content):
    code_lines = []
    for cl in content.split('\n'):
        # Match "N: code" format (N is a number, followed by colon and space)
        m = re.match(r'^(\d+): (.*)$', cl)
        if m:
            code_lines.append(m.group(2))
    return '\n'.join(code_lines)

for i, line in enumerate(lines):
    try:
        data = json.loads(line)
        step = data.get('step_index', -1)
        if step not in restore_targets:
            continue
        
        content = data.get('content', '')
        filepath = restore_targets[step]
        fname = os.path.basename(filepath)
        
        code = extract_code(content)
        if code:
            print(f"Step {step}: Extracted {len(code.splitlines())} lines for {fname}")
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(code)
            print(f"  -> Saved OK")
        else:
            print(f"Step {step}: NO CODE for {fname}")
            print(f"  Preview: {content[:300]}")
    except Exception as e:
        print(f"Error step {step}: {e}")

print("\nAll done!")
