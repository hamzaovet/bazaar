import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";

const CANDIDATE_MODELS = [
  "gemini-flash-lite-latest",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.6-flash",
  "gemini-3.5-flash",
  "gemini-flash-latest",
];

const SYSTEM_PROMPT = `أنت خبير تدقيق محاسبي ونظام OCR ذكي مخصص لتحليل وتدقيق فواتير توريد الملابس والملابس الشبابية والكاجوال في مصر (تطبيق براند بازار BAZAAR Casual Wear).
الفواتير قد تكون مطبوعة كمبيوتر (إيصالات توريد، بونات مخزن، كشوف أصناف) أو مكتوبة بخط اليد.

مهم جداً لفهم مصطلحات فواتير الملابس المصرية:
1. خانة "الفئة" أو "السعر" تعني سعر التكلفة للقطعة الواحدة (costPrice).
2. خانة "جزئي" أو "الكمية" تعني عدد القطع الموردة (quantity).
3. خانة "القيمة" أو "الإجمالي" تعني حاصل ضرب الكمية × التكلفة (total).
4. خانة "الكود" أو "كود الصنف" تعني كود الموديل (rawCode).
5. اسم المورد أو الشركة يظهر في الترويسة أعلى الفاتورة (supplierName).
6. رقم الفاتورة أو الإذن يظهر كـ "رقم الفاتورة" أو "مستند رقم" أو "إذن" (invoiceNumber).

تنسيق الإخراج المطلوب (JSON صالح فقط بدون علامات markdown إضافية):
{
  "supplierName": "اسم المورد أو الشركة إن وُجد",
  "supplierPhone": "رقم هاتف المورد إن وُجد",
  "invoiceNumber": "رقم الفاتورة أو المستند",
  "invoiceDate": "YYYY-MM-DD",
  "notes": "ملاحظات الفاتورة",
  "items": [
    {
      "rawCode": "كود الصنف كما هو بالفاتورة (مثل: 1561، 645، 8807، 2-030)",
      "name": "اسم ووصف الصنف بالعربي بشكل شيك وواضح",
      "quantity": 1,
      "costPrice": 0.0,
      "total": 0.0
    }
  ],
  "totalAmount": 0.0,
  "totalPieces": 0
}`;

interface GeminiPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}

function normalizeExtractedData(data: any) {
  const docInfo = data.document_info || data.documentInfo || {};
  const invoiceNumber =
    data.invoiceNumber ||
    docInfo.document_number ||
    docInfo.documentNumber ||
    data.documentNumber ||
    `PUR-${Date.now().toString().slice(-6)}`;

  const supplierName =
    data.supplierName ||
    docInfo.supplier_name ||
    docInfo.supplierName ||
    docInfo.customer_name ||
    data.customerName ||
    "مورد معتمد";

  const invoiceDate =
    data.invoiceDate || docInfo.date || new Date().toISOString().split("T")[0];
  const notes = data.notes || docInfo.notes || "فاتورة توريد معتمدة بالذكاء الاصطناعي";

  const rawItems = Array.isArray(data.items) ? data.items : [];
  const normalizedItems = rawItems.map((it: any, idx: number) => {
    const rawCode = String(
      it.rawCode || it.item_code || it.code || it.barcode || `ITM-${idx + 1}`
    ).trim();

    const name = String(
      it.name || it.item_name || it.product_name || `صنف ملابس #${idx + 1}`
    ).trim();

    // Parse quantity
    const rawQty = it.quantity ?? it.partial_qty ?? it.qty ?? 1;
    const quantity = Math.max(
      1,
      parseInt(String(rawQty).replace(/,/g, ""), 10) || 1
    );

    // Parse costPrice
    const rawCost =
      it.costPrice ?? it.category ?? it.unitPrice ?? it.price ?? 0;
    const costPrice = Math.max(
      0,
      parseFloat(String(rawCost).replace(/,/g, "")) || 0
    );

    // Parse total
    const rawTotal = it.total ?? it.amount ?? quantity * costPrice;
    const total =
      parseFloat(String(rawTotal).replace(/,/g, "")) || quantity * costPrice;

    // Detect category slug and Arabic name
    let categorySlug = "jackets";
    let categoryNameAr = "جاكت";
    let prefix = "JKT-";

    if (
      name.includes("بنطلون") ||
      name.includes("جينز") ||
      name.includes("سرف")
    ) {
      categorySlug = "pants";
      categoryNameAr = "بنطلون";
      prefix = "PNT-";
    } else if (name.includes("هودي") || name.includes("سويت شيرت")) {
      categorySlug = "hoodies";
      categoryNameAr = "هودي";
      prefix = "HOD-";
    } else if (name.includes("ترنج") || name.includes("سوت")) {
      categorySlug = "tracksuits";
      categoryNameAr = "ترنج";
      prefix = "TRN-";
    } else if (
      name.includes("تريكو") ||
      name.includes("كارديجان") ||
      name.includes("بلوفر")
    ) {
      categorySlug = "knitwear";
      categoryNameAr = "بوكليت";
      prefix = "BOK-";
    } else if (name.includes("تيشرت") || name.includes("شيرت")) {
      categorySlug = "tshirts";
      categoryNameAr = "تيشرت";
      prefix = "TSH-";
    } else if (name.includes("قميص")) {
      categorySlug = "shirts";
      categoryNameAr = "قميص";
      prefix = "SHT-";
    }

    const normalizedCode = rawCode.startsWith(prefix)
      ? rawCode
      : `${prefix}${rawCode}`;

    const suggestedSellingPrice = Math.max(
      50,
      Math.round((costPrice * 1.45) / 50) * 50
    );

    return {
      rawCode,
      normalizedCode,
      name,
      categorySlug,
      categoryNameAr,
      quantity,
      costPrice,
      total,
      suggestedSellingPrice,
      color: it.color || "ألوان مشكلة",
      size: it.size || "مشكل",
    };
  });

  const totalsObj = data.totals || {};
  const totalAmount =
    data.totalAmount ||
    totalsObj.subtotal ||
    totalsObj.net ||
    normalizedItems.reduce((acc: number, cur: any) => acc + cur.total, 0);

  const totalPieces =
    data.totalPieces ||
    totalsObj.items_count ||
    totalsObj.total_partial_qty ||
    normalizedItems.reduce((acc: number, cur: any) => acc + cur.quantity, 0);

  return {
    invoiceNumber,
    supplierName,
    invoiceDate,
    notes,
    totalAmount:
      typeof totalAmount === "string"
        ? parseFloat(totalAmount.replace(/,/g, ""))
        : totalAmount,
    totalPieces:
      typeof totalPieces === "string"
        ? parseInt(totalPieces.replace(/,/g, ""), 10)
        : totalPieces,
    items: normalizedItems,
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
        // Wait 300ms before trying next candidate
        await new Promise((r) => setTimeout(r, 300));
        continue;
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawText) {
        let parsed: any = null;
        try {
          parsed = JSON.parse(rawText);
        } catch {
          const cleaned = rawText
            .replace(/```json/gi, "")
            .replace(/```/gi, "")
            .trim();
          parsed = JSON.parse(cleaned);
        }
        if (parsed) {
          return normalizeExtractedData(parsed);
        }
      }
    } catch (e: any) {
      lastError = e.message;
      console.warn(`Attempt failed with ${model}:`, e);
      await new Promise((r) => setTimeout(r, 300));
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
        return NextResponse.json(
          { error: "لم يتم إرسال صورة الفاتورة" },
          { status: 400 }
        );
      }
      mimeType = file.type || "image/jpeg";
      const arrayBuffer = await file.arrayBuffer();
      base64Image = Buffer.from(arrayBuffer).toString("base64");
    } else {
      const body = await request.json();
      base64Image = body.imageBase64 || "";
      mimeType = body.mimeType || "image/jpeg";
      if (!base64Image) {
        return NextResponse.json(
          { error: "لم يتم العثور على بيانات الصورة" },
          { status: 400 }
        );
      }
      if (base64Image.includes("base64,")) {
        base64Image = base64Image.split("base64,")[1];
      }
    }

    // Call Gemini Vision AI
    const parsedData = await analyzeWithGemini(base64Image, mimeType);

    // Cross-check items with existing Database / Historical Prices (Price Radar)
    const items = parsedData.items || [];
    const auditedItems = [];

    // Fetch existing products to check for price history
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
                ? `⚠️ رادار الأسعار: الصنف ده اشتريته قبل كده بـ ${prevCost.toLocaleString(
                    "ar-EG"
                  )} ج.م (التاجر رافع السعر ${diff.toLocaleString("ar-EG")} ج في القطعة)!`
                : `✨ رادار الأسعار: الصنف ده نزل سعره عن المرة السابقة بمقدار ${Math.abs(
                    diff
                  ).toLocaleString("ar-EG")} ج.م (كان بـ ${prevCost.toLocaleString(
                    "ar-EG"
                  )} ج.م).`,
          };
        } else {
          priceRadar = {
            hasDiscrepancy: false,
            previousCost: prevCost,
            difference: 0,
            message: `✅ متطابق مع سعر التوريد السابق (${prevCost.toLocaleString(
              "ar-EG"
            )} ج.م).`,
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
