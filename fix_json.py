import os
import glob
import json

files = ['src/App.jsx', 'src/api.js', 'src/pages/portal/PortalLayout.jsx', 'src/pages/portal/Settings.jsx', 'src/pages/admin/TenantDirectory.jsx', 'src/pages/admin/VerificationQueue.jsx', 'src/pages/portal/ReviewQueue.jsx', 'src/components/layout/ProtectedRoute.jsx', 'src/pages/auth/AuthPage.jsx']

for f in files:
    path = os.path.join('frontend', f)
    if os.path.exists(path):
        with open(path, 'r', encoding='utf-8') as file:
            content = file.read()
        
        # If it starts with a quote and has \n, it's a JSON string
        if content.startswith('\"') and '\\n' in content:
            try:
                # Add trailing quote if missing
                if not content.endswith('"'):
                    content += '"'
                parsed = json.loads(content)
                with open(path, 'w', encoding='utf-8') as out:
                    out.write(parsed)
                print(f'Fixed {f}')
            except Exception as e:
                print(f'Failed {f}: {e}')
