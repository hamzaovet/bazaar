import psycopg2

DATABASE_URL = 'postgresql://neondb_owner:npg_u0WfN3ZlYjGy@ep-spring-sun-bad8irla.c-8.eu-central-1.aws.neon.tech/neondb?sslmode=require'
conn = psycopg2.connect(DATABASE_URL)
cur = conn.cursor()

cur.execute('SELECT "invoiceNumber", "supplierName", "totalAmount", "paidAmount", "remainingAmount" FROM "PurchaseInvoice" ORDER BY "invoiceNumber"')
rows = cur.fetchall()
print(f"Total purchase invoices in DB: {len(rows)}")
for r in rows:
    print(r)

cur.close()
conn.close()
