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

// 34 Luxury Classic Trousers
const classicTitles = [
  "بنطلون كلاسيك رمادي صوف إيطالي بقصة سارتوريال ملكية وثنية أمامية",
  "بنطلون كلاسيك بني موكا بحزام جانبي معدني فاخر وجيب بيكهام",
  "بنطلون كلاسيك كحلي داكن خامة جبردين صوف مع جيب خلفي بزر مخفي",
  "بنطلون كلاسيك برادا كوتور أزرق ملكي بقصة سليم متناسقة",
  "بنطلون كلاسيك زينيا فحمى فاخر صوف ميرينو سوبر 150",
  "بنطلون كلاسيك زينيا كحلي نايت بقصة إيطالية فاخرة للمناسبات",
  "بنطلون كلاسيك دولتشي آند غابانا رمادي فاتح بجيب فلاب مطرز",
  "بنطلون كلاسيك زيتي داكن خامة قطن صوف سارتوريال مع باتش فاخر",
  "بنطلون كلاسيك توم فورد أزرق داكن معالجة ملكية ضد التجعد",
  "بنطلون كلاسيك أسود ملكي فاحم مزين ببادج ذهبي رفيع",
  "بنطلون كلاسيك موف داكن أنيق خامة كشمير خفيف فائق النعومة",
  "بنطلون كلاسيك ساج جرين خامة صوف إنجليزي فاخرة بياقة خصر مزدوجة",
  "بنطلون كلاسيك هيوجو بوس رمادي فولاذي بجيب خلفي معدني",
  "بنطلون كلاسيك كحلي نسيج بارز ميكس صوف وفيبر إيطالي",
  "بنطلون كلاسيك دولتشي آند غابانا رمادي غامق بقصة رسمية للمؤتمرات",
  "بنطلون كلاسيك برغندي شتوي ثقيل مبطن كريب ناعم",
  "بنطلون كلاسيك أسود صوف ميرينو نقي بزر صدفي وجيب فيلت مزدوج",
  "بنطلون كلاسيك بني شيكولاته بريميوم قصة سارتوريال بثنية قدم شياكة",
  "بنطلون كلاسيك دولتشي آند غابانا أزرق بحري مع لوحة معدنية محفورة",
  "بنطلون كلاسيك بيج موكا بكسرات مزدوجة وحزام قماش بحلقات D-Ring",
  "بنطلون كلاسيك جورجيو أرماني أزرق غامق نسيج صوف تويل بريميوم",
  "بنطلون كلاسيك رمادي داكن بقصة سليم فيت وحلقات حزام مزدوجة",
  "بنطلون كلاسيك توم فورد هافان فاخر نسيج كريب صوف ناعم الملمس",
  "بنطلون كلاسيك دولتشي آند غابانا رمادي دافئ خامة صوف وجبردين",
  "بنطلون كلاسيك إمبوريو أرماني نايت بلو بجيب نسر أرماني ميتاليك",
  "بنطلون كلاسيك جورجيو أرماني رمادي داكن بقصة انسيابية ساحرة",
  "بنطلون كلاسيك زينيا صوف بني داكن بتفاصيل بارزة وجيب ملكي",
  "بنطلون كلاسيك إمبوريو أرماني كحلي بجيب فلاب مطرز بشعار النخبة",
  "بنطلون كلاسيك هيوجو بوس أسود ملكي نسيج صوف ناعم مقاوم للتجعد",
  "بنطلون كلاسيك بوس رمادي غامق بقصة رسمية مريحة للمناسبات",
  "بنطلون كلاسيك جورجيو أرماني فحمي نسيج شتوي فاخر عالي الكثافة",
  "بنطلون كلاسيك لويس فيتون أسود فاخر بنقشة مونوغرام ناعمة على الجيب",
  "بنطلون كلاسيك كحلي غامق بحلقات حزام كونبراست حمراء راقية",
  "بنطلون كلاسيك زينيا دارك جراي ببادج معدني محفور وشعار سارتوريال",
];

// 25 Luxury Soft Trousers
const softTitles = [
  "بنطلون سوفت بربري زيتي بترولي برباط خصر وجيب خلفي منقوش",
  "بنطلون سوفت أرماني أسود قطن ليكرا ناعم برباط خصر تكتيكال",
  "بنطلون سوفت فلات فرونت كحلي داكن خامة ستريتش فائقة الراحة",
  "بنطلون سوفت كاجوال رمادي داكن بخصر مطاطي مريح وتصميم مضلع",
  "بنطلون سوفت تكنو جراي برباط بأطراف معدنية زرقاء وجيوب سحاب",
  "بنطلون سوفت جوجر أسود برباط أبيض سميك وتطريز جرافيك جانبي",
  "بنطلون سوفت ستيل بلو خامة ميلتون قطنية ناعمة برباط معدني",
  "بنطلون سوفت فحمى مريح خصر مطاطي خلفي قصة كاجوال عصرية",
  "بنطلون سوفت نايت بلو برباط خصر ونسيج معالج فائق النعومة",
  "بنطلون سوفت بربري أزرق داكن بجيب خلفي كويلتد محفور بمهارة",
  "بنطلون سوفت كاجوال أسود خامة قطن ميلتون ناعم بخصر مرن",
  "بنطلون سوفت أسود ديزاينر ستريتش بتطريز حرف S الأيقوني",
  "بنطلون سوفت رمادي غامق خصر مطاطي مريح وجيب بيكهام كاجوال",
  "بنطلون سوفت تكنو ستريتش فحمي بأربطة زرقاء ملكية للمدينة",
  "بنطلون سوفت أسود كاجوال بخصر مريح وتطريز بارز على الجيب",
  "بنطلون سوفت أرماني زيتوني خامة تركي برباط خصر معدني وجيب سفاري",
  "بنطلون سوفت أرماني كافيه خامة ميلتون ثقيل معالج ضد التوبير",
  "بنطلون سوفت أزرق رمادي بترولي نسيج محبوك فائق النعومة برباط خصر",
  "بنطلون سوفت كارجو بيج خامة جبردين قطني مغسول برباط كورد",
  "بنطلون سوفت ستيل بلو مريح بخصر مطاطي وأربطة ميتاليك كاجوال",
  "بنطلون سوفت لورو بيانا كحلي ملكي خامة كشمير قطن فائق النعومة",
  "بنطلون سوفت أسود نقي خامة ستريتش معالجة برباط خصر أنيق",
  "بنطلون سوفت كحلي مريح برباط خصر طويل وأجسام معدنية فاخرة",
  "بنطلون سوفت بربري رمادي مزرق بجيب محفور بشعار الفروسية",
  "بنطلون سوفت بربري كحلي داكن خامة ميلتون رويال بخصر مطاطي",
];

async function main() {
  console.log("🚀 Starting Classic & Soft Pants Seeding + Cleansing...");
  await client.connect();

  // 1. Get Categories
  const catRes = await client.query('SELECT id, slug, "nameAr" FROM "Category"');
  const cats = catRes.rows;
  const jacketCat = cats.find((c) => c.slug === "jackets");
  const pantsCat = cats.find((c) => c.slug === "pants");

  if (!pantsCat) {
    throw new Error("Pants category not found!");
  }
  console.log(`✓ Pants Category ID=${pantsCat.id}`);

  // 2. Get Main Branch
  const branchRes = await client.query('SELECT id, name FROM "Branch" LIMIT 1');
  const mainBranch = branchRes.rows[0];
  console.log(`✓ Main branch: ${mainBranch.name} (${mainBranch.id})`);

  const pantSizes = ["30", "32", "34", "36", "38", "40"];

  // 3. SEED 34 CLASSIC PANTS
  console.log("\n👔 Seeding 34 Luxury Classic Pants (بنطلونات كلاسيك)...");
  let classicCreated = 0;
  let classicUpdated = 0;

  for (let i = 1; i <= 34; i++) {
    const num = String(i).padStart(2, "0");
    const sku = `BAZ-CLS-${num}`;
    const title = classicTitles[i - 1] || `بنطلون كلاسيك سارتوريال VIP #${i}`;
    const imgPath = `/products/bazaar_classic_pants_${num}.jpg`;
    const basePrice = 1650 + ((i * 43) % 600); // 1,650 to 2,250 EGP
    const costPrice = Math.round(basePrice * 0.60); // 60% of base
    const desc =
      "بنطلون كلاسيك فاخر بتفصيل سارتوريال إيطالي متقن من أرقى خيوط الصوف والفيبر المقاوم للتجعد. قصة رسمية ملكية أنيقة تمنحك حضوراً واثقاً ومثالياً للمناسبات والاجتماعات الراقية.";
    const material = "صوف إيطالي ميرينو ميكس جبردين معالج ضد التجعد";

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
      classicUpdated++;
    } else {
      const newIdRes = await client.query(
        `
        INSERT INTO "Product" (
          id, "nameAr", sku, description, "featuredImage",
          "basePrice", "costPrice", material, "categoryId", "createdAt", "updatedAt"
        )
        VALUES (
          'prod_cls_' || $1, $2, $3, $4, $5,
          $6, $7, $8, $9, NOW(), NOW()
        )
        RETURNING id
      `,
        [num, title, sku, desc, imgPath, basePrice, costPrice, material, pantsCat.id]
      );
      productId = newIdRes.rows[0].id;
      classicCreated++;
    }

    // Upsert Variant Sizes
    for (const size of pantSizes) {
      const barcode = `6222027${String(i).padStart(2, "0")}${size}`;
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
            'var_cls_' || $1 || '_' || $2, $3, 'كلاسيك فاخر', $4, $5, 15, NOW(), NOW()
          )
          RETURNING id
        `,
          [num, size, productId, size, barcode]
        );
        variantId = varRes.rows[0].id;

        if (mainBranch) {
          await client.query(
            `
            INSERT INTO "BranchStock" (id, "branchId", "variantId", quantity, "createdAt", "updatedAt")
            VALUES ('bs_cls_' || $1 || '_' || $2, $3, $4, 15, NOW(), NOW())
            ON CONFLICT ("branchId", "variantId") DO UPDATE SET quantity = 15
          `,
            [num, size, mainBranch.id, variantId]
          );
        }
      }
    }
  }
  console.log(`✅ Classic Pants: Created ${classicCreated}, Updated ${classicUpdated}`);

  // 4. SEED 25 SOFT PANTS
  console.log("\n👖 Seeding 25 Luxury Soft Pants (بنطلونات سوفت)...");
  let softCreated = 0;
  let softUpdated = 0;

  for (let i = 1; i <= 25; i++) {
    const num = String(i).padStart(2, "0");
    const sku = `BAZ-SFT-${num}`;
    const title = softTitles[i - 1] || `بنطلون سوفت كاجوال VIP #${i}`;
    const imgPath = `/products/bazaar_soft_pants_${num}.jpg`;
    const basePrice = 1350 + ((i * 39) % 500); // 1,350 to 1,850 EGP
    const costPrice = Math.round(basePrice * 0.60);
    const desc =
      "بنطلون فلات فرونت سوفت كاجوال بخامة قطن ليكرا ميلتون تركي فائقة النعومة والمرونة مع خصر مطاطي برباط معدني فاخر. مزيج مثالي بين الأناقة العصرية والراحة المطلقة طوال اليوم.";
    const material = "قطن ميلتون تركي 95% ليكرا 5% مع خصر مطاطي برباط بريميوم";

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
      softUpdated++;
    } else {
      const newIdRes = await client.query(
        `
        INSERT INTO "Product" (
          id, "nameAr", sku, description, "featuredImage",
          "basePrice", "costPrice", material, "categoryId", "createdAt", "updatedAt"
        )
        VALUES (
          'prod_sft_' || $1, $2, $3, $4, $5,
          $6, $7, $8, $9, NOW(), NOW()
        )
        RETURNING id
      `,
        [num, title, sku, desc, imgPath, basePrice, costPrice, material, pantsCat.id]
      );
      productId = newIdRes.rows[0].id;
      softCreated++;
    }

    // Upsert Variant Sizes
    for (const size of pantSizes) {
      const barcode = `6222028${String(i).padStart(2, "0")}${size}`;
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
            'var_sft_' || $1 || '_' || $2, $3, 'سوفت كاجوال', $4, $5, 15, NOW(), NOW()
          )
          RETURNING id
        `,
          [num, size, productId, size, barcode]
        );
        variantId = varRes.rows[0].id;

        if (mainBranch) {
          await client.query(
            `
            INSERT INTO "BranchStock" (id, "branchId", "variantId", quantity, "createdAt", "updatedAt")
            VALUES ('bs_sft_' || $1 || '_' || $2, $3, $4, 15, NOW(), NOW())
            ON CONFLICT ("branchId", "variantId") DO UPDATE SET quantity = 15
          `,
            [num, size, mainBranch.id, variantId]
          );
        }
      }
    }
  }
  console.log(`✅ Soft Pants: Created ${softCreated}, Updated ${softUpdated}`);

  // 5. WIPE RANDOM IMAGES FROM ALL OTHER CATEGORIES (Except jackets and pants)
  console.log("\n🧹 Cleaning up random images from all other categories...");
  const cleanRes = await client.query(`
    UPDATE "Product"
    SET "featuredImage" = NULL
    WHERE "categoryId" NOT IN ($1, $2)
    RETURNING id, sku
  `, [jacketCat.id, pantsCat.id]);
  console.log(`✅ Cleared featuredImage for ${cleanRes.rows.length} products in non-jacket/non-pants categories.`);

  // 6. FINAL AUDIT
  const auditRes = await client.query(`
    SELECT c."nameAr", c.slug,
           count(p.id) as "totalProducts",
           count(p."featuredImage") as "withImage"
    FROM "Category" c
    LEFT JOIN "Product" p ON p."categoryId" = c.id
    GROUP BY c.id, c."nameAr", c.slug
    ORDER BY "withImage" DESC;
  `);
  console.log("\n📊 Final Storefront Category Audit:");
  console.table(auditRes.rows);

  await client.end();
  console.log("\n🎉 ALL CLASSIC & SOFT PANTS SEEDED, DUMMY IMAGES WIPED!");
}

main().catch((err) => {
  console.error("Error:", err);
  client.end();
  process.exit(1);
});
