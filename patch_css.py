import os

src = 'frontend/dist/assets/index-CoFCxgGh.css'
dst = 'frontend/src/index.css'

with open(src, 'r', encoding='utf-8') as f:
    text = f.read()

# Restore colors from pure white dark mode to original warm scheme
text = text.replace('--paper:#fff', '--paper:#F7F4EE')
text = text.replace('--white:#fff', '--white:#FFFFFF')
text = text.replace('--ink:#1D1D1F', '--ink:#1D1D1F') # Just making sure
# Restore the font back to what it was
text = text.replace('--serif:"Outfit", sans-serif', '--serif:"Instrument Serif", Georgia, serif')
text = text.replace('--serif:"Instrument Serif", Georgia, serif', '--serif:"Instrument Serif", Georgia, serif') # idempotent

with open(dst, 'w', encoding='utf-8') as f:
    f.write(text)

print("Restored index.css from cache and patched it.")
