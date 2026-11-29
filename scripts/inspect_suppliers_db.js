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
  const sups = await client.query('SELECT * FROM "Supplier"');
  console.log("Suppliers in DB:");
  console.table(sups.rows);

  const invs = await client.query(`
    SELECT id, "invoiceNumber", "totalAmount", "paidAmount", "remainingDebt", status, "createdAt", notes
    FROM "PurchaseInvoice"
    ORDER BY "createdAt" DESC
  `);
  console.log("\nPurchase Invoices in DB:");
  console.table(invs.rows);

  // Check supplier transactions
  const txs = await client.query(`
    SELECT * FROM "SupplierTransaction"
    ORDER BY "createdAt" DESC
    LIMIT 10
  `);
  console.log("\nSupplier Transactions in DB:");
  console.table(txs.rows);

  await client.end();
}

run().catch((err) => {
  console.error(err);
  client.end();
});
