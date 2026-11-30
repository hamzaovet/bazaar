import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get("branchId");
    const shiftId = searchParams.get("shiftId");
    const id = searchParams.get("id");
    const invoiceNumber = searchParams.get("invoiceNumber");

    if (id || invoiceNumber) {
      const invoice = await prisma.invoice.findFirst({
        where: id ? { id } : { invoiceNumber: invoiceNumber! },
        include: {
          lines: {
            include: {
              variant: {
                include: { product: true },
              },
            },
          },
          branch: true,
          cashierUser: true,
          customer: true,
          returns: {
            include: {
              lines: true,
            },
          },
        },
      });

      if (!invoice) {
        return NextResponse.json({ invoice: null });
      }

      const branchIdParam = invoice.branchId;
      const variantIds = Array.from(
        new Set(invoice.lines.map((l) => l.variantId).filter(Boolean))
      );
      const productIds = Array.from(
        new Set(
          invoice.lines
            .map((l) => l.variant?.productId)
            .filter((p): p is string => Boolean(p))
        )
      );

      // Parallel batch queries STRICTLY scoped to this invoice's branch (100% Branch Isolation)
      const [
        branchStocks,
        branchSoldLines,
        branchReturnLines,
        branchPurchaseLines,
        siblingVariants,
      ] = await Promise.all([
        // 1. Current stock in this branch only
        prisma.branchStock.findMany({
          where: {
            variantId: { in: variantIds },
            branchId: branchIdParam,
          },
        }),
        // 2. Sales in this branch only
        prisma.invoiceLine.findMany({
          where: {
            variantId: { in: variantIds },
            invoice: {
              branchId: branchIdParam,
              status: { not: "CANCELLED" },
            },
          },
          select: { variantId: true, quantity: true },
        }),
        // 3. Returns in this branch only
        prisma.returnInvoiceLine.findMany({
          where: {
            variantId: { in: variantIds },
            returnInvoice: {
              branchId: branchIdParam,
            },
          },
          select: { variantId: true, quantity: true },
        }),
        // 4. Purchases allocated to this branch only
        prisma.purchaseInvoiceLine.findMany({
          where: {
            variantId: { in: variantIds },
            purchaseInvoice: {
              branchId: branchIdParam,
            },
          },
          select: { variantId: true, quantity: true },
        }),
        // 5. Sibling sizes in this branch only
        productIds.length > 0
          ? prisma.productVariant.findMany({
              where: { productId: { in: productIds } },
              include: {
                branchStocks: {
                  where: { branchId: branchIdParam },
                },
              },
              orderBy: { size: "asc" },
            })
          : Promise.resolve([]),
      ]);

      const enrichedLines = invoice.lines.map((line) => {
        const vId = line.variantId;
        const bStock = branchStocks.find((bs) => bs.variantId === vId);
        const currentBranchStock = bStock?.quantity ?? 0;
        const alertLowQty = bStock?.alertLowQuantity ?? 2;

        // Sales from this branch only
        const soldInBranch = branchSoldLines
          .filter((sl) => sl.variantId === vId)
          .reduce((sum, sl) => sum + (sl.quantity || 0), 0);

        // Returns in this branch only
        const returnedInBranch = branchReturnLines
          .filter((rl) => rl.variantId === vId)
          .reduce((sum, rl) => sum + (rl.quantity || 0), 0);

        const netSoldInBranch = Math.max(0, soldInBranch - returnedInBranch);

        // Purchases allocated to this branch
        const purchasedForBranch = branchPurchaseLines
          .filter((pl) => pl.variantId === vId)
          .reduce((sum, pl) => sum + (pl.quantity || 0), 0);

        // Branch Initial Stock (وارد الفرع):
        // Exactly what entered this specific branch: current stock + net sold in this branch
        const initialBranchStock = Math.max(
          purchasedForBranch,
          currentBranchStock + netSoldInBranch
        );

        // Sibling sizes for the same product & color in this branch
        const prodId = line.variant?.productId;
        const color = line.variant?.color;
        const siblings = siblingVariants
          .filter(
            (sv) => sv.productId === prodId && (!color || sv.color === color)
          )
          .map((sv) => ({
            id: sv.id,
            size: sv.size,
            barcode: sv.barcode,
            quantity: sv.branchStocks[0]?.quantity ?? 0,
            isCurrent: sv.id === vId,
          }));

        // Cost & Margin calculations for Mohamed Ashraf VIP radar
        const effectiveCost =
          line.costPrice > 0
            ? line.costPrice
            : line.variant?.costPriceOverride && line.variant.costPriceOverride > 0
            ? line.variant.costPriceOverride
            : line.variant?.product?.costPrice || 0;

        const profitPerPiece = Math.max(0, line.unitPrice - effectiveCost);
        const profitMarginPercent =
          line.unitPrice > 0
            ? Math.round((profitPerPiece / line.unitPrice) * 100)
            : 0;

        // Stock status in this branch
        let stockStatus: "OUT_OF_STOCK" | "LOW_STOCK" | "AVAILABLE" = "AVAILABLE";
        if (currentBranchStock === 0) {
          stockStatus = "OUT_OF_STOCK";
        } else if (currentBranchStock <= alertLowQty) {
          stockStatus = "LOW_STOCK";
        }

        // Percentage sold of this branch's stock
        const soldPercentage =
          initialBranchStock > 0
            ? Math.min(
                100,
                Math.round((netSoldInBranch / initialBranchStock) * 100)
              )
            : 0;

        return {
          ...line,
          stockMovement: {
            branchName: invoice.branch?.name || "الفرع",
            initialStock: initialBranchStock, // وارد هذا الفرع (رصيد الفرع الأصلي)
            totalSold: netSoldInBranch, // مبيعات هذا الفرع
            totalReturned: returnedInBranch, // مرتجعات هذا الفرع
            remainingBranchStock: currentBranchStock, // المتبقي بهذا الفرع حالياً
            stockStatus,
            alertLowQty,
            soldPercentage,
            siblingSizes: siblings,
            financials: {
              costPrice: effectiveCost,
              sellingPrice: line.unitPrice,
              profitPerPiece,
              totalProfit: profitPerPiece * line.quantity,
              profitMarginPercent,
            },
          },
        };
      });

      return NextResponse.json({
        invoice: {
          ...invoice,
          lines: enrichedLines,
          user: invoice.cashierUser,
          subtotal: invoice.subTotal,
          netTotal: invoice.finalTotal,
        },
      });
    }

    const where: Record<string, unknown> = {};
    if (branchId) where.branchId = branchId;
    if (shiftId) where.shiftId = shiftId;

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        lines: {
          include: {
            variant: {
              include: { product: true },
            },
          },
        },
        branch: true,
        cashierUser: true,
        customer: true,
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    const mapped = invoices.map((inv) => ({
      ...inv,
      user: inv.cashierUser,
      subtotal: inv.subTotal,
      netTotal: inv.finalTotal,
    }));

    return NextResponse.json({ invoices: mapped });
  } catch (error) {
    console.error("Invoices GET error:", error);
    return NextResponse.json({ error: "فشل استرجاع الفواتير" }, { status: 500 });
  }
}
