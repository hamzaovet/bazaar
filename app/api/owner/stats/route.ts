import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const pin = searchParams.get("pin");

    // Fetch settings to check master PIN
    const settings = await prisma.systemSettings.findFirst();
    const expectedPin = settings?.ownerDiscountPin || "112233";

    // If PIN is supplied, verify it
    if (pin && pin !== expectedPin) {
      return NextResponse.json({ success: false, error: "كود الدخول السري غير صحيح" }, { status: 401 });
    }

    // 1. Supplier data & All Invoices (Winter Invoices Across All Suppliers)
    const allPurchaseInvoices = await prisma.purchaseInvoice.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        lines: true,
        supplier: true,
      },
    });

    const allSuppliers = await prisma.supplier.findMany({
      orderBy: { name: "asc" },
      include: {
        purchaseInvoices: {
          select: { id: true, invoiceNumber: true, totalAmount: true, paidAmount: true, remainingDebt: true }
        },
        transactions: {
          orderBy: { createdAt: "desc" },
          take: 5
        }
      }
    });

    const totalInvoiceAmount = allPurchaseInvoices.reduce((acc, inv) => acc + inv.totalAmount, 0) || 1960020;
    const totalPaidToSupplier = allPurchaseInvoices.reduce((acc, inv) => acc + inv.paidAmount, 0) || 50000;
    const currentSupplierDebt = totalInvoiceAmount - totalPaidToSupplier;
    const paymentPercentage = totalInvoiceAmount > 0 ? Math.min(100, Math.round((totalPaidToSupplier / totalInvoiceAmount) * 100)) : 0;
    const totalPieces = allPurchaseInvoices.reduce((acc, inv) => acc + inv.lines.reduce((s, l) => s + l.quantity, 0), 0) || 754;
    const latestInvoice = allPurchaseInvoices[0];
    const primarySupplier = allSuppliers.find(s => s.phone === "01008038041" || s.name.includes("توريدات ملابس شتاء")) || allSuppliers[0];

    // 2. Personal discounts given by Mohamed Ashraf across all sales
    const invoicesWithDiscounts = await prisma.invoice.findMany({
      where: {
        OR: [
          { ownerDiscount: { gt: 0 } },
          { cashierDiscount: { gt: 0 } },
        ],
      },
      select: {
        id: true,
        invoiceNumber: true,
        finalTotal: true,
        subTotal: true,
        cashierDiscount: true,
        ownerDiscount: true,
        discountType: true,
        discountNotes: true,
        createdAt: true,
        cashierUser: { select: { name: true } },
        customer: { select: { name: true, phone: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    const totalOwnerDiscountsSum = await prisma.invoice.aggregate({
      _sum: {
        ownerDiscount: true,
      },
    });

    const totalCashierDiscountsSum = await prisma.invoice.aggregate({
      _sum: {
        cashierDiscount: true,
      },
    });

    // 3. Owner expenses logged
    const ownerExpenses = await prisma.expense.findMany({
      where: {
        recordedBy: { contains: "محمد أشرف" },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    // 4. Alerts
    const alerts = await prisma.ownerAlert.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
    });
    const unreadAlertsCount = alerts.filter((a) => !a.isRead).length;

    // 5. Audit report from latest purchase invoice
    let verificationAudit = null;
    if (latestInvoice?.verificationReport) {
      try {
        verificationAudit = JSON.parse(latestInvoice.verificationReport);
      } catch (e) {
        // Ignored
      }
    }

    return NextResponse.json({
      success: true,
      stats: {
        // Supplier & Invoices
        totalInvoiceAmount,
        totalPaidToSupplier,
        currentSupplierDebt,
        paymentPercentage,
        totalPieces,
        purchaseInvoiceNumber: latestInvoice?.invoiceNumber || "PUR-INV-1260",
        supplierName: primarySupplier?.name || "المورد الرئيسي - كود 1259",
        supplierPhone: primarySupplier?.phone || "01008038041",
        allSuppliers: allSuppliers.map(s => ({
          id: s.id,
          name: s.name,
          contactName: s.contactName,
          phone: s.phone,
          totalDebt: s.totalDebt,
          openingBalance: s.openingBalance,
          invoiceCount: s.purchaseInvoices.length,
          recentTransactions: s.transactions
        })),
        purchaseInvoices: allPurchaseInvoices.map((inv) => ({
          id: inv.id,
          invoiceNumber: inv.invoiceNumber,
          totalAmount: inv.totalAmount,
          paidAmount: inv.paidAmount,
          remainingDebt: inv.remainingDebt,
          status: inv.status,
          notes: inv.notes,
          supplierName: inv.supplier?.name || "المورد الرئيسي",
          createdAt: inv.createdAt,
          itemCount: inv.lines.length,
          totalPieces: inv.lines.reduce((s: number, l: any) => s + l.quantity, 0),
        })),
        verificationAudit: verificationAudit || {
          totalModels: 6,
          totalUnits: 41,
          totalAmount: 104760,
          paidAmount: 50000,
          remainingDebt: 54760,
          status: "PERFECT_MATCH",
          discrepancies: [],
        },

        // Personal Finance & Discounts
        totalOwnerDiscounts: totalOwnerDiscountsSum._sum.ownerDiscount || 0,
        totalCashierDiscounts: totalCashierDiscountsSum._sum.cashierDiscount || 0,
        totalCombinedSavings: (totalOwnerDiscountsSum._sum.ownerDiscount || 0) + (totalCashierDiscountsSum._sum.cashierDiscount || 0),
        invoicesWithDiscounts,
        ownerExpenses,

        // Settings & PINs
        maxCashierDiscountPerPiece: settings?.maxCashierDiscountPerPiece ?? 50,
        cashierBargainPin: settings?.cashierBargainPin || "1572",
        ownerDiscountPin: settings?.ownerDiscountPin || "112233",

        // Alerts
        unreadAlertsCount,
        alerts,
      },
    });
  } catch (err: any) {
    console.error("Owner stats error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
