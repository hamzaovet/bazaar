import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      branchId,
      supplierId,
      newSupplier,
      invoiceNumber: customInvNum,
      supplierInvoiceRef,
      totalAmount,
      paidAmount = 0,
      notes,
      items,
    } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "لم يتم العثور على أي أصناف لتوريدها" }, { status: 400 });
    }

    // 1. Resolve Branch (Default to first active branch e.g. Abbas El Akkad if not set)
    let targetBranchId = branchId;
    if (!targetBranchId) {
      const firstBranch = await prisma.branch.findFirst({ orderBy: { createdAt: "asc" } });
      targetBranchId = firstBranch?.id;
    }

    if (!targetBranchId) {
      return NextResponse.json({ error: "يرجى تحديد الفرع الموجه إليه الأصناف" }, { status: 400 });
    }

    const branch = await prisma.branch.findUnique({ where: { id: targetBranchId } });

    // 2. Resolve Supplier (Existing or New)
    let targetSupplierId = supplierId;

    if (newSupplier && newSupplier.name) {
      const createdSupplier = await prisma.supplier.create({
        data: {
          name: newSupplier.name.trim(),
          contactName: newSupplier.contactName?.trim() || newSupplier.name.trim(),
          phone: newSupplier.phone?.trim() || null,
          address: newSupplier.address?.trim() || null,
          openingBalance: parseFloat(newSupplier.openingBalance) || 0,
          totalDebt: parseFloat(newSupplier.openingBalance) || 0,
          notes: newSupplier.notes?.trim() || "تمت إضافة المورد عبر ماسح الذكاء الاصطناعي لفواتير الشراء",
        },
      });
      targetSupplierId = createdSupplier.id;
    }

    if (!targetSupplierId) {
      // Fallback to Primary Supplier
      const defaultSup = await prisma.supplier.findFirst({
        where: { OR: [{ phone: "01008038041" }, { name: { contains: "المورد الرئيسي" } }] },
      });
      targetSupplierId = defaultSup?.id;
    }

    if (!targetSupplierId) {
      const anySup = await prisma.supplier.findFirst();
      targetSupplierId = anySup?.id;
    }

    if (!targetSupplierId) {
      return NextResponse.json({ error: "يرجى تحديد أو إضافة المورد أولاً" }, { status: 400 });
    }

    const supplier = await prisma.supplier.findUnique({ where: { id: targetSupplierId } });

    // 3. Resolve Categories
    const allCategories = await prisma.category.findMany();
    const catMap = new Map();
    allCategories.forEach((c) => {
      catMap.set(c.slug.toLowerCase(), c.id);
      catMap.set(c.nameAr, c.id);
    });
    const defaultCatId = allCategories[0]?.id;

    // 4. Calculate Totals & Generate Invoice Number
    const totalCost = parseFloat(totalAmount) || items.reduce((s: number, it: any) => s + (parseFloat(it.costPrice) || 0) * (parseInt(it.quantity, 10) || 1), 0);
    const paid = parseFloat(paidAmount) || 0;
    const remaining = Math.max(0, totalCost - paid);
    const invNumber = customInvNum?.trim() || `PUR-AI-${Date.now().toString().slice(-8)}`;

    // Create PurchaseInvoice
    const verificationReport = JSON.stringify({
      status: "AI_AUDITED_AND_APPROVED",
      auditedAt: new Date().toISOString(),
      modelsCount: items.length,
      totalUnits: items.reduce((s: number, it: any) => s + (parseInt(it.quantity, 10) || 1), 0),
      totalCost,
      currency: "EGP",
      branchName: branch?.name || "فرع عباس العقاد الرئيسي",
      supplierName: supplier?.name,
      notes: notes || "تمت مراجعة واعتماد الفاتورة عبر الماسح الذكي لمحمد أشرف",
    });

    const purchaseInvoice = await prisma.purchaseInvoice.create({
      data: {
        invoiceNumber: invNumber,
        supplierId: targetSupplierId,
        branchId: targetBranchId,
        type: "PURCHASE",
        totalAmount: totalCost,
        paidAmount: paid,
        remainingDebt: remaining,
        status: "COMPLETED",
        verificationStatus: "VERIFIED_AI",
        verificationReport,
        supplierInvoiceRef: supplierInvoiceRef || null,
        notes: notes || `فاتورة توريد بالذكاء الاصطناعي - ${branch?.name || ""}`,
      },
    });

    let barcodeSeq = 960000 + Math.floor(Math.random() * 10000);
    let totalPiecesCount = 0;

    // 5. Seed / Update Products, Variants, Stocks, and PurchaseInvoiceLines
    for (const item of items) {
      const code = (item.code || item.normalizedCode || item.rawCode || `ITEM-${Date.now()}`).trim();
      const sku = `BAZ-${code}`;
      const qty = parseInt(item.quantity, 10) || 1;
      const cost = parseFloat(item.costPrice) || 0;
      const sell = parseFloat(item.sellingPrice) || Math.round(cost * 1.45 / 50) * 50;
      const lineTotal = qty * cost;
      totalPiecesCount += qty;

      // Find Category ID
      let categoryId = defaultCatId;
      if (item.categorySlug && catMap.has(item.categorySlug.toLowerCase())) {
        categoryId = catMap.get(item.categorySlug.toLowerCase());
      }

      // Upsert Product
      let product = await prisma.product.findFirst({
        where: { sku },
      });

      if (product) {
        product = await prisma.product.update({
          where: { id: product.id },
          data: {
            nameAr: item.name || product.nameAr,
            costPrice: cost,
            basePrice: sell,
            categoryId: categoryId || product.categoryId,
            isActive: true,
          },
        });
      } else {
        const prodId = `prod_${code.toLowerCase().replace(/[^a-z0-9]/g, "_")}_${Date.now().toString().slice(-4)}`;
        product = await prisma.product.create({
          data: {
            id: prodId,
            nameAr: item.name || `موديل كاجوال راقي (${code})`,
            sku,
            description: `صنف توريد جديد كود ${code} - تم إدراجه عبر ماسح الذكاء الاصطناعي`,
            costPrice: cost,
            basePrice: sell,
            material: item.material || "خامة مستوردة عالية الجودة",
            categoryId,
            isActive: true,
          },
        });
      }

      // Upsert Variant
      barcodeSeq++;
      const barcode = `622${barcodeSeq}`;
      const color = item.color?.trim() || "ألوان مشكلة";
      const size = item.size?.trim() || "مشكل";

      let variant = await prisma.productVariant.findFirst({
        where: { productId: product.id, color, size },
      });

      if (!variant) {
        variant = await prisma.productVariant.findFirst({
          where: { productId: product.id },
        });
      }

      if (variant) {
        variant = await prisma.productVariant.update({
          where: { id: variant.id },
          data: {
            costPriceOverride: cost,
            priceOverride: sell,
            stockCentral: { increment: qty },
          },
        });
      } else {
        const varId = `var_${code.toLowerCase().replace(/[^a-z0-9]/g, "_")}_${Date.now().toString().slice(-4)}`;
        variant = await prisma.productVariant.create({
          data: {
            id: varId,
            productId: product.id,
            color,
            size,
            barcode,
            sku: `${sku}-STD`,
            costPriceOverride: cost,
            priceOverride: sell,
            stockCentral: qty,
          },
        });
      }

      // Upsert Branch Stock
      await prisma.branchStock.upsert({
        where: {
          variantId_branchId: {
            variantId: variant.id,
            branchId: targetBranchId,
          },
        },
        update: {
          quantity: { increment: qty },
        },
        create: {
          variantId: variant.id,
          branchId: targetBranchId,
          quantity: qty,
          alertLowQuantity: 2,
        },
      });

      // Create Purchase Invoice Line
      await prisma.purchaseInvoiceLine.create({
        data: {
          purchaseInvoiceId: purchaseInvoice.id,
          variantId: variant.id,
          quantity: qty,
          costPrice: cost,
          total: lineTotal,
        },
      });
    }

    // 6. Update Supplier Debt & Ledger
    await prisma.supplier.update({
      where: { id: targetSupplierId },
      data: {
        totalDebt: { increment: remaining },
        updatedAt: new Date(),
      },
    });

    // Record Supplier Transactions
    await prisma.supplierTransaction.create({
      data: {
        supplierId: targetSupplierId,
        type: "PURCHASE",
        amount: totalCost,
        referenceNumber: invNumber,
        notes: `فاتورة توريد مشتريات بالذكاء الاصطناعي (${items.length} موديلات - ${totalPiecesCount} قطعة)`,
      },
    });

    if (paid > 0) {
      await prisma.supplierTransaction.create({
        data: {
          supplierId: targetSupplierId,
          type: "PAYMENT",
          amount: paid,
          referenceNumber: `PAY-${invNumber}`,
          paymentMethod: "CASH",
          notes: `دفعة نقدية مسددة على فاتورة التوريد (${invNumber})`,
        },
      });
    }

    // 7. Log Owner Alert in Vault
    const alertId = `alt_ai_inv_${Date.now()}`;
    await prisma.ownerAlert.create({
      data: {
        id: alertId,
        title: `🤖 تم اعتماد وتوريد فاتورة شراء جديدة بالذكاء الاصطناعي #${invNumber}`,
        message: `قام م/ محمد أشرف باعتماد فاتورة توريد جديدة لـ (${branch?.name || "فرع عباس العقاد"}) بإجمالي ${totalPiecesCount} قطعة ومبلغ ${totalCost.toLocaleString("ar-EG")} ج.م من المورد (${supplier?.name}). تم إدراج الأصناف وتحديث الأرصدة والأسعار فورياً.`,
        type: "PURCHASE_VERIFICATION",
        data: JSON.stringify({
          invoiceNumber: invNumber,
          branchName: branch?.name,
          supplierName: supplier?.name,
          itemsCount: items.length,
          totalPieces: totalPiecesCount,
          totalAmount: totalCost,
          paidAmount: paid,
          remainingDebt: remaining,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      invoice: {
        id: purchaseInvoice.id,
        invoiceNumber: invNumber,
        totalAmount: totalCost,
        paidAmount: paid,
        remainingDebt: remaining,
        itemsCount: items.length,
        totalPieces: totalPiecesCount,
        branchName: branch?.name,
        supplierName: supplier?.name,
      },
    });
  } catch (error: any) {
    console.error("AI Purchase Import Error:", error);
    return NextResponse.json(
      { error: error.message || "فشل توريد وحفظ الفاتورة في قاعدة البيانات" },
      { status: 500 }
    );
  }
}
