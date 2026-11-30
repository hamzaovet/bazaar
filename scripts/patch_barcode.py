with open(r'D:\Work\bazaar\scripts\seed_all_historical_invoices.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Replace barcode logic
import re
text = re.sub(
    r'const hash = Math\.abs.*?const barcode =.*?;',
    'globalBarcodeSeq++;\n      const barcode = "6228" + String(globalBarcodeSeq).padStart(8, "0");',
    text,
    flags=re.DOTALL
)

# Add let globalBarcodeSeq = 920000; at beginning of main
text = text.replace(
    'async function main() {',
    'let globalBarcodeSeq = 920000;\nasync function main() {'
)

with open(r'D:\Work\bazaar\scripts\seed_all_historical_invoices.js', 'w', encoding='utf-8') as f:
    f.write(text)

print("Updated seed_all_historical_invoices.js with globalBarcodeSeq!")
