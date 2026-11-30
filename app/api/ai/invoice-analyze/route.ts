import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";

const CANDIDATE_MODELS = [
  "gemini-3.6-flash",
  "gemini-3.5-flash",
];

const SYSTEM_PROMPT = `أنت خبير تدقيق محاسبي ونظام OCR ذكي مخصص لتحليل وتدقيق فواتير توريد الملابس والملابس الشبابية والكاجوال في مصر (تطبيق براند بازار BAZAAR Casual Wear).
الفواتير قد تكون مطبوعة كمبيوتر (إيصالات توريد أو أصناف محجوزة) أو مكتوبة بخط اليد.

مهمتك:
استخراج كافة بيانات الفاتورة والأصناف بدقة متناهية وإعادتها بصيغة JSON حصراً.

تنسيق الإخراج المطلوب (JSON فقط بدون أي علامات markdown إضافية):
{
  "supplierName": "اسم المورد أو الشركة إن وُجد",
  "supplierPhone": "رقم هاتف المورد إن وُجد",
  "clientCode": "كود العميل (مثل 1259) إن وُجد",
  "clientName": "اسم العميل المسجل بالفاتورة إن وُجد",
  "invoiceNumber": "رقم الفاتورة أو الإيصال إن وُجد",
  "invoiceDate": "تاريخ الفاتورة بصيغة YYYY-MM-DD إن وُجد",
  "notes": "ملاحظات الفاتورة مثل: أصناف محجوزة، حاوية صيف، دفعة نقدية، إلخ",
  "items": [
    {
      "rawCode": "كود الصنف المكتوب بالفاتورة بالضبط (مثل: 2-030، GH-014، 8807، 16-6916)",
      "normalizedCode": "الكود بسياسة تكويد بازار (3 حروف من نوع المنتج + الكود الأصلي، مثل: PNT-2-030 للبنطلون، JKT-GH-014 للجاكت، HOD-012 للهودي، TRN-222 للترنج، BOK-K1 للبوكليت)",
      "name": "اسم وموديل الصنف بالعربي بشكل شيك وواضح",
      "categorySlug": "أحد الأقسام التالية بالضبط: jackets أو pants أو hoodies أو tracksuits أو knitwear أو tshirts أو shirts",
      "categoryNameAr": "جاكت أو بنطلون أو هودي أو ترنج أو بوكليت أو تيشرت أو قميص",
      "color": "اللون إذا مذكور، أو 'ألوان مشكلة'",
      "size": "المقاس إذا مذكور، أو 'مقاسات مشكلة'",
      "quantity": 1,
      "costPrice": 0.0,
      "total": 0.0,
      "suggestedSellingPrice": 0.0
    }
  ],
  "totalAmount": 0.0,
  "totalPieces": 0,
  "confidence": "HIGH أو MEDIUM أو LOW"
}

قواعد أساسية:
1. الأسعار (costPrice و total و totalAmount) والكميات (quantity و totalPieces) يجب أن تكون أرقاماً عددية وليست نصوصاً.
2. سعر البيع المقترح (suggestedSellingPrice): احسبه بهامش ربح تقريبي 40% إلى 50% فوق سعر التكلفة مع تقريبه لأقرب 50 جنيه (مثلاً التكلفة 800 ج -> البيع المقترح 1,150 ج، التكلفة 650 ج -> 950 ج، التكلفة 2300 ج -> 3250 ج).
3. ركز في الأرقام والمجاميع: حاصل ضرب الكمية × سعر التكلفة = total لكل سطر، ومجموع كل الأسطر = totalAmount.
4. أخرج JSON صالحاً فقط.`;

interface GeminiPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}

async function analyzeWithGemini(base64Image: string, mimeType: string) {
  const parts: GeminiPart[] = [
    {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: base64Image,
      },
    },
    {
      text: SYSTEM_PROMPT,
    },
  ];

  let lastError = "";

  for (const model of CANDIDATE_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 8192,
            responseMimeType: "application/json",
          },
        }),
      });

      if (!response.ok) {
        const err = await response.text();
        lastError = `Model ${model} error (${response.status}): ${err}`;
        console.warn(lastError);
        continue;
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawText) {
        try {
          return JSON.parse(rawText);
        } catch (parseErr) {
          // Try cleanup if wrapped in markdown
          const cleaned = rawText.replace(/```json/gi, "").replace(/```/gi, "").trim();
          return JSON.parse(cleaned);
        }
      }
    } catch (e: any) {
      lastError = e.message;
      console.warn(`Attempt failed with ${model}:`, e);
    }
  }

  throw new Error(`فشل تحليل الفاتورة عبر الذكاء الاصطناعي: ${lastError}`);
}

export async function POST(request: Request) {
  try {
    let base64Image = "";
    let mimeType = "image/jpeg";

    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("image") as File | null;
      if (!file) {
        return NextResponse.json({ error: "لم يتم إرسال صورة الفاتورة" }, { status: 400 });
      }
      mimeType = file.type || "image/jpeg";
      const arrayBuffer = await file.arrayBuffer();
      base64Image = Buffer.from(arrayBuffer).toString("base64");
    } else {
      const body = await request.json();
      base64Image = body.imageBase64 || "";
      mimeType = body.mimeType || "image/jpeg";
      if (!base64Image) {
        return NextResponse.json({ error: "لم يتم العثور على بيانات الصورة" }, { status: 400 });
      }
      // Remove data:image/...;base64, prefix if present
      if (base64Image.includes("base64,")) {
        base64Image = base64Image.split("base64,")[1];
      }
    }

    // Call Gemini Vision AI
    const parsedData = await analyzeWithGemini(base64Image, mimeType);

    // Cross-check items with existing Database / Historical Prices (Price Radar)
    const items = parsedData.items || [];
    const auditedItems = [];

    // Fetch existing products and purchase lines to check for price history
    const allProducts = await prisma.product.findMany({
      select: {
        id: true,
        sku: true,
        costPrice: true,
        basePrice: true,
        nameAr: true,
      },
    });

    const skuMap = new Map();
    allProducts.forEach((p) => {
      if (p.sku) {
        skuMap.set(p.sku.toUpperCase(), p);
        skuMap.set(p.sku.replace("BAZ-", "").toUpperCase(), p);
      }
    });

    for (const item of items) {
      const code = item.normalizedCode || item.code || item.rawCode || "";
      const rawCode = item.rawCode || code;
      const currentCost = parseFloat(item.costPrice) || 0;

      let priceRadar = null;

      // Check if code or rawCode exists in database
      const match =
        skuMap.get(code.toUpperCase()) ||
        skuMap.get(`BAZ-${code}`.toUpperCase()) ||
        skuMap.get(rawCode.toUpperCase());

      if (match && match.costPrice > 0) {
        const prevCost = match.costPrice;
        if (Math.abs(prevCost - currentCost) > 0) {
          const diff = currentCost - prevCost;
          priceRadar = {
            hasDiscrepancy: true,
            previousCost: prevCost,
            difference: diff,
            message:
              diff > 0
                ? `⚠️ رادار الأسعار: الصنف ده اشتريته قبل كده بـ ${prevCost.toLocaleString("ar-EG")} ج.م (التاجر رافع السعر ${diff.toLocaleString("ar-EG")} ج في القطعة)!`
                : `✨ رادار الأسعار: الصنف ده نزل سعره عن المرة السابقة بمقدار ${Math.abs(diff).toLocaleString("ar-EG")} ج.م (كان بـ ${prevCost.toLocaleString("ar-EG")} ج.م).`,
          };
        } else {
          priceRadar = {
            hasDiscrepancy: false,
            previousCost: prevCost,
            difference: 0,
            message: `✅ متطابق مع سعر التوريد السابق (${prevCost.toLocaleString("ar-EG")} ج.م).`,
          };
        }
      }

      auditedItems.push({
        ...item,
        priceRadar,
      });
    }

    return NextResponse.json({
      success: true,
      invoiceData: {
        ...parsedData,
        items: auditedItems,
      },
    });
  } catch (error: any) {
    console.error("AI Invoice Analysis Error:", error);
    return NextResponse.json(
      { error: error.message || "حدث خطأ أثناء معالجة الفاتورة بالذكاء الاصطناعي" },
      { status: 500 }
    );
  }
}
