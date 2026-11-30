"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  RotateCcw,
  Search,
  FileText,
  CheckCircle,
  Plus,
  Minus,
  Trash2,
  ArrowRightLeft,
  User,
  AlertTriangle,
  Calendar,
  Layers,
  Printer,
  Receipt,
  Wallet,
  DollarSign,
  Check,
  Building2,
  Phone,
  Tag,
  Share2,
  X,
  Sparkles,
  ShoppingBag,
  ArrowRight,
  RefreshCw,
  Home,
} from "lucide-react";
import { useToast } from "@/components/Toast";
import Link from "next/link";

interface SelectedReturnItem {
  variantId: string;
  productName: string;
  color?: string;
  size?: string;
  barcode?: string;
  unitPrice: number;
  originalQty: number;
  alreadyReturnedQty: number;
  availableToReturn: number;
  returnQty: number;
}

export default function ReturnsAndExchangesPage() {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<"new_return" | "history">("new_return");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  // Looked up invoice
  const [invoice, setInvoice] = useState<any | null>(null);
  const [selectedItems, setSelectedItems] = useState<Record<string, SelectedReturnItem>>({});

  // Options
  const [returnType, setReturnType] = useState<"RETURN" | "EXCHANGE">("RETURN");
  const [settlementType, setSettlementType] = useState<"CASH_REFUND" | "DEBT_CREDIT" | "EXCHANGE">("CASH_REFUND");
  const [reasonPreset, setReasonPreset] = useState<string>("تغيير مقاس أو لون");
  const [customReason, setCustomReason] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Past Returns History
  const [returnsHistory, setReturnsHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(false);

  // Success Voucher Modal
  const [completedReturn, setCompletedReturn] = useState<any | null>(null);

  useEffect(() => {
    fetchReturnsHistory();
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const invNum = params.get("invoiceNumber");
      if (invNum) {
        setSearchQuery(invNum);
        setLoading(true);
        fetch(`/api/returns?lookupInvoice=${encodeURIComponent(invNum)}`)
          .then((r) => r.json())
          .then((d) => {
            if (d.invoice) {
              setInvoice(d.invoice);
            }
          })
          .catch(console.error)
          .finally(() => setLoading(false));
      }
    }
  }, []);

  const fetchReturnsHistory = async () => {
    try {
      setLoadingHistory(true);
      const res = await fetch("/api/returns");
      const data = await res.json();
      if (data.returns) {
        setReturnsHistory(data.returns);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingHistory(false);
    }
  };

  // Search invoice
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) {
      showToast("يرجى إدخال رقم الفاتورة أو هاتف العميل", "error");
      return;
    }

    try {
      setLoading(true);
      setInvoice(null);
      setSelectedItems({});
      const res = await fetch(`/api/returns?lookupInvoice=${encodeURIComponent(searchQuery.trim())}`);
      const data = await res.json();

      if (!res.ok || data.error) {
        showToast(data.error || "لم يتم العثور على الفاتورة", "error");
        return;
      }

      setInvoice(data.invoice);
      showToast(`تم استدعاء الفاتورة #${data.invoice.invoiceNumber} بنجاح! 🟢`, "success");
    } catch (err) {
      showToast("خطأ أثناء استدعاء الفاتورة", "error");
    } finally {
      setLoading(false);
    }
  };

  // Adjust return quantity
  const handleQtyChange = (line: any, delta: number) => {
    const vId = line.variantId;
    const current = selectedItems[vId]?.returnQty || 0;
    const max = line.availableToReturn ?? line.quantity;
    const next = Math.max(0, Math.min(max, current + delta));

    if (next === 0) {
      const copy = { ...selectedItems };
      delete copy[vId];
      setSelectedItems(copy);
    } else {
      setSelectedItems((prev) => ({
        ...prev,
        [vId]: {
          variantId: vId,
          productName: line.productName || line.variant?.product?.nameAr || "صنف بازار",
          color: line.color || line.variant?.color,
          size: line.size || line.variant?.size,
          barcode: line.barcode || line.variant?.barcode,
          unitPrice: line.unitPrice,
          originalQty: line.quantity,
          alreadyReturnedQty: line.alreadyReturned || 0,
          availableToReturn: max,
          returnQty: next,
        },
      }));
    }
  };

  const selectedItemsList = Object.values(selectedItems);
  const totalPieces = selectedItemsList.reduce((acc, cur) => acc + cur.returnQty, 0);
  const totalRefundAmount = selectedItemsList.reduce((acc, cur) => acc + cur.returnQty * cur.unitPrice, 0);

  // Submit Return or Exchange
  const handleSubmitReturn = async () => {
    if (selectedItemsList.length === 0) {
      showToast("يرجى تحديد قطعة واحدة على الأقل للإرجاع أو الاستبدال", "error");
      return;
    }

    const finalReason = customReason.trim() ? `${reasonPreset} - ${customReason.trim()}` : reasonPreset;

    try {
      setSubmitting(true);
      const payload = {
        originalInvoiceId: invoice.id,
        customerId: invoice.customerId || invoice.customer?.id || null,
        branchId: invoice.branchId,
        type: returnType,
        settlementType: returnType === "EXCHANGE" ? "EXCHANGE" : settlementType,
        refundAmount: totalRefundAmount,
        reason: finalReason,
        lines: selectedItemsList.map((item) => ({
          variantId: item.variantId,
          quantity: item.returnQty,
          unitPrice: item.unitPrice,
        })),
      };

      const res = await fetch("/api/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success && data.returnInvoice) {
        setCompletedReturn(data.returnInvoice);
        showToast(
          `تم تسجيل إذن ${returnType === "EXCHANGE" ? "الاستبدال" : "المرتجع"} برقم #${data.returnInvoice.returnNumber} بنجاح! 💸`,
          "success"
        );
        setSelectedItems({});
        setInvoice(null);
        setSearchQuery("");
        fetchReturnsHistory();
      } else {
        showToast(data.error || "فشل تسجيل الإذن", "error");
      }
    } catch (err) {
      showToast("خطأ أثناء الاتصال بالخادم", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // WhatsApp send voucher
  const handleWhatsAppShare = (ret: any) => {
    const phone = ret.customer?.phone || ret.originalInvoice?.customerPhone || "";
    const cleanPhone = phone.replace(/\D/g, "");
    const linesTxt = ret.lines
      ?.map(
        (l: any, idx: number) =>
          `• ${l.variant?.product?.nameAr || "صنف"} (${l.variant?.color || ""} / ${l.variant?.size || ""}) - عدد ${l.quantity} × ${l.unitPrice} ج = ${l.total} ج`
      )
      .join("\n");

    const message = `👑 *إذن ${ret.type === "EXCHANGE" ? "استبدال" : "مرتجع"} رسمي — بازار كاجوال وير VIP* 👑

رقم الإذن: #${ret.returnNumber}
الفاتورة الأصلية: #${ret.originalInvoice?.invoiceNumber || "مباشر"}
التاريخ: ${new Date(ret.createdAt).toLocaleString("ar-EG")}
الفرع: ${ret.branch?.name || "فرع عباس العقاد الرئيسي"}

📦 *الأصناف المرتجعة للمخزن:*
${linesTxt}

💰 *إجمالي قيمة الاسترداد:* ${ret.refundAmount?.toLocaleString("ar-EG")} ج.م
طريقة التسوية: ${
      ret.settlementType === "CASH_REFUND"
        ? "رد نقدي كاش من الخزينة 💵"
        : ret.settlementType === "DEBT_CREDIT"
        ? "خصم من رصيد الحساب 💳"
        : "رصيد استبدال مشتريات 🛍️"
    }

سعدنا بخدمتكم في بازار كاجوال وير!
للدعم والاستفسار: 01008038041`;

    const url = `https://wa.me/${cleanPhone.startsWith("0") ? "2" + cleanPhone : cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white p-4 md:p-8 space-y-6" dir="rtl">
      {/* ── Header ── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#141208] via-[#1a170a] to-[#121218] border border-amber-500/40 p-6 md:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-black font-black text-3xl shadow-xl shadow-amber-500/20">
              <RotateCcw size={32} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-[11px] font-bold">
                  منظومة الكاشير والمبيعات VIP
                </span>
                <span className="text-white/40 text-xs">•</span>
                <span className="text-white/60 text-xs">سياسة الاستبدال: 14 يوماً</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black text-white mt-1">
                مردودات المبيعات واستبدال المقاسات والموديلات
              </h1>
              <p className="text-xs md:text-sm text-white/60 mt-1 max-w-2xl">
                إرجاع الأصناف وإعادتها فورياً لمخزون الفرع، تسوية النقدية أو كشف حساب العميل، مع إرسال إشعار فوري لمحمد أشرف.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/pos"
              className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all active:scale-95"
            >
              <ShoppingBag size={15} />
              <span>الرجوع لشاشة الكاشير</span>
            </Link>
            <Link
              href="/"
              className="p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-all text-xs font-bold"
              title="المتجر الرئيسي"
            >
              <Home size={16} />
            </Link>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-6 border-t border-amber-500/20">
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-white/50 text-xs">
              <span>إجمالي أذون المردودات</span>
              <FileText size={14} className="text-amber-400" />
            </div>
            <div className="text-2xl font-black text-white font-mono">{returnsHistory.length}</div>
            <div className="text-[11px] text-[#00ff66] font-bold">مسجلة على السيستم</div>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-white/50 text-xs">
              <span>إجمالي المبالغ المستردة</span>
              <DollarSign size={14} className="text-red-400" />
            </div>
            <div className="text-2xl font-black text-red-400 font-mono">
              {returnsHistory
                .reduce((acc, cur) => acc + (cur.refundAmount || 0), 0)
                .toLocaleString("ar-EG")}{" "}
              <span className="text-xs text-white/60">ج.م</span>
            </div>
            <div className="text-[11px] text-white/50">كاش وتسويات رصيد</div>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-white/50 text-xs">
              <span>أذون الاستبدال (Exchanges)</span>
              <ArrowRightLeft size={14} className="text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-300 font-mono">
              {returnsHistory.filter((r) => r.type === "EXCHANGE").length}
            </div>
            <div className="text-[11px] text-white/50">تغيير مقاسات وموديلات</div>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-white/50 text-xs">
              <span>تنبيهات الإدارة الفورية</span>
              <CheckCircle size={14} className="text-[#00ff66]" />
            </div>
            <div className="text-2xl font-black text-[#00ff66] font-mono">100%</div>
            <div className="text-[11px] text-white/50">رادار فوري عند محمد أشرف</div>
          </div>
        </div>
      </div>

      {/* ── Sub-Tabs Navigation ── */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveTab("new_return")}
          className={`px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all border ${
            activeTab === "new_return"
              ? "bg-amber-500 text-black border-amber-500 shadow-md shadow-amber-500/20 font-black"
              : "bg-white/5 text-white/70 border-white/5 hover:border-white/15 hover:text-white"
          }`}
        >
          <RotateCcw size={14} />
          <span>🔍 فحص وتسجيل إذن استرجاع / استبدال جديد</span>
        </button>

        <button
          onClick={() => {
            setActiveTab("history");
            fetchReturnsHistory();
          }}
          className={`px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all border ${
            activeTab === "history"
              ? "bg-amber-500 text-black border-amber-500 shadow-md shadow-amber-500/20 font-black"
              : "bg-white/5 text-white/70 border-white/5 hover:border-white/15 hover:text-white"
          }`}
        >
          <Receipt size={14} />
          <span>📋 سجل أذون المردودات والاستبدال ({returnsHistory.length})</span>
        </button>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          TAB 1: NEW RETURN / EXCHANGE SCANNER
      ═══════════════════════════════════════════════════════════ */}
      {activeTab === "new_return" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Search Card */}
          <div className="bg-[#121218] border border-white/10 rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Search size={18} className="text-amber-400" />
              <span>استدعاء الفاتورة الأصلية للفحص</span>
            </h3>

            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="اكتب رقم الفاتورة (مثال: BAZ-20261130-6899 أو 6899) أو رقم هاتف العميل..."
                  className="w-full bg-black/60 border border-white/15 focus:border-amber-400 rounded-2xl px-4 py-3.5 text-xs text-white font-mono placeholder:font-sans placeholder:text-white/40 outline-none transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !searchQuery.trim()}
                className="px-6 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-black font-black text-xs rounded-2xl shadow-lg shadow-amber-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 shrink-0"
              >
                <Search size={15} />
                <span>{loading ? "جاري البحث..." : "فحص واستدعاء الفاتورة"}</span>
              </button>
            </form>
          </div>

          {/* Looked up Invoice & Item Selector */}
          {invoice && (
            <div className="bg-[#121218] border border-amber-500/30 rounded-3xl p-6 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
              {/* Invoice Summary Ribbon */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-black/50 border border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-mono font-bold text-lg">
                    🧾
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-amber-300 text-sm">{invoice.invoiceNumber}</span>
                      <span className="text-white/40">•</span>
                      <span className="text-xs text-white/70">{new Date(invoice.createdAt).toLocaleDateString("ar-EG")}</span>
                      <span className="text-white/40">•</span>
                      <span className="px-2 py-0.5 rounded-full bg-white/10 text-white text-[10px] font-bold">
                        {invoice.branch?.name || "فرع عباس العقاد"}
                      </span>
                    </div>
                    <div className="text-xs text-white/50 mt-0.5">
                      العميل: <strong className="text-white">{invoice.customerName || invoice.customer?.name || "عميل نقدي"}</strong> • الهاتف: <span className="font-mono text-white/80">{invoice.customerPhone || "—"}</span> • الكاشير: {invoice.cashierUser?.name || "كاشير الفرع"}
                    </div>
                  </div>
                </div>

                <div className="text-left">
                  <div className="text-xs text-white/50">إجمالي الفاتورة الأصلية</div>
                  <div className="text-xl font-black text-[#00ff66] font-mono">
                    {invoice.finalTotal?.toLocaleString("ar-EG")} ج.م
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-white flex items-center gap-2">
                    <Tag size={16} className="text-amber-400" />
                    <span>حدد الأصناف والكميات المراد إرجاعها أو استبدالها:</span>
                  </h4>
                  <span className="text-xs text-white/50">
                    تم تحديد {totalPieces} قطعة بإجمالي {totalRefundAmount.toLocaleString("ar-EG")} ج.م
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {invoice.lines.map((line: any) => {
                    const vId = line.variantId;
                    const selected = selectedItems[vId];
                    const currentQty = selected?.returnQty || 0;
                    const max = line.availableToReturn ?? line.quantity;
                    const isAvailable = max > 0;

                    return (
                      <div
                        key={line.id}
                        className={`p-4 rounded-2xl border transition-all ${
                          currentQty > 0
                            ? "bg-amber-500/10 border-amber-500 shadow-md shadow-amber-500/10"
                            : isAvailable
                            ? "bg-black/30 border-white/10 hover:border-white/20"
                            : "bg-white/[0.02] border-white/5 opacity-50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <h5 className="font-bold text-sm text-white">{line.productName}</h5>
                            <div className="text-xs text-white/60 flex items-center gap-2 flex-wrap">
                              <span>اللون: <strong className="text-white">{line.color || "—"}</strong></span>
                              <span>•</span>
                              <span>المقاس: <strong className="text-white">{line.size || "—"}</strong></span>
                              <span>•</span>
                              <span className="font-mono text-amber-300 font-bold">{line.unitPrice} ج.م</span>
                            </div>
                            <div className="text-[11px] text-white/40 pt-1">
                              تم شراء {line.quantity} ق • المسترجع سابقاً: {line.alreadyReturned || 0} ق • المتاح للإرجاع: <strong className={isAvailable ? "text-[#00ff66]" : "text-red-400"}>{max} قطعة</strong>
                            </div>
                          </div>

                          {/* Controls */}
                          {isAvailable ? (
                            <div className="flex items-center gap-2 shrink-0 bg-black/60 border border-white/15 rounded-xl p-1">
                              <button
                                type="button"
                                onClick={() => handleQtyChange(line, -1)}
                                disabled={currentQty === 0}
                                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-30 flex items-center justify-center text-white"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="w-8 text-center font-mono font-bold text-sm text-amber-300">
                                {currentQty}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleQtyChange(line, 1)}
                                disabled={currentQty >= max}
                                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-30 flex items-center justify-center text-white"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          ) : (
                            <span className="px-2.5 py-1 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[11px] font-bold">
                              مسترجع بالكامل
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Settlement Options & Confirmation */}
              {selectedItemsList.length > 0 && (
                <div className="pt-6 border-t border-white/10 space-y-6">
                  {/* Option 1: Return vs Exchange */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setReturnType("RETURN")}
                      className={`p-4 rounded-2xl border text-right transition-all flex items-center gap-3 ${
                        returnType === "RETURN"
                          ? "bg-amber-500/15 border-amber-500 text-white shadow-lg shadow-amber-500/10"
                          : "bg-black/30 border-white/10 text-white/60 hover:text-white"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                        <RotateCcw size={20} />
                      </div>
                      <div>
                        <div className="font-bold text-sm">↩️ مرتجع مبيعات (Sales Return)</div>
                        <div className="text-xs text-white/50">رد قيمة البضاعة نقداً أو خصم من رصيد العميل</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setReturnType("EXCHANGE")}
                      className={`p-4 rounded-2xl border text-right transition-all flex items-center gap-3 ${
                        returnType === "EXCHANGE"
                          ? "bg-amber-500/15 border-amber-500 text-white shadow-lg shadow-amber-500/10"
                          : "bg-black/30 border-white/10 text-white/60 hover:text-white"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                        <ArrowRightLeft size={20} />
                      </div>
                      <div>
                        <div className="font-bold text-sm">🔄 استبدال مقاس / موديل (Exchange)</div>
                        <div className="text-xs text-white/50">إصدار رصيد استبدال مشتريات لصنف بديل في الكاشير</div>
                      </div>
                    </button>
                  </div>

                  {/* Settlement method (if RETURN) */}
                  {returnType === "RETURN" && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-white/70">طريقة تسوية المبلغ المسترد:</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setSettlementType("CASH_REFUND")}
                          className={`p-3 rounded-xl border text-right text-xs font-bold transition-all flex items-center gap-2 ${
                            settlementType === "CASH_REFUND"
                              ? "bg-amber-500 text-black border-amber-500 font-black"
                              : "bg-white/5 border-white/10 text-white/70"
                          }`}
                        >
                          <DollarSign size={15} />
                          <span>رد نقدي كاش من الخزينة (درج الكاشير)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSettlementType("DEBT_CREDIT")}
                          className={`p-3 rounded-xl border text-right text-xs font-bold transition-all flex items-center gap-2 ${
                            settlementType === "DEBT_CREDIT"
                              ? "bg-amber-500 text-black border-amber-500 font-black"
                              : "bg-white/5 border-white/10 text-white/70"
                          }`}
                        >
                          <Wallet size={15} />
                          <span>خصم من مديونية / رصيد العميل المسجل</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Reason presets */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-white/70">سبب الاسترجاع أو الاستبدال:</label>
                      <select
                        value={reasonPreset}
                        onChange={(e) => setReasonPreset(e.target.value)}
                        className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                      >
                        <option value="تغيير مقاس أو لون">تغيير مقاس أو لون</option>
                        <option value="استبدال بموديل شتوي آخر">استبدال بموديل شتوي آخر</option>
                        <option value="عيب صناعة أو تقفيل">عيب صناعة أو تقفيل في القطعة</option>
                        <option value="رغبة العميل (خلال مهلة الـ 14 يوم)">رغبة العميل (خلال مهلة الـ 14 يوم)</option>
                        <option value="أخرى">أخرى (ملاحظات مخصصة)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-white/70">ملاحظات إضافية (اختياري):</label>
                      <input
                        type="text"
                        value={customReason}
                        onChange={(e) => setCustomReason(e.target.value)}
                        placeholder="أي تفاصيل أو ملاحظات خاصة..."
                        className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                      />
                    </div>
                  </div>

                  {/* Execution Bar */}
                  <div className="p-4 rounded-2xl bg-black/60 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <div className="text-xs text-white/50">إجمالي المبلغ المراد تسويته:</div>
                      <div className="text-2xl font-black text-amber-300 font-mono">
                        {totalRefundAmount.toLocaleString("ar-EG")} <span className="text-xs text-white/60">ج.م ({totalPieces} قطعة)</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleSubmitReturn}
                      className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-black font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                      <CheckCircle size={16} />
                      <span>{submitting ? "جاري الاعتماد والتوريد للمخزن..." : "✅ تأكيد واعتماد إذن المردودات وتوريد الأصناف للمخزن"}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 2: PAST RETURNS HISTORY
      ═══════════════════════════════════════════════════════════ */}
      {activeTab === "history" && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="bg-[#121218] border border-white/10 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-black text-base text-white flex items-center gap-2">
                <Receipt size={18} className="text-amber-400" />
                <span>سجل أذون المردودات والاستبدال السابقة ({returnsHistory.length})</span>
              </h3>
              <button
                onClick={fetchReturnsHistory}
                disabled={loadingHistory}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 text-xs font-bold flex items-center gap-1.5"
              >
                <RefreshCw size={12} className={loadingHistory ? "animate-spin" : ""} />
                <span>تحديث</span>
              </button>
            </div>

            {loadingHistory ? (
              <div className="text-center py-12 text-white/50">جاري تحميل السجل...</div>
            ) : returnsHistory.length === 0 ? (
              <div className="text-center py-12 text-white/40">لا توجد أي أذون مردودات مسجلة حتى الآن</div>
            ) : (
              <div className="border border-white/10 rounded-2xl overflow-hidden">
                <table className="w-full text-right text-xs">
                  <thead className="bg-white/5 text-white/60 font-semibold border-b border-white/10">
                    <tr>
                      <th className="p-3">رقم الإذن</th>
                      <th className="p-3">التاريخ والوقت</th>
                      <th className="p-3">الفاتورة الأصلية</th>
                      <th className="p-3">العميل والفرع</th>
                      <th className="p-3">النوع والتسوية</th>
                      <th className="p-3">الأصناف المرتجعة</th>
                      <th className="p-3 text-left">المبلغ</th>
                      <th className="p-3 text-center">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono">
                    {returnsHistory.map((ret: any) => (
                      <tr key={ret.id} className="hover:bg-white/[0.02]">
                        <td className="p-3 text-amber-400 font-bold">#{ret.returnNumber}</td>
                        <td className="p-3 text-white/60 font-sans text-[11px]">
                          {new Date(ret.createdAt).toLocaleString("ar-EG")}
                        </td>
                        <td className="p-3 text-white">
                          {ret.originalInvoice?.invoiceNumber || "—"}
                        </td>
                        <td className="p-3 font-sans">
                          <div className="text-white font-bold">{ret.customer?.name || "عميل نقدي"}</div>
                          <div className="text-[10px] text-white/50">{ret.branch?.name}</div>
                        </td>
                        <td className="p-3 font-sans">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              ret.type === "EXCHANGE"
                                ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                                : "bg-red-500/15 text-red-300 border border-red-500/30"
                            }`}
                          >
                            {ret.type === "EXCHANGE" ? "استبدال" : "مرتجع"}
                          </span>
                        </td>
                        <td className="p-3 font-sans">
                          <span className="text-white/80">{ret.lines?.length || 0} صنف</span>
                        </td>
                        <td className="p-3 text-left font-black text-[#00ff66]">
                          {ret.refundAmount?.toLocaleString("ar-EG")} ج.م
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => handleWhatsAppShare(ret)}
                            className="p-1.5 rounded-lg bg-[#00ff66]/10 hover:bg-[#00ff66]/20 text-[#00ff66] transition-all"
                            title="إرسال إيصال للعميل عبر واتساب"
                          >
                            <Share2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          MODAL: SUCCESS VOUCHER & THERMAL RECEIPT
      ═══════════════════════════════════════════════════════════ */}
      {completedReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="bg-[#121218] border border-amber-500/40 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-6 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-[#00ff66]/15 border border-[#00ff66]/30 text-[#00ff66] flex items-center justify-center mx-auto text-2xl shadow-xl">
              ✓
            </div>

            <div>
              <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
                إذن رسمي معتمد
              </span>
              <h3 className="text-xl font-black text-white mt-2">
                تم اعتماد إذن {completedReturn.type === "EXCHANGE" ? "الاستبدال" : "المرتجع"} بنجاح
              </h3>
              <p className="text-xs text-white/60 mt-1 font-mono">
                رقم الإذن: #{completedReturn.returnNumber}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-black/50 border border-white/10 text-right space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-white/60">المبلغ المسترد / رصيد الاستبدال:</span>
                <strong className="text-amber-300 font-mono font-black text-sm">
                  {completedReturn.refundAmount?.toLocaleString("ar-EG")} ج.م
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">الفرع المورد إليه المخزون:</span>
                <strong className="text-white">{completedReturn.branch?.name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">طريقة التسوية:</span>
                <strong className="text-[#00ff66]">
                  {completedReturn.settlementType === "CASH_REFUND"
                    ? "رد نقدي كاش من الخزينة"
                    : completedReturn.settlementType === "DEBT_CREDIT"
                    ? "خصم من رصيد العميل"
                    : "رصيد استبدال مشتريات"}
                </strong>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => handleWhatsAppShare(completedReturn)}
                className="flex-1 py-3 bg-[#00ff66] hover:bg-[#00dd55] text-black font-black text-xs rounded-xl shadow-lg shadow-[#00ff66]/20 flex items-center justify-center gap-2"
              >
                <Share2 size={15} />
                <span>إرسال الريسيت على واتساب العميل</span>
              </button>

              <button
                onClick={() => setCompletedReturn(null)}
                className="px-5 py-3 bg-white/10 hover:bg-white/15 text-white font-bold text-xs rounded-xl"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
