from audit_all_invoices import invoices

for name, items in invoices.items():
    qty = sum(x[2] for x in items)
    cost = sum(x[2] * x[3] for x in items)
    print(f"{name}: {len(items)} models, {qty} pcs, {cost:,} EGP")
