const fs = require('fs');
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

let globalBarcodeSeq = 920000;
async function main() {
  console.log("🚀 Starting seeding of ALL Historical Winter Invoices into Neon DB...");
  await client.connect();

  const invoicesData = JSON.parse(fs.readFileSync('D:/Work/bazaar/scripts/invoices_data.json', 'utf-8'));

  // 1. Ensure Suppliers exist
  console.log("1. Creating / Checking Suppliers...");
  const sherifSupplierId = 'sup_sherif_abu_kouta';
  await client.query(`
    INSERT INTO "Supplier" (id, name, "contactName", phone, address, "openingBalance", "totalDebt", notes, "createdAt", "updatedAt")
    VALUES (
      $1, 'شريف أبو قوطة (مورد ملابس شتاء)', 'شريف أبو قوطة', '01012345678', 'القاهرة - وكالة الملابس', 0, 1017900,
      'مورد رئيسي للجواكت والترينينجات والبوكليت (فواتير 0410، 0411، 0103، 0104، 0114، 0131، 0170)', NOW(), NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name, "contactName" = EXCLUDED."contactName", notes = EXCLUDED.notes
  `, [sherifSupplierId]);

  // 2. Fetch Central Branch & Categories
  const branchRes = await client.query('SELECT * FROM "Branch" LIMIT 1');
  const branch = branchRes.rows[0];

  const catRes = await client.query('SELECT id, slug FROM "Category"');
  const categoriesMap = {};
  catRes.rows.forEach(c => { categoriesMap[c.slug] = c.id; });
  const defaultCatId = categoriesMap['jackets'] || catRes.rows[0].id;

  // Invoice mapping
  const invoiceConfigs = {
    'INV-0410/0411 (فواتير 1 و 2)': {
      id: 'pur_hist_0410_0411',
      invoiceNumber: 'PUR-HIST-0410-0411',
      supplierId: sherifSupplierId,
      notes: 'فواتير توريد شريف أبو قوطة رقم 0410 و 0411 (26 موديلاً - 140 قطعة)',
      date: '2024-11-12'
    },
    'INV-0103/0104 (فواتير 3 و 4)': {
      id: 'pur_hist_0103_0104',
      invoiceNumber: 'PUR-HIST-0103-0104',
      supplierId: sherifSupplierId,
      notes: 'فواتير توريد شريف أبو قوطة رقم 0103 و 0104 (25 موديلاً - 149 قطعة)',
      date: '2024-11-14'
    },
    'INV-0114 (فاتورة 5)': {
      id: 'pur_hist_0114',
      invoiceNumber: 'PUR-HIST-0114',
      supplierId: sherifSupplierId,
      notes: 'فاتورة توريد شريف أبو قوطة رقم 0114 (4 موديلات - 17 قطعة)',
      date: '2024-11-17'
    },
    'INV-0131 (فاتورة 6)': {
      id: 'pur_hist_0131',
      invoiceNumber: 'PUR-HIST-0131',
      supplierId: sherifSupplierId,
      notes: 'فاتورة توريد شريف أبو قوطة رقم 0131 شحن مع عثمان (جاكت 8807 - 7 قطع)',
      date: '2024-11-19'
    },
    'INV-0170 (فاتورة 8)': {
      id: 'pur_hist_0170',
      invoiceNumber: 'PUR-HIST-0170',
      supplierId: sherifSupplierId,
      notes: 'فاتورة توريد شريف أبو قوطة رقم 0170 (5 موديلات - 28 قطعة)',
      date: '2024-11-19'
    }
  };

  let totalHistoricalAmount = 0;
  let totalHistoricalPieces = 0;

  for (const [key, cfg] of Object.entries(invoiceConfigs)) {
    const items = invoicesData[key];
    if (!items) {
      console.log(`⚠️ Warning: No items found for ${key}`);
      continue;
    }

    const invTotal = items.reduce((s, it) => s + it.total, 0);
    const invQty = items.reduce((s, it) => s + it.qty, 0);
    totalHistoricalAmount += invTotal;
    totalHistoricalPieces += invQty;

    console.log(`\n📦 Processing ${cfg.invoiceNumber}: ${items.length} models, ${invQty} pcs, ${invTotal.toLocaleString()} EGP...`);

    // Create or Update PurchaseInvoice
    await client.query(`
      INSERT INTO "PurchaseInvoice" (
        id, "invoiceNumber", "supplierId", "totalAmount", "paidAmount", "remainingDebt",
        status, notes, "verificationReport", "createdAt"
      )
      VALUES (
        $1, $2, $3, $4, 0, $4, 'COMPLETED', $5, $6, $7
      )
      ON CONFLICT (id) DO UPDATE SET
        "totalAmount" = EXCLUDED."totalAmount",
        "remainingDebt" = EXCLUDED."remainingDebt",
        notes = EXCLUDED.notes,
        "verificationReport" = EXCLUDED."verificationReport"
    `, [
      cfg.id,
      cfg.invoiceNumber,
      cfg.supplierId,
      invTotal,
      cfg.notes,
      JSON.stringify({
        invoiceKey: key,
        itemCount: items.length,
        totalPieces: invQty,
        totalAmount: invTotal,
        date: cfg.date,
        supplier: 'شريف أبو قوطة'
      }),
      new Date(cfg.date)
    ]);

    // Delete existing lines if any for this invoice
    await client.query('DELETE FROM "PurchaseInvoiceLine" WHERE "purchaseInvoiceId" = $1', [cfg.id]);

    // Insert Invoice Lines and ensure Product/Variant exists
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const sku = `BAZ-${item.code}`;
      const prodSlug = 'prod_' + item.code.toLowerCase().replace(/[^a-z0-9]/g, '_');
      const lineId = 'pil_' + cfg.id + '_' + i;
      globalBarcodeSeq++;
      const barcode = `6228${String(globalBarcodeSeq).padStart(8, '0')}`;

      // Determine category
      let catId = defaultCatId;
      if (item.code.startsWith('TRN')) catId = categoriesMap['tracksuits'] || defaultCatId;
      else if (item.code.startsWith('BOK')) catId = categoriesMap['tricot'] || defaultCatId;
      else if (item.code.startsWith('PNT')) catId = categoriesMap['pants'] || defaultCatId;

      // Upsert Product
      const pCheck = await client.query('SELECT id FROM "Product" WHERE sku = $1', [sku]);
      let productId;

      if (pCheck.rows.length > 0) {
        productId = pCheck.rows[0].id;
        await client.query(`
          UPDATE "Product"
          SET "nameAr" = $1, "costPrice" = $2, "basePrice" = $3
          WHERE id = $4
        `, [item.name, item.price, Math.round(item.price * 1.45), productId]);
      } else {
        const pRes = await client.query(`
          INSERT INTO "Product" (
            id, "nameAr", sku, description, "basePrice", "costPrice",
            "categoryId", "isActive", "createdAt", "updatedAt"
          )
          VALUES (
            $1, $2, $3, $4, $5, $6, $7, false, NOW(), NOW()
          )
          ON CONFLICT (id) DO UPDATE SET
            "nameAr" = EXCLUDED."nameAr", "costPrice" = EXCLUDED."costPrice"
          RETURNING id
        `, [
          prodSlug, item.name, sku, `منتج شتوي كود ${item.code}`,
          Math.round(item.price * 1.45), item.price, catId
        ]);
        productId = pRes.rows[0].id;
      }

      // Upsert Variant
      const vCheck = await client.query('SELECT id FROM "ProductVariant" WHERE "productId" = $1 LIMIT 1', [productId]);
      let variantId;
      if (vCheck.rows.length > 0) {
        variantId = vCheck.rows[0].id;
        await client.query(`
          UPDATE "ProductVariant"
          SET "stockCentral" = "stockCentral" + $1, "costPriceOverride" = $2, "priceOverride" = $3
          WHERE id = $4
        `, [item.qty, item.price, Math.round(item.price * 1.45), variantId]);
      } else {
        const vRes = await client.query(`
          INSERT INTO "ProductVariant" (
            id, "productId", color, size, barcode, sku,
            "costPriceOverride", "priceOverride", "stockCentral", "createdAt", "updatedAt"
          )
          VALUES (
            $1, $2, 'ألوان مشكلة', 'مشكل', $3, $4,
            $5, $6, $7, NOW(), NOW()
          )
          RETURNING id
        `, [
          'var_' + prodSlug, productId, barcode, `${sku}-STD`, item.price, Math.round(item.price * 1.45), item.qty
        ]);
        variantId = vRes.rows[0].id;
      }

      // Upsert Branch Stock
      await client.query(`
        INSERT INTO "BranchStock" (id, "branchId", "variantId", quantity, "createdAt", "updatedAt")
        VALUES ($1, $2, $3, $4, NOW(), NOW())
        ON CONFLICT ("branchId", "variantId") DO UPDATE SET quantity = "BranchStock".quantity + $4
      `, ['bs_' + cfg.id + '_' + i, branch.id, variantId, item.qty]);

      // Insert PurchaseInvoiceLine
      await client.query(`
        INSERT INTO "PurchaseInvoiceLine" (
          id, "purchaseInvoiceId", "variantId", quantity, "costPrice", total
        )
        VALUES (
          $1, $2, $3, $4, $5, $6
        )
      `, [lineId, cfg.id, variantId, item.qty, item.price, item.total]);
    }

    // Record Supplier Transaction (PURCHASE)
    const txId = 'tx_' + cfg.id;
    await client.query(`
      INSERT INTO "SupplierTransaction" (
        id, "supplierId", type, amount, "referenceNumber", notes, "createdAt"
      )
      VALUES (
        $1, $2, 'PURCHASE', $3, $4, $5, $6
      )
      ON CONFLICT (id) DO UPDATE SET
        amount = EXCLUDED.amount, notes = EXCLUDED.notes
    `, [
      txId, cfg.supplierId, invTotal, cfg.invoiceNumber, cfg.notes, new Date(cfg.date)
    ]);
  }

  // Update Sherif Abu Kouta totalDebt
  await client.query(`
    UPDATE "Supplier"
    SET "totalDebt" = $1, "updatedAt" = NOW()
    WHERE id = $2
  `, [totalHistoricalAmount, sherifSupplierId]);

  console.log(`\n🎉 Seeded 5 Historical Invoices: ${totalHistoricalPieces} pcs, ${totalHistoricalAmount.toLocaleString()} EGP.`);
  console.log(`✓ Updated Sherif Abu Kouta Supplier totalDebt to ${totalHistoricalAmount.toLocaleString()} EGP.`);

  // Verify total count in DB
  const check = await client.query(`
    SELECT "invoiceNumber", "totalAmount", "paidAmount", "remainingDebt", notes
    FROM "PurchaseInvoice"
    ORDER BY "createdAt" DESC
  `);
  console.log("\n📊 CURRENT INVOICES IN DB:");
  console.table(check.rows);

  await client.end();
}

main().catch(err => {
  console.error("❌ Error seeding historical invoices:", err);
  client.end();
  process.exit(1);
});
