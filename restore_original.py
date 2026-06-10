import json
import os

with open(r'C:\Users\nkk77\.gemini\antigravity-ide\brain\e64039ef-d739-4230-ad0d-d60719170260\.system_generated\logs\transcript.jsonl', 'r', encoding='utf-8') as f:
    lines = f.readlines()

results = {}

for i, line in enumerate(lines):
    try:
        data = json.loads(line)
        step = data.get('step_index', 9999)
        if step >= 174:
            continue
        src = data.get('source', '')
        if src != 'MODEL':
            continue
        tool_calls = data.get('tool_calls', [])
        for tc in tool_calls:
            name = tc.get('name', '')
            args = tc.get('args', {})
            if name == 'write_to_file':
                target = args.get('TargetFile', '').strip().strip('"')
                code = args.get('CodeContent', '')
                if 'frontend' in target and code:
                    fname = os.path.basename(target)
                    if fname not in results or step > results[fname][0]:
                        results[fname] = (step, target, code)
    except Exception as e:
        print(f"Error parsing line: {e}")

print("=== Files found ===")
for fname, (step, path, code) in results.items():
    print(f"  {fname} (step {step}) -> {path}")

for fname, (step, path, code) in results.items():
    dest = path.strip().strip('"').replace('\\', '/')
    print(f"\nRestoring {dest}...")
    try:
        dir_path = os.path.dirname(dest)
        os.makedirs(dir_path, exist_ok=True)
        with open(dest, 'w', encoding='utf-8') as f:
            f.write(code)
        print(f"  OK")
    except Exception as e:
        print(f"  ERROR: {e}")

print("\nDone!")
