import json
import re
import os

with open(r'C:\Users\nkk77\.gemini\antigravity-ide\brain\e64039ef-d739-4230-ad0d-d60719170260\.system_generated\logs\transcript.jsonl', 'r', encoding='utf-8') as f:
    raw = f.read()
    lines = raw.splitlines()

# Map: target step -> (filepath, first_written_step)
# We want the VIEW_FILE content from BEFORE first_written_step
restore_targets = {
    57:  ('c:/Users/nkk77/Desktop/sar-rag/frontend/src/pages/portal/Overview.jsx', 'Overview.jsx'),
    75:  ('c:/Users/nkk77/Desktop/sar-rag/frontend/src/pages/LandingPage.jsx', 'LandingPage.jsx'),
    177: ('c:/Users/nkk77/Desktop/sar-rag/frontend/src/index.css', 'index.css'),
    229: ('c:/Users/nkk77/Desktop/sar-rag/frontend/src/components/sections/HeroSection.jsx', 'HeroSection.jsx'),
    237: ('c:/Users/nkk77/Desktop/sar-rag/frontend/src/components/layout/Navbar.jsx', 'Navbar.jsx'),
}

for i, line in enumerate(lines):
    try:
        data = json.loads(line)
        step = data.get('step_index', -1)
        if step not in restore_targets:
            continue
        
        typ = data.get('type', '')
        content = data.get('content', '')
        
        # Extract line-numbered content
        # Lines look like: "  123 | actual code here"
        # Or: "123| actual code"
        code_lines = []
        in_code = False
        for cl in content.split('\n'):
            # Match "   N | code" pattern
            m = re.match(r'^\s{0,5}(\d+)\s*\|\s?(.*)', cl)
            if m:
                in_code = True
                code_lines.append(m.group(2))
        
        if code_lines:
            filepath, fname = restore_targets[step]
            code = '\n'.join(code_lines)
            print(f"Step {step}: Extracted {len(code_lines)} lines for {fname}")
            
            # Save
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(code)
            print(f"  -> Saved to {filepath}")
        else:
            filepath, fname = restore_targets[step]
            print(f"Step {step}: NO CODE LINES found for {fname}")
            print(f"  Content preview: {content[:200]}")
    except Exception as e:
        print(f"Error at step: {e}")

print("\nDone!")
