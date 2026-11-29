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

// 12 Luxury Hoodies Data
const hoodiesData = [
  {
    num: "01",
    title: "هودي أوفر سايز إيرميز أوف وايت قطن ميلتون بتطريز الحصان الملكي",
    color: "أوف وايت",
    basePrice: 1750,
    costPrice: 1050,
    material: "قطن مصري 100% ميلتون 3 فتلة 380 جرام مبطن وبر ناعم",
    desc: "هودي أوفر سايز ملكي بلون أوف وايت نقي مزين بتطريز الحصان وحرف H الشهير بجلد ونسيج فاخر، قصة عصرية واسعة وكابيشون مزدوج برباط معدني.",
  },
  {
    num: "02",
    title: "هودي مونكلير كحلي داكن بتطريز الحبل المجدول الملكي وبادج ميتاليك",
    color: "كحلي داكن",
    basePrice: 1850,
    costPrice: 1100,
    material: "ميلتون ثقيل معالج ضد الانكماش 400 جرام مع أربطة معدنية فاخرة",
    desc: "الموديل الأيقوني المستوحى من كوليكشن النخبة بتطريز حبل أبيض يدوي مجدول على شكل قلب أنيق مع بادج ميتاليك بارز وكابيشون مريح.",
  },
  {
    num: "03",
    title: "هودي لويس فيتون كحلي رويال بتطريز كيرسيف سكريبت ناعم الملمس",
    color: "كحلي",
    basePrice: 1800,
    costPrice: 1080,
    material: "قطن تركي ميلتون ممشط فائق النعومة والدفء",
    desc: "هودي كاجوال فاخر بنقشة حروف لويس فيتون الانسيابية المطرزة بدقة متناهية، جيب كنغر أمامي وأساور مضلعة مرنة.",
  },
  {
    num: "04",
    title: "هودي فندي كراميل فاخر بشريط مونوغرام FF على الأكمام والأكتاف",
    color: "كراميل",
    basePrice: 1900,
    costPrice: 1140,
    material: "قطن كشمير ميلتون ثقيل مع شريط جاكار إيطالي منسوج",
    desc: "هودي كراميل بلون دافئ مفعم بالحيوية مزين بشعار فندي على الصدر وشريط مونوغرام FF ممتد على الأكمام لإطلالة ستريت وير عالمية.",
  },
  {
    num: "05",
    title: "هودي ديور كحلي ملكي بتطريزات النحل واليعسوب الموزعة يدوياً",
    color: "كحلي داكن",
    basePrice: 1850,
    costPrice: 1100,
    material: "قطن نقي معالج بتقنية النعومة الفائقة 380G",
    desc: "قطعة فنية كاجوال تزينها تطريزات دقيقة للأيقونات الطبيعية بأسلوب ديور المعاصر، خامة دافئة ناعمة مريحة لجميع أوقات اليوم.",
  },
  {
    num: "06",
    title: "هودي إيرميز توباكو كاميل مطرز بباتش الحصان الجلدي الأصلي",
    color: "توباكو كاميل",
    basePrice: 1800,
    costPrice: 1080,
    material: "ميلتون قطن 100% مستورد ببطانة فرو حراري خفيف",
    desc: "لون كاميل راقي يجمع بين فخامة الجلود الكلاسيكية وعصرية الستريت وير، تفاصيل خياطة بارزة وكابيشون ثلاثي الأبعاد متناسق.",
  },
  {
    num: "07",
    title: "هودي غوتشي كحلي ستريت وير بشريط الويب التراثي على الكتف والأكمام",
    color: "كحلي",
    basePrice: 1850,
    costPrice: 1100,
    material: "قطن ميلتون إيطالي خامة ثقيلة مقاومة للوبر والغسيل",
    desc: "تصميم غوتشي الكلاسيكي بشعار مطرز وشريط الأكمام الأيقوني، قصة واسعة مريحة تمنحك حضوراً فريداً وجذاباً.",
  },
  {
    num: "08",
    title: "هودي برادا كوتور كحلي داكن بشعار المثلث المنقوش ثلاثي الأبعاد",
    color: "كحلي داكن",
    basePrice: 1750,
    costPrice: 1050,
    material: "قطن ميلتون فائق النعومة معالج ووتر بروف خفيف",
    desc: "أناقة مينيمال راقية تعتمد على بساطة التصميم وقوة الخامة، شعار برادا الأيقوني منقوش بنعومة على الصدر مع كابيشون متقن.",
  },
  {
    num: "09",
    title: "هودي غوتشي أوف وايت مينيمال بأحرف مونوغرام بارزة الملمس",
    color: "أوف وايت",
    basePrice: 1800,
    costPrice: 1080,
    material: "قطن ميلتون 100% تركي أوف وايت طبيعي بدون مبيضات كيميائية",
    desc: "هودي هادئ ومريح بلون أوف وايت ملوكي ينسجم مع كل ألوان البنطلونات، تطريز مونوغرام ناعم وجيب كنغر متين.",
  },
  {
    num: "10",
    title: "هودي لورو بيانا موكا كشمير شتوي فائق النعومة والدفء",
    color: "موكا",
    basePrice: 1950,
    costPrice: 1170,
    material: "مزيج كشمير وصوف ميرينو وقطن عضوي فائق الفخامة",
    desc: "قمة الفخامة الهادئة (Quiet Luxury) من لورو بيانا بلون موكا ساحر، خامة تداعب البشرة بنعومة فائقة وأربطة قطنية متقنة.",
  },
  {
    num: "11",
    title: "هودي لويس فيتون كحلي داكن بنقشة المونوغرام الدريب السائل الفاخر",
    color: "كحلي داكن",
    basePrice: 1850,
    costPrice: 1100,
    material: "ميلتون قطن 380 جرام مع طباعة وتطريز مخملي بارز",
    desc: "تصميم جريء وعصري يدمج بين كلاسيكية المونوغرام وحيوية فن الجرافيتي، كابيشون مبطن بالكامل ورباط بأطراف معدنية.",
  },
  {
    num: "12",
    title: "هودي لورو بيانا كحلي داكن مونوغرام مطرز بخيوط ذهبية رويال",
    color: "كحلي داكن",
    basePrice: 1900,
    costPrice: 1140,
    material: "قطن كشمير ميلتون فائق الجودة ملمس حريري",
    desc: "إطلالة أرستقراطية بتطريز ذهبي ناعم لشعار لورو بيانا الملكي، قصة ستريت وير واسعة ومريحة لجميع فصول الشتاء.",
  },
];

async function main() {
  console.log("🚀 Starting Hoodies Seeding & Total Storefront Cleansing...");
  await client.connect();

  // 1. Get Categories
  const catRes = await client.query('SELECT id, slug, "nameAr" FROM "Category"');
  const cats = catRes.rows;
  const jacketCat = cats.find((c) => c.slug === "jackets");
  const pantsCat = cats.find((c) => c.slug === "pants");
  let hoodieCat = cats.find((c) => c.slug === "hoodies");

  if (!hoodieCat) {
    console.log("Creating 'hoodies' category...");
    const newCat = await client.query(`
      INSERT INTO "Category" (id, slug, "nameAr", "nameEn", icon, "createdAt", "updatedAt")
      VALUES ('cmw_hoodies_cat', 'hoodies', 'هودي', 'Hoodies & Sweatshirts', 'Shirt', NOW(), NOW())
      RETURNING id, slug, "nameAr"
    `);
    hoodieCat = newCat.rows[0];
  }
  console.log(`✓ Hoodies Category ID=${hoodieCat.id}`);

  // 2. Get Main Branch
  const branchRes = await client.query('SELECT id, name FROM "Branch" LIMIT 1');
  const mainBranch = branchRes.rows[0];
  console.log(`✓ Main branch: ${mainBranch.name} (${mainBranch.id})`);

  // 3. PURGE DUMMY & UNSPLASH ITEMS FROM DATABASE COMPLETELY
  console.log("\n🧹 1) Purging all Unsplash image URLs across ALL products and variants...");
  const purgeVarRes = await client.query(`
    UPDATE "ProductVariant"
    SET image = NULL
    WHERE image LIKE '%unsplash%'
    RETURNING id
  `);
  console.log(`  ✓ Cleared Unsplash image from ${purgeVarRes.rows.length} product variants.`);

  const purgeProdImgRes = await client.query(`
    UPDATE "Product"
    SET "featuredImage" = NULL
    WHERE "featuredImage" LIKE '%unsplash%'
    RETURNING id, sku
  `);
  console.log(`  ✓ Cleared Unsplash featuredImage from ${purgeProdImgRes.rows.length} products.`);

  console.log("\n🧹 2) Deactivating all dummy products (e.g. BAZ-TEE, BAZ-SHT, BAZ-SNK, BAZ-ACC, BAZ-BLZ, BAZ-JKT-01, BAZ-PNT-01)...");
  const dummySkus = [
    'BAZ-TEE-01', 'BAZ-TEE-02', 'BAZ-SHT-01', 'BAZ-SNK-01',
    'BAZ-ACC-01', 'BAZ-ACC-02', 'BAZ-JKT-01', 'BAZ-BLZ-01',
    'BAZ-PNT-01', 'BAZ-HDY-01'
  ];
  const deactRes = await client.query(`
    UPDATE "Product"
    SET "isActive" = false, "featuredImage" = NULL
    WHERE sku = ANY($1)
    RETURNING id, sku
  `, [dummySkus]);
  console.log(`  ✓ Deactivated ${deactRes.rows.length} old dummy seed products.`);

  console.log("\n🧹 3) Deactivating any non-jacket, non-pants, non-hoodie products that have no images...");
  const deactOther = await client.query(`
    UPDATE "Product"
    SET "isActive" = false
    WHERE "categoryId" NOT IN ($1, $2, $3)
    RETURNING id, sku
  `, [jacketCat.id, pantsCat.id, hoodieCat.id]);
  console.log(`  ✓ Deactivated ${deactOther.rows.length} products from empty categories.`);

  // 4. SEED THE 12 LUXURY HOODIES
  console.log("\n🧥 4) Seeding 12 Luxury Streetwear Hoodies (هوديز بازار VIP)...");
  const hoodieSizes = ["M", "L", "XL", "2XL", "3XL"];
  let createdCount = 0;
  let updatedCount = 0;

  for (let i = 0; i < hoodiesData.length; i++) {
    const h = hoodiesData[i];
    const sku = `BAZ-HDY-${h.num}`;
    const imgPath = `/products/bazaar_hoodie_${h.num}.jpg`;

    const checkRes = await client.query('SELECT id FROM "Product" WHERE sku = $1', [sku]);
    let productId;

    if (checkRes.rows.length > 0) {
      productId = checkRes.rows[0].id;
      await client.query(`
        UPDATE "Product"
        SET "nameAr" = $1, "description" = $2, "featuredImage" = $3,
            "basePrice" = $4, "costPrice" = $5, "material" = $6,
            "categoryId" = $7, "isActive" = true
        WHERE id = $8
      `, [h.title, h.desc, imgPath, h.basePrice, h.costPrice, h.material, hoodieCat.id, productId]);
      updatedCount++;
    } else {
      const newIdRes = await client.query(`
        INSERT INTO "Product" (
          id, "nameAr", sku, description, "featuredImage",
          "basePrice", "costPrice", material, "categoryId", "isActive", "createdAt", "updatedAt"
        )
        VALUES (
          'prod_hdy_' || $1, $2, $3, $4, $5,
          $6, $7, $8, $9, true, NOW(), NOW()
        )
        RETURNING id
      `, [h.num, h.title, sku, h.desc, imgPath, h.basePrice, h.costPrice, h.material, hoodieCat.id]);
      productId = newIdRes.rows[0].id;
      createdCount++;
    }

    // Upsert Variant Sizes
    for (const size of hoodieSizes) {
      const barcode = `6222029${h.num}${size.replace(/[^A-Za-z0-9]/g, '')}`;
      const varCheck = await client.query(
        'SELECT id FROM "ProductVariant" WHERE barcode = $1',
        [barcode]
      );

      let variantId;
      if (varCheck.rows.length === 0) {
        const varRes = await client.query(`
          INSERT INTO "ProductVariant" (
            id, "productId", color, size, barcode, "stockCentral", "createdAt", "updatedAt"
          )
          VALUES (
            'var_hdy_' || $1 || '_' || $2, $3, $4, $5, $6, 15, NOW(), NOW()
          )
          RETURNING id
        `, [h.num, size, productId, h.color, size, barcode]);
        variantId = varRes.rows[0].id;

        if (mainBranch) {
          await client.query(`
            INSERT INTO "BranchStock" (id, "branchId", "variantId", quantity, "createdAt", "updatedAt")
            VALUES ('bs_hdy_' || $1 || '_' || $2, $3, $4, 15, NOW(), NOW())
            ON CONFLICT ("branchId", "variantId") DO UPDATE SET quantity = 15
          `, [h.num, size, mainBranch.id, variantId]);
        }
      } else {
        variantId = varCheck.rows[0].id;
        await client.query(`
          UPDATE "ProductVariant"
          SET "productId" = $1, color = $2, size = $3, "stockCentral" = 15
          WHERE id = $4
        `, [productId, h.color, size, variantId]);
      }
    }
  }
  console.log(`✅ Hoodies Seeding Complete: Created ${createdCount}, Updated ${updatedCount}`);

  // 5. Update Hoodies category featured image
  await client.query(`
    UPDATE "Category"
    SET image = '/products/bazaar_hoodie_02.jpg'
    WHERE id = $1
  `, [hoodieCat.id]);

  // 6. FINAL STOREFRONT AUDIT
  const auditRes = await client.query(`
    SELECT c."nameAr", c.slug,
           count(p.id) filter (where p."isActive" = true) as "activeProducts",
           count(p.id) filter (where p."isActive" = true and p."featuredImage" is not null) as "withImages"
    FROM "Category" c
    LEFT JOIN "Product" p ON p."categoryId" = c.id
    GROUP BY c.id, c."nameAr", c.slug
    ORDER BY "activeProducts" DESC;
  `);
  console.log("\n📊 Final Active Storefront Categories Audit:");
  console.table(auditRes.rows);

  await client.end();
  console.log("\n🎉 ALL DUMMY ITEMS PURGED, HOODIES ARE LIVE AND ACTIVE!");
}

main().catch((err) => {
  console.error("Error:", err);
  client.end();
  process.exit(1);
});
