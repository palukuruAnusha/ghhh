import json

with open(r'C:\Users\nkk77\.gemini\antigravity-ide\brain\e64039ef-d739-4230-ad0d-d60719170260\.system_generated\logs\transcript.jsonl', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Look in SYSTEM messages (tool outputs / view_file results) before step 174
target_files = [
    'HeroSection.jsx',
    'Navbar.jsx',
    'NavBar.jsx',
    'index.css',
    'LandingPage.jsx',
    'PortalLayout.jsx',
    'Overview.jsx',
]

results = {}

for i, line in enumerate(lines):
    try:
        data = json.loads(line)
        step = data.get('step_index', 9999)
        if step >= 174:
            continue
        
        src = data.get('source', '')
        content = data.get('content', '')
        
        # Look for view_file results which contain actual file content
        if src == 'SYSTEM' and 'output' in content.lower():
            for tf in target_files:
                if tf in content and len(content) > 500:
                    if tf not in results or step > results[tf][0]:
                        results[tf] = (step, content)
                        print(f"Found {tf} in system output at step {step} ({len(content)} chars)")
    except Exception as e:
        pass

print("\nSummary:")
for fname, (step, code) in results.items():
    print(f"  {fname}: step {step}, {len(code)} chars")
