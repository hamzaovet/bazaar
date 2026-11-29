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

  const prods = await client.query(`
    SELECT p.id, p.sku, p."nameAr", p."featuredImage", p."isActive", c.slug as cat_slug, c."nameAr" as cat_name
    FROM "Product" p
    JOIN "Category" c ON p."categoryId" = c.id
    WHERE c.slug NOT IN ('jackets', 'pants', 'hoodies')
  `);

  console.log(`Products in other categories: ${prods.rows.length}`);
  console.table(prods.rows);

  const variantImages = await client.query(`
    SELECT pv.id, pv."productId", pv.image, p.sku, p."nameAr"
    FROM "ProductVariant" pv
    JOIN "Product" p ON pv."productId" = p.id
    JOIN "Category" c ON p."categoryId" = c.id
    WHERE c.slug NOT IN ('jackets', 'pants', 'hoodies') AND pv.image IS NOT NULL
  `);
  console.log(`Variants with images in other categories: ${variantImages.rows.length}`);
  console.table(variantImages.rows);

  // Also check products in 'hoodies' category right now
  const hoodieProds = await client.query(`
    SELECT p.id, p.sku, p."nameAr", p."featuredImage", p."isActive"
    FROM "Product" p
    JOIN "Category" c ON p."categoryId" = c.id
    WHERE c.slug = 'hoodies'
  `);
  console.log(`Products in hoodies category: ${hoodieProds.rows.length}`);
  console.table(hoodieProds.rows);

  // Also check if any products in jackets or pants have random / unsplash images
  const unsplash = await client.query(`
    SELECT p.id, p.sku, p."nameAr", p."featuredImage", c.slug
    FROM "Product" p
    JOIN "Category" c ON p."categoryId" = c.id
    WHERE p."featuredImage" LIKE '%unsplash%'
  `);
  console.log(`Products with Unsplash images anywhere: ${unsplash.rows.length}`);
  console.table(unsplash.rows);

  await client.end();
}

run().catch((err) => {
  console.error(err);
  client.end();
});
