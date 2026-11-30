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
    SELECT p.id, p."nameAr", p.sku, p."costPrice", p."basePrice", c.slug as category
    FROM "Product" p
    LEFT JOIN "Category" c ON p."categoryId" = c.id
    WHERE c.slug = 'jackets' OR p.sku LIKE '%JKT%' OR p."nameAr" LIKE '%جاكت%'
    ORDER BY p."costPrice" ASC
  `);
  console.log(`Found ${res.rows.length} jackets. Cost distribution:`);
  const costs = res.rows.map(r => r.costPrice);
  console.log('Min cost:', Math.min(...costs), 'Max cost:', Math.max(...costs));
  
  // Group into brackets
  const b1 = res.rows.filter(r => r.costPrice <= 2000);
  const b2 = res.rows.filter(r => r.costPrice > 2000 && r.costPrice <= 3200);
  const b3 = res.rows.filter(r => r.costPrice > 3200 && r.costPrice <= 4500);
  const b4 = res.rows.filter(r => r.costPrice > 4500);
  
  console.log(`Bracket 1 (<= 2000): ${b1.length} models, avg cost: ${Math.round(b1.reduce((s,r)=>s+r.costPrice,0)/b1.length)}`);
  console.log(`Bracket 2 (2001 - 3200): ${b2.length} models, avg cost: ${Math.round(b2.reduce((s,r)=>s+r.costPrice,0)/b2.length)}`);
  console.log(`Bracket 3 (3201 - 4500): ${b3.length} models, avg cost: ${Math.round(b3.reduce((s,r)=>s+r.costPrice,0)/b3.length)}`);
  console.log(`Bracket 4 (> 4500): ${b4.length} models, avg cost: ${Math.round(b4.reduce((s,r)=>s+r.costPrice,0)/b4.length)}`);
  
  await client.end();
}

run().catch(console.error);
