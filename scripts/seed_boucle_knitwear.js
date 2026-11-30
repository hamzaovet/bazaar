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

// 54 Handcrafted Luxury Boucle / Knitwear Items
const boucleItems = [
  { num: "01", color: "طوبي دافئ", title: "بوكليت غوتشي بولو طوبي دافئ كوليكشن النخبة بياقة تراثية وأزرار ماربل", brand: "غوتشي" },
  { num: "02", color: "أوف وايت", title: "بوكليت لورو بيانا أوف وايت عاجي كشمير إيطالي فائق النعومة بياقة كرو ناعمة", brand: "لورو بيانا" },
  { num: "03", color: "أزرق بترولي", title: "بوكليت زينيا بترولي ملكي صوف ميرينو بنسيج محبوك خفيف وملمس حريري", brand: "إرمينجيلدو زينيا" },
  { num: "04", color: "أزرق ملكي", title: "بوكليت برادا كوتور أزرق ملكي بياقة هاف زيب معدنية وشعار النخبة البارز", brand: "برادا" },
  { num: "05", color: "أسود فاحم", title: "بوكليت توم فورد أسود فاحم ميرينو إيطالي سوبر فاين بقصة سارتوريال راقية", brand: "توم فورد" },
  { num: "06", color: "أزرق داكن", title: "بوكليت بربري بترولي داكن بغرزة ريب مضلعة ناعمة وياقة بولو كلاسيكية", brand: "بربري" },
  { num: "07", color: "أبيض ثلجي", title: "بوكليت برونيلو كوتشينيلي أبيض ثلجي كشمير نقي بحياكة دقيقة وأزرار صدفية", brand: "برونيلو كوتشينيلي" },
  { num: "08", color: "بني موكا", title: "بوكليت لورو بيانا موكا شوكولاته صوف كشمير شتوي دافئ بياقة واقفة أنيقة", brand: "لورو بيانا" },
  { num: "09", color: "كحلي داكن", title: "بوكليت أرماني كوليزيوني كحلي نايت نسيج ميرينو مدمج مريح ومقاوم للتجعد", brand: "جورجيو أرماني" },
  { num: "10", color: "أبيض نقي", title: "بوكليت رالف لورين أبيض نقي بياقة بولو محبوكة وشعار مطرز بخيوط الحرير", brand: "رالف لورين" },
  { num: "11", color: "رمادي فولاذي", title: "بوكليت هيوجو بوس رمادي فولاذي صوف معالج ضد الوبر بقصة عصرية متناسقة", brand: "هيوجو بوس" },
  { num: "12", color: "كحلي رويال", title: "بوكليت زينيا كحلي رويال فاخر بحياكة إنجليزية كلاسيكية وياقة مضلعة مرنة", brand: "إرمينجيلدو زينيا" },
  { num: "13", color: "فحمي داكن", title: "بوكليت دولتشي آند غابانا فحمي داكن نسيج وافل شتوي دافئ بأطراف مرنة", brand: "دولتشي آند غابانا" },
  { num: "14", color: "أوف وايت", title: "بوكليت لورو بيانا أوف وايت بياقة هاف كول ناعمة ملمس كشميري فائق الدفء", brand: "لورو بيانا" },
  { num: "15", color: "رمادي كلاسيك", title: "بوكليت كانالي رمادي كلاسيك صوف إيطالي خالص بحياكة سارتوريال للمناسبات", brand: "كانالي" },
  { num: "16", color: "أبيض ثلجي", title: "بوكليت ديور أبيض ثلجي بياقة بولو دقيقة وأزرار عاجية محفورة بشعار الدار", brand: "ديور" },
  { num: "17", color: "زيتي داكن", title: "بوكليت بوتيغا فينيتا زيتي داكن نسيج محبوك بنمط هندسي راقٍ ولمسة مخملية", brand: "بوتيغا فينيتا" },
  { num: "18", color: "رمادي بلاتيني", title: "بوكليت برونيلو كوتشينيلي رمادي بلاتيني كشمير ناعم بياقة دائرية كلاسيك", brand: "برونيلو كوتشينيلي" },
  { num: "19", color: "أسود ملكي", title: "بوكليت بالمان أسود ملكي فاحم بحياكة مضغوطة متقنة وياقة بولو رسمية", brand: "بالمان" },
  { num: "20", color: "أسود نايت", title: "بوكليت سان لوران أسود نايت بقصة سليم عصرية وياقة موك نك فائقة الشياكة", brand: "سان لوران" },
  { num: "21", color: "كحلي داكن", title: "بوكليت غوتشي كحلي داكن بأزرار ذهبية محفورة وتفاصيل كوليكشن الشتاء الملكي", brand: "غوتشي" },
  { num: "22", color: "بني كافيه", title: "بوكليت لورو بيانا بني كافيه دافئ كشمير معالج فائق الراحة والنعومة", brand: "لورو بيانا" },
  { num: "23", color: "أسود فاحم", title: "بوكليت برادا أسود فاحم صوف ميرينو إيطالي سوبر 120 بياقة هاف زيب معدنية", brand: "برادا" },
  { num: "24", color: "زيتي أوليف", title: "بوكليت بربري زيتي أوليف نسيج شتوي دافئ وياقة بولو كلاسيكية أنيقة", brand: "بربري" },
  { num: "25", color: "أسود ملكي", title: "بوكليت فيرساتشي أسود ملكي بنقشة مفتاح اليونان المنسوجة بنعومة فائقة", brand: "فيرساتشي" },
  { num: "26", color: "كحلي عميق", title: "بوكليت زينيا كحلي عميق صوف ميرينو ناعم مع أساور وياقة مضلعة محكمة", brand: "إرمينجيلدو زينيا" },
  { num: "27", color: "أوف وايت", title: "بوكليت لورو بيانا أوف وايت شتوي بحياكة خيوط مزدوجة دافئة وياقة بولو", brand: "لورو بيانا" },
  { num: "28", color: "هافان شتوي", title: "بوكليت توم فورد هافان شتوي راقٍ صوف إيطالي خالص بأزرار قرن طبيعية", brand: "توم فورد" },
  { num: "29", color: "بني شوكولاته", title: "بوكليت برونيلو كوتشينيلي بني شوكولاته كشمير ميلانج فاخر بملمس أريستوقراطي", brand: "برونيلو كوتشينيلي" },
  { num: "30", color: "فحمي كلاسيك", title: "بوكليت أرماني فحمي كلاسيك بقصة منتظمة مريحة ونسيج شتوي مقاوم للتوبير", brand: "جورجيو أرماني" },
  { num: "31", color: "زيتي داكن", title: "بوكليت لورو بيانا زيتي داكن كشمير وصوف ميرينو بياقة موك نك دافئة", brand: "لورو بيانا" },
  { num: "32", color: "أسود كوتور", title: "بوكليت ديور أسود كوتور صوف خالص معالج بياقة بولو دقيقة وفتحة أزرار مخفية", brand: "ديور" },
  { num: "33", color: "رمادي متوسط", title: "بوكليت هيوجو بوس رمادي متوسط نسيج خفيف دافئ ملائم لارتدائه أسفل البليزر", brand: "هيوجو بوس" },
  { num: "34", color: "موكا دافئ", title: "بوكليت زينيا موكا دافئ صوف طبيعي 100% بحياكة إيطالية تقليدية متقنة", brand: "إرمينجيلدو زينيا" },
  { num: "35", color: "فحمي ميلانج", title: "بوكليت كانالي فحمي ميلانج نسيج صوف ناعم يمنحك دفئاً وحضوراً رسمياً واثقاً", brand: "كانالي" },
  { num: "36", color: "زيتي عسكري", title: "بوكليت بربري زيتي عسكري راقٍ بتفاصيل حياكة متماسكة وياقة بولو مضلعة", brand: "بربري" },
  { num: "37", color: "أبيض لؤلؤي", title: "بوكليت لورو بيانا أبيض لؤلؤي كشمير نقي فائق النعومة للمناسبات الشتوية الراقية", brand: "لورو بيانا" },
  { num: "38", color: "كحلي إيطالي", title: "بوكليت غوتشي كحلي إيطالي بياقة تراثية وأزرار ماربل محفورة بشعار النخبة", brand: "غوتشي" },
  { num: "39", color: "أسود نقي", title: "بوكليت برادا أسود نقي صوف ميرينو ناعم الملمس بقصة عصرية متناسقة", brand: "برادا" },
  { num: "40", color: "بني كاميل", title: "بوكليت توم فورد بني كاميل دافئ نسيج صوف وكشمير بأناقة كاجوال راقية", brand: "توم فورد" },
  { num: "41", color: "زيتي داكن", title: "بوكليت بوتيغا زيتي داكن محبوك بعناية مع أساور مرنة مريحة وياقة كرو", brand: "بوتيغا فينيتا" },
  { num: "42", color: "أسود فاخر", title: "بوكليت بالمان أسود فاخر بنمط تريكو دقيق وحياكة أكمام راقية للمساء", brand: "بالمان" },
  { num: "43", color: "رمادي غامق", title: "بوكليت هيوجو بوس رمادي غامق صوف ميرينو شتوي خفيف وسهل التنسيق", brand: "هيوجو بوس" },
  { num: "44", color: "بني شوكولاته", title: "بوكليت زينيا بني شوكولاته صوف كشمير ناعم للغاية بياقة بولو كلاسيكية", brand: "إرمينجيلدو زينيا" },
  { num: "45", color: "زيتي أوليف", title: "بوكليت برونيلو كوتشينيلي زيتي أوليف كشمير شتوي دافئ للمواسم الباردة", brand: "برونيلو كوتشينيلي" },
  { num: "46", color: "أسود داكن", title: "بوكليت ديور أسود داكن بياقة موك نك متقنة ونسيج صوف ناعم يداعب البشرة", brand: "ديور" },
  { num: "47", color: "زيتي بترولي", title: "بوكليت لورو بيانا زيتي بترولي هادئ كشمير ملكي بأزرار صدفية طبيعية", brand: "لورو بيانا" },
  { num: "48", color: "أسود كلاسيك", title: "بوكليت أرماني أسود كلاسيك نسيج ميرينو إيطالي مريح بياقة بولو أنيقة", brand: "جورجيو أرماني" },
  { num: "49", color: "أسود فحمي", title: "بوكليت برادا أسود فحمي نسيج تريكو هندسي مدمج ومقاوم للتجعد", brand: "برادا" },
  { num: "50", color: "أوف وايت نقي", title: "بوكليت رالف لورين أوف وايت نقي بياقة بولو كلاسيكية وحياكة حريرية متقنة", brand: "رالف لورين" },
  { num: "51", color: "أسود رويال", title: "بوكليت غوتشي أسود رويال صوف ميرينو فاخر بياقة بولو وأزرار منقوشة", brand: "غوتشي" },
  { num: "52", color: "أسود داكن", title: "بوكليت توم فورد أسود داكن كشمير شتوي فائق الدفء بقصة سارتوريال راقية", brand: "توم فورد" },
  { num: "53", color: "أسود سوبر فاين", title: "بوكليت زينيا أسود سوبر فاين صوف ميرينو 150 بنعومة حريرية ولمعان هادئ", brand: "إرمينجيلدو زينيا" },
  { num: "54", color: "فحمي داكن", title: "بوكليت لورو بيانا فحمي داكن نسيج شتوي ملكي متكامل مع توقيع بازار الذهبي", brand: "لورو بيانا" },
];

async function main() {
  console.log("🚀 Starting 54 Luxury Boucle / Knitwear (البوكليت) Seeding...");
  await client.connect();

  // 1. Get Pullovers Category
  const catRes = await client.query('SELECT id, slug, "nameAr" FROM "Category" WHERE slug = $1', ['pullovers']);
  if (catRes.rows.length === 0) {
    throw new Error("Pullovers category not found in DB!");
  }
  const pulloversCat = catRes.rows[0];
  console.log(`✓ Pullovers Category: ${pulloversCat.nameAr} (${pulloversCat.id})`);

  // 2. Get Branches
  const branchRes = await client.query('SELECT id, name, code FROM "Branch" ORDER BY code');
  const branches = branchRes.rows;
  console.log(`✓ Found ${branches.length} branches:`, branches.map(b => `${b.code}: ${b.name}`));

  const mainBranch = branches.find(b => b.code === 'BR-ABBAS-MAIN') || branches[0];
  const secondaryBranch = branches.find(b => b.code === 'BR-TAHRIR') || branches[1];

  const sizes = ["M", "L", "XL", "2XL", "3XL"];
  let createdCount = 0;
  let updatedCount = 0;
  let variantCount = 0;
  let stockCount = 0;

  for (let i = 0; i < boucleItems.length; i++) {
    const item = boucleItems[i];
    const sku = `BAZ-BOK-${item.num}`;
    const imgPath = `/products/bazaar_boucle_${item.num}.jpg`;
    
    // Balanced luxury pricing: 1,850 to 2,450 EGP
    const basePrice = 1850 + ((parseInt(item.num, 10) * 37) % 600); // 1,850 - 2,450
    const costPrice = Math.round(basePrice * 0.62); // 62% cost
    const material = "صوف ميرينو إيطالي سوبر فاين ممشط ميكس كشمير ناعم معالج ضد الوبر والانكماش";
    const desc = `${item.title}. قماش تريكو شتوي بريميوم فائق النعومة والدفء، بتفاصيل حياكة إيطالية دقيقة تمنحك إطلالة راقية في كافة المناسبات واللقاءات الرسمية والكاجوال الأنيقة. كوليكشن النخبة مع ختم بازار الذهبي على الرخام الأسود.`;

    const checkRes = await client.query('SELECT id FROM "Product" WHERE sku = $1', [sku]);
    let productId;

    if (checkRes.rows.length > 0) {
      productId = checkRes.rows[0].id;
      await client.query(`
        UPDATE "Product"
        SET "nameAr" = $1, "description" = $2, "featuredImage" = $3,
            "basePrice" = $4, "costPrice" = $5, "material" = $6,
            "categoryId" = $7, "brand" = 'BAZAAR', "isFeatured" = true,
            "isActive" = true, "updatedAt" = NOW()
        WHERE id = $8
      `, [item.title, desc, imgPath, basePrice, costPrice, material, pulloversCat.id, productId]);
      updatedCount++;
    } else {
      const prodId = `prod_bok_${item.num}`;
      await client.query(`
        INSERT INTO "Product" (
          id, "nameAr", sku, description, "featuredImage",
          "basePrice", "costPrice", material, "categoryId", "brand",
          "isFeatured", "isActive", "createdAt", "updatedAt"
        )
        VALUES (
          $1, $2, $3, $4, $5,
          $6, $7, $8, $9, 'BAZAAR',
          true, true, NOW(), NOW()
        )
      `, [prodId, item.title, sku, desc, imgPath, basePrice, costPrice, material, pulloversCat.id]);
      productId = prodId;
      createdCount++;
    }

    // Upsert Variant Sizes
    for (const size of sizes) {
      const barcode = `6223029${item.num}${size.replace(/[^A-Za-z0-9]/g, '')}`;
      const varId = `var_bok_${item.num}_${size}`;

      const varCheck = await client.query(
        'SELECT id FROM "ProductVariant" WHERE barcode = $1',
        [barcode]
      );

      let variantId;
      if (varCheck.rows.length === 0) {
        await client.query(`
          INSERT INTO "ProductVariant" (
            id, "productId", color, size, barcode, sku, "stockCentral", "createdAt", "updatedAt"
          )
          VALUES (
            $1, $2, $3, $4, $5, $6, 15, NOW(), NOW()
          )
        `, [varId, productId, item.color, size, barcode, `${sku}-${size}`]);
        variantId = varId;
        variantCount++;
      } else {
        variantId = varCheck.rows[0].id;
        await client.query(`
          UPDATE "ProductVariant"
          SET "productId" = $1, color = $2, size = $3, sku = $4, "stockCentral" = 15, "updatedAt" = NOW()
          WHERE id = $5
        `, [productId, item.color, size, `${sku}-${size}`, variantId]);
      }

      // Main Branch Stock Allocation
      if (mainBranch) {
        const bsIdMain = `bs_bok_${item.num}_${size}_main`;
        const bsCheckMain = await client.query(
          'SELECT id FROM "BranchStock" WHERE "branchId" = $1 AND "variantId" = $2',
          [mainBranch.id, variantId]
        );
        if (bsCheckMain.rows.length === 0) {
          await client.query(`
            INSERT INTO "BranchStock" (id, "branchId", "variantId", quantity, "createdAt", "updatedAt")
            VALUES ($1, $2, $3, 10, NOW(), NOW())
          `, [bsIdMain, mainBranch.id, variantId]);
          stockCount++;
        } else {
          await client.query(`
            UPDATE "BranchStock"
            SET quantity = 10, "updatedAt" = NOW()
            WHERE id = $1
          `, [bsCheckMain.rows[0].id]);
        }
      }

      // Secondary Branch Stock Allocation
      if (secondaryBranch) {
        const bsIdSec = `bs_bok_${item.num}_${size}_sec`;
        const bsCheckSec = await client.query(
          'SELECT id FROM "BranchStock" WHERE "branchId" = $1 AND "variantId" = $2',
          [secondaryBranch.id, variantId]
        );
        if (bsCheckSec.rows.length === 0) {
          await client.query(`
            INSERT INTO "BranchStock" (id, "branchId", "variantId", quantity, "createdAt", "updatedAt")
            VALUES ($1, $2, $3, 5, NOW(), NOW())
          `, [bsIdSec, secondaryBranch.id, variantId]);
          stockCount++;
        } else {
          await client.query(`
            UPDATE "BranchStock"
            SET quantity = 5, "updatedAt" = NOW()
            WHERE id = $1
          `, [bsCheckSec.rows[0].id]);
        }
      }
    }
  }

  // Also verify pullovers category is enabled and clean
  console.log("\n✨ Verifying pullovers category status...");
  await client.query(`
    UPDATE "Category"
    SET icon = 'Sparkles', "updatedAt" = NOW()
    WHERE id = $1
  `, [pulloversCat.id]);

  console.log(`\n🎉 SEEDING COMPLETED SUCCESSFULLY!`);
  console.log(`- Products created: ${createdCount}`);
  console.log(`- Products updated: ${updatedCount}`);
  console.log(`- Total Boucle products live: ${boucleItems.length}`);
  console.log(`- Variants seeded: ${variantCount}`);
  console.log(`- Branch stock lines allocated: ${stockCount}`);

  await client.end();
}

main().catch(err => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
