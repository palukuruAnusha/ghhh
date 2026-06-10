import json
import re
import os

with open(r'C:\Users\nkk77\.gemini\antigravity-ide\brain\e64039ef-d739-4230-ad0d-d60719170260\.system_generated\logs\transcript.jsonl', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Find the FIRST view_file for HeroSection, NavBar, index.css
# The VIEW_FILE step content contains line-numbered file content
target_files = {
    'HeroSection.jsx': None,
    'NavBar.jsx': None, 
    'Navbar.jsx': None,
    'index.css': None,
    'Overview.jsx': None,
    'LandingPage.jsx': None,
}

for i, line in enumerate(lines):
    try:
        data = json.loads(line)
        step = data.get('step_index', 9999)
        src = data.get('source', '')
        typ = data.get('type', '')
        content = data.get('content', '')
        
        # VIEW_FILE steps have the actual file content
        if typ == 'VIEW_FILE' and content:
            for fname in target_files:
                if fname in content and target_files[fname] is None:
                    print(f"Found {fname} in VIEW_FILE at step {step}")
                    # Extract file path
                    path_match = re.search(r'File Path: `file:///([^`]+)`', content)
                    if path_match:
                        fpath = path_match.group(1)
                        print(f"  Path: {fpath}")
                    # Extract the actual code (lines with line numbers)
                    # Format: "  1 | import React..."
                    code_lines = []
                    for cl in content.split('\n'):
                        # Match lines like "   1 | code" or "1| code"
                        m = re.match(r'^\s*\d+\s*\|\s?(.*)$', cl)
                        if m:
                            code_lines.append(m.group(1))
                    if code_lines:
                        code = '\n'.join(code_lines)
                        target_files[fname] = (step, fpath if path_match else fname, code)
                        print(f"  Extracted {len(code_lines)} lines")
    except Exception as e:
        pass

print("\n=== Summary ===")
for fname, val in target_files.items():
    if val:
        step, path, code = val
        print(f"  {fname}: step {step}, {len(code)} chars")
    else:
        print(f"  {fname}: NOT FOUND")

# Save recovered files
for fname, val in target_files.items():
    if val:
        step, path, code = val
        # Clean up path
        path = path.strip().strip('"').replace('\\\\', '/').replace('\\', '/')
        if not path.startswith('c:/'):
            path = 'c:/' + path.lstrip('/')
        print(f"\nRestoring {path}...")
        try:
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, 'w', encoding='utf-8') as f:
                f.write(code)
            print(f"  OK")
        except Exception as e:
            print(f"  ERROR: {e} | path was: {path}")
