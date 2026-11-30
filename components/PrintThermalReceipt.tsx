"use client";

import React, { useState } from "react";
import { Printer, X, Sliders, Check, RotateCcw, Eye, FileText, Download, Share2, MessageCircle } from "lucide-react";
import { generateReceiptImageBlob } from "@/lib/receiptImageGenerator";

interface ReceiptProps {
  invoice: any;
  onClose?: () => void;
}

export default function PrintThermalReceipt({ invoice, onClose }: ReceiptProps) {
  // Standard Thermal Receipt width: 80mm Continuous (72mm actual printable area)
  const [paperWidth, setPaperWidth] = useState<"80mm" | "58mm">("80mm");

  // Dynamic Toggles & Editable Customizations
  const [showStoreHeader, setShowStoreHeader] = useState<boolean>(true);
  const [showBranchInfo, setShowBranchInfo] = useState<boolean>(true);
  const [showCashier, setShowCashier] = useState<boolean>(true);
  const [showCustomer, setShowCustomer] = useState<boolean>(true);
  const [showPoints, setShowPoints] = useState<boolean>(true);
  const [showPolicy, setShowPolicy] = useState<boolean>(true);
  const [customFooter, setCustomFooter] = useState<string>(
    "سياسة الاستبدال والاسترجاع: 14 يوماً بأصل الفاتورة والتيكت بحالته الأصلية"
  );
  const [isGeneratingImage, setIsGeneratingImage] = useState<boolean>(false);
  const [shareNotice, setShareNotice] = useState<string>("");
  const [targetPhone, setTargetPhone] = useState<string>(
    invoice.customer?.phone || invoice.customerPhone || ""
  );

  const handleDownloadImage = async () => {
    try {
      setIsGeneratingImage(true);
      const { blob } = await generateReceiptImageBlob(invoice, customFooter);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `bazaar_invoice_${invoice.invoiceNumber || "order"}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert("حدث خطأ أثناء إنشاء صورة الفاتورة");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleSendWhatsAppImage = async () => {
    try {
      setIsGeneratingImage(true);
      setShareNotice("");
      const { blob } = await generateReceiptImageBlob(invoice, customFooter);
      const fileName = `bazaar_invoice_${invoice.invoiceNumber || "order"}.png`;
      const imageFile = new File([blob], fileName, { type: "image/png" });

      const totalVal = invoice.finalTotal ?? invoice.netTotal ?? invoice.subTotal ?? 0;

      // 1. Mobile Native File Share: Opens WhatsApp with the REAL image file attached
      if (typeof navigator !== "undefined" && navigator.canShare && navigator.canShare({ files: [imageFile] })) {
        try {
          await navigator.share({
            files: [imageFile],
            title: `فاتورة مشتريات بازار كاجوال وير VIP (${invoice.invoiceNumber})`,
            text: `فاتورة مشتريات بازار كاجوال وير (${invoice.invoiceNumber}) - فرع عباس العقاد 👑`,
          });
          setIsGeneratingImage(false);
          return;
        } catch (shareErr: any) {
          if (shareErr.name === "AbortError") {
            setIsGeneratingImage(false);
            return;
          }
          console.warn("Share API error, fallback to hosted upload:", shareErr);
        }
      }

      // Check phone or ask user
      let phone = (targetPhone || "").trim().replace(/\D/g, "");
      if (!phone) {
        const entered = prompt("يرجى إدخال رقم هاتف العميل لإرسال الفاتورة عبر واتساب:", "010");
        if (!entered) {
          setIsGeneratingImage(false);
          return;
        }
        phone = entered.trim().replace(/\D/g, "");
      }

      if (phone.startsWith("0")) {
        phone = "2" + phone;
      }

      // 2. Upload to ImgBB to get a live image preview card in WhatsApp
      let hostedImageUrl = "";
      try {
        const uploadForm = new FormData();
        uploadForm.append("image", imageFile);
        const uploadRes = await fetch("/api/upload", { method: "POST", body: uploadForm });
        const uploadData = await uploadRes.json();
        if (uploadData.success && uploadData.url) {
          hostedImageUrl = uploadData.url;
        }
      } catch (upErr) {
        console.warn("Hosted upload error:", upErr);
      }

      // 3. Auto-download PNG image for cashier
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // 4. Copy image to Clipboard for instant Desktop WhatsApp Web Paste (Ctrl+V)
      try {
        if (navigator.clipboard && (window as any).ClipboardItem) {
          await navigator.clipboard.write([
            new (window as any).ClipboardItem({ "image/png": blob }),
          ]);
        }
      } catch (clipErr) {}

      // 5. Construct rich WhatsApp message with live image preview link
      const imageLinkSection = hostedImageUrl
        ? `📸 رابط صورة الفاتورة الرسمية (اضغط للمعاينة والحفظ مباشرة):\n${hostedImageUrl}\n\n`
        : `📸 تم تنزيل صورة الفاتورة الرسمية وحفظها (اضغط لصق Ctrl+V داخل الشات لإرسال الصورة مباشرة).\n\n`;

      const text = encodeURIComponent(
        `أهلاً بك في بازار كاجوال وير (BAZAAR VIP) 🛍️👑\n` +
        `تم إصدار فاتورة مشترياتك رقم: (${invoice.invoiceNumber})\n` +
        `بإجمالي صافي: ${Number(totalVal).toLocaleString("ar-EG")} ج.م.\n\n` +
        imageLinkSection +
        `🏷️ سياسة الاستبدال والاسترجاع: 14 يوماً بأصل الفاتورة والتيكت بحالته الأصلية.\n` +
        `سعدنا جداً بزيارتكم في فرع عباس العقاد!`
      );

      setShareNotice("تم نسخ صورة الفاتورة لحافظة جهازك وتنزيلها! اضغط Ctrl + V (لصق) داخل محادثة واتساب لإرسال الصورة فوراً 📸");

      const waUrl = phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
      window.open(waUrl, "_blank");
    } catch (e) {
      console.error(e);
      alert("حدث خطأ أثناء معالجة صورة الفاتورة لواتساب");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const branch = invoice.branch || {};
  const customer = invoice.customer || {};
  const lines = invoice.lines || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 overflow-y-auto">
      {/* ── Dynamic Embedded Print CSS for Continuous 80mm / 72mm Printable Area ── */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @page {
          size: ${paperWidth === "80mm" ? "80mm auto" : "58mm auto"};
          margin: 0 !important;
        }
        @media print {
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            overflow: hidden !important;
          }
          body * {
            visibility: hidden !important;
          }
          #printable-receipt,
          #printable-receipt * {
            visibility: visible !important;
          }
          #printable-receipt {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: ${paperWidth === "80mm" ? "72mm" : "52mm"} !important;
            max-width: ${paperWidth === "80mm" ? "72mm" : "52mm"} !important;
            margin: 0 auto !important;
            padding: 1.5mm 2.5mm !important;
            box-shadow: none !important;
            border: none !important;
            overflow: hidden !important;
            box-sizing: border-box !important;
            font-size: ${paperWidth === "80mm" ? "11px" : "9.5px"} !important;
            line-height: 1.25 !important;
            background: #ffffff !important;
            color: #000000 !important;
          }
        }
      `,
        }}
      />

      <div className="bg-[#121218] border border-amber-500/40 rounded-3xl w-full max-w-3xl shadow-2xl text-white my-auto flex flex-col overflow-hidden max-h-[95vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-black/40">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/10">
              <FileText size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-base sm:text-lg text-white">
                  معاينة وطباعة فاتورة الريسيت الحرارية
                </h3>
                <span className="text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full">
                  ورق متصل Continuous
                </span>
              </div>
              <p className="text-xs text-white/50">
                عرض قياسي 80 مم (عرض طباعة فعلي آمن 72 مم) مع هوامش جانبية تمنع سقوط النص
              </p>
            </div>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/15 text-white/60 hover:text-white transition-all"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Modal Body: Controls & Live Receipt Preview */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: CONTROLS & TOGGLES (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* Paper format selector */}
            <div>
              <label className="text-xs font-bold text-white/70 block mb-2">
                مقاس رول ورق الريسيت (Continuous Roll):
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaperWidth("80mm")}
                  className={`p-2.5 rounded-xl border text-right transition-all flex flex-col justify-between ${
                    paperWidth === "80mm"
                      ? "bg-amber-500/20 border-amber-500 text-white"
                      : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-black text-xs text-amber-300">80 مم (القياسي)</span>
                    {paperWidth === "80mm" && <Check size={14} className="text-amber-400" />}
                  </div>
                  <span className="text-[10px] text-white/60 mt-0.5">
                    الفعلي 72 مم (الأكثر انتشاراً في الكاشير)
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaperWidth("58mm")}
                  className={`p-2.5 rounded-xl border text-right transition-all flex flex-col justify-between ${
                    paperWidth === "58mm"
                      ? "bg-amber-500/20 border-amber-500 text-white"
                      : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-black text-xs text-amber-300">58 مم</span>
                    {paperWidth === "58mm" && <Check size={14} className="text-amber-400" />}
                  </div>
                  <span className="text-[10px] text-white/60 mt-0.5">
                    طابعات بلوتوث / ماكينات الدفع الصغيرة
                  </span>
                </button>
              </div>
            </div>

            {/* Live Toggles */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 space-y-2 text-xs">
              <span className="text-[11px] font-bold text-white/60 block mb-1">
                تخصيص محتويات الفاتورة:
              </span>
              <label className="flex items-center gap-2 cursor-pointer text-white/80 select-none">
                <input
                  type="checkbox"
                  checked={showStoreHeader}
                  onChange={(e) => setShowStoreHeader(e.target.checked)}
                  className="rounded accent-amber-500"
                />
                <span>ترويسة البراند والشعار (BAZAAR)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-white/80 select-none">
                <input
                  type="checkbox"
                  checked={showBranchInfo}
                  onChange={(e) => setShowBranchInfo(e.target.checked)}
                  className="rounded accent-amber-500"
                />
                <span>بيانات الفرع والعنوان ورقم خدمة العملاء</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-white/80 select-none">
                <input
                  type="checkbox"
                  checked={showCashier}
                  onChange={(e) => setShowCashier(e.target.checked)}
                  className="rounded accent-amber-500"
                />
                <span>اسم الكاشير / البائع المسؤول</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-white/80 select-none">
                <input
                  type="checkbox"
                  checked={showCustomer}
                  onChange={(e) => setShowCustomer(e.target.checked)}
                  className="rounded accent-amber-500"
                />
                <span>بيانات العميل (الاسم ورقم الموبايل)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-white/80 select-none">
                <input
                  type="checkbox"
                  checked={showPoints}
                  onChange={(e) => setShowPoints(e.target.checked)}
                  className="rounded accent-amber-500"
                />
                <span>نقاط الولاء المكتسبة في الفاتورة</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-white/80 select-none">
                <input
                  type="checkbox"
                  checked={showPolicy}
                  onChange={(e) => setShowPolicy(e.target.checked)}
                  className="rounded accent-amber-500"
                />
                <span>سياسة الاستبدال والاسترجاع</span>
              </label>
            </div>

            {/* Custom Footer Input */}
            <div>
              <label className="text-[11px] text-white/60 block mb-1">
                تعديل نص سياسة الاستبدال أو رسالة الختام:
              </label>
              <textarea
                value={customFooter}
                onChange={(e) => setCustomFooter(e.target.value)}
                rows={3}
                className="w-full bg-black/50 border border-white/15 rounded-xl p-2.5 text-white text-xs outline-none focus:border-amber-500 resize-none"
              />
            </div>
          </div>

          {/* RIGHT: REALISTIC LIVE THERMAL RECEIPT PREVIEW (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col items-center justify-between bg-black/40 border border-white/10 rounded-2xl p-4 sm:p-5">
            <div className="w-full">
              <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
                <div className="flex items-center gap-2">
                  <Eye size={16} className="text-amber-400" />
                  <span className="text-xs font-bold text-white">معاينة الفاتورة قبل الطباعة</span>
                </div>
                <span className="text-[10px] font-mono font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                  {paperWidth} (Printable: {paperWidth === "80mm" ? "72mm" : "52mm"})
                </span>
              </div>

              {/* Realistic Thermal Receipt Paper Box */}
              <div className="bg-[#1c1c28] p-4 rounded-2xl flex flex-col items-center justify-start shadow-inner relative max-h-[520px] overflow-y-auto w-full">
                <div
                  id="printable-receipt"
                  className={`bg-white text-black p-4 sm:p-5 rounded-2xl shadow-2xl font-mono text-[11px] mx-auto border border-gray-300 leading-relaxed transition-all duration-200 ${
                    paperWidth === "80mm" ? "w-[340px] max-w-full" : "w-[280px] max-w-full"
                  }`}
                  dir="rtl"
                >
                  {/* Brand Luxury Logo & Header */}
                  {showStoreHeader && (
                    <div className="flex flex-col items-center justify-center pb-2.5 mb-2 border-b-2 border-dashed border-gray-400">
                      {/* B Emblem */}
                      <div className="relative mb-1">
                        <div className="w-14 h-14 rounded-2xl bg-[#0a0a0f] border-2 border-[#d4af37] shadow-md flex items-center justify-center relative overflow-hidden">
                          <span className="text-3xl font-black font-serif text-[#ffb703] tracking-tighter select-none">
                            B
                          </span>
                        </div>
                        {/* Little Crown on top right */}
                        <div className="absolute -top-1.5 -right-1 text-xs select-none">
                          👑
                        </div>
                      </div>

                      <h2 className="text-sm font-black tracking-wider uppercase font-sans text-gray-950 mt-1">
                        BAZAAR CASUAL WEAR VIP
                      </h2>
                      <p className="text-[11px] font-bold text-gray-800 font-sans">
                        {branch.name || "فرع عباس العقاد الرئيسي"}
                      </p>
                      {showBranchInfo && (
                        <>
                          <p className="text-[9.5px] text-gray-600 font-sans">
                            {branch.address || "عباس العقاد، مدينة نصر، القاهرة"}
                          </p>
                          <p className="text-[10px] font-bold text-gray-900 font-mono mt-0.5">
                            خدمة العملاء: {branch.phone || "01008038041"}
                          </p>
                        </>
                      )}
                    </div>
                  )}

                  {/* Invoice Meta */}
                  <div className="py-2 border-b border-dashed border-gray-400 text-[10px] space-y-1">
                    <div className="flex justify-between">
                      <span className="text-gray-600">رقم الفاتورة:</span>
                      <span className="font-bold font-mono text-gray-950">{invoice.invoiceNumber || "INV-2026-0001"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">التاريخ والوقت:</span>
                      <span className="text-gray-900">{new Date(invoice.createdAt || Date.now()).toLocaleString("ar-EG")}</span>
                    </div>
                    {showCashier && (invoice.user?.name || invoice.userName || invoice.cashierUser?.name) && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">الكاشير:</span>
                        <span className="font-bold text-gray-950">{invoice.user?.name || invoice.userName || invoice.cashierUser?.name}</span>
                      </div>
                    )}
                    {showCustomer && (customer.name || invoice.customerName) && (
                      <div className="flex justify-between border-t border-dotted border-gray-300 pt-1">
                        <span className="text-gray-600">العميل:</span>
                        <span className="font-bold text-gray-950">
                          {customer.name || invoice.customerName} {(customer.phone || invoice.customerPhone) ? `(${customer.phone || invoice.customerPhone})` : ""}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Items Table */}
                  <div className="py-2 border-b border-dashed border-gray-400">
                    <table className="w-full text-right text-[11px] border-collapse">
                      <thead>
                        <tr className="border-b border-gray-400 font-black text-[10px] text-gray-700">
                          <th className="py-1 text-right">الصنف والمقاس</th>
                          <th className="text-center py-1 w-10">العدد</th>
                          <th className="text-left py-1 w-20">الإجمالي</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-dotted divide-gray-200">
                        {lines.map((line: any, idx: number) => {
                          const pName =
                            line.variant?.product?.nameAr ||
                            line.productName ||
                            line.name ||
                            "قطعة كاجوال";
                          const color = line.variant?.color || line.color || "";
                          const size = line.variant?.size || line.size || "";
                          const qty = line.quantity || 1;
                          const price = line.unitPrice || 0;
                          const total = line.total ?? (qty * price);
                          return (
                            <tr key={idx} className="py-1.5">
                              <td className="py-1 pr-1 font-semibold leading-tight font-sans text-right">
                                <div className="text-[11px] text-gray-950 font-bold">{pName}</div>
                                <div className="text-[9.5px] text-gray-600 font-normal font-mono mt-0.5">
                                  {color ? `${color} ` : ""}{size ? `• مقاس ${size} ` : ""}• {price.toLocaleString("ar-EG")} ج
                                </div>
                              </td>
                              <td className="text-center font-bold py-1 font-mono text-gray-950">{qty}</td>
                              <td className="text-left font-black py-1 font-mono text-gray-950 whitespace-nowrap pl-1">
                                {Number(total).toLocaleString("ar-EG")} ج
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Totals */}
                  <div className="py-2 space-y-1 text-[11px] border-b border-dashed border-gray-400">
                    <div className="flex justify-between font-mono">
                      <span className="text-gray-700">المجموع الفرعي:</span>
                      <span className="font-bold">{Number(invoice.subTotal ?? invoice.subtotal ?? 0).toLocaleString("ar-EG")} ج.م</span>
                    </div>
                    {/* Discount Details Breakdown */}
                    {invoice.cashierDiscount > 0 && (
                      <div className="flex justify-between text-gray-800 font-semibold font-mono text-[10px]">
                        <span>خصم الكاشير المعتمد:</span>
                        <span>-{Number(invoice.cashierDiscount).toLocaleString("ar-EG")} ج.م</span>
                      </div>
                    )}
                    {invoice.ownerDiscount > 0 && (
                      <div className="flex justify-between text-amber-900 font-bold font-mono text-[10px] bg-amber-50 px-1 rounded">
                        <span>خصم خاص وتكريم م/ محمد أشرف 👑:</span>
                        <span>-{Number(invoice.ownerDiscount).toLocaleString("ar-EG")} ج.م</span>
                      </div>
                    )}
                    {invoice.discountAmount > 0 && (
                      <div className="flex justify-between text-red-600 font-bold font-mono">
                        <span>إجمالي وفر العميل:</span>
                        <span>-{Number(invoice.discountAmount).toLocaleString("ar-EG")} ج.م</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm font-black border-t border-dotted border-gray-400 pt-1.5 font-mono text-black">
                      <span>الصافي المطلوب:</span>
                      <span className="text-base font-black text-emerald-700">
                        {Number(invoice.finalTotal ?? invoice.netTotal ?? invoice.subTotal ?? 0).toLocaleString("ar-EG")} ج.م
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px] text-gray-700 pt-0.5">
                      <span>طريقة الدفع:</span>
                      <span className="font-bold text-gray-950">
                        {invoice.paymentMethod === "cash" && "نقداً (كاش)"}
                        {invoice.paymentMethod === "visa" && "فيزا / بطاقة بنكية"}
                        {invoice.paymentMethod === "instapay" && "إنستاباي (InstaPay)"}
                        {invoice.paymentMethod === "vodafone_cash" && "فودافون كاش"}
                        {invoice.paymentMethod === "split" && "دفع مقسم"}
                        {!invoice.paymentMethod && "نقداً (كاش)"}
                      </span>
                    </div>
                  </div>

                  {/* Customer CRM Loyalty Points */}
                  {showPoints && (
                    <div className="py-1.5 text-center bg-gray-100 rounded my-1 text-[10px]">
                      <span>
                        نقاط الولاء المكتسبة:{" "}
                        <strong>+{Math.floor(invoice.netTotal / 20)} نقطة 🌟</strong>
                      </span>
                      {customer.points > 0 && (
                        <span className="block text-[9px] text-gray-600 font-mono">
                          إجمالي رصيد نقاطك: {customer.points} نقطة
                        </span>
                      )}
                    </div>
                  )}

                  {/* Footer Policy */}
                  {showPolicy && customFooter && (
                    <div className="text-center pt-2 text-[9px] text-gray-600 space-y-1 font-sans">
                      <p className="font-bold text-gray-800 leading-tight">{customFooter}</p>
                      <div className="font-mono text-[8px] text-gray-400 pt-1">
                        *** سعدنا بخدمتكم • زورونا مرة أخرى ***
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {shareNotice && (
              <div className="w-full mt-3 p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs text-center font-bold animate-in fade-in">
                {shareNotice}
              </div>
            )}

            {/* Action Buttons: WhatsApp Image, Download PNG, Thermal Print */}
            <div className="w-full flex flex-col sm:flex-row gap-2 pt-4 border-t border-white/10 mt-4">
              <button
                type="button"
                onClick={handleSendWhatsAppImage}
                disabled={isGeneratingImage}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-black py-3 px-3 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 active:scale-95 transition-all text-xs"
              >
                <MessageCircle size={16} />
                {isGeneratingImage ? "جاري تجهيز الصورة..." : "إرسال الفاتورة عبر واتساب (صورة) 📲"}
              </button>

              <button
                type="button"
                onClick={handleDownloadImage}
                disabled={isGeneratingImage}
                className="bg-white/10 hover:bg-white/20 text-amber-300 border border-amber-500/30 font-bold py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all text-xs"
              >
                <Download size={15} />
                <span>حفظ كصورة PNG</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20 active:scale-95 transition-all text-xs"
              >
                <Printer size={15} />
                <span>طباعة حرارية</span>
              </button>

              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-white/10 hover:bg-white/15 text-white font-bold py-3 px-3 rounded-xl text-xs transition-all"
                >
                  إغلاق
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
