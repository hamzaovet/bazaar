"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Upload,
  Camera,
  CheckCircle,
  AlertTriangle,
  Trash2,
  Plus,
  RefreshCw,
  Truck,
  Building2,
  DollarSign,
  Tag,
  FileText,
  Check,
  ChevronDown,
  Info,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";
import { useToast } from "@/components/Toast";

interface AIInvoiceScannerProps {
  onSuccess?: () => void;
}

export default function AIInvoiceScanner({ onSuccess }: AIInvoiceScannerProps) {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Core Steps: "UPLOAD" | "REVIEW" | "SUCCESS"
  const [step, setStep] = useState<"UPLOAD" | "REVIEW" | "SUCCESS">("UPLOAD");

  // Branches & Suppliers
  const [branches, setBranches] = useState<any[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState<string>("");
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>("");

  // New Supplier Inline Modal / Toggle
  const [isAddingNewSupplier, setIsAddingNewSupplier] = useState<boolean>(false);
  const [newSupplierName, setNewSupplierName] = useState<string>("");
  const [newSupplierPhone, setNewSupplierPhone] = useState<string>("");
  const [newSupplierOpeningDebt, setNewSupplierOpeningDebt] = useState<number>(0);

  // Image Upload State
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // Parsed Invoice Data (Review Step)
  const [invoiceNumber, setInvoiceNumber] = useState<string>("");
  const [supplierInvoiceRef, setSupplierInvoiceRef] = useState<string>("");
  const [invoiceNotes, setInvoiceNotes] = useState<string>("");
  const [items, setItems] = useState<any[]>([]);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [isImporting, setIsImporting] = useState<boolean>(false);

  // Completed Import Result
  const [importResult, setImportResult] = useState<any>(null);

  // Load Branches & Suppliers on Mount
  useEffect(() => {
    loadBranches();
    loadSuppliers();
  }, []);

  const loadBranches = async () => {
    try {
      const res = await fetch("/api/branches");
      const data = await res.json();
      if (data.branches && data.branches.length > 0) {
        setBranches(data.branches);
        // Default to Abbas El Akkad or first branch
        const defaultB = data.branches.find((b: any) => b.name?.includes("عباس العقاد")) || data.branches[0];
        setSelectedBranchId(defaultB.id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadSuppliers = async () => {
    try {
      const res = await fetch("/api/suppliers");
      const data = await res.json();
      if (data.suppliers && data.suppliers.length > 0) {
        setSuppliers(data.suppliers);
        setSelectedSupplierId(data.suppliers[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Handle File Pick
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Analyze Image with Gemini AI
  const handleAnalyzeInvoice = async () => {
    if (!imageFile) {
      showToast("يرجى اختيار صورة الفاتورة أولاً 📷", "error");
      return;
    }

    try {
      setIsAnalyzing(true);
      showToast("جاري مسح وتحليل الفاتورة بالذكاء الاصطناعي (Gemini Vision)... ✨", "info");

      const formData = new FormData();
      formData.append("image", imageFile);

      const res = await fetch("/api/ai/invoice-analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "فشل تحليل الفاتورة");
      }

      const inv = data.invoiceData;

      // Fill State
      setInvoiceNumber(inv.invoiceNumber || `PUR-${Date.now().toString().slice(-6)}`);
      setSupplierInvoiceRef(inv.invoiceNumber || inv.supplierInvoiceRef || "");
      setInvoiceNotes(inv.notes || "فاتورة توريد بالذكاء الاصطناعي");

      // Auto match supplier if found
      if (inv.supplierName && suppliers.length > 0) {
        const matched = suppliers.find(
          (s) =>
            s.name.toLowerCase().includes(inv.supplierName.toLowerCase()) ||
            (inv.supplierPhone && s.phone === inv.supplierPhone)
        );
        if (matched) {
          setSelectedSupplierId(matched.id);
        } else {
          setNewSupplierName(inv.supplierName);
          if (inv.supplierPhone) setNewSupplierPhone(inv.supplierPhone);
        }
      }

      // Prepare items with editable selling prices
      const mappedItems = (inv.items || []).map((it: any, idx: number) => {
        const cost = parseFloat(it.costPrice) || 0;
        const suggested = it.suggestedSellingPrice || Math.round((cost * 1.45) / 50) * 50;
        return {
          id: `item_${idx}_${Date.now()}`,
          code: it.normalizedCode || it.code || it.rawCode || `ITEM-${idx + 1}`,
          name: it.name || "صنف كاجوال راقي",
          categorySlug: it.categorySlug || "jackets",
          categoryNameAr: it.categoryNameAr || "ملابس",
          quantity: parseInt(it.quantity, 10) || 1,
          costPrice: cost,
          sellingPrice: suggested,
          total: (parseInt(it.quantity, 10) || 1) * cost,
          color: it.color || "ألوان مشكلة",
          size: it.size || "مشكل",
          priceRadar: it.priceRadar || null,
        };
      });

      setItems(mappedItems);
      setStep("REVIEW");
      showToast(`تم اكتشاف ${mappedItems.length} صنفاً بنجاح! راجع الأسعار واعتمد التوريد ✅`, "success");
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "حدث خطأ أثناء فحص الفاتورة بالذكاء الاصطناعي", "error");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Update item field
  const updateItem = (id: string, field: string, value: any) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it;
        const updated = { ...it, [field]: value };
        if (field === "quantity" || field === "costPrice") {
          const q = parseInt(field === "quantity" ? value : updated.quantity, 10) || 0;
          const c = parseFloat(field === "costPrice" ? value : updated.costPrice) || 0;
          updated.total = q * c;
        }
        return updated;
      })
    );
  };

  // Remove item row
  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  // Add empty item row manually
  const addNewItemRow = () => {
    const newItem = {
      id: `manual_${Date.now()}`,
      code: `ITEM-${items.length + 1}`,
      name: "صنف كاجوال جديد",
      categorySlug: "jackets",
      categoryNameAr: "ملابس",
      quantity: 1,
      costPrice: 0,
      sellingPrice: 0,
      total: 0,
      color: "ألوان مشكلة",
      size: "مشكل",
      priceRadar: null,
    };
    setItems([...items, newItem]);
  };

  // Apply markup across all items
  const applyMarkupAll = (percentage: number) => {
    setItems((prev) =>
      prev.map((it) => {
        const cost = parseFloat(it.costPrice) || 0;
        const target = Math.round((cost * (1 + percentage / 100)) / 50) * 50;
        return { ...it, sellingPrice: target };
      })
    );
    showToast(`تم تطبيق هامش ربح ${percentage}% على كافة الأصناف 📈`, "info");
  };

  // Total invoice cost
  const calculatedTotalCost = items.reduce((s, it) => s + (parseFloat(it.total) || 0), 0);
  const totalPieces = items.reduce((s, it) => s + (parseInt(it.quantity, 10) || 0), 0);

  // Submit and Import into Database
  const handleFinalImport = async () => {
    if (items.length === 0) {
      showToast("لا توجد أي أصناف للاعتماد", "error");
      return;
    }

    try {
      setIsImporting(true);

      const payload: any = {
        branchId: selectedBranchId,
        invoiceNumber,
        supplierInvoiceRef,
        notes: invoiceNotes,
        totalAmount: calculatedTotalCost,
        paidAmount: parseFloat(paidAmount as any) || 0,
        items,
      };

      if (isAddingNewSupplier && newSupplierName.trim()) {
        payload.newSupplier = {
          name: newSupplierName.trim(),
          phone: newSupplierPhone.trim(),
          openingBalance: newSupplierOpeningDebt,
        };
      } else {
        payload.supplierId = selectedSupplierId;
      }

      const res = await fetch("/api/purchases/ai-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "فشل توريد وحفظ الفاتورة");
      }

      setImportResult(data.invoice);
      setStep("SUCCESS");
      showToast("تم اعتماد الفاتورة وتوريد الأصناف للمخزن بنجاح! 🎉👑", "success");
      if (onSuccess) onSuccess();
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "حدث خطأ أثناء حفظ الفاتورة", "error");
    } finally {
      setIsImporting(false);
    }
  };

  // Reset form
  const handleReset = () => {
    setStep("UPLOAD");
    setImageFile(null);
    setImagePreview(null);
    setItems([]);
    setPaidAmount(0);
    setIsAddingNewSupplier(false);
    setImportResult(null);
  };

  return (
    <div className="bg-[#101018] border border-amber-500/30 rounded-3xl p-5 sm:p-7 shadow-2xl font-['Cairo',sans-serif] space-y-6 text-white max-w-full">
      {/* ── Top Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-black text-2xl shadow-lg shadow-amber-500/20 shrink-0 font-bold">
            🤖
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg sm:text-xl font-black text-white">الماسح الذكي لفواتير التوريد (Gemini Vision AI)</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#00ff66]/15 border border-[#00ff66]/40 text-[#00ff66] text-[10px] font-bold">
                تدقيق آلي فوري ⚡
              </span>
            </div>
            <p className="text-xs text-white/60 mt-0.5">
              ارفع صورة الفاتورة (مطبوعة أو مكتوبة بخط اليد)، والذكاء الاصطناعي هيقرأ الأصناف والتكاليف ويطابقها مع المخزن ورادار الأسعار.
            </p>
          </div>
        </div>

        {step !== "UPLOAD" && (
          <button
            onClick={handleReset}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white text-xs font-bold flex items-center gap-1.5 self-start sm:self-center transition-all"
          >
            <RefreshCw size={14} />
            <span>مسح فاتورة جديدة</span>
          </button>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════════
          STEP 1: UPLOAD & BRANCH SELECTION
      ═══════════════════════════════════════════════════════════ */}
      {step === "UPLOAD" && (
        <div className="space-y-6">
          {/* Target Branch Selector */}
          <div className="p-4 bg-gradient-to-r from-amber-500/10 via-black/40 to-amber-500/5 border border-amber-500/25 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Building2 className="text-amber-400" size={20} />
              <div>
                <span className="text-xs font-bold text-white block">الفرع الموجه إليه البضاعة والأرصدة:</span>
                <span className="text-[11px] text-white/50">سيتم تسجيل الكميات تلقائياً في مخزن وصالة عرض هذا الفرع</span>
              </div>
            </div>
            <select
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="bg-[#181824] border border-amber-500/40 text-amber-300 font-bold text-xs rounded-xl px-4 py-2.5 focus:outline-none cursor-pointer"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id} className="bg-[#12121a] text-white">
                  🏬 {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Upload Dropzone */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left: Upload Box */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-amber-500/40 hover:border-amber-400 bg-white/5 hover:bg-amber-500/5 rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all text-center group min-h-[260px]"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                <Upload size={28} />
              </div>

              <div>
                <h3 className="font-bold text-sm text-white">اضغط لاختيار صورة الفاتورة من جهازك</h3>
                <p className="text-xs text-white/50 mt-1">يدعم صور الكاميرا والمستندات (JPG, PNG, JPEG)</p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    cameraInputRef.current?.click();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-500/30 flex items-center gap-1.5 transition-all"
                >
                  <Camera size={14} />
                  <span>التقاط بالكاميرا 📷</span>
                </button>
              </div>
            </div>

            {/* Right: Preview & Start Scan */}
            <div className="bg-[#151520] border border-white/10 rounded-3xl p-5 flex flex-col justify-between items-center text-center">
              {imagePreview ? (
                <div className="w-full space-y-3">
                  <span className="text-xs font-bold text-amber-400 block">معاينة الفاتورة المختارة:</span>
                  <div className="relative max-h-52 overflow-hidden rounded-2xl border border-white/20 mx-auto bg-black/50">
                    <img src={imagePreview} alt="Invoice preview" className="w-full h-auto object-contain max-h-52" />
                  </div>
                  <span className="text-[11px] text-white/50 font-mono block">
                    {imageFile?.name} ({(imageFile?.size ? imageFile.size / 1024 : 0).toFixed(0)} KB)
                  </span>
                </div>
              ) : (
                <div className="my-auto py-10 space-y-2 text-white/40">
                  <FileText size={48} className="mx-auto opacity-30 text-amber-400" />
                  <p className="text-xs">لم يتم اختيار أي صورة حتى الآن</p>
                </div>
              )}

              <button
                type="button"
                onClick={handleAnalyzeInvoice}
                disabled={!imageFile || isAnalyzing}
                className={`w-full py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-xl transition-all mt-4 ${
                  imageFile && !isAnalyzing
                    ? "bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-black shadow-amber-500/25 hover:brightness-105 active:scale-95 cursor-pointer"
                    : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                }`}
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw size={18} className="animate-spin text-amber-900" />
                    <span>جاري تحليل وقراءة الفاتورة بالذكاء الاصطناعي... ⏳</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    <span>🚀 ابدأ فحص الفاتورة واستخراج الأصناف فوراً</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          STEP 2: REVIEW & APPROVAL TABLE
      ═══════════════════════════════════════════════════════════ */}
      {step === "REVIEW" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Summary KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 bg-black/40 border border-white/10 rounded-2xl text-center">
              <span className="text-[11px] text-white/60 block">الموديلات المكتشفة:</span>
              <span className="text-xl font-black text-amber-400 font-mono">{items.length} موديل</span>
            </div>
            <div className="p-3.5 bg-black/40 border border-white/10 rounded-2xl text-center">
              <span className="text-[11px] text-white/60 block">إجمالي عدد القطع:</span>
              <span className="text-xl font-black text-[#00ff66] font-mono">{totalPieces} قطعة</span>
            </div>
            <div className="p-3.5 bg-black/40 border border-white/10 rounded-2xl text-center">
              <span className="text-[11px] text-white/60 block">إجمالي تكلفة الشراء:</span>
              <span className="text-xl font-black text-amber-300 font-mono">
                {calculatedTotalCost.toLocaleString("ar-EG")} <span className="text-xs font-normal">ج</span>
              </span>
            </div>
            <div className="p-3.5 bg-black/40 border border-white/10 rounded-2xl text-center">
              <span className="text-[11px] text-white/60 block">الفرع المستلم:</span>
              <span className="text-xs font-black text-white truncate block mt-1">
                🏬 {branches.find((b) => b.id === selectedBranchId)?.name || "فرع عباس العقاد"}
              </span>
            </div>
          </div>

          {/* Supplier & Invoice Meta */}
          <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex-1 space-y-1">
                <label className="font-bold text-white/80 block">المورد التابع له الفاتورة:</label>
                {!isAddingNewSupplier ? (
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedSupplierId}
                      onChange={(e) => setSelectedSupplierId(e.target.value)}
                      className="bg-[#181824] border border-white/15 text-white font-bold text-xs rounded-xl px-3 py-2 flex-1 focus:outline-none"
                    >
                      {suppliers.map((s) => (
                        <option key={s.id} value={s.id} className="bg-[#12121a]">
                          🚚 {s.name} ({s.phone || "بدون رقم"})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setIsAddingNewSupplier(true)}
                      className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-bold whitespace-nowrap"
                    >
                      + مورد جديد
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-black/40 p-3 rounded-xl border border-amber-500/30">
                    <input
                      type="text"
                      placeholder="اسم المورد الجديد *"
                      value={newSupplierName}
                      onChange={(e) => setNewSupplierName(e.target.value)}
                      className="bg-black/60 border border-white/20 rounded-xl px-2.5 py-1.5 text-white text-xs outline-none"
                    />
                    <input
                      type="tel"
                      placeholder="رقم الموبايل (اختياري)"
                      value={newSupplierPhone}
                      onChange={(e) => setNewSupplierPhone(e.target.value)}
                      className="bg-black/60 border border-white/20 rounded-xl px-2.5 py-1.5 text-white text-xs outline-none font-mono"
                    />
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        placeholder="رصيد بداية المدة"
                        value={newSupplierOpeningDebt || ""}
                        onChange={(e) => setNewSupplierOpeningDebt(parseFloat(e.target.value) || 0)}
                        className="bg-black/60 border border-white/20 rounded-xl px-2.5 py-1.5 text-white text-xs outline-none font-mono flex-1"
                      />
                      <button
                        type="button"
                        onClick={() => setIsAddingNewSupplier(false)}
                        className="p-1.5 text-white/50 hover:text-white"
                        title="إلغاء المورد الجديد"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Invoice Number & Ref */}
              <div className="flex gap-2">
                <div>
                  <label className="font-bold text-white/60 block mb-1">رقم الفاتورة:</label>
                  <input
                    type="text"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="bg-black/50 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-amber-300 font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-white/60 block mb-1">مرجع المورد:</label>
                  <input
                    type="text"
                    value={supplierInvoiceRef}
                    onChange={(e) => setSupplierInvoiceRef(e.target.value)}
                    placeholder="رقم الفاتورة الورقية"
                    className="bg-black/50 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Markup Actions */}
          <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white/70">تسعير سريع لهامش الربح:</span>
              <button
                type="button"
                onClick={() => applyMarkupAll(40)}
                className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold transition-all"
              >
                +40% ربح
              </button>
              <button
                type="button"
                onClick={() => applyMarkupAll(50)}
                className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold transition-all"
              >
                +50% ربح
              </button>
              <button
                type="button"
                onClick={() => applyMarkupAll(60)}
                className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold transition-all"
              >
                +60% ربح
              </button>
            </div>

            <button
              type="button"
              onClick={addNewItemRow}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <Plus size={14} className="text-amber-400" />
              <span>إضافة سطر يدوي</span>
            </button>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/30">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#151520] text-white/70 font-bold border-b border-white/10 text-[11px]">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">كود الصنف (تكويد بازار)</th>
                  <th className="p-3">اسم الموديل والقسم</th>
                  <th className="p-3 text-center">الكمية</th>
                  <th className="p-3 text-center">سعر التكلفة (ج)</th>
                  <th className="p-3 text-center">إجمالي الشراء (ج)</th>
                  <th className="p-3 text-center text-amber-400">سعر البيع المقترح (ج) 🏷️</th>
                  <th className="p-3 text-center">حذف</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {items.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-3 font-mono text-white/40">{idx + 1}</td>
                    <td className="p-3">
                      <input
                        type="text"
                        value={item.code}
                        onChange={(e) => updateItem(item.id, "code", e.target.value)}
                        className="bg-black/50 border border-white/15 rounded-lg px-2 py-1 text-xs font-mono font-bold text-amber-300 w-28 outline-none"
                      />
                      {item.priceRadar && item.priceRadar.hasDiscrepancy && (
                        <div className="text-[10px] text-amber-400 mt-1 flex items-center gap-1">
                          <AlertTriangle size={12} className="shrink-0" />
                          <span>{item.priceRadar.message}</span>
                        </div>
                      )}
                    </td>
                    <td className="p-3">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => updateItem(item.id, "name", e.target.value)}
                        className="bg-black/50 border border-white/15 rounded-lg px-2 py-1 text-xs text-white font-bold w-full max-w-xs outline-none"
                      />
                      <div className="flex items-center gap-1 mt-1">
                        <select
                          value={item.categorySlug}
                          onChange={(e) => updateItem(item.id, "categorySlug", e.target.value)}
                          className="bg-[#12121a] border border-white/10 text-[10px] text-white/60 rounded px-1.5 py-0.5 outline-none"
                        >
                          <option value="jackets">جاكت</option>
                          <option value="pants">بنطلون</option>
                          <option value="hoodies">هودي</option>
                          <option value="tracksuits">ترنج</option>
                          <option value="knitwear">بوكليت / تريكو</option>
                          <option value="tshirts">تيشرت</option>
                          <option value="shirts">قميص</option>
                        </select>
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, "quantity", e.target.value)}
                        className="bg-black/50 border border-white/15 rounded-lg px-2 py-1 text-xs font-mono font-bold text-white w-16 text-center outline-none"
                      />
                    </td>
                    <td className="p-3 text-center">
                      <input
                        type="number"
                        min={0}
                        value={item.costPrice}
                        onChange={(e) => updateItem(item.id, "costPrice", e.target.value)}
                        className="bg-black/50 border border-white/15 rounded-lg px-2 py-1 text-xs font-mono font-bold text-white w-20 text-center outline-none"
                      />
                    </td>
                    <td className="p-3 text-center font-mono font-bold text-white">
                      {(item.total || 0).toLocaleString("ar-EG")} ج
                    </td>
                    <td className="p-3 text-center">
                      <input
                        type="number"
                        min={0}
                        value={item.sellingPrice}
                        onChange={(e) => updateItem(item.id, "sellingPrice", e.target.value)}
                        className="bg-amber-500/10 border border-amber-500/40 rounded-lg px-2 py-1 text-xs font-mono font-black text-amber-300 w-24 text-center outline-none focus:border-amber-400"
                      />
                    </td>
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all"
                        title="حذف هذا السطر"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Payment & Execution Bar */}
          <div className="p-5 bg-gradient-to-r from-[#181824] to-[#12121a] border border-amber-500/30 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <label className="text-xs font-bold text-white/80 whitespace-nowrap">المدفوع نقداً للمورد (كاش):</label>
              <input
                type="number"
                min={0}
                max={calculatedTotalCost}
                value={paidAmount || ""}
                onChange={(e) => setPaidAmount(parseFloat(e.target.value) || 0)}
                placeholder="0"
                className="bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-emerald-400 font-bold w-32 outline-none text-center"
              />
              <span className="text-[11px] text-white/50">
                المتبقي مديونية: <span className="font-mono font-bold text-amber-300">{(calculatedTotalCost - (paidAmount || 0)).toLocaleString("ar-EG")} ج.م</span>
              </span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setStep("UPLOAD")}
                className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs transition-all"
              >
                الرجوع للصورة
              </button>

              <button
                type="button"
                onClick={handleFinalImport}
                disabled={isImporting || items.length === 0}
                className={`flex-1 sm:flex-none py-3.5 px-6 rounded-xl font-black text-xs shadow-xl transition-all flex items-center justify-center gap-2 ${
                  !isImporting && items.length > 0
                    ? "bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white shadow-emerald-500/20 active:scale-95 cursor-pointer"
                    : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                }`}
              >
                {isImporting ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    <span>جاري حفظ وتوريد الأصناف للمخزن...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle size={16} />
                    <span>تأكيد واعتماد الفاتورة وتوريد الأصناف للمخزن فوراً ✅</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          STEP 3: SUCCESS & CONFIRMATION
      ═══════════════════════════════════════════════════════════ */}
      {step === "SUCCESS" && importResult && (
        <div className="p-8 bg-gradient-to-br from-[#12121a] via-[#161424] to-[#12121a] border border-[#00ff66]/40 rounded-3xl text-center space-y-4 animate-in zoom-in-95 duration-200">
          <div className="w-16 h-16 rounded-3xl bg-[#00ff66]/20 border border-[#00ff66]/40 flex items-center justify-center text-[#00ff66] mx-auto text-3xl shadow-xl shadow-[#00ff66]/20">
            ✓
          </div>

          <div>
            <h3 className="text-xl font-black text-white">تم اعتماد وتوريد الفاتورة بنجاح في قاعدة البيانات! 🎉</h3>
            <p className="text-xs text-white/60 mt-1">
              تم تحديث أرصدة مخزن <strong className="text-amber-300">{importResult.branchName}</strong>، وإدراج الباركود والأسعار المقترحة، وتحديث حساب المورد.
            </p>
          </div>

          <div className="max-w-md mx-auto p-4 bg-black/40 border border-white/10 rounded-2xl grid grid-cols-2 gap-3 text-right text-xs">
            <div>
              <span className="text-white/50 block text-[10px]">رقم الفاتورة:</span>
              <span className="font-mono font-bold text-amber-400">{importResult.invoiceNumber}</span>
            </div>
            <div>
              <span className="text-white/50 block text-[10px]">المورد:</span>
              <span className="font-bold text-white">{importResult.supplierName}</span>
            </div>
            <div>
              <span className="text-white/50 block text-[10px]">عدد الموديلات والقطع:</span>
              <span className="font-bold text-white">{importResult.itemsCount} موديل ({importResult.totalPieces} قطعة)</span>
            </div>
            <div>
              <span className="text-white/50 block text-[10px]">إجمالي القيمة:</span>
              <span className="font-mono font-bold text-[#00ff66]">{(importResult.totalAmount || 0).toLocaleString("ar-EG")} ج.م</span>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              onClick={handleReset}
              className="py-3 px-6 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
            >
              مسح فاتورة توريد أخرى 📷
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
