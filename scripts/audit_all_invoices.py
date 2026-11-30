# -*- coding: utf-8 -*-
"""
Bazaar Historical Winter Invoices Audit & Discrepancy Radar
Includes all invoices from 1 to 14.
"""
import json

with open('D:/Work/bazaar/scripts/invoices_data.json', 'r', encoding='utf-8') as f:
    invoices = json.load(f)

code_map = {}
total_invoiced_qty = 0
total_invoiced_cost = 0

for inv_name, items in invoices.items():
    for item in items:
        code = item['code']
        name = item['name']
        qty = item['qty']
        price = item['price']
        total_invoiced_qty += qty
        total_invoiced_cost += qty * price
        if code not in code_map:
            code_map[code] = []
        code_map[code].append({
            'invoice': inv_name,
            'name': name,
            'qty': qty,
            'price': price,
            'lineTotal': qty * price
        })

print("=" * 70)
print(f"📊 إجمالي عدد الفواتير المسجلة: {len(invoices)} فواتير (فواتير 1 إلى 14)")
print(f"🏷️  إجمالي الموديلات الفريدة: {len(code_map)} موديلاً")
print(f"📦 إجمالي عدد القطع التراكمي: {total_invoiced_qty} قطعة")
print(f"💰 إجمالي قيمة المشتريات التراكمية: {total_invoiced_cost:,} ج.م")
print("=" * 70)

print("\n🚨 تقرير فحص تلاعب الأسعار بين الفواتير (Price Discrepancy Radar):")
print("-" * 70)

discrepancies = []
for code, records in code_map.items():
    prices = set(r['price'] for r in records)
    if len(prices) > 1:
        min_p = min(prices)
        max_p = max(prices)
        diff = max_p - min_p
        discrepancies.append((code, records, diff, min_p, max_p))
        print(f"\n⚠️ [تغير سعر] الصنف: {code} ({records[0]['name']})")
        print(f"   فرق السعر: {diff:,} ج.م للقطعة الواحدة! (من {min_p:,} إلى {max_p:,} ج.م)")
        for r in records:
            print(f"   • {r['invoice']}: عدد {r['qty']} قطعة بسعر {r['price']:,} ج (إجمالي: {r['lineTotal']:,} ج)")

print("\n" + "=" * 70)
print("📦 توزيع البنطلونات المسجلة في فواتير 13 و 14:")
print("-" * 70)
inv13_items = invoices.get('INV-13 (فاتورة 13)', [])
inv14_items = invoices.get('INV-14 (فاتورة 14)', [])
print(f"• فاتورة 13: {len(inv13_items)} موديلاً، {sum(it['qty'] for it in inv13_items)} قطعة، إجمالي {sum(it['total'] for it in inv13_items):,} ج.م")
print(f"• فاتورة 14: {len(inv14_items)} موديلاً، {sum(it['qty'] for it in inv14_items)} قطعة، إجمالي {sum(it['total'] for it in inv14_items):,} ج.م")
