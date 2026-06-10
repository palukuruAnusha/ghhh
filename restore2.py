import json
import re

TRANSCRIPT = r'C:\Users\nkk77\.gemini\antigravity-ide\brain\e64039ef-d739-4230-ad0d-d60719170260\.system_generated\logs\transcript.jsonl'

# Files we need to recover - last write_to_file for each
targets = {
    'index.css': 'c:/Users/nkk77/Desktop/sar-rag/frontend/src/index.css',
    'HeroSection.jsx': 'c:/Users/nkk77/Desktop/sar-rag/frontend/src/components/sections/HeroSection.jsx',
    'Navbar.jsx': 'c:/Users/nkk77/Desktop/sar-rag/frontend/src/components/layout/Navbar.jsx',
    'PortalLayout.jsx': 'c:/Users/nkk77/Desktop/sar-rag/frontend/src/pages/portal/PortalLayout.jsx',
    'Overview.jsx': 'c:/Users/nkk77/Desktop/sar-rag/frontend/src/pages/portal/Overview.jsx',
}

# Track LAST write_to_file CodeContent for each file
last_writes = {}

with open(TRANSCRIPT, 'r', encoding='utf-8') as f:
    for line in f:
        try:
            data = json.loads(line)
            if 'tool_calls' not in data:
                continue
            for tc in data['tool_calls']:
                if tc['name'] not in ('write_to_file', 'replace_file_content', 'multi_replace_file_content'):
                    continue
                args = tc.get('args', {})
                target_file = args.get('TargetFile', '')
                for key, real_path in targets.items():
                    if key.lower() in target_file.lower():
                        # For write_to_file: grab CodeContent
                        if tc['name'] == 'write_to_file':
                            code = args.get('CodeContent', '')
                            if code and len(code) > 200:
                                last_writes[key] = ('write', code, data.get('created_at',''))
                        else:
                            # For replace_file_content we can only track partial patches, not useful for full restore
                            pass
        except Exception as e:
            pass

for key, (kind, content, ts) in last_writes.items():
    print(f'{key}: {kind} at {ts}, length={len(content)}')
    with open(targets[key], 'w', encoding='utf-8') as out:
        out.write(content)
    print(f'  -> Written to {targets[key]}')

print('Done.')
