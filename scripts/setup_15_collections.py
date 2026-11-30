import os
import shutil
import json

collections = [
    {
        "id": "01",
        "code": "COL-01",
        "name_en": "Royal Cognac & Navy",
        "name_ar": "طقم الفخامة الكلاسيكية (هافان + أوف وايت + كحلي داكن)",
        "vibe": "Quiet Luxury / Old Money Italian Elegance",
        "jacket": {"file": "bazaar_jacket_07.jpg", "name": "جاكيت درايفر جلد هافان فاخر كوليكشن كاجوال شتوي"},
        "top": {"file": "bazaar_boucle_02.jpg", "name": "بوكليت لورو بيانا أوف وايت عاجي كشمير إيطالي فائق النعومة"},
        "pants": {"file": "bazaar_classic_pants_03.jpg", "name": "بنطلون كلاسيك كحلي داكن خامة جبردين صوف"}
    },
    {
        "id": "02",
        "code": "COL-02",
        "name_en": "Stealth All-Black Alpha",
        "name_ar": "طقم الأسود الفاحم المينيمال الفاخر",
        "vibe": "Monochrome Alpha Executive / Designer Stealth",
        "jacket": {"file": "bazaar_jacket_01.jpg", "name": "جاكيت بومبر ملكي جلد أسود مطرز بتصميم إيطالي فاخر"},
        "top": {"file": "bazaar_boucle_05.jpg", "name": "بوكليت توم فورد أسود فاحم ميرينو إيطالي سوبر فاين"},
        "pants": {"file": "bazaar_jeans_02.jpg", "name": "بنطلون جينز أسود كلاسيك سوبر بلاك معالج ضد البهتان"}
    },
    {
        "id": "03",
        "code": "COL-03",
        "name_en": "Urban Varsity Denim",
        "name_ar": "طقم الستريت وير الكاجوال المريح (هودي إيرميز وجينز إنديجو)",
        "vibe": "High-End Streetwear / Modern City Casual",
        "jacket": {"file": "bazaar_jacket_67.jpg", "name": "جاكيت جوخ صوف كحلي داكن بأكمام جلد أسود"},
        "top": {"file": "bazaar_hoodie_01.jpg", "name": "هودي أوفر سايز إيرميز أوف وايت قطن ميلتون بتطريز الحصان"},
        "pants": {"file": "bazaar_jeans_01.jpg", "name": "بنطلون جينز دارك إنديجو ستريت وير بريميوم بتطريز رويال"}
    },
    {
        "id": "04",
        "code": "COL-04",
        "name_en": "Earthy Olive & Mocha",
        "name_ar": "طقم الأناقة الترابية والهدوء (زيتي داكن + موكا شوكولاته)",
        "vibe": "Sartorial Nature / Casual Autumn-Winter Warmth",
        "jacket": {"file": "bazaar_jacket_32.jpg", "name": "جاكيت زيتي داكن فاخر ووتر بروف ببطانة حرارية"},
        "top": {"file": "bazaar_boucle_08.jpg", "name": "بوكليت لورو بيانا موكا شوكولاته صوف كشمير شتوي"},
        "pants": {"file": "bazaar_soft_pants_01.jpg", "name": "بنطلون سوفت بربري زيتي بترولي برباط خصر وجيب منقوش"}
    },
    {
        "id": "05",
        "code": "COL-05",
        "name_en": "Executive Charcoal & Camel",
        "name_ar": "طقم رجال الأعمال الفاخر (فحمي صوف + كاميل + بنطلون إيطالي)",
        "vibe": "Corporate Elite / Milan Boardroom Style",
        "jacket": {"file": "bazaar_jacket_14.jpg", "name": "جاكيت صوف رمادي فحمي سارتوريال فاخر"},
        "top": {"file": "bazaar_boucle_40.jpg", "name": "بوكليت توم فورد بني كاميل دافئ نسيج صوف وكشمير"},
        "pants": {"file": "bazaar_classic_pants_01.jpg", "name": "بنطلون كلاسيك رمادي صوف إيطالي بقصة سارتوريال ملكية"}
    },
    {
        "id": "06",
        "code": "COL-06",
        "name_en": "Royal Petrol & Snow",
        "name_ar": "طقم الأزرق البترولي والأبيض النقي (إطلالة متوهجة)",
        "vibe": "Sporty Sophistication / Clean Winter Contrast",
        "jacket": {"file": "bazaar_jacket_28.jpg", "name": "جاكيت بامب ووتر بروف أزرق بترولي داكن"},
        "top": {"file": "bazaar_boucle_10.jpg", "name": "بوكليت رالف لورين أبيض نقي بياقة بولو محبوكة"},
        "pants": {"file": "bazaar_jeans_03.jpg", "name": "بنطلون جينز إنديجو نقي بقصة سليم عصرية"}
    },
    {
        "id": "07",
        "code": "COL-07",
        "name_en": "Monogram Night Luxe",
        "name_ar": "طقم السهرة المونوغرام الملكي (جلد أسود + هودي LV كحلي)",
        "vibe": "VIP Night Out / Designer Statement",
        "jacket": {"file": "bazaar_jacket_05.jpg", "name": "جاكيت بومبر جلد طبيعي هيفي ديوتي بياقة تريكو مضلعة"},
        "top": {"file": "bazaar_hoodie_03.jpg", "name": "هودي لويس فيتون كحلي رويال بتطريز كيرسيف سكريبت"},
        "pants": {"file": "bazaar_soft_pants_02.jpg", "name": "بنطلون سوفت أرماني أسود قطن ليكرا ناعم برباط تكتيكال"}
    },
    {
        "id": "08",
        "code": "COL-08",
        "name_en": "Terracotta & Graphite",
        "name_ar": "طقم الطوبي الدافئ والرمادي الجرافيتي (غوتشي بولو صوف)",
        "vibe": "Warm Contemporary Luxury / Florentine Charm",
        "jacket": {"file": "bazaar_jacket_36.jpg", "name": "جاكيت بامب منفوخ رمادي جرافيت مات"},
        "top": {"file": "bazaar_boucle_01.jpg", "name": "بوكليت غوتشي بولو طوبي دافئ كوليكشن النخبة بياقة تراثية"},
        "pants": {"file": "bazaar_classic_pants_05.jpg", "name": "بنطلون كلاسيك زينيا فحمى فاخر صوف ميرينو سوبر 150"}
    },
    {
        "id": "09",
        "code": "COL-09",
        "name_en": "Loro Piana Mocha Cashmere",
        "name_ar": "طقم الكشمير والموكا الأرستقراطي (هودي موكا كشمير وبنطلون بحزام جانبي)",
        "vibe": "St. Moritz Après-Ski / Ultra-Soft Comfort",
        "jacket": {"file": "bazaar_jacket_45.jpg", "name": "جاكيت كحلي شتوي مبطن فرو ناعم"},
        "top": {"file": "bazaar_hoodie_10.jpg", "name": "هودي لورو بيانا موكا كشمير شتوي فائق النعومة والدفء"},
        "pants": {"file": "bazaar_classic_pants_02.jpg", "name": "بنطلون كلاسيك بني موكا بحزام جانبي معدني فاخر"}
    },
    {
        "id": "10",
        "code": "COL-10",
        "name_en": "Alpine White & Olive",
        "name_ar": "طقم الشتاء الألبي (أوف وايت كشمير مع زيتي وأسود جوجر)",
        "vibe": "Alpine Winter Resort / Casual Layering",
        "jacket": {"file": "bazaar_jacket_51.jpg", "name": "جاكيت زيتي داكن كاجوال بجيوب سفاري مبطنة"},
        "top": {"file": "bazaar_boucle_14.jpg", "name": "بوكليت لورو بيانا أوف وايت بياقة هاف كول ناعمة ملمس كشميري"},
        "pants": {"file": "bazaar_soft_pants_06.jpg", "name": "بنطلون سوفت جوجر أسود برباط أبيض سميك وتطريز جانبي"}
    },
    {
        "id": "11",
        "code": "COL-11",
        "name_en": "Biker Indigo Rebel",
        "name_ar": "طقم البايكر الجلدي الكاجوال (بايكر جلد أسود + رمادي بلاتيني وجينز)",
        "vibe": "Iconic Rock Luxe / Timeless Masculine Edge",
        "jacket": {"file": "bazaar_jacket_08.jpg", "name": "جاكيت بايكر جلد كلاسيك بسحابات ستانلس ستيل مطفية"},
        "top": {"file": "bazaar_boucle_18.jpg", "name": "بوكليت برونيلو كوتشينيلي رمادي بلاتيني كشمير ناعم"},
        "pants": {"file": "bazaar_jeans_07.jpg", "name": "بنطلون جينز إنديجو مريح بغسلة ديزاينر خفيفة"}
    },
    {
        "id": "12",
        "code": "COL-12",
        "name_en": "Modern Navy Sartorial",
        "name_ar": "طقم الكحلي الإيطالي المعاصر (برادا هاف زيب صوف وبنطلون نايت)",
        "vibe": "Modern Aristocrat / Total Navy Depth",
        "jacket": {"file": "bazaar_jacket_18.jpg", "name": "جاكيت كحلي داكن صوف معالج ووتر بروف"},
        "top": {"file": "bazaar_boucle_04.jpg", "name": "بوكليت برادا كوتور أزرق ملكي بياقة هاف زيب معدنية"},
        "pants": {"file": "bazaar_classic_pants_06.jpg", "name": "بنطلون كلاسيك زينيا كحلي نايت بقصة إيطالية فاخرة"}
    },
    {
        "id": "13",
        "code": "COL-13",
        "name_en": "Tobacco Fleece Warmth",
        "name_ar": "طقم التوباكو والراحة الشتوية (شمواه توباكو + هودي إيرميز وجينز)",
        "vibe": "Rustic Luxury / Weekend Country Club",
        "jacket": {"file": "bazaar_jacket_22.jpg", "name": "جاكيت جلد شمواه هافان توباكو ببطانة صوف"},
        "top": {"file": "bazaar_hoodie_06.jpg", "name": "هودي إيرميز توباكو كاميل مطرز بباتش الحصان الجلدي الأصلي"},
        "pants": {"file": "bazaar_jeans_12.jpg", "name": "بنطلون جينز كحلي داكن خامة تركية قطن ليكرا"}
    },
    {
        "id": "14",
        "code": "COL-14",
        "name_en": "Charcoal Tech Minimal",
        "name_ar": "طقم التكنو المودرن الفحمي (وافل فحمي وجاكيت ووتر بروف وسوفت)",
        "vibe": "Futuristic Minimalist / High-Tech Active",
        "jacket": {"file": "bazaar_jacket_60.jpg", "name": "جاكيت تكنو رمادي فحمي سحاب ووتر بروف"},
        "top": {"file": "bazaar_boucle_13.jpg", "name": "بوكليت دولتشي آند غابانا فحمي داكن نسيج وافل شتوي"},
        "pants": {"file": "bazaar_soft_pants_05.jpg", "name": "بنطلون سوفت تكنو جراي برباط بأطراف معدنية زرقاء وجيوب سحاب"}
    },
    {
        "id": "15",
        "code": "COL-15",
        "name_en": "Kings Signature Royal",
        "name_ar": "طقم سيّد المعلمين - النخبة الملكية (جاكيت النخبة الأسود + كشمير أبيض وبنطلون صوف)",
        "vibe": "The Ultimate VIP Signature / Black-Tie Casual Perfection",
        "jacket": {"file": "bazaar_jacket_69.jpg", "name": "جاكيت النخبة الصوف الإيطالي الأسود المبطن بالحرير"},
        "top": {"file": "bazaar_boucle_07.jpg", "name": "بوكليت برونيلو كوتشينيلي أبيض ثلجي كشمير نقي بحياكة دقيقة وأزرار صدفية"},
        "pants": {"file": "bazaar_classic_pants_10.jpg", "name": "بنطلون كلاسيك أسود ملكي فاحم مزين ببادج ذهبي رفيع"}
    }
]

prod_dir = r"D:\Work\bazaar\public\products"
base_dest = r"D:\Work\bazaar\LP\Collections"
os.makedirs(base_dest, exist_ok=True)

by_set_dest = os.path.join(base_dest, "By_Set")
os.makedirs(by_set_dest, exist_ok=True)

copied_count = 0
for col in collections:
    cid = col["id"]
    set_folder = os.path.join(by_set_dest, f"COL_{cid}_{col['name_en']}")
    os.makedirs(set_folder, exist_ok=True)
    
    # 1. Jacket
    src_j = os.path.join(prod_dir, col["jacket"]["file"])
    dst_j_flat = os.path.join(base_dest, f"COL_{cid}_1_Jacket.jpg")
    dst_j_set = os.path.join(set_folder, f"1_Jacket_{col['jacket']['file']}")
    shutil.copy2(src_j, dst_j_flat)
    shutil.copy2(src_j, dst_j_set)
    
    # 2. Top
    src_t = os.path.join(prod_dir, col["top"]["file"])
    dst_t_flat = os.path.join(base_dest, f"COL_{cid}_2_Top.jpg")
    dst_t_set = os.path.join(set_folder, f"2_Top_{col['top']['file']}")
    shutil.copy2(src_t, dst_t_flat)
    shutil.copy2(src_t, dst_t_set)
    
    # 3. Pants
    src_p = os.path.join(prod_dir, col["pants"]["file"])
    dst_p_flat = os.path.join(base_dest, f"COL_{cid}_3_Pants.jpg")
    dst_p_set = os.path.join(set_folder, f"3_Pants_{col['pants']['file']}")
    shutil.copy2(src_p, dst_p_flat)
    shutil.copy2(src_p, dst_p_set)
    
    copied_count += 3

print(f"✓ Copied {copied_count} images for 15 collections to {base_dest}")

# Save JSON metadata
with open(os.path.join(base_dest, "collections_data.json"), "w", encoding="utf-8") as f:
    json.dump(collections, f, ensure_ascii=False, indent=2)

print("✓ collections_data.json created successfully!")
