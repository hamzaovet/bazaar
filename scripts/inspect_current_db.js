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
    SELECT c.id as cat_id, c.slug, c."nameAr" as cat_name,
           count(p.id) as total_products,
           count(p."featuredImage") as with_image
    FROM "Category" c
    LEFT JOIN "Product" p ON p."categoryId" = c.id
    GROUP BY c.id, c.slug, c."nameAr"
    ORDER BY total_products DESC;
  `);
  console.log("Categories & Products Summary:");
  console.table(res.rows);

  const otherWithImages = await client.query(`
    SELECT p.id, p.sku, p."nameAr", p."featuredImage", c.slug, c."nameAr" as cat_name
    FROM "Product" p
    JOIN "Category" c ON p."categoryId" = c.id
    WHERE c.slug NOT IN ('jackets', 'pants') AND p."featuredImage" IS NOT NULL
  `);
  console.log(`\nProducts in other categories with images: ${otherWithImages.rows.length}`);
  console.table(otherWithImages.rows);

  // Check current pants products
  const pants = await client.query(`
    SELECT p.id, p.sku, p."nameAr", p."featuredImage"
    FROM "Product" p
    JOIN "Category" c ON p."categoryId" = c.id
    WHERE c.slug = 'pants'
    ORDER BY p.sku ASC
    LIMIT 10;
  `);
  console.log("\nSample Pants in DB:");
  console.table(pants.rows);

  await client.end();
}

run().catch((err) => {
  console.error(err);
  client.end();
});
