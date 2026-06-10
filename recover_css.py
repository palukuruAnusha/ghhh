import json
import os

with open(r'C:\Users\nkk77\.gemini\antigravity-ide\brain\e64039ef-d739-4230-ad0d-d60719170260\.system_generated\logs\transcript.jsonl', 'r', encoding='utf-8') as f:
    lines = f.readlines()

css_code = None

for i, line in enumerate(lines):
    try:
        data = json.loads(line)
        step = data.get('step_index', -1)
        # Look around my recent attempts (like step 408, 411, 540 etc.)
        if data.get('source') == 'MODEL':
            tool_calls = data.get('tool_calls', [])
            for tc in tool_calls:
                name = tc.get('name', '')
                if name == 'replace_file_content' or name == 'write_to_file':
                    args = tc.get('args', {})
                    target = args.get('TargetFile', '')
                    if 'index.css' in target:
                        content = args.get('ReplacementContent', '') or args.get('CodeContent', '')
                        if content and len(content) > 1000:
                            css_code = content
    except Exception as e:
        pass

if css_code:
    with open('frontend/src/index.css', 'w', encoding='utf-8') as f:
        f.write(css_code)
    print("Recovered full index.css from recent tool calls!")
else:
    print("Could not find full index.css")
