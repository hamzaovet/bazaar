const { Client } = require('pg');

const client = new Client({
  host: '3.74.186.95',
  port: 5432,
  user: 'neondb_owner',
  password: 'npg_qM3DvELFcx2s',
  database: 'neondb',
  ssl: {
    rejectUnauthorized: false,
    servername: 'ep-spring-sun-bad8irla.c-8.eu-central-1.aws.neon.tech',
  },
  connectionTimeoutMillis: 20000,
});

async function run() {
  await client.connect();
  const sups = await client.query('SELECT id, name, "openingBalance", "totalDebt", notes FROM "Supplier"');
  console.log('Suppliers:', JSON.stringify(sups.rows, null, 2));

  const pinvs = await client.query('SELECT id, "invoiceNumber", "totalAmount", "paidAmount", "remainingDebt", "supplierId", "supplierInvoiceRef", notes, "createdAt" FROM "PurchaseInvoice" ORDER BY "createdAt" ASC');
  console.log('PurchaseInvoices:', JSON.stringify(pinvs.rows, null, 2));

  const prods = await client.query('SELECT count(*) FROM "Product"');
  console.log('Total Products:', prods.rows[0].count);

  await client.end();
}

run().catch(console.error);
