import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface PriceTier {
  id: string;
  name: string;
  minCost: number;
  maxCost: number;
  avgCost: number;
  count: number;
  currentPrice: number;
  suggestedPrice: number;
  productIds: string[];
  sampleModels: { id: string; nameAr: string; sku: string | null; costPrice: number; basePrice: number }[];
}

function buildCategoryTiers(slug: string, products: any[]): PriceTier[] {
  if (!products || products.length === 0) return [];

  // 1. Jackets (4 distinct tiers based on wholesale invoices)
  if (slug.includes("jacket")) {
    const t1Prods = products.filter((p) => (p.costPrice || 0) <= 2000);
    const t2Prods = products.filter((p) => (p.costPrice || 0) > 2000 && (p.costPrice || 0) <= 3200);
    const t3Prods = products.filter((p) => (p.costPrice || 0) > 3200 && (p.costPrice || 0) <= 4500);
    const t4Prods = products.filter((p) => (p.costPrice || 0) > 4500);

    const makeTier = (id: string, name: string, prods: any[], defaultSuggested: number): PriceTier | null => {
      if (prods.length === 0) return null;
      const costs = prods.map((p) => p.costPrice || 0);
      const prices = prods.map((p) => p.basePrice || 0);
      const avgCost = Math.round(costs.reduce((s, c) => s + c, 0) / prods.length);
      const avgPrice = Math.round(prices.reduce((s, c) => s + c, 0) / prods.length);
      return {
        id,
        name,
        minCost: Math.min(...costs),
        maxCost: Math.max(...costs),
        avgCost,
        count: prods.length,
        currentPrice: avgPrice,
        suggestedPrice: Math.round(avgCost * 1.55 / 50) * 50 || defaultSuggested,
        productIds: prods.map((p) => p.id),
        sampleModels: prods.slice(0, 5).map((p) => ({
          id: p.id,
          nameAr: p.nameAr,
          sku: p.sku,
          costPrice: p.costPrice,
          basePrice: p.basePrice,
        })),
      };
    };

    return [
      makeTier("jkt_t1", "شريحة 1: كاجوال خفيف وبامب وميلتون", t1Prods, 2650),
      makeTier("jkt_t2", "شريحة 2: بريميوم ووتر بروف وجلد وتوم فورد", t2Prods, 3950),
      makeTier("jkt_t3", "شريحة 3: فاخر مستورد وكوليكشن VIP", t3Prods, 5850),
      makeTier("jkt_t4", "شريحة 4: كوليكشن النخبة والماستر (أعلى فئة)", t4Prods, 8500),
    ].filter(Boolean) as PriceTier[];
  }

  // 2. Pants (2 tiers: Casual/Jeans vs Classic/Soft)
  if (slug.includes("pant")) {
    const t1Prods = products.filter((p) => (p.costPrice || 0) <= 700);
    const t2Prods = products.filter((p) => (p.costPrice || 0) > 700);

    const makeTier = (id: string, name: string, prods: any[], defaultSuggested: number): PriceTier | null => {
      if (prods.length === 0) return null;
      const costs = prods.map((p) => p.costPrice || 0);
      const prices = prods.map((p) => p.basePrice || 0);
      const avgCost = Math.round(costs.reduce((s, c) => s + c, 0) / prods.length);
      const avgPrice = Math.round(prices.reduce((s, c) => s + c, 0) / prods.length);
      return {
        id,
        name,
        minCost: Math.min(...costs),
        maxCost: Math.max(...costs),
        avgCost,
        count: prods.length,
        currentPrice: avgPrice,
        suggestedPrice: Math.round(avgCost * 1.55 / 50) * 50 || defaultSuggested,
        productIds: prods.map((p) => p.id),
        sampleModels: prods.slice(0, 5).map((p) => ({
          id: p.id,
          nameAr: p.nameAr,
          sku: p.sku,
          costPrice: p.costPrice,
          basePrice: p.basePrice,
        })),
      };
    };

    return [
      makeTier("pnt_t1", "شريحة 1: جينز كاجوال وستريت", t1Prods, 850),
      makeTier("pnt_t2", "شريحة 2: كلاسيك وسوفت مستورد فاخر", t2Prods, 1450),
    ].filter(Boolean) as PriceTier[];
  }

  // 3. Tracksuits (2 tiers: Waterproof vs Heavy Brands)
  if (slug.includes("suit") || slug.includes("track")) {
    const t1Prods = products.filter((p) => (p.costPrice || 0) <= 2500);
    const t2Prods = products.filter((p) => (p.costPrice || 0) > 2500);

    const makeTier = (id: string, name: string, prods: any[], defaultSuggested: number): PriceTier | null => {
      if (prods.length === 0) return null;
      const costs = prods.map((p) => p.costPrice || 0);
      const prices = prods.map((p) => p.basePrice || 0);
      const avgCost = Math.round(costs.reduce((s, c) => s + c, 0) / prods.length);
      const avgPrice = Math.round(prices.reduce((s, c) => s + c, 0) / prods.length);
      return {
        id,
        name,
        minCost: Math.min(...costs),
        maxCost: Math.max(...costs),
        avgCost,
        count: prods.length,
        currentPrice: avgPrice,
        suggestedPrice: Math.round(avgCost * 1.5 / 50) * 50 || defaultSuggested,
        productIds: prods.map((p) => p.id),
        sampleModels: prods.slice(0, 5).map((p) => ({
          id: p.id,
          nameAr: p.nameAr,
          sku: p.sku,
          costPrice: p.costPrice,
          basePrice: p.basePrice,
        })),
      };
    };

    return [
      makeTier("trn_t1", "شريحة 1: ترينينج ووتر بروف شتوي كاجوال", t1Prods, 3250),
      makeTier("trn_t2", "شريحة 2: ترينينج ماركات وثقيل VIP", t2Prods, 4650),
    ].filter(Boolean) as PriceTier[];
  }

  // 4. Tricot / Boclet
  if (slug.includes("tricot") || slug.includes("bok") || slug.includes("knit")) {
    const t1Prods = products.filter((p) => (p.costPrice || 0) <= 1500);
    const t2Prods = products.filter((p) => (p.costPrice || 0) > 1500);

    const makeTier = (id: string, name: string, prods: any[], defaultSuggested: number): PriceTier | null => {
      if (prods.length === 0) return null;
      const costs = prods.map((p) => p.costPrice || 0);
      const prices = prods.map((p) => p.basePrice || 0);
      const avgCost = Math.round(costs.reduce((s, c) => s + c, 0) / prods.length);
      const avgPrice = Math.round(prices.reduce((s, c) => s + c, 0) / prods.length);
      return {
        id,
        name,
        minCost: Math.min(...costs),
        maxCost: Math.max(...costs),
        avgCost,
        count: prods.length,
        currentPrice: avgPrice,
        suggestedPrice: Math.round(avgCost * 1.5 / 50) * 50 || defaultSuggested,
        productIds: prods.map((p) => p.id),
        sampleModels: prods.slice(0, 5).map((p) => ({
          id: p.id,
          nameAr: p.nameAr,
          sku: p.sku,
          costPrice: p.costPrice,
          basePrice: p.basePrice,
        })),
      };
    };

    return [
      makeTier("bok_t1", "شريحة 1: تريكو تركي ناعم كاجوال", t1Prods, 2150),
      makeTier("bok_t2", "شريحة 2: صوف كشمير ومستورد فاخر", t2Prods, 2650),
    ].filter(Boolean) as PriceTier[];
  }

  // Default / Single Tier for Hoodies or other uniform categories
  const costs = products.map((p) => p.costPrice || 0);
  const prices = products.map((p) => p.basePrice || 0);
  const avgCost = Math.round(costs.reduce((s, c) => s + c, 0) / products.length);
  const avgPrice = Math.round(prices.reduce((s, c) => s + c, 0) / products.length);

  return [
    {
      id: `${slug}_t1`,
      name: "شريحة موحدة للتصنيف",
      minCost: Math.min(...costs),
      maxCost: Math.max(...costs),
      avgCost,
      count: products.length,
      currentPrice: avgPrice,
      suggestedPrice: Math.round(avgCost * 1.55 / 50) * 50 || avgPrice,
      productIds: products.map((p) => p.id),
      sampleModels: products.slice(0, 5).map((p) => ({
        id: p.id,
        nameAr: p.nameAr,
        sku: p.sku,
        costPrice: p.costPrice,
        basePrice: p.basePrice,
      })),
    },
  ];
}

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
        variants: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // Group products by category
    const categoryMap: Record<
      string,
      {
        categoryId: string;
        categoryName: string;
        slug: string;
        totalProducts: number;
        totalVariants: number;
        minCost: number;
        maxCost: number;
        avgCost: number;
        minPrice: number;
        maxPrice: number;
        products: any[];
      }
    > = {};

    for (const p of products) {
      const catId = p.categoryId || "uncategorized";
      const catName = p.category?.nameAr || "أصناف عامة";
      const catSlug = p.category?.slug || "general";

      if (!categoryMap[catId]) {
        categoryMap[catId] = {
          categoryId: catId,
          categoryName: catName,
          slug: catSlug,
          totalProducts: 0,
          totalVariants: 0,
          minCost: Infinity,
          maxCost: -Infinity,
          avgCost: 0,
          minPrice: Infinity,
          maxPrice: -Infinity,
          products: [],
        };
      }

      categoryMap[catId].totalProducts += 1;
      categoryMap[catId].totalVariants += p.variants.length;
      categoryMap[catId].products.push({
        id: p.id,
        nameAr: p.nameAr,
        sku: p.sku,
        costPrice: p.costPrice,
        basePrice: p.basePrice,
        variantsCount: p.variants.length,
      });

      if (p.costPrice < categoryMap[catId].minCost) categoryMap[catId].minCost = p.costPrice;
      if (p.costPrice > categoryMap[catId].maxCost) categoryMap[catId].maxCost = p.costPrice;
      if (p.basePrice < categoryMap[catId].minPrice) categoryMap[catId].minPrice = p.basePrice;
      if (p.basePrice > categoryMap[catId].maxPrice) categoryMap[catId].maxPrice = p.basePrice;
    }

    const categoriesSummary = Object.values(categoryMap).map((cat) => {
      const totalCost = cat.products.reduce((acc, p) => acc + (p.costPrice || 0), 0);
      const tiers = buildCategoryTiers(cat.slug, cat.products);
      return {
        ...cat,
        avgCost: cat.totalProducts > 0 ? Math.round(totalCost / cat.totalProducts) : 0,
        minCost: cat.minCost === Infinity ? 0 : cat.minCost,
        maxCost: cat.maxCost === -Infinity ? 0 : cat.maxCost,
        minPrice: cat.minPrice === Infinity ? 0 : cat.minPrice,
        maxPrice: cat.maxPrice === -Infinity ? 0 : cat.maxPrice,
        tiers,
      };
    });

    return NextResponse.json({ categoriesSummary });
  } catch (error) {
    console.error("Pricing Matrix GET error:", error);
    return NextResponse.json({ error: "فشل استرجاع مصفوفة التسعير" }, { status: 500 });
  }
}

// Bulk update selling price for a category, tier, or specific products
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { categoryId, tierId, tierName, newSellingPrice, minCostThreshold, maxCostThreshold, productIds } = body;

    const price = parseFloat(newSellingPrice);
    if (!price || price <= 0) {
      return NextResponse.json({ error: "يرجى إدخال سعر بيع صحيح أكبر من صفر" }, { status: 400 });
    }

    const where: any = {};
    if (Array.isArray(productIds) && productIds.length > 0) {
      where.id = { in: productIds };
    } else if (categoryId && categoryId !== "all") {
      where.categoryId = categoryId;
    }

    if (minCostThreshold !== undefined || maxCostThreshold !== undefined) {
      where.costPrice = {};
      if (minCostThreshold !== undefined) where.costPrice.gte = parseFloat(minCostThreshold);
      if (maxCostThreshold !== undefined) where.costPrice.lte = parseFloat(maxCostThreshold);
    }

    // Update Products basePrice
    const updatedProducts = await prisma.product.updateMany({
      where,
      data: { basePrice: price },
    });

    // Update ProductVariants priceOverride
    const targetProducts = await prisma.product.findMany({
      where,
      select: { id: true },
    });
    const targetProductIds = targetProducts.map((p) => p.id);

    const updatedVariants = await prisma.productVariant.updateMany({
      where: { productId: { in: targetProductIds } },
      data: { priceOverride: price },
    });

    // Create OwnerAlert
    const label = tierName ? `شريحة (${tierName})` : "القسم";
    await prisma.ownerAlert.create({
      data: {
        type: "PRICING_UPDATED",
        title: `🏷️ تم تسعير ${label} بسعر ${price.toLocaleString("ar-EG")} ج.م`,
        message: `قام محمد أشرف بتحديث سعر البيع الموحد لـ ${label} لعدد ${updatedProducts.count} موديل (${updatedVariants.count} باركود/مقاس) دفعة واحدة.`,
        data: JSON.stringify({ categoryId, tierId, tierName, newPrice: price, updatedCount: updatedProducts.count }),
      },
    });

    return NextResponse.json({
      success: true,
      message: `تم تحديث سعر البيع بنجاح إلى ${price.toLocaleString("ar-EG")} ج.م لـ ${updatedProducts.count} منتج!`,
      updatedProducts: updatedProducts.count,
      updatedVariants: updatedVariants.count,
    });
  } catch (error) {
    console.error("Pricing Matrix POST error:", error);
    return NextResponse.json({ error: "فشل تحديث أسعار البيع" }, { status: 500 });
  }
}
