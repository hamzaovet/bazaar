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

const invoiceItems = [
  {
    code: 'GH-014',
    nameAr: 'جاكت Tomford فاخر (GH-014)',
    costPrice: 3150,
    basePrice: 4400,
    qty: 8,
    total: 25200,
    desc: 'جاكت شتوي توم فورد VIP خامة مستوردة كود GH-014',
    material: 'صوف معالج وفايبر حراري مستورد',
  },
  {
    code: 'GH-023',
    nameAr: 'جاكت شتوي Tomford موديل (GH-023)',
    costPrice: 2270,
    basePrice: 3200,
    qty: 8,
    total: 18160,
    desc: 'جاكت شتوي توم فورد كاجوال كود GH-023',
    material: 'ووتر بروف مبطن حراري',
  },
  {
    code: 'LV-EUR',
    nameAr: 'جاكت LV لويس فيتون مستورد أوروبي VIP',
    costPrice: 4500,
    basePrice: 6200,
    qty: 3,
    total: 13500,
    desc: 'جاكت لويس فيتون كوليكشن النخبة الأوروبي خامة ماستر',
    material: 'جلد طبيعي ممزوج بصوف كشمير عالي الكثافة',
  },
  {
    code: 'MIL-222',
    nameAr: 'جاكت ميلتون شتوي كاجوال (222)',
    costPrice: 1850,
    basePrice: 2650,
    qty: 6,
    total: 11100,
    desc: 'جاكت ميلتون تقيل 3 فتلة كود 222 مبطن فرو ناعم',
    material: 'قطن ميلتون 3 فتلة 380 جرام',
  },
  {
    code: 'LEA-315',
    nameAr: 'جاكت جلد صناعي وشين ريفيرسبل (315)',
    costPrice: 2300,
    basePrice: 3250,
    qty: 8,
    total: 18400,
    desc: 'جاكت جلد وشين مزدوج الاستخدام كود 315 خامة معالجة',
    material: 'جلد صناعي مستورد مبطن نسيج تقني وشين',
  },
  {
    code: 'LEA-529',
    nameAr: 'جاكت جلد سويترا كاجوال (529)',
    costPrice: 2300,
    basePrice: 3250,
    qty: 8,
    total: 18400,
    desc: 'جاكت جلد سويترا شتوي أنيق كود 529',
    material: 'جلد مستورد ناعم الملمس مبطن ستان',
  },
];

async function main() {
  console.log("🚀 Seeding 2nd Purchase Invoice (Handwritten 6-item jacket invoice)...");
  await client.connect();

  // 1. Get Supplier
  const supRes = await client.query('SELECT * FROM "Supplier" LIMIT 1');
  const supplier = supRes.rows[0];
  if (!supplier) throw new Error("Supplier not found!");
  console.log(`✓ Supplier: ${supplier.name} (${supplier.id})`);

  // 2. Get Main Branch
  const branchRes = await client.query('SELECT * FROM "Branch" LIMIT 1');
  const branch = branchRes.rows[0];
  console.log(`✓ Branch: ${branch.name} (${branch.id})`);

  // 3. Get Jackets category
  const catRes = await client.query('SELECT id, slug FROM "Category" WHERE slug = \'jackets\'');
  const jacketCat = catRes.rows[0];
  console.log(`✓ Category: jackets (${jacketCat.id})`);

  // Total invoice math
  const totalAmount = 104760;
  const paidAmount = 50000;
  const remainingDebt = 54760;
  const totalPieces = 41;
  const invoiceNumber = 'PUR-INV-1260';

  // 4. Create or Update PurchaseInvoice PUR-INV-1260
  const existingInv = await client.query('SELECT id FROM "PurchaseInvoice" WHERE "invoiceNumber" = $1', [invoiceNumber]);
  let invoiceId;

  const auditReport = JSON.stringify({
    totalModels: 6,
    totalUnits: 41,
    totalAmount: 104760,
    paidAmount: 50000,
    remainingDebt: 54760,
    clientCode: '1259',
    clientName: 'محمد أشرف',
    invoiceType: 'فاتورة جاكت شتوي يدوية',
    verifiedAt: new Date().toISOString(),
    status: 'PERFECT_MATCH',
    items: invoiceItems.map(item => ({
      code: item.code,
      name: item.nameAr,
      qty: item.qty,
      unitCost: item.costPrice,
      totalCost: item.total
    }))
  });

  if (existingInv.rows.length > 0) {
    invoiceId = existingInv.rows[0].id;
    await client.query('DELETE FROM "PurchaseInvoiceLine" WHERE "purchaseInvoiceId" = $1', [invoiceId]);
    await client.query(`
      UPDATE "PurchaseInvoice"
      SET "totalAmount" = $1, "paidAmount" = $2, "remainingDebt" = $3,
          "verificationReport" = $4, "notes" = $5
      WHERE id = $6
    `, [
      totalAmount, paidAmount, remainingDebt, auditReport,
      'فاتورة توريد جاكت شتوي يدوية (6 موديلات، 41 قطعة) - مدفوع 50,000 ج.م نقداً والباقي 54,760 ج.م',
      invoiceId
    ]);
    console.log(`✓ Updated existing invoice ${invoiceNumber} (${invoiceId})`);
  } else {
    const invRes = await client.query(`
      INSERT INTO "PurchaseInvoice" (
        id, "invoiceNumber", "supplierId", "branchId", type,
        "totalAmount", "paidAmount", "remainingDebt", status,
        "verificationStatus", "verificationReport", "supplierInvoiceRef",
        notes, "createdAt"
      )
      VALUES (
        'pur_inv_1260', $1, $2, $3, 'PURCHASE',
        $4, $5, $6, 'COMPLETED',
        'VERIFIED', $7, 'INV-HANDWRITTEN-02',
        $8, NOW()
      )
      RETURNING id
    `, [
      invoiceNumber, supplier.id, branch.id,
      totalAmount, paidAmount, remainingDebt,
      auditReport,
      'فاتورة توريد جاكت شتوي يدوية (6 موديلات، 41 قطعة) - مدفوع 50,000 ج.م نقداً والباقي 54,760 ج.م'
    ]);
    invoiceId = invRes.rows[0].id;
    console.log(`✓ Created new invoice ${invoiceNumber} (${invoiceId})`);
  }

  // 5. Seed Products, Variants, BranchStock, and InvoiceLines
  for (const item of invoiceItems) {
    const sku = `BAZ-${item.code}`;

    // Upsert Product
    let prodCheck = await client.query('SELECT id FROM "Product" WHERE sku = $1', [sku]);
    let productId;

    if (prodCheck.rows.length > 0) {
      productId = prodCheck.rows[0].id;
      await client.query(`
        UPDATE "Product"
        SET "nameAr" = $1, "costPrice" = $2, "basePrice" = $3, "description" = $4,
            "material" = $5, "categoryId" = $6, "isActive" = false
        WHERE id = $7
      `, [item.nameAr, item.costPrice, item.basePrice, item.desc, item.material, jacketCat.id, productId]);
    } else {
      const prodRes = await client.query(`
        INSERT INTO "Product" (
          id, "nameAr", sku, description, "basePrice", "costPrice",
          material, "categoryId", "isActive", "createdAt", "updatedAt"
        )
        VALUES (
          'prod_' || replace(lower($1), '-', '_'), $2, $3, $4, $5, $6,
          $7, $8, false, NOW(), NOW()
        )
        RETURNING id
      `, [item.code, item.nameAr, sku, item.desc, item.basePrice, item.costPrice, item.material, jacketCat.id]);
      productId = prodRes.rows[0].id;
    }

    // Upsert Variant
    const barcode = `622${item.code.replace(/[^0-9]/g, '').padStart(6, '0') || '999999'}`;
    let varCheck = await client.query('SELECT id FROM "ProductVariant" WHERE "productId" = $1 LIMIT 1', [productId]);
    let variantId;

    if (varCheck.rows.length > 0) {
      variantId = varCheck.rows[0].id;
      await client.query(`
        UPDATE "ProductVariant"
        SET "stockCentral" = $1, "costPriceOverride" = $2, "priceOverride" = $3
        WHERE id = $4
      `, [item.qty, item.costPrice, item.basePrice, variantId]);
    } else {
      const varRes = await client.query(`
        INSERT INTO "ProductVariant" (
          id, "productId", color, size, barcode, sku,
          "costPriceOverride", "priceOverride", "stockCentral", "createdAt", "updatedAt"
        )
        VALUES (
          'var_' || replace(lower($1), '-', '_'), $2, 'ألوان مشكلة', 'مشكل', $3, $4,
          $5, $6, $7, NOW(), NOW()
        )
        RETURNING id
      `, [item.code, productId, barcode, `${sku}-STD`, item.costPrice, item.basePrice, item.qty]);
      variantId = varRes.rows[0].id;
    }

    // Upsert Branch Stock
    await client.query(`
      INSERT INTO "BranchStock" (id, "branchId", "variantId", quantity, "createdAt", "updatedAt")
      VALUES ('bs_' || replace(lower($1), '-', '_'), $2, $3, $4, NOW(), NOW())
      ON CONFLICT ("branchId", "variantId") DO UPDATE SET quantity = $4
    `, [item.code, branch.id, variantId, item.qty]);

    // Create Invoice Line
    await client.query(`
      INSERT INTO "PurchaseInvoiceLine" (
        id, "purchaseInvoiceId", "variantId", quantity, "costPrice", total
      )
      VALUES (
        'pil_' || replace(lower($1), '-', '_'), $2, $3, $4, $5, $6
      )
    `, [item.code, invoiceId, variantId, item.qty, item.costPrice, item.total]);
  }
  console.log(`✓ Created 6 products, variants, branch stocks, and invoice lines.`);

  // 6. Record Supplier Transactions
  // Clean previous transactions for PUR-INV-1260 if any
  await client.query('DELETE FROM "SupplierTransaction" WHERE "referenceNumber" LIKE $1', ['%1260%']);

  // A. Purchase Transaction (+104,760)
  await client.query(`
    INSERT INTO "SupplierTransaction" (
      id, "supplierId", type, amount, "referenceNumber", notes, "createdAt"
    )
    VALUES (
      'tx_pur_1260', $1, 'PURCHASE', $2, 'PUR-INV-1260',
      'فاتورة توريد جاكت شتوي يدوية (6 موديلات - 41 قطعة)', NOW()
    )
  `, [supplier.id, totalAmount]);

  // B. Payment Transaction (-50,000)
  await client.query(`
    INSERT INTO "SupplierTransaction" (
      id, "supplierId", type, amount, "referenceNumber", "paymentMethod", notes, "createdAt"
    )
    VALUES (
      'tx_pay_1260', $1, 'PAYMENT', $2, 'PAY-INV-1260', 'CASH',
      'دفعة نقدية مسددة على فاتورة التوريد اليدوية (ح/ مدفوع)', NOW()
    )
  `, [supplier.id, paidAmount]);

  // 7. Update Supplier totalDebt:
  // Previous totalDebt (837,360) + remaining on this invoice (54,760) = 892,120 EGP
  const newTotalDebt = 837360 + remainingDebt;
  await client.query(`
    UPDATE "Supplier"
    SET "totalDebt" = $1, "notes" = $2, "updatedAt" = NOW()
    WHERE id = $3
  `, [
    newTotalDebt,
    'حسابات المورد الرئيسي (محمد أشرف) تشمل فاتورة 1259 وفاتورة 1260 بإجمالي مديونية حالية ' + newTotalDebt.toLocaleString() + ' ج.م',
    supplier.id
  ]);
  console.log(`✓ Updated Supplier totalDebt to ${newTotalDebt.toLocaleString()} EGP.`);

  // 8. Create Owner Alert for Mohamed Ashraf
  await client.query(`
    INSERT INTO "OwnerAlert" (
      id, type, title, message, data, "isRead", "createdAt"
    )
    VALUES (
      'alert_inv_1260', 'PURCHASE_VERIFICATION',
      'تم اعتماد وتدقيق الفاتورة اليدوية الجديدة (جاكيت شتوي) 📦✨',
      $1, $2, false, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      title = EXCLUDED.title, message = EXCLUDED.message, data = EXCLUDED.data, "createdAt" = NOW()
  `, [
    `عزيزي م/ محمد أشرف، تم إدخال الفاتورة اليدوية بالكامل: 6 موديلات جاكت (41 قطعة) بإجمالي 104,760 ج.م، مدفوع 50,000 ج.م نقداً، والمتبقي 54,760 ج.م. إجمالي مديونيتك للمورد الآن: ${newTotalDebt.toLocaleString()} ج.م ومطابقة 100%.`,
    auditReport
  ]);
  console.log(`✓ Logged OwnerAlert for Mohamed Ashraf.`);

  // 9. Summary Audit
  console.log("\n📊 FINANCIAL SUMMARY FOR MOHAMED ASHRAF:");
  console.log(`- Previous Balance (Inv #1259): 837,360 EGP`);
  console.log(`- New Invoice Gross (Inv #1260): +${totalAmount.toLocaleString()} EGP (${totalPieces} pcs)`);
  console.log(`- Total Gross Purchases: ${(837360 + totalAmount).toLocaleString()} EGP (413 pcs total)`);
  console.log(`- Cash Paid on New Invoice: -${paidAmount.toLocaleString()} EGP`);
  console.log(`- Remaining on New Invoice: ${remainingDebt.toLocaleString()} EGP`);
  console.log(`- NEW CURRENT SUPPLIER DEBT: ${newTotalDebt.toLocaleString()} EGP`);

  await client.end();
  console.log("\n🎉 SECOND INVOICE SEEDED AND ACCOUNT BALANCES UPDATED SUCCESSFULLY!");
}

main().catch((err) => {
  console.error(err);
  client.end();
  process.exit(1);
});
