import json
import re
import os

with open(r'C:\Users\nkk77\.gemini\antigravity-ide\brain\e64039ef-d739-4230-ad0d-d60719170260\.system_generated\logs\transcript.jsonl', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Step 57 = Overview.jsx original content
# Step 75 = LandingPage.jsx original content  
# Step 177 = index.css (first view after session started)
# Step 229 = HeroSection.jsx (first view)
# Step 237 = Navbar.jsx (first view)

# Check step 177 — is that before or after we modified index.css?
# Also check step 229 for HeroSection, 237 for Navbar

# From the find_landing_files output:
# - Step 73 was a view_file call for LandingPage.jsx (before 9:44)
# - Step 75 was a VIEW_FILE result for LandingPage.jsx (original content!)
# - All HeroSection/Navbar/index.css views were AFTER step 174 (after mods started)

# So the ONLY original files we can recover are: LandingPage.jsx (step 75) and Overview.jsx (step 57)

# For HeroSection (step 229), Navbar (step 237), index.css (step 177)
# These were read AFTER modifications may have started. Let me check:
# First write to Navbar/HeroSection/index.css - when was that?

# Find first write to these files
first_writes = {}
for i, line in enumerate(lines):
    try:
        data = json.loads(line)
        step = data.get('step_index', 9999)
        src = data.get('source', '')
        if src != 'MODEL':
            continue
        tool_calls = data.get('tool_calls', [])
        for tc in tool_calls:
            name = tc.get('name', '')
            args = tc.get('args', {})
            if name in ('write_to_file', 'replace_file_content', 'multi_replace_file_content'):
                target = args.get('TargetFile', '').strip().strip('"')
                for fname in ['HeroSection.jsx', 'Navbar.jsx', 'NavBar.jsx', 'index.css']:
                    if fname in target and fname not in first_writes:
                        first_writes[fname] = step
                        print(f"First write to {fname}: step {step}")
    except Exception as e:
        pass

print("\nSo:")
print("  index.css first viewed at step 177, first written at:", first_writes.get('index.css', 'NEVER BEFORE 174'))
print("  HeroSection.jsx first viewed at step 229, first written at:", first_writes.get('HeroSection.jsx', 'NEVER'))
print("  Navbar.jsx first viewed at step 237, first written at:", first_writes.get('Navbar.jsx', 'NEVER'))
