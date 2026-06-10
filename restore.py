import json
import re

files_to_restore = [
    'c:/users/nkk77/desktop/sar-rag/frontend/src/index.css',
    'c:/users/nkk77/desktop/sar-rag/frontend/src/components/sections/herosection.jsx',
    'c:/users/nkk77/desktop/sar-rag/frontend/src/components/layout/navbar.jsx',
    'c:/users/nkk77/desktop/sar-rag/frontend/src/pages/landingpage.jsx',
    'c:/users/nkk77/desktop/sar-rag/frontend/src/pages/portal/portallayout.jsx',
    'c:/users/nkk77/desktop/sar-rag/frontend/src/pages/portal/overview.jsx',
    'c:/users/nkk77/desktop/sar-rag/frontend/src/components/ui/card.jsx'
]

file_contents = {}

with open(r'C:\Users\nkk77\.gemini\antigravity-ide\brain\e64039ef-d739-4230-ad0d-d60719170260\.system_generated\logs\transcript.jsonl', 'r', encoding='utf-8') as f:
    for line in f:
        try:
            data = json.loads(line)
            if data.get('type') == 'VIEW_FILE' and data.get('status') == 'DONE':
                content = data.get('content', '')
                match = re.search(r'File Path: `file:///(.+?)`', content, re.IGNORECASE)
                if match:
                    filepath = match.group(1).lower()
                    for f_to_restore in files_to_restore:
                        if f_to_restore == filepath:
                            if f_to_restore not in file_contents:
                                # Extract content lines
                                content_match = re.search(r'leading space\.\n(.+)', content, re.DOTALL)
                                if content_match:
                                    raw_lines = content_match.group(1).split('\n')
                                    clean_lines = []
                                    for rl in raw_lines:
                                        if rl == 'The above content shows the entire, complete file contents of the requested file.':
                                            break
                                        if rl.startswith('The above content does NOT show'):
                                            break
                                        clean_line = re.sub(r'^\d+:\s?', '', rl)
                                        clean_lines.append(clean_line)
                                    file_contents[f_to_restore] = '\n'.join(clean_lines)
        except Exception as e:
            pass

for f, content in file_contents.items():
    print(f'Found backup for {f}')
    with open(f, 'w', encoding='utf-8') as out:
        out.write(content)
print('Done.')
