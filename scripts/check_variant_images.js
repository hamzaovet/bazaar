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
  const res = await client.query(`
    SELECT pv.id, pv."productId", pv.image, p.sku, p."nameAr", c.slug
    FROM "ProductVariant" pv
    JOIN "Product" p ON pv."productId" = p.id
    JOIN "Category" c ON p."categoryId" = c.id
    WHERE pv.image IS NOT NULL
  `);
  console.log(`Variants with image: ${res.rows.length}`);
  console.table(res.rows);
  await client.end();
}

run().catch((err) => {
  console.error(err);
  client.end();
});
