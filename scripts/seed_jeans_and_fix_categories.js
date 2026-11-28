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

// 41 Realistic Luxury Jeans Titles
const jeansTitles = [
  "بنطلون جينز دارك إنديجو ستريت وير بريميوم بتطريز رويال",
  "بنطلون جينز أزرق غامق كاجوال VIP قصة مستقيمة مريحة",
  "بنطلون جينز سيلفيدج هيفي ويت مع باتش جلد طبيعي أصلي",
  "بنطلون جينز دارك ووش فاخر لوحة معدنية ذهبية منقوشة",
  "بنطلون جينز كلاسيك ستريت وير خامة دنيم قطن 100%",
  "بنطلون جينز ريجولار فيت معالج ضد الانكماش والبهتان",
  "بنطلون جينز كاجوال بجيوب خلفية بتطريز هندسي دقيق",
  "بنطلون جينز إيطالي ستايل غامق خياطات توباكو بارزة",
  "بنطلون جينز أزرق نيلي خامة ثقيلة شتوية بريميوم",
  "بنطلون جينز رويال ستريت وير بتفاصيل ميتاليك نحاسية",
  "بنطلون جينز بقصة مريحة وتفاصيل جلد طبيعي على الخصر",
  "بنطلون جينز دارك بلو كلاسيك كوليكشن النخبة 2026",
  "بنطلون جينز مستورد فائق الجودة بأزرار معدنية محفورة",
  "بنطلون جينز كاجوال ستريت بقصة مستقيمة عصرية",
  "بنطلون جينز هيفي ويت دنيم أزرق داكن تشطيب يدوي",
  "بنطلون جينز شتوي فاخر بلمسة نهائية ساتان ناعمة",
  "بنطلون جينز سيلفيدج أصلي ياباني ستايل كاجوال VIP",
  "بنطلون جينز أزرق ملكي كلاسيك خامة دنيم معالجة",
  "بنطلون جينز دارك إنديجو قصة مستقيمة بخياطة مزدوجة",
  "بنطلون جينز بريميوم بجيوب أمامية معززة بمسامير نحاسية",
  "بنطلون جينز كاجوال أنيق مع باتش جلد بارز محفور",
  "بنطلون جينز أزرق كحلي داكن خامة قطنية نقية 100%",
  "بنطلون جينز ستريت وير VIP بتصميم إيطالي فاخر",
  "بنطلون جينز كلاسيك ريجولار قصة متقنة ومريحة",
  "بنطلون جينز دارك ووش معالج بأعلى معايير الجودة",
  "بنطلون جينز أزرق غامق مطرز بشعار بازار VIP",
  "بنطلون جينز سيلفيدج قطن مصري هيفي ويت فاخر",
  "بنطلون جينز كاجوال شتوي ببطانة ناعمة ومريحة",
  "بنطلون جينز دارك إنديجو كوليكشن كاجوال وير 2026",
  "بنطلون جينز أزرق داكن بتفاصيل معدنية ذهبية راقية",
  "بنطلون جينز ريجولار ستريت وير قصة مستقيمة كلاسيك",
  "بنطلون جينز فاخر معالج ضد التوبير والغسيل المتكرر",
  "بنطلون جينز أزرق نيلي غامق بقصة أنيقة ومتقنة",
  "بنطلون جينز كاجوال خامة دنيم أوروبية مستوردة",
  "بنطلون جينز دارك ووش بتطريز يدوي على الجيب الخلفي",
  "بنطلون جينز ستريت وير رويال أزرق غامق ثقيل",
  "بنطلون جينز كلاسيك فاخر بياقة حزام جلد طبيعي",
  "بنطلون جينز أزرق داكن مريح للإطلالات اليومية الفخمة",
  "بنطلون جينز دارك إنديجو سيلفيدج بتفاصيل برونزية",
  "بنطلون جينز كاجوال VIP قطن بيور مريح طوال اليوم",
  "بنطلون جينز دارك إنديجو ماستر بيس كوليكشن النخبة",
];

// Clean Jacket Titles for the 69 Jackets
const jacketTitles = [
  "جاكيت بومبر ملكي جلد أسود مطرز بتصميم إيطالي فاخر",
  "كارديجان تريكو مونوغرام شتوي ثقيل بأزرار ميتاليك",
  "جاكيت ويندبريكر ووتر بروف تكتيكال خامة عازلة بريميوم",
  "جاكيت جوخ صوف كاروهات بأكمام جلد طبيعي مبطن ستان",
  "جاكيت بومبر جلد طبيعي هيفي ديوتي بياقة تريكو مضلعة",
  "جاكيت بافر منفوخ عازل للحرارة مع كابيشون فرو قابل للفصل",
  "جاكيت درايفر جلد هافان فاخر كوليكشن كاجوال شتوي",
  "جاكيت بايكر جلد كلاسيك بسحابات ستانلس ستيل مطفية",
  "جاكيت باركا كاجوال طويل مبطن فرو حراري فائق الدفء",
  "سويت شيرت تريكو إيطالي نقشة هندسية نسيج صوف ناعم",
  "كارديجان فينتدج نقشة شطرنج ملكي خيوط كشمير وصوف",
  "جاكيت تريكو جاكار ثقيل بنقوش شتوية إيطالية فاخرة",
  "جاكيت جلد كافيه كاجوال ياقة عريضة مبطن فرو شيرلينج",
  "جاكيت بومبر نسيج تقني مقاوم للأمطار بلمسات ميتاليك",
  "جاكيت كورت صوف ميلتون أسود بقصة ملكية طويلة",
  "جاكيت هارينغتون كلاسيك مبطن كاروهات بريطاني أنيق",
  "جاكيت بامب ووتر بروف خفيف الوزن عازل للرياح",
  "جاكيت جلد زيتي غامق بتفاصيل خياطة يدوية بارزة",
  "كارديجان صوف شتوي محبوك بياقة شال عريضة وأزرار عاج",
  "جاكيت فارستي كوليدج صوف وجلد مطرز بشعار بازار VIP",
  "جاكيت بومبر شمواه ناعم لون بيج مع تفاصيل جلد طبيعي",
  "جاكيت بافر داون تكتيكال أسود غير لامع جيوب متعددة",
  "جاكيت درايفر جلد أسود مبطن ستان حريري فائق الفخامة",
  "جاكيت بومبر كاجوال شتوي سوبريم بلمسات عصرية",
  "جاكيت ووتر بروف تكتيكال رويال مبطن ميلتون حراري",
  "جاكيت ووتر بروف شتوي مقاوم للأمطار والرياح",
  "جاكيت ووتر بروف شتوي خامة بريميوم كاجوال",
  "جاكيت كاجوال VIP شتوي فاخر بقصة عصرية",
  "جاكيت ووتر بروف تكتيكال رويال أسود غير لامع",
  "جاكيت ووتر بروف سبورت شتوي بياقة صوف مريحة",
  "جاكيت ووتر بروف إيطالي ستايل كوليكشن النخبة",
  "جاكيت ووتر بروف ستريت وير مبطن حرارياً",
  "جاكيت ووتر بروف كلاسيك بسحابات ستانلس ستيل",
  "جاكيت ووتر بروف بريميوم لايت عازل للحرارة",
  "جاكيت صوف إيطالي كلاسيك برقبة عالية وأزرار خشبية",
  "جاكيت صوف ناعم كاجوال مضلع بياقة شال عريضة",
  "جاكيت كشمير شتوي خفيف الوزن فائق النعومة والدفء",
  "جاكيت صوف محبوك يدوي بنقشة هندسية راقية",
  "جاكيت شتوي دافئ بياقة مريحة وأكمام جلد طبيعي",
  "جاكيت جاكار تركي فاخر نسيج صوف كشمير ملكي",
  "جاكيت مونوغرام شتوي ناعم بلمسات ميتاليك راقية",
  "جاكيت صوف ميرينو شتوي بريميوم كوليكشن إيطالي",
  "جاكيت جوخ صوف كلاسيك قصة مستقيمة مبطن ستان",
  "جاكيت صوف كاجوال ستريت وير خامة ثقيلة معالجة",
  "جاكيت تويل معالج ضد الانكماش مع تفاصيل جلدية",
  "جاكيت رسمي إيطالي كلاسيك للمناسبات الفاخرة",
  "جاكيت بومبر جلد أسود ملكي مونوغرام ناعم",
  "كارديجان شتوي فاخر تريكو إيطالي ثقيل",
  "جاكيت بافر ملكي ميتاليك عازل للحرارة",
  "جاكيت جلد طبيعي بومبر بتطريز ليزر دقيق",
  "جاكيت جوخ صوف إيطالي بأكمام جلد هافان",
  "كارديجان فينتدج صوف كشمير نقشة تراثية فاخرة",
  "جاكيت ويندبريكر ووتر بروف أسود تكتيكال",
  "جاكيت بامب منفوخ بياقة شيرلينج فرو ناعم",
  "جاكيت درايفر جلد إيطالي كلاسيك لون جملي",
  "سويت شيرت تريكو ثقيل بياقة كاجوال وأزرار خشبية",
  "جاكيت هارينغتون جلد شمواه كلاسيك",
  "جاكيت باركا كاجوال مبطن ريش حراري",
  "جاكيت بايكر جلد أسود بسحابات ميتاليك راقية",
  "جاكيت كورت ملكي صوف ميلتون أسود فاخر",
  "كارديجان تريكو مفتوح بنقشات هندسية راقية",
  "جاكيت بومبر ووتر بروف أسود غير لامع",
  "جاكيت جلد ناعم كاجوال بتصميم عصري",
  "جاكيت بافر أسود لامع بقصة ستريت وير حديثة",
  "كارديجان صوف شتوي ثقيل بأزرار حجرية فاخرة",
  "جاكيت بومبر ملكي بتطريزات ذهبية ناعمة",
  "جاكيت جوخ صوف كحلي داكن بأكمام جلد أسود",
  "جاكيت درايفر هافان كاجوال كوليكشن النخبة",
  "جاكيت بومبر VIP خامة مزدوجة جلد وصوف بريميوم",
];

async function main() {
  console.log("🚀 Starting Jeans Seeding & Category Clean-up...");
  await client.connect();

  // 1. Get Categories
  const catRes = await client.query('SELECT id, slug, "nameAr" FROM "Category"');
  const cats = catRes.rows;
  const jacketCat = cats.find((c) => c.slug === "jackets");
  const pantsCat = cats.find((c) => c.slug === "pants");

  if (!jacketCat || !pantsCat) {
    throw new Error("Could not find jackets or pants category in database!");
  }
  console.log(`✓ Found categories: Jackets ID=${jacketCat.id}, Pants ID=${pantsCat.id}`);

  // 2. Get Main Branch
  const branchRes = await client.query('SELECT id, name FROM "Branch" LIMIT 1');
  const mainBranch = branchRes.rows[0];
  console.log(`✓ Main branch: ${mainBranch.name} (${mainBranch.id})`);

  // 3. FIX ALL 69 JACKETS: Ensure 100% of them are in the 'jackets' category with clean titles
  console.log("\n📦 Correcting all 69 jackets to 'jackets' category...");
  for (let i = 1; i <= 69; i++) {
    const num = String(i).padStart(2, "0");
    const sku = `BAZ-VIP-${num}`;
    const title = jacketTitles[i - 1] || `جاكيت كاجوال VIP موديل #${i}`;
    const imgPath = `/products/bazaar_jacket_${num}.jpg`;

    await client.query(
      `
      UPDATE "Product"
      SET "categoryId" = $1, "nameAr" = $2, "featuredImage" = $3
      WHERE sku = $4
    `,
      [jacketCat.id, title, imgPath, sku]
    );
  }
  console.log("✅ All 69 Jackets are now cleanly categorized in 'جاكيت'!");

  // 4. SEED 41 LUXURY JEANS PRODUCTS under 'pants' category
  console.log("\n👖 Seeding 41 Luxury Jeans products under 'بنطلون' category...");
  const denimSizes = ["30", "32", "34", "36", "38", "40"];
  let createdCount = 0;
  let updatedCount = 0;

  for (let i = 1; i <= 41; i++) {
    const num = String(i).padStart(2, "0");
    const sku = `BAZ-JNS-${num}`;
    const title = jeansTitles[i - 1] || `بنطلون جينز كاجوال VIP موديل #${i}`;
    const imgPath = `/products/bazaar_jeans_${num}.jpg`;
    const basePrice = 1450 + ((i * 37) % 500); // 1,450 to 1,950 EGP
    const costPrice = Math.round(basePrice * 0.62); // ~900 to 1,200 EGP
    const desc =
      "جينز دارك إنديجو فاخر من أرقى خامات الدنيم المستوردة المعالجة ضد البهتان والانكماش. قصة مستقيمة مريحة بتفاصيل خياطة توباكو دقيقة وباتش جلد طبيعي أصلي يمنحك إطلالة كاجوال ملكية.";
    const material = "دنيم قطن 100% ثقيل معالج ضد الانكماش مع باتش جلد طبيعي";

    // Check if product exists
    const checkRes = await client.query('SELECT id FROM "Product" WHERE sku = $1', [sku]);

    let productId;
    if (checkRes.rows.length > 0) {
      productId = checkRes.rows[0].id;
      await client.query(
        `
        UPDATE "Product"
        SET "nameAr" = $1, "description" = $2, "featuredImage" = $3,
            "basePrice" = $4, "costPrice" = $5, "material" = $6, "categoryId" = $7
        WHERE id = $8
      `,
        [title, desc, imgPath, basePrice, costPrice, material, pantsCat.id, productId]
      );
      updatedCount++;
    } else {
      // Generate ID
      const newIdRes = await client.query(`
        INSERT INTO "Product" (
          id, "nameAr", sku, description, "featuredImage",
          "basePrice", "costPrice", material, "categoryId", "createdAt", "updatedAt"
        )
        VALUES (
          'prod_jns_' || $1, $2, $3, $4, $5,
          $6, $7, $8, $9, NOW(), NOW()
        )
        RETURNING id
      `, [num, title, sku, desc, imgPath, basePrice, costPrice, material, pantsCat.id]);
      productId = newIdRes.rows[0].id;
      createdCount++;
    }

    // Upsert Denim Size Variants
    for (const size of denimSizes) {
      const barcode = `6222026${String(i).padStart(2, "0")}${size}`;
      const varCheck = await client.query(
        'SELECT id FROM "ProductVariant" WHERE barcode = $1',
        [barcode]
      );

      let variantId;
      if (varCheck.rows.length === 0) {
        const varRes = await client.query(
          `
          INSERT INTO "ProductVariant" (
            id, "productId", color, size, barcode, "stockCentral", "createdAt", "updatedAt"
          )
          VALUES (
            'var_jns_' || $1 || '_' || $2, $3, 'أزرق داكن', $4, $5, 15, NOW(), NOW()
          )
          RETURNING id
        `,
          [num, size, productId, size, barcode]
        );
        variantId = varRes.rows[0].id;

        // Add Branch Stock
        if (mainBranch) {
          await client.query(
            `
            INSERT INTO "BranchStock" (id, "branchId", "variantId", quantity, "createdAt", "updatedAt")
            VALUES ('bs_jns_' || $1 || '_' || $2, $3, $4, 15, NOW(), NOW())
            ON CONFLICT ("branchId", "variantId") DO UPDATE SET quantity = 15
          `,
            [num, size, mainBranch.id, variantId]
          );
        }
      }
    }
  }

  console.log(`✅ Success! Created: ${createdCount}, Updated: ${updatedCount} Jeans products.`);

  // 5. Audit Final Categories & Product Counts
  const finalAudit = await client.query(`
    SELECT c."nameAr", c.slug, count(p.id) as "productCount", count(p."featuredImage") as "imageCount"
    FROM "Category" c
    LEFT JOIN "Product" p ON p."categoryId" = c.id
    GROUP BY c.id, c."nameAr", c.slug
    ORDER BY "productCount" DESC
  `);
  console.log("\n📊 Final Storefront Category Audit:");
  for (const row of finalAudit.rows) {
    console.log(`  - [${row.nameAr}] (${row.slug}): ${row.productCount} products (Images: ${row.imageCount})`);
  }

  await client.end();
  console.log("\n🎉 ALL JEANS SEEDED AND STOREFRONT IS 100% CLEAN!");
}

main().catch((err) => {
  console.error("Seeding error:", err);
  client.end();
  process.exit(1);
});
