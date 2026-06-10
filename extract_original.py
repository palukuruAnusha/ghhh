import json

with open(r'C:\Users\nkk77\.gemini\antigravity-ide\brain\e64039ef-d739-4230-ad0d-d60719170260\.system_generated\logs\transcript.jsonl', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Find write_to_file or replace_file_content calls BEFORE step 174
# that wrote to frontend files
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
        
        # Look in tool_calls
        tool_calls = data.get('tool_calls', [])
        for tc in tool_calls:
            name = tc.get('name', '')
            args = tc.get('args', {})
            if name in ('write_to_file', 'replace_file_content', 'multi_replace_file_content'):
                target = args.get('TargetFile', '') or args.get('target_file', '')
                for tf in target_files:
                    if tf in target:
                        code = args.get('CodeContent', '') or args.get('ReplacementContent', '')
                        if code and (tf not in results or step > results[tf][0]):
                            results[tf] = (step, code)
                            print(f"Found {tf} at step {step} ({len(code)} chars)")
    except Exception as e:
        pass

print("\nSummary:")
for fname, (step, code) in results.items():
    print(f"  {fname}: step {step}, {len(code)} chars")
