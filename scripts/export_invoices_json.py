import json
from audit_all_invoices import invoices

# Export invoices data to JSON for the Node.js seeding script
data = {}
for inv_name, items in invoices.items():
    data[inv_name] = [
        {
            'code': x[0],
            'name': x[1],
            'qty': x[2],
            'price': x[3],
            'total': x[2] * x[3]
        }
        for x in items
    ]

with open(r'D:\Work\bazaar\scripts\invoices_data.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("Exported invoices_data.json successfully!")
