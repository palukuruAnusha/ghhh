with open('c:/Users/nkk77/Desktop/sar-rag/frontend/src/index.css', 'r', encoding='utf-8') as f:
    text = f.read()

text = text.replace('--paper:#fff', '--paper:#F7F4EE')
text = text.replace('--white:#fff', '--white:#FFFFFF')
text = text.replace('--ink:#0f172a', '--ink:#1D1D1F')
text = text.replace('--wine:#4f46e5', '--wine:#7c1a30')
text = text.replace('--wine-light:#818cf8', '--wine-light:#9e2a46')
text = text.replace('--wine-dark:#3730a3', '--wine-dark:#5a1020')

text = text.replace('--serif:"Instrument Serif", Georgia, serif', '--serif:Georgia, serif')
text = text.replace('--sans:"Outfit", "Inter", system-ui, sans-serif', '--sans:"Inter", system-ui, sans-serif')
text = text.replace('font-family:var(--sans)', 'font-family:"Inter", system-ui, sans-serif')
text = text.replace('font-family:var(--serif)', 'font-family:Georgia, serif')

# Also revert any explicit background:#fff to var(--paper) in the CSS just in case
text = text.replace('background:#fff', 'background:var(--paper)')
text = text.replace('background-color:#fff', 'background-color:var(--paper)')

with open('c:/Users/nkk77/Desktop/sar-rag/frontend/src/index.css', 'w', encoding='utf-8') as f:
    f.write(text)
