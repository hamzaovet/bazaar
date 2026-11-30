import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendWebPushNotification } from "@/lib/push";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get("branchId");
    const userId = searchParams.get("userId");
    const status = searchParams.get("status") || "OPEN";

    const where: Record<string, unknown> = {};
    if (branchId) where.branchId = branchId;
    if (userId) where.openedById = userId;
    if (status !== "ALL") where.status = status;

    const shift = await prisma.shift.findFirst({
      where,
      orderBy: { startTime: "desc" },
      include: {
        openedByUser: true,
        branch: true,
        invoices: {
          take: 10,
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return NextResponse.json({
      shift: shift
        ? {
            ...shift,
            user: shift.openedByUser,
            startCash: shift.openingCash,
          }
        : null,
    });
  } catch (error) {
    console.error("Shift GET error:", error);
    return NextResponse.json({ error: "فشل استرجاع بيانات الوردية" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, shiftId, branchId, userId, startCash, actualCash, notes } = body;

    if (action === "OPEN") {
      // Check if user already has an open shift
      const existing = await prisma.shift.findFirst({
        where: { openedById: userId, status: "OPEN" },
      });
      if (existing) {
        return NextResponse.json({
          shift: {
            ...existing,
            startCash: existing.openingCash,
          },
          message: "يوجد وردية مفتوحة بالفعل",
        });
      }

      const shiftNumber = `SHF-${Date.now().toString().slice(-6)}`;
      const newShift = await prisma.shift.create({
        data: {
          shiftNumber,
          branchId,
          openedById: userId,
          status: "OPEN",
          openingCash: parseFloat(startCash) || 0,
          expectedCash: parseFloat(startCash) || 0,
        },
        include: { openedByUser: true, branch: true },
      });

      return NextResponse.json({
        success: true,
        shift: {
          ...newShift,
          user: newShift.openedByUser,
          startCash: newShift.openingCash,
        },
      });
    }

    if (action === "CLOSE" && shiftId) {
      const shift = await prisma.shift.findUnique({
        where: { id: shiftId },
        include: {
          openedByUser: true,
          branch: true,
          invoices: {
            include: {
              lines: true,
              cashierUser: true,
            },
          },
        },
      });

      if (!shift) {
        return NextResponse.json({ error: "الوردية غير موجودة" }, { status: 404 });
      }

      // Query all invoices for this branch during the shift duration
      const branchInvoices = await prisma.invoice.findMany({
        where: {
          branchId: shift.branchId,
          createdAt: { gte: shift.startTime },
          OR: [
            { shiftId: shift.id },
            { shiftId: null, cashierId: userId },
          ],
        },
        include: {
          lines: true,
          cashierUser: true,
        },
      });

      let totalSales = 0;
      let cashSales = 0;
      let visaSales = 0;
      let instapaySales = 0;
      let vodafoneSales = 0;
      let totalDiscounts = 0;
      let totalPieces = 0;
      const invoicesCount = branchInvoices.length;

      for (const inv of branchInvoices) {
        totalSales += inv.finalTotal;
        totalDiscounts += inv.discountAmount || 0;
        const pMethod = (inv.paymentMethod || "cash").toLowerCase();
        if (pMethod === "cash") cashSales += inv.finalTotal;
        else if (pMethod === "visa") visaSales += inv.finalTotal;
        else if (pMethod === "instapay") instapaySales += inv.finalTotal;
        else if (pMethod === "vodafone_cash") vodafoneSales += inv.finalTotal;
        else {
          cashSales += inv.finalTotal;
        }

        if (inv.lines) {
          for (const it of inv.lines) {
            totalPieces += it.quantity || 1;
          }
        }
      }

      // Fallback to shift counter if invoices array is empty
      totalSales = Math.max(totalSales, shift.totalSales);
      cashSales = Math.max(cashSales, shift.cashSales);
      visaSales = Math.max(visaSales, shift.visaSales);
      instapaySales = Math.max(instapaySales, shift.instapaySales);
      vodafoneSales = Math.max(vodafoneSales, shift.vodafoneSales);

      const actCash = parseFloat(actualCash) || 0;
      const expectedCash = shift.openingCash + cashSales - (shift.expensesAmount || 0);
      const cashDifference = actCash - expectedCash;

      let diffStatus = "EXACT";
      let diffText = "مطابق تماماً (0 ج.م)";
      if (cashDifference < 0) {
        diffStatus = "SHORTAGE";
        diffText = `عجز بمبلغ ${Math.abs(cashDifference).toLocaleString("ar-EG")} ج.م`;
      } else if (cashDifference > 0) {
        diffStatus = "SURPLUS";
        diffText = `فائض بمبلغ ${cashDifference.toLocaleString("ar-EG")} ج.م`;
      }

      const closed = await prisma.shift.update({
        where: { id: shiftId },
        data: {
          status: "CLOSED",
          endTime: new Date(),
          closedById: userId,
          totalSales,
          cashSales,
          visaSales,
          instapaySales,
          vodafoneSales,
          expectedCash,
          actualCash: actCash,
          cashDifference,
          notes: notes || shift.notes,
        },
        include: {
          openedByUser: true,
          closedByUser: true,
          branch: true,
        },
      });

      const branchName = closed.branch?.name || shift.branch?.name || "فرع عباس العقاد الرئيسي";
      const cashierName = closed.closedByUser?.name || closed.openedByUser?.name || "الكاشير المناوب";

      const zReportData = {
        shiftNumber: shift.shiftNumber,
        branchName,
        cashierName,
        startTime: shift.startTime,
        endTime: closed.endTime,
        totalSales,
        cashSales,
        visaSales,
        instapaySales,
        vodafoneSales,
        totalDiscounts,
        invoicesCount,
        totalPieces,
        openingCash: shift.openingCash,
        expectedCash,
        actualCash: actCash,
        cashDifference,
        diffStatus,
        diffText,
        notes: notes || shift.notes || null,
      };

      // 1. Create Detailed Owner Alert for Mohamed Ashraf
      await prisma.ownerAlert.create({
        data: {
          type: "SHIFT_CLOSED",
          title: `🔒 تقفيل وردية وتصفية اليوم — ${branchName} (${totalSales.toLocaleString("ar-EG")} ج.م)`,
          message: `أغلق الكاشير ${cashierName} وردية ${branchName} بنجاح.\n` +
            `• إجمالي المبيعات: ${totalSales.toLocaleString("ar-EG")} ج.م (${invoicesCount} فاتورة — ${totalPieces} قطعة)\n` +
            `• تفصيلة المدفوعات: كاش ${cashSales.toLocaleString("ar-EG")} ج | فيزا ${visaSales.toLocaleString("ar-EG")} ج | إنستاباي ${instapaySales.toLocaleString("ar-EG")} ج\n` +
            `• عهدة الدرج: الافتتاحية ${shift.openingCash.toLocaleString("ar-EG")} ج | المتوقع ${expectedCash.toLocaleString("ar-EG")} ج | الفعلي ${actCash.toLocaleString("ar-EG")} ج\n` +
            `• النتيجة المالية للدرج: ${diffText}\n` +
            (notes ? `• ملاحظات الكاشير: ${notes}` : ""),
          data: JSON.stringify(zReportData),
        },
      }).catch((e) => console.error("Shift alert error:", e));

      // 2. Send Instant Push Notification to Mohamed Ashraf Phone (Rings even when phone is locked!)
      sendWebPushNotification({
        title: `🔒 تقرير إقفال ${branchName}: ${totalSales.toLocaleString("ar-EG")} ج.م`,
        body: `الدرج: ${actCash.toLocaleString("ar-EG")} ج (${diffText}) - كاش: ${cashSales} | فيزا: ${visaSales} | إنستاباي: ${instapaySales}`,
        role: "owner",
        url: "/ashraf",
      }).catch(() => {});

      return NextResponse.json({
        success: true,
        shift: {
          ...closed,
          startCash: closed.openingCash,
        },
        zReport: zReportData,
      });
    }

    return NextResponse.json({ error: "إجراء غير صالح" }, { status: 400 });
  } catch (error) {
    console.error("Shift POST error:", error);
    return NextResponse.json({ error: "فشل معالجة الوردية" }, { status: 500 });
  }
}
