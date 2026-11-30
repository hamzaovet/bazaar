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

      // Parallel batch queries for instant sub-millisecond stock movement calculations
      const [
        allBranchStocks,
        allSoldLines,
        allReturnLines,
        allPurchaseLines,
        siblingVariants,
      ] = await Promise.all([
        prisma.branchStock.findMany({
          where: { variantId: { in: variantIds } },
          include: { branch: true },
        }),
        prisma.invoiceLine.findMany({
          where: {
            variantId: { in: variantIds },
            invoice: { status: { not: "CANCELLED" } },
          },
          select: { variantId: true, quantity: true },
        }),
        prisma.returnInvoiceLine.findMany({
          where: { variantId: { in: variantIds } },
          select: { variantId: true, quantity: true },
        }),
        prisma.purchaseInvoiceLine.findMany({
          where: { variantId: { in: variantIds } },
          select: { variantId: true, quantity: true },
        }),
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
        const matchingBranchStocks = allBranchStocks.filter(
          (bs) => bs.variantId === vId
        );
        const thisBranchStock = matchingBranchStocks.find(
          (bs) => bs.branchId === branchIdParam
        );
        const currentBranchStock = thisBranchStock?.quantity ?? 0;
        const alertLowQty = thisBranchStock?.alertLowQuantity ?? 2;

        const totalAllBranchesStock =
          matchingBranchStocks.reduce((sum, bs) => sum + (bs.quantity || 0), 0) +
          (line.variant?.stockCentral || 0);

        const totalSold = allSoldLines
          .filter((sl) => sl.variantId === vId)
          .reduce((sum, sl) => sum + (sl.quantity || 0), 0);

        const totalReturned = allReturnLines
          .filter((rl) => rl.variantId === vId)
          .reduce((sum, rl) => sum + (rl.quantity || 0), 0);

        const netSold = Math.max(0, totalSold - totalReturned);

        const totalPurchased = allPurchaseLines
          .filter((pl) => pl.variantId === vId)
          .reduce((sum, pl) => sum + (pl.quantity || 0), 0);

        // Canonical initial / supplied count:
        // What was the incoming / initial stock for this variant?
        const initialStock = Math.max(
          totalPurchased,
          totalAllBranchesStock + netSold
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

        // Stock status
        let stockStatus: "OUT_OF_STOCK" | "LOW_STOCK" | "AVAILABLE" = "AVAILABLE";
        if (currentBranchStock === 0) {
          stockStatus = "OUT_OF_STOCK";
        } else if (currentBranchStock <= alertLowQty) {
          stockStatus = "LOW_STOCK";
        }

        // Velocity indicator: % sold
        const soldPercentage =
          initialStock > 0
            ? Math.min(100, Math.round((netSold / initialStock) * 100))
            : 0;

        return {
          ...line,
          stockMovement: {
            initialStock, // كان فيه كام قطعة (الوارد / الرصيد الأصلي)
            totalSold: netSold, // اتباع كام قطعة حتى الآن
            totalReturned, // المرتجع إن وجد
            remainingBranchStock: currentBranchStock, // الباقي كام قطعة في هذا الفرع
            remainingTotalStock: totalAllBranchesStock, // الباقي في كل الفروع والمخزن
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
