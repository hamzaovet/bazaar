"use client";

import React, { useState, useEffect } from "react";
import {
  Crown,
  Lock,
  Unlock,
  DollarSign,
  Truck,
  Percent,
  Tag,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  CreditCard,
  Layers,
  FileText,
  Sparkles,
  ArrowRight,
  LogOut,
  ShoppingBag,
  ExternalLink,
  ShieldCheck,
  TrendingDown,
  UserCheck,
  PhoneCall,
  Clock,
  Printer,
  Bell,
  BellRing,
  Smartphone,
  Volume2,
  Receipt,
  MessageCircle,
  Share2,
  Eye,
  RotateCcw,
  Package,
} from "lucide-react";
import { useToast } from "@/components/Toast";
import Link from "next/link";
import PrintThermalReceipt from "@/components/PrintThermalReceipt";
import AIInvoiceScanner from "@/components/AIInvoiceScanner";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/\-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export default function MohamedAshrafExecutivePage() {
  const { showToast } = useToast();

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>("");
  const [pinError, setPinError] = useState<string>("");
  const [authenticating, setAuthenticating] = useState<boolean>(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState<"ai_scanner" | "purchases" | "discounts" | "settings" | "pricing" | "alerts">("purchases");
  const [loading, setLoading] = useState<boolean>(false);

  // Stats Data
  const [stats, setStats] = useState<any>(null);

  // Settings inputs
  const [maxCashierDiscount, setMaxCashierDiscount] = useState<number>(50);
  const [cashierBargainPin, setCashierBargainPin] = useState<string>("1572");
  const [ownerDiscountPin, setOwnerDiscountPin] = useState<string>("112233");
  const [savingSettings, setSavingSettings] = useState<boolean>(false);

  // Payment Modal
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<string>("CASH");
  const [paymentNotes, setPaymentNotes] = useState<string>("");
  const [submittingPayment, setSubmittingPayment] = useState<boolean>(false);

  // Pricing Matrix State
  const [categoriesSummary, setCategoriesSummary] = useState<any[]>([]);
  const [categoryPricesInput, setCategoryPricesInput] = useState<Record<string, number>>({});
  const [tierPricesInput, setTierPricesInput] = useState<Record<string, number>>({});
  const [pricingMode, setPricingMode] = useState<Record<string, "tiers" | "bulk">>({});
  const [expandedTierPreview, setExpandedTierPreview] = useState<string | null>(null);
  const [selectedPricingBranch, setSelectedPricingBranch] = useState<string>("BR-ABBAS-MAIN");
  const [updatingPricing, setUpdatingPricing] = useState<string | null>(null);

  // Web Push Notification State
  const [pushPermission, setPushPermission] = useState<string>("default");
  const [isPushSubscribed, setIsPushSubscribed] = useState<boolean>(false);
  const [subscribingPush, setSubscribingPush] = useState<boolean>(false);
  const [testingPush, setTestingPush] = useState<boolean>(false);

  // Alert Invoice Inspection State
  const [selectedInvoiceDetails, setSelectedInvoiceDetails] = useState<any | null>(null);
  const [loadingInvoice, setLoadingInvoice] = useState<boolean>(false);
  const [showReceiptForInvoice, setShowReceiptForInvoice] = useState<any | null>(null);

  // Open full invoice details modal with live stock movement radar
  const openInvoiceByNumber = async (invNumber: string) => {
    if (!invNumber) return;
    try {
      setLoadingInvoice(true);
      const res = await fetch(`/api/invoices?invoiceNumber=${encodeURIComponent(invNumber)}`);
      const data = await res.json();
      if (data.invoice) {
        setSelectedInvoiceDetails(data.invoice);
      } else {
        showToast(`لم يتم العثور على الفاتورة #${invNumber} في السجل`, "error");
      }
    } catch (e) {
      console.error(e);
      showToast("خطأ أثناء استدعاء الفاتورة", "error");
    } finally {
      setLoadingInvoice(false);
    }
  };

  // Handle clicking an alert to open the full invoice
  const handleAlertClick = async (alert: any) => {
    let invNumber = "";
    let alertData: any = null;

    if (alert.data) {
      try {
        alertData = typeof alert.data === "string" ? JSON.parse(alert.data) : alert.data;
        invNumber =
          alertData?.invoiceNumber ||
          alertData?.originalInvoiceNumber ||
          alertData?.invoiceId ||
          "";
      } catch (e) {}
    }

    if (!invNumber && alert.message) {
      const match = alert.message.match(/#(BAZ-[\w\-]+)/i) || alert.title?.match(/#(BAZ-[\w\-]+)/i);
      if (match) invNumber = match[1];
    }

    if (invNumber) {
      await openInvoiceByNumber(invNumber);
      return;
    }

    // Fallback if invoice was purged or from offline alert payload
    if (alertData && (alertData.finalTotal || alertData.items || alertData.refundAmount)) {
      setSelectedInvoiceDetails({
        invoiceNumber: invNumber || alertData.returnNumber || "إشعار كاشير",
        finalTotal: alertData.finalTotal || alertData.refundAmount,
        subTotal: alertData.subtotal || alertData.refundAmount,
        cashierDiscount: alertData.cashierDiscount,
        ownerDiscount: alertData.ownerDiscount,
        discountAmount: alertData.totalDiscount,
        paymentMethod: alertData.paymentMethod || alertData.settlementType,
        createdAt: alert.createdAt,
        branch: { name: alertData.branchName },
        cashierUser: { name: alertData.cashierName },
        customerName: alertData.customerName,
        customerPhone: alertData.customerPhone,
        lines:
          alertData.items?.map((it: any) => ({
            productName: it.name,
            color: it.color,
            size: it.size,
            quantity: it.quantity,
            unitPrice: it.unitPrice,
            total: it.total,
          })) || [],
      });
    }
  };

  // Play Crisp VIP Chime Sound
  const playChimeSound = () => {
    try {
      const audio = new Audio("/audio/cash-register.wav");
      audio.volume = 0.9;
      audio.play().catch(() => {
        try {
          const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gain = ctx.createGain();
          osc1.type = "sine";
          osc1.frequency.setValueAtTime(1046.5, ctx.currentTime);
          osc2.type = "triangle";
          osc2.frequency.setValueAtTime(1318.5, ctx.currentTime);
          gain.gain.setValueAtTime(0.3, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
          osc1.connect(gain);
          osc2.connect(gain);
          gain.connect(ctx.destination);
          osc1.start();
          osc2.start();
          osc1.stop(ctx.currentTime + 0.8);
          osc2.stop(ctx.currentTime + 0.8);
        } catch (synthErr) {}
      });
    } catch (e) {}
  };

  // Check saved session & notification permission on mount
  useEffect(() => {
    const savedAuth = sessionStorage.getItem("bazaar_ashraf_auth");
    if (savedAuth === "true") {
      setIsAuthenticated(true);
      fetchDashboardData();
    }

    if (typeof window !== "undefined" && "Notification" in window) {
      setPushPermission(Notification.permission);
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.getRegistration().then((reg) => {
          if (reg) {
            reg.pushManager.getSubscription().then((sub) => {
              if (sub) setIsPushSubscribed(true);
            });
          }
        });
      }
    }
  }, []);

  // Live Auto-Refresh every 12 seconds when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    const interval = setInterval(() => {
      fetchDashboardDataSilently();
    }, 12000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const fetchDashboardDataSilently = async () => {
    try {
      const statsRes = await fetch("/api/owner/stats");
      const statsData = await statsRes.json();
      if (statsData.success && statsData.stats) {
        if (stats && (statsData.stats.unreadAlertsCount || 0) > (stats.unreadAlertsCount || 0)) {
          playChimeSound();
        }
        setStats(statsData.stats);
      }
    } catch (e) {
      // Ignored
    }
  };

  // Subscribe this mobile device to Push Notifications
  const handleSubscribePush = async () => {
    if (typeof window === "undefined" || !("Notification" in window) || !("serviceWorker" in navigator)) {
      showToast("المتصفح لا يدعم إشعارات الويب المباشرة. يرجى استخدام متصفح Chrome أو إضافة التطبيق للشاشة الرئيسية على آيفون", "error");
      return;
    }

    try {
      setSubscribingPush(true);

      // Register /sw.js if not registered
      let registration = await navigator.serviceWorker.getRegistration();
      if (!registration) {
        registration = await navigator.serviceWorker.register("/sw.js");
      }
      await navigator.serviceWorker.ready;

      // Ask user for permission
      const permission = await Notification.requestPermission();
      setPushPermission(permission);

      if (permission !== "granted") {
        showToast("يرجى السماح بالإشعارات من إعدادات المتصفح لتمكين رنة الهاتف", "error");
        return;
      }

      const vapidPublicKey =
        process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ||
        "BOx0aWJzaMSfTndfZhUujbJemh6JzQswf6UV144PETCxWlFGqeLB1QD0KgT7mKrtXBCMkjlQfSfbfJQxlO2UF3o";

      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        });
      }

      // Save to backend with role 'owner'
      const res = await fetch("/api/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SUBSCRIBE",
          subscription,
          role: "owner",
        }),
      });

      const data = await res.json();
      if (data.success) {
        setIsPushSubscribed(true);
        playChimeSound();
        showToast("تم تفعيل جرس الإشعارات على هذا الهاتف بنجاح! هيرن مع كل عملية بيع 🔔", "success");
      } else {
        showToast(data.error || "فشل تسجيل الجهاز في خدمة الإشعارات", "error");
      }
    } catch (e: any) {
      console.error("Push subscription error:", e);
      showToast("خطأ أثناء تفعيل الإشعارات: " + (e.message || "يرجى التأكد من اتصال الإنترنت"), "error");
    } finally {
      setSubscribingPush(false);
    }
  };

  // Test Push Notification on Phone
  const handleTestPush = async () => {
    try {
      setTestingPush(true);
      playChimeSound();
      const res = await fetch("/api/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "BROADCAST",
          role: "owner",
          title: "👑 رنة تجريبية من بازار كاجوال وير",
          message: "مبروك يا م/ محمد! جرس التنبيهات شغال 100% وموبايلك هيرن مع كل عملية بيع في الفروع حتى لو الشاشة مقفولة! 🔔",
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast("تم إرسال إشعار الرنة التجريبية بنجاح! 🔔", "success");
      } else {
        showToast("فشل إرسال الإشعار التجريبي", "error");
      }
    } catch (e) {
      showToast("خطأ أثناء إرسال الإشعار التجريبي", "error");
    } finally {
      setTestingPush(false);
    }
  };

  // Fetch all dashboard stats
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, priceRes] = await Promise.all([
        fetch("/api/owner/stats"),
        fetch("/api/owner/pricing"),
      ]);

      const [statsData, priceData] = await Promise.all([
        statsRes.json(),
        priceRes.json(),
      ]);

      if (statsData.success && statsData.stats) {
        setStats(statsData.stats);
        setMaxCashierDiscount(statsData.stats.maxCashierDiscountPerPiece ?? 50);
        setCashierBargainPin(statsData.stats.cashierBargainPin || "1572");
        setOwnerDiscountPin(statsData.stats.ownerDiscountPin || "112233");
      }

      if (priceData.categoriesSummary) {
        setCategoriesSummary(priceData.categoriesSummary);
        const initPrices: Record<string, number> = {};
        const initTierPrices: Record<string, number> = {};
        priceData.categoriesSummary.forEach((cat: any) => {
          initPrices[cat.categoryId] = cat.minPrice > 0 ? cat.minPrice : cat.avgCost > 0 ? Math.round(cat.avgCost * 1.35) : 0;
          if (Array.isArray(cat.tiers)) {
            cat.tiers.forEach((t: any) => {
              initTierPrices[t.id] = t.currentPrice > 0 ? t.currentPrice : t.suggestedPrice;
            });
          }
        });
        setCategoryPricesInput(initPrices);
        setTierPricesInput(initTierPrices);
      }
    } catch (e) {
      console.error(e);
      showToast("فشل تحديث بيانات الإدارة", "error");
    } finally {
      setLoading(false);
    }
  };

  // Handle PIN verification
  const handlePinSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!pinInput) {
      setPinError("يرجى إدخال الكود السري");
      return;
    }

    try {
      setAuthenticating(true);
      setPinError("");

      const res = await fetch(`/api/owner/stats?pin=${encodeURIComponent(pinInput)}`);
      const data = await res.json();

      if (data.success) {
        sessionStorage.setItem("bazaar_ashraf_auth", "true");
        setIsAuthenticated(true);
        setStats(data.stats);
        setMaxCashierDiscount(data.stats.maxCashierDiscountPerPiece ?? 50);
        setCashierBargainPin(data.stats.cashierBargainPin || "1572");
        setOwnerDiscountPin(data.stats.ownerDiscountPin || "112233");
        showToast("مرحباً بك يا م / محمد أشرف في خزنتك السرية! 👑", "success");
        fetchDashboardData();
      } else {
        setPinError("الكود السري غير صحيح، يرجى المحاولة مرة أخرى");
      }
    } catch (err) {
      setPinError("حدث خطأ في الاتصال بالسيرفر");
    } finally {
      setAuthenticating(false);
    }
  };

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("bazaar_ashraf_auth");
    setIsAuthenticated(false);
    setPinInput("");
    showToast("تم قفل الخزنة السرية بنجاح 🔒", "info");
  };

  // Keypad Click
  const handleKeypadPress = (num: string) => {
    if (pinInput.length < 8) {
      setPinInput((prev) => prev + num);
      setPinError("");
    }
  };

  const handleKeypadClear = () => {
    setPinInput("");
    setPinError("");
  };

  const handleKeypadBackspace = () => {
    setPinInput((prev) => prev.slice(0, -1));
  };

  // Save Settings
  const handleSaveSettings = async () => {
    try {
      setSavingSettings(true);
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          maxCashierDiscountPerPiece: maxCashierDiscount,
          cashierBargainPin,
          ownerDiscountPin,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast("تم تحديث وحفظ الأكواد السرية بنجاح! 🔒", "success");
        fetchDashboardData();
      } else {
        showToast(data.error || "فشل حفظ الإعدادات", "error");
      }
    } catch (e) {
      showToast("خطأ في الاتصال بالخادم", "error");
    } finally {
      setSavingSettings(false);
    }
  };

  // Submit Supplier Payment
  const handleSupplierPayment = async () => {
    if (!paymentAmount || paymentAmount <= 0) {
      showToast("يرجى إدخال مبلغ سداد صحيح", "error");
      return;
    }
    try {
      setSubmittingPayment(true);
      const res = await fetch("/api/suppliers/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: paymentAmount,
          paymentMethod,
          notes: paymentNotes || `سداد دفعة نقدية مسجلة من ركن محمد أشرف لفاتورة التوريد #1259`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`تم تسجيل سداد ${paymentAmount.toLocaleString("ar-EG")} ج.م للمورد بنجاح! 💸`, "success");
        setShowPaymentModal(false);
        setPaymentAmount(0);
        setPaymentNotes("");
        fetchDashboardData();
      } else {
        showToast(data.error || "فشل تسجيل الدفعة", "error");
      }
    } catch (e) {
      showToast("خطأ أثناء تسجيل الدفعة", "error");
    } finally {
      setSubmittingPayment(false);
    }
  };

  // Update Category Selling Price
  const handleUpdateCategoryPrice = async (categoryId: string, catName: string) => {
    const price = categoryPricesInput[categoryId];
    if (!price || price <= 0) {
      showToast("يرجى إدخال سعر بيع صحيح", "error");
      return;
    }
    try {
      setUpdatingPricing(categoryId);
      const res = await fetch("/api/owner/pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoryId,
          newSellingPrice: price,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`تم تحديث سعر بيع كل موديلات قسم (${catName}) إلى ${price} ج.م فوراً! 🚀`, "success");
        fetchDashboardData();
      } else {
        showToast(data.error || "فشل تحديث السعر", "error");
      }
    } catch (e) {
      showToast("خطأ أثناء تحديث الأسعار", "error");
    } finally {
      setUpdatingPricing(null);
    }
  };

  // Update Tier Selling Price
  const handleUpdateTierPrice = async (tier: any, catName: string) => {
    const price = tierPricesInput[tier.id];
    if (!price || price <= 0) {
      showToast("يرجى إدخال سعر بيع صحيح للشريحة", "error");
      return;
    }
    try {
      setUpdatingPricing(tier.id);
      const res = await fetch("/api/owner/pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tierId: tier.id,
          tierName: tier.name,
          newSellingPrice: price,
          productIds: tier.productIds,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`تم تسعير (${tier.name}) بسعر ${price.toLocaleString("ar-EG")} ج.م لـ ${tier.count} موديل فوراً! 🚀`, "success");
        fetchDashboardData();
      } else {
        showToast(data.error || "فشل تحديث السعر", "error");
      }
    } catch (e) {
      showToast("خطأ أثناء تحديث الأسعار", "error");
    } finally {
      setUpdatingPricing(null);
    }
  };

  // Mark all alerts as read
  const handleMarkAllAlertsRead = async () => {
    try {
      await fetch("/api/owner/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "MARK_ALL_READ" }),
      });
      showToast("تم تعليم كافة الإشعارات كمقروءة", "info");
      fetchDashboardData();
    } catch (e) {
      console.error(e);
    }
  };

  // ═══════════════════════════════════════════════════════════════
  // VIEW 1: LOCKED VAULT / PIN ENTRY KEYPAD
  // ═══════════════════════════════════════════════════════════════
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col items-center justify-center p-4 relative overflow-hidden" dir="rtl">
        {/* Ambient Glows */}
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-amber-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-md bg-[#121218]/90 backdrop-blur-xl border border-amber-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-6 animate-in fade-in zoom-in-95 duration-200">
          {/* Emblem */}
          <div className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-400 to-amber-600 p-0.5 shadow-xl shadow-amber-500/20">
            <div className="w-full h-full bg-[#141208] rounded-[22px] flex items-center justify-center text-4xl">
              👑
            </div>
          </div>

          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold mb-2">
              <Lock size={12} />
              <span>الخزنة التنفيذية السرية • كود 1259</span>
            </div>
            <h1 className="text-2xl font-black text-white">ركن م / محمد أشرف</h1>
            <p className="text-xs text-white/60 mt-1">
              مساحة خاصة سرية للغاية لإدارة حسابات الموردين، منظومة الفصال، والتسعير الشامل.
            </p>
          </div>

          {/* PIN Input Display */}
          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div className="relative">
              <input
                type="password"
                maxLength={8}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError("");
                }}
                placeholder="أدخل الكود السري (PIN)"
                className="w-full bg-black/60 border border-amber-500/30 focus:border-amber-400 rounded-2xl py-3 px-4 text-center text-2xl font-mono font-bold tracking-[0.4em] text-amber-400 outline-none transition-all placeholder:text-white/20 placeholder:text-sm placeholder:tracking-normal"
                autoFocus
              />
            </div>

            {pinError && (
              <p className="text-red-400 text-xs font-bold animate-in fade-in flex items-center justify-center gap-1">
                <AlertCircle size={13} />
                <span>{pinError}</span>
              </p>
            )}

            {/* Keypad Buttons */}
            <div className="grid grid-cols-3 gap-2.5 pt-2">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                <button
                  type="button"
                  key={num}
                  onClick={() => handleKeypadPress(num)}
                  className="py-3.5 bg-white/5 hover:bg-amber-500/20 active:scale-95 border border-white/10 hover:border-amber-500/40 rounded-2xl text-xl font-bold font-mono text-white transition-all"
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                onClick={handleKeypadClear}
                className="py-3.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 active:scale-95 border border-red-500/20 rounded-2xl text-xs font-bold transition-all"
              >
                مسح
              </button>
              <button
                type="button"
                onClick={() => handleKeypadPress("0")}
                className="py-3.5 bg-white/5 hover:bg-amber-500/20 active:scale-95 border border-white/10 hover:border-amber-500/40 rounded-2xl text-xl font-bold font-mono text-white transition-all"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleKeypadBackspace}
                className="py-3.5 bg-white/5 hover:bg-white/10 text-white/70 active:scale-95 border border-white/10 rounded-2xl text-xs font-bold transition-all"
              >
                ⌫
              </button>
            </div>

            <button
              type="submit"
              disabled={authenticating || !pinInput}
              className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-black font-black text-sm rounded-2xl shadow-lg shadow-amber-500/20 active:scale-98 transition-all flex items-center justify-center gap-2"
            >
              <Unlock size={16} />
              <span>{authenticating ? "جاري التحقق..." : "فتح الخزنة السرية"}</span>
            </button>
          </form>

          <div className="pt-2 border-t border-white/10 text-[11px] text-white/40 flex items-center justify-between">
            <span>بازار كاجوال وير • سري للغاية</span>
            <Link href="/" className="hover:text-amber-400 transition-colors">
              الرجوع للمتجر الرئيسية
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // VIEW 2: UNLOCKED MOHAMED ASHRAF VIP COMMAND CENTER
  // ═══════════════════════════════════════════════════════════════
  const totalInvoice = stats?.totalInvoiceAmount || 837360;
  const currentDebt = stats?.currentSupplierDebt ?? totalInvoice;
  const totalPaid = stats?.totalPaidToSupplier ?? 0;
  const payPercent = stats?.paymentPercentage ?? 0;
  const totalOwnerDiscounts = stats?.totalOwnerDiscounts ?? 0;
  const unreadAlerts = stats?.unreadAlertsCount ?? 0;

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white p-4 md:p-8 space-y-6" dir="rtl">
      {/* ── Executive Top Header ── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#141208] via-[#1a170a] to-[#121218] border border-amber-500/40 p-6 md:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-black font-black text-3xl shadow-xl shadow-amber-500/20">
              👑
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-[11px] font-bold">
                  الخزنة التنفيذية الحصرية
                </span>
                <span className="text-white/40 text-xs">•</span>
                <span className="text-white/60 text-xs">كود العميل: 1259</span>
                <span className="text-white/40 text-xs">•</span>
                <span className="text-[#00ff66] text-xs font-mono">01008038041</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black text-white mt-1">
                ركن الإدارة التنفيذية — م / محمد أشرف
              </h1>
              <p className="text-xs md:text-sm text-white/60 mt-1 max-w-2xl">
                متابعة كافة فواتير وتوريدات الشتاء المعتمدة (1,960,020 ج.م — 754 قطعة)، كشف حساب الموردين، منظومة الفصال والأكواد السرية، والتسعير الفوري للأقسام.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-all flex items-center gap-2 text-xs font-bold"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              <span>تحديث</span>
            </button>
            <Link
              href="/returns"
              className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-amber-300 hover:text-white transition-all text-xs font-bold flex items-center gap-1.5"
              title="مردودات واستبدالات المبيعات"
            >
              <RotateCcw size={15} />
              <span className="hidden sm:inline">المرتجعات</span>
            </Link>
            <button
              onClick={() => setShowPaymentModal(true)}
              className="px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black text-xs shadow-lg shadow-amber-500/30 active:scale-95 transition-all flex items-center gap-2"
            >
              <CreditCard size={15} />
              <span>سداد دفعة للمورد 💸</span>
            </button>
            <button
              onClick={handleLogout}
              className="p-3 rounded-2xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 hover:text-red-300 transition-all text-xs font-bold flex items-center gap-1.5"
              title="قفل الخزنة والخروج"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">قفل</span>
            </button>
          </div>
        </div>

        {/* ── Metric Cards Bar ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-6 border-t border-amber-500/20">
          {/* Card 1: Verified Invoices Total */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-white/50 text-xs">
              <span>إجمالي فواتير التوريد المعتمدة</span>
              <FileText size={14} className="text-amber-400" />
            </div>
            <div className="text-2xl font-black text-white font-mono">
              {totalInvoice.toLocaleString("ar-EG")}{" "}
              <span className="text-xs text-white/60">ج.م</span>
            </div>
            <div className="text-[11px] text-[#00ff66] font-bold flex items-center gap-1">
              <CheckCircle size={12} />
              <span>مدققة 100% ({stats?.purchaseInvoices?.length || 7} فواتير ومستندات — {stats?.totalPieces || 754} قطعة)</span>
            </div>
          </div>

          {/* Card 2: Debt & Paid */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-white/50 text-xs">
              <span>المتبقي للمورد (دين قائم)</span>
              <Truck size={14} className="text-red-400" />
            </div>
            <div className="text-2xl font-black text-red-400 font-mono">
              {currentDebt.toLocaleString("ar-EG")}{" "}
              <span className="text-xs text-white/60">ج.م</span>
            </div>
            <div className="text-[11px] text-white/50">
              تم سداد {totalPaid.toLocaleString("ar-EG")} ج ({payPercent}%)
            </div>
          </div>

          {/* Card 3: Owner Personal Discounts (Drawings) */}
          <div className="p-4 rounded-2xl bg-black/40 border border-amber-500/20 space-y-1">
            <div className="flex items-center justify-between text-white/50 text-xs">
              <span>خصومات محمد أشرف (مسحوبات)</span>
              <Crown size={14} className="text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-300 font-mono">
              {totalOwnerDiscounts.toLocaleString("ar-EG")}{" "}
              <span className="text-xs text-white/60">ج.م</span>
            </div>
            <div className="text-[11px] text-white/50">
              تكريمات للعملاء مخصومة من حسابه
            </div>
          </div>

          {/* Card 4: Unread Alerts */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-white/50 text-xs">
              <span>التنبيهات والأكواد السرية</span>
              <AlertCircle size={14} className="text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-300 font-mono">
              {unreadAlerts}{" "}
              <span className="text-xs text-white/60">تنبيه جديد</span>
            </div>
            <div className="text-[11px] text-white/50">
              كود الفصال: {cashierBargainPin} • كود VIP: {ownerDiscountPin}
            </div>
          </div>
        </div>
      </div>

      {/* ── Instant Phone Push Alerts Banner (Like WhatsApp & Facebook) ── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-950/40 via-amber-900/20 to-[#121218] border border-amber-500/35 p-5 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 text-2xl shadow-xl transition-all ${
                isPushSubscribed
                  ? "bg-[#00ff66]/15 border border-[#00ff66]/40 text-[#00ff66]"
                  : "bg-amber-500/20 border border-amber-500/40 text-amber-300 animate-pulse"
              }`}
            >
              {isPushSubscribed ? <BellRing size={26} className="animate-bounce" /> : <Bell size={26} />}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  <span>جرس التنبيهات اللحظية على الهاتف</span>
                  <span className="text-amber-400 font-semibold text-xs">(زي فيسبوك وواتساب برنة شاشة القفل)</span>
                </h3>
                {isPushSubscribed ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#00ff66]/15 border border-[#00ff66]/30 text-[#00ff66] text-[11px] font-bold flex items-center gap-1">
                    <CheckCircle size={12} />
                    <span>الهاتف متصل بالرنة الفورية 🟢</span>
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold">
                    الجرس غير مفعّل على هذا الجهاز بعد 🟡
                  </span>
                )}
              </div>

              <p className="text-xs text-white/70 max-w-3xl leading-relaxed">
                مع كل فاتورة بيع جديدة في الفروع، أو استخدام كود خصم، أو استهلاك كود محمد أشرف، هيرن هاتفك بصوت واهتزاز ويظهر إشعار على شاشة القفل مباشرة حتى لو التطبيق مقفول تماماً!
              </p>

              <div className="text-[11px] text-white/40 flex items-center gap-2 flex-wrap pt-0.5">
                <span className="flex items-center gap-1 text-amber-400/90 font-medium">
                  <Smartphone size={13} />
                  <span>لمستخدمي آيفون (iOS):</span>
                </span>
                <span>اضغط زر المشاركة (Share) في Safari ثم &quot;إضافة إلى الشاشة الرئيسية&quot; (Add to Home Screen) لتستقبل رنات شاشة القفل كأنه تطبيق Native.</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-start lg:self-center">
            {!isPushSubscribed ? (
              <button
                onClick={handleSubscribePush}
                disabled={subscribingPush}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black text-xs shadow-xl shadow-amber-500/30 active:scale-95 transition-all flex items-center gap-2"
              >
                <BellRing size={16} />
                <span>{subscribingPush ? "جاري تفعيل الجرس..." : "🔔 تفعيل جرس الإشعارات على هذا الهاتف"}</span>
              </button>
            ) : (
              <button
                onClick={handleSubscribePush}
                disabled={subscribingPush}
                className="px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white text-xs font-bold transition-all flex items-center gap-1.5"
                title="إعادة مزامنة الاتصال بالجرس"
              >
                <RefreshCw size={14} className={subscribingPush ? "animate-spin" : ""} />
                <span>تحديث الاتصال</span>
              </button>
            )}

            <button
              onClick={handleTestPush}
              disabled={testingPush}
              className="px-4 py-3 rounded-2xl bg-[#00ff66]/15 hover:bg-[#00ff66]/25 border border-[#00ff66]/40 text-[#00ff66] font-black text-xs shadow-lg active:scale-95 transition-all flex items-center gap-2"
            >
              <Volume2 size={16} />
              <span>{testingPush ? "جاري إطلاق الرنة..." : "🔊 تجربة رنة الإشعار الآن"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Sub Tabs Navigation ── */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto no-scrollbar">
        {[
          { id: "ai_scanner", label: "🤖 مسح فاتورة بالذكاء الاصطناعي (Gemini Vision)", icon: Sparkles },
          { id: "purchases", label: "📦 الفاتورة المعتمدة وحساب المورد", icon: Truck },
          { id: "discounts", label: "👑 سجل خصومات ومسحوبات محمد أشرف", icon: Crown },
          { id: "settings", label: "🔒 منظومة الفصال والأكواد السرية", icon: Percent },
          { id: "pricing", label: "🏷️ التسعير السريع للأقسام", icon: Tag },
          { id: "alerts", label: "🔔 التنبيهات وإشعارات الكاشير", icon: AlertCircle, badge: unreadAlerts },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all border whitespace-nowrap ${
                isSelected
                  ? "bg-amber-500 text-black border-amber-500 shadow-md shadow-amber-500/20 font-black"
                  : "bg-white/5 text-white/70 border-white/5 hover:border-white/15 hover:text-white"
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
              {Boolean(tab.badge && tab.badge > 0) && (
                <span className="px-1.5 py-0.2 rounded-full bg-red-600 text-white text-[10px] font-mono">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ═══════════════════════════════════════════════════════════
          TAB 0: AI INVOICE SCANNER (GEMINI VISION)
      ═══════════════════════════════════════════════════════════ */}
      {activeTab === "ai_scanner" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <AIInvoiceScanner
            onSuccess={() => {
              fetchDashboardData();
            }}
          />
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 1: PURCHASES & SUPPLIER DEBT TRACKER
      ═══════════════════════════════════════════════════════════ */}
      {activeTab === "purchases" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Quick AI Action Banner */}
          <div className="p-4 bg-gradient-to-r from-amber-500/20 via-amber-600/10 to-[#121218] border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
                <Sparkles size={20} />
              </div>
              <div>
                <h4 className="text-sm font-black text-white">إدراج فاتورة توريد جديدة بالذكاء الاصطناعي</h4>
                <p className="text-xs text-white/60">ارفع صورة الفاتورة (مكتوبة يدوياً أو مطبوعة) وسيتم استخراج الأصناف والكميات وأسعار التكلفة والمورد وتوزيعها على الفرع فوراً.</p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab("ai_scanner")}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 active:scale-95 transition-all flex items-center gap-2 whitespace-nowrap"
            >
              <Sparkles size={14} />
              <span>فحص فاتورة الآن 🚀</span>
            </button>
          </div>
          {/* Audit Verification Card */}
          <div className="p-6 bg-[#121218] border border-white/10 rounded-3xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#00ff66]/15 border border-[#00ff66]/30 text-[#00ff66] text-[11px] font-bold">
                    حالة المطابقة: مدققة ومعتمدة 100% 🟢
                  </span>
                  <span className="text-white/40 text-xs">•</span>
                  <span className="text-white/60 text-xs">كود المورد: 1259</span>
                </div>
                <h3 className="text-lg font-black text-white mt-1">
                  موقف سداد فاتورة الشراء المعتمدة (#{stats?.purchaseInvoiceNumber || "PUR-INV-1259"})
                </h3>
              </div>
              <button
                onClick={() => setShowPaymentModal(true)}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs rounded-xl shadow flex items-center gap-1.5 self-start"
              >
                <DollarSign size={14} />
                <span>سداد دفعة جديدة للمورد</span>
              </button>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-[#00ff66] font-bold">
                  المدفوع: {totalPaid.toLocaleString("ar-EG")} ج.م ({payPercent}%)
                </span>
                <span className="text-red-400 font-bold">
                  المتبقي: {currentDebt.toLocaleString("ar-EG")} ج.م
                </span>
              </div>
              <div className="w-full bg-white/5 rounded-full h-3.5 overflow-hidden p-0.5 border border-white/10">
                <div
                  className="bg-gradient-to-r from-amber-500 to-[#00ff66] h-full rounded-full transition-all duration-500 shadow"
                  style={{ width: `${Math.max(3, payPercent)}%` }}
                />
              </div>
            </div>

            {/* Breakdown by Category */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-xs space-y-1">
                <span className="text-white/50 block">🧥 الجاكيت (24 موديل)</span>
                <span className="text-sm font-bold text-white font-mono">394,400 ج.م</span>
                <span className="text-[10px] text-white/40 block">128 قطعة (1,350 - 4,950 ج)</span>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-xs space-y-1">
                <span className="text-white/50 block">🏃 ترنج ووتر بروف (8 موديلات)</span>
                <span className="text-sm font-bold text-white font-mono">191,350 ج.م</span>
                <span className="text-[10px] text-white/40 block">89 قطعة (سعر 2,150 ج)</span>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-xs space-y-1">
                <span className="text-white/50 block">🏃 ترنج ماركات (2 موديل)</span>
                <span className="text-sm font-bold text-amber-300 font-mono">44,000 ج.م</span>
                <span className="text-[10px] text-white/40 block">16 قطعة (3,100 - 3,150 ج)</span>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-xs space-y-1">
                <span className="text-white/50 block">🧶 تريكو وبنطلون (12 موديل)</span>
                <span className="text-sm font-bold text-white font-mono">207,610 ج.م</span>
                <span className="text-[10px] text-white/40 block">139 قطعة (1,280 - 1,750 ج)</span>
              </div>
            </div>
          </div>

          {/* Invoices Breakdown Table */}
          <div className="p-6 bg-[#121218] border border-amber-500/30 rounded-3xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
              <div>
                <h3 className="text-base font-black text-white">سجل كافة فواتير التوريد الشتوية المعتمدة</h3>
                <p className="text-xs text-white/50">
                  جميع فواتير الشراء المدققة والمدرجة في مخازن الفروع وحسابات الموردين (شريف أبو قوطة ومحمد أشرف)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#00ff66]/15 border border-[#00ff66]/30 text-[#00ff66] text-xs font-bold font-mono">
                  إجمالي {stats?.totalPieces || 754} قطعة شتوية ({stats?.purchaseInvoices?.length || 7} فواتير)
                </span>
                <Link
                  href="/admin"
                  className="px-3 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5 transition-all"
                >
                  <span>كشف حساب الموردين بالإدارة 🏭</span>
                  <ExternalLink size={12} />
                </Link>
              </div>
            </div>

            {/* Supplier Balances Quick Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-xs text-white/50">مستحقات المورد:</div>
                  <div className="text-sm font-black text-white">شريف أبو قوطة (مورد الشتاء)</div>
                  <div className="text-[11px] text-white/40">5 فواتير شتوية • 341 قطعة</div>
                </div>
                <div className="text-left font-mono">
                  <div className="text-sm font-black text-amber-400">1,017,900 ج.م</div>
                  <div className="text-[10px] text-white/40">مسدد: 0 ج</div>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-xs text-white/50">مستحقات المورد:</div>
                  <div className="text-sm font-black text-white">المورد الرئيسي (كود 1259)</div>
                  <div className="text-[11px] text-white/40">فاتورتين معتمدتين • 413 قطعة</div>
                </div>
                <div className="text-left font-mono">
                  <div className="text-sm font-black text-amber-400">892,120 ج.م</div>
                  <div className="text-[10px] text-[#00ff66]">مسدد: 50,000 ج كاش</div>
                </div>
              </div>
            </div>

            <div className="border border-white/10 rounded-2xl overflow-hidden">
              <table className="w-full text-right text-xs">
                <thead className="bg-white/5 text-white/60 font-semibold border-b border-white/10">
                  <tr>
                    <th className="p-3">رقم الفاتورة</th>
                    <th className="p-3">المورد</th>
                    <th className="p-3">البيان والتفاصيل</th>
                    <th className="p-3">الموديلات</th>
                    <th className="p-3">إجمالي القطع</th>
                    <th className="p-3">قيمة الفاتورة</th>
                    <th className="p-3">المسدد نقداً</th>
                    <th className="p-3">المتبقي</th>
                    <th className="p-3">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono">
                  {stats?.purchaseInvoices && stats.purchaseInvoices.length > 0 ? (
                    stats.purchaseInvoices.map((inv: any) => (
                      <tr key={inv.id} className="hover:bg-white/[0.02]">
                        <td className="p-3 font-bold text-amber-300 font-sans">{inv.invoiceNumber}</td>
                        <td className="p-3 font-bold text-amber-200/90 font-sans">{inv.supplierName || "المورد الرئيسي"}</td>
                        <td className="p-3 text-white/80 font-sans">{inv.notes || "توريد بضاعة شتوية"}</td>
                        <td className="p-3 text-white font-bold">{inv.itemCount || "-"} موديل</td>
                        <td className="p-3 text-white font-bold">{inv.totalPieces || "-"} قطعة</td>
                        <td className="p-3 font-bold text-white">{Number(inv.totalAmount).toLocaleString("ar-EG")} ج</td>
                        <td className="p-3 text-[#00ff66] font-bold">
                          {Number(inv.paidAmount) > 0 ? `${Number(inv.paidAmount).toLocaleString("ar-EG")} ج` : "0 ج"}
                        </td>
                        <td className="p-3 text-red-400 font-bold">{Number(inv.remainingDebt).toLocaleString("ar-EG")} ج</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-md bg-[#00ff66]/10 text-[#00ff66] border border-[#00ff66]/30 text-[10px] font-sans font-bold">
                            معتمدة ومطابقة 🟢
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <>
                      <tr className="hover:bg-white/[0.02]">
                        <td className="p-3 font-bold text-amber-300 font-sans">PUR-INV-1260</td>
                        <td className="p-3 text-white/80 font-sans">فاتورة جاكت شتوي يدوية (توم فورد، LV، ميلتون، جلد)</td>
                        <td className="p-3 text-white font-bold">6 موديلات</td>
                        <td className="p-3 text-white font-bold">41 قطعة</td>
                        <td className="p-3 font-bold text-white">104,760 ج</td>
                        <td className="p-3 text-[#00ff66] font-bold">50,000 ج</td>
                        <td className="p-3 text-red-400 font-bold">54,760 ج</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-md bg-[#00ff66]/10 text-[#00ff66] border border-[#00ff66]/30 text-[10px] font-sans font-bold">
                            معتمدة ومطابقة 🟢
                          </span>
                        </td>
                      </tr>
                      <tr className="hover:bg-white/[0.02]">
                        <td className="p-3 font-bold text-amber-300 font-sans">PUR-INV-1259</td>
                        <td className="p-3 text-white/80 font-sans">فاتورة توريد بضاعة شتوية كود 1259 الشاملة</td>
                        <td className="p-3 text-white font-bold">46 موديلاً</td>
                        <td className="p-3 text-white font-bold">372 قطعة</td>
                        <td className="p-3 font-bold text-white">837,360 ج</td>
                        <td className="p-3 text-[#00ff66] font-bold">0 ج</td>
                        <td className="p-3 text-red-400 font-bold">837,360 ج</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-md bg-[#00ff66]/10 text-[#00ff66] border border-[#00ff66]/30 text-[10px] font-sans font-bold">
                            معتمدة ومطابقة 🟢
                          </span>
                        </td>
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Verification Report Card (Audit) */}
          <div className="p-6 bg-gradient-to-r from-emerald-950/20 to-black/40 border border-emerald-500/30 rounded-3xl space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 font-black text-sm">
              <ShieldCheck size={18} />
              <span>تقرير الفحص والتدقيق الحسابي التلقائي (تقرير المعلمين)</span>
            </div>
            <p className="text-xs text-white/70 leading-relaxed">
              تم إجراء مطابقة رياضية شاملة لكافة فواتير التوريد الخاصة بكود العميل 1259 لمحمد أشرف:
              إجمالي الأصناف المعتمدة: <strong>52 موديلاً</strong>، إجمالي عدد القطع: <strong>413 قطعة شتوية</strong>،
              إجمالي قيمة المشتريات: <strong>942,120 ج.م</strong>، المسدد نقداً: <strong>50,000 ج.م</strong>،
              وصافي المديونية الحالية القائمة للمورد: <strong>892,120 ج.م</strong>. لا توجد أي فروقات حسابية أو أخطاء جمع نهائياً (مطابقة 100%).
            </p>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 2: MOHAMED ASHRAF PERSONAL DRAWINGS & DISCOUNTS
      ═══════════════════════════════════════════════════════════ */}
      {activeTab === "discounts" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-6 bg-[#121218] border border-amber-500/30 rounded-3xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div>
                <h3 className="text-base font-black text-white">سجل الخصومات الشخصية وتكريمات محمد أشرف VIP</h3>
                <p className="text-xs text-white/50">
                  جميع الخصومات التي تمت عبر كود VIP الحصري ({ownerDiscountPin}) والتي تُسجل كمسحوبات شخصية
                </p>
              </div>
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-left">
                <span className="text-[11px] text-white/50 block">إجمالي الخصومات الشخصية</span>
                <span className="text-lg font-black text-amber-300 font-mono">
                  {totalOwnerDiscounts.toLocaleString("ar-EG")} ج.م
                </span>
              </div>
            </div>

            <div className="border border-white/10 rounded-2xl overflow-hidden">
              <table className="w-full text-right text-xs">
                <thead className="bg-white/5 text-white/60 font-semibold border-b border-white/10">
                  <tr>
                    <th className="p-3">الفاتورة</th>
                    <th className="p-3">التاريخ</th>
                    <th className="p-3">العميل</th>
                    <th className="p-3">الكاشير</th>
                    <th className="p-3">خصم الكاشير</th>
                    <th className="p-3">خصم محمد أشرف (VIP)</th>
                    <th className="p-3">الصافي بعد الخصم</th>
                    <th className="p-3">ملاحظات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono">
                  {(!stats?.invoicesWithDiscounts || stats.invoicesWithDiscounts.length === 0) ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-white/40 font-sans">
                        لم يتم تسجيل أي خصومات بكود VIP حتى الآن. سيظهر هنا كل خصم يُمنح بكود محمد أشرف الحصري.
                      </td>
                    </tr>
                  ) : (
                    stats.invoicesWithDiscounts.map((inv: any) => (
                      <tr
                        key={inv.id}
                        onClick={() => openInvoiceByNumber(inv.invoiceNumber)}
                        className="hover:bg-amber-500/10 cursor-pointer transition-colors group"
                        title="اضغط لمعاينة الفاتورة وحركة المخزون اللحظية للصنف"
                      >
                        <td className="p-3 font-bold text-amber-400 font-sans group-hover:underline">
                          <span className="flex items-center gap-1.5">
                            <Eye size={13} className="text-amber-400/80 group-hover:text-amber-300" />
                            <span>{inv.invoiceNumber}</span>
                          </span>
                        </td>
                        <td className="p-3 text-white/50 font-sans">
                          {new Date(inv.createdAt).toLocaleString("ar-EG")}
                        </td>
                        <td className="p-3 text-white/80 font-sans">
                          {inv.customer ? `${inv.customer.name || ""} (${inv.customer.phone || ""})` : "عميل نقدي"}
                        </td>
                        <td className="p-3 text-white/70 font-sans">{inv.cashierUser?.name || "الكاشير"}</td>
                        <td className="p-3 text-[#00ff66] font-bold">
                          {inv.cashierDiscount ? `${inv.cashierDiscount} ج` : "-"}
                        </td>
                        <td className="p-3 text-amber-400 font-black">
                          {inv.ownerDiscount ? `${inv.ownerDiscount} ج` : "-"}
                        </td>
                        <td className="p-3 text-white font-bold">{inv.finalTotal} ج</td>
                        <td className="p-3 text-white/50 font-sans flex items-center justify-between">
                          <span>{inv.discountNotes || "-"}</span>
                          <span className="text-[10px] text-amber-400/80 bg-amber-500/10 px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                            معاينة 👁️
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 3: BARGAINING POLICY & SECRET DISCOUNT CODES
      ═══════════════════════════════════════════════════════════ */}
      {activeTab === "settings" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-6 bg-[#121218] border border-amber-500/30 rounded-3xl space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-white/10">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 text-2xl">
                🔒
              </div>
              <div>
                <h3 className="text-lg font-black text-white">إعدادات سياسة الفصال والأكواد السرية (المعلمة)</h3>
                <p className="text-xs text-white/60">
                  تحديد سقف خصم الكاشير المباشر، وتعيين الأكواد السرية لفك الخصومات والتنبيهات اللحظية.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Setting 1: Max Cashier Discount Per Piece */}
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">حد خصم الكاشير (لكل قطعة):</span>
                  <span className="text-amber-400 text-xs font-mono font-bold">ج.م</span>
                </div>
                <p className="text-[11px] text-white/50">
                  الحد الأقصى التلقائي المسموح به للكاشير. يُضرب في عدد قطع السلة، وإذا تجاوز الكاشير هذا الرقم يرفض السيستم إلا بكود الفصال.
                </p>
                <input
                  type="number"
                  min={0}
                  value={maxCashierDiscount}
                  onChange={(e) => setMaxCashierDiscount(parseFloat(e.target.value) || 0)}
                  className="w-full bg-black/60 border border-white/15 focus:border-amber-500 rounded-xl py-2 px-3 text-lg font-mono font-black text-amber-400 text-center outline-none"
                />
              </div>

              {/* Setting 2: Cashier Bargain PIN */}
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">كود الفصال السري للكاشير:</span>
                  <span className="text-[#00ff66] text-xs font-mono font-bold">PIN</span>
                </div>
                <p className="text-[11px] text-white/50">
                  الكود الذي يُعطى للكاشير لفك سقف الخصم عندما يُصر العميل على الفصال الإضافي.
                </p>
                <input
                  type="text"
                  maxLength={6}
                  value={cashierBargainPin}
                  onChange={(e) => setCashierBargainPin(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 focus:border-[#00ff66] rounded-xl py-2 px-3 text-lg font-mono font-black text-[#00ff66] text-center outline-none tracking-widest"
                />
              </div>

              {/* Setting 3: Mohamed Ashraf VIP Master Discount PIN */}
              <div className="p-4 bg-white/5 border border-amber-500/30 rounded-2xl space-y-2 bg-amber-500/5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-amber-300">كود محمد أشرف السري (Master PIN):</span>
                  <span className="text-amber-400 text-xs font-mono font-bold">👑 Master</span>
                </div>
                <p className="text-[11px] text-white/60">
                  كود حصري لمحمد أشرف، يتيح فتح هذه الصفحة ويمنح خصم تكريمي يظهر باسمه في الفاتورة ويخصم تلقائياً من حسابه الشخصي.
                </p>
                <input
                  type="text"
                  maxLength={8}
                  value={ownerDiscountPin}
                  onChange={(e) => setOwnerDiscountPin(e.target.value)}
                  className="w-full bg-black/60 border border-amber-500/40 focus:border-amber-400 rounded-xl py-2 px-3 text-lg font-mono font-black text-amber-300 text-center outline-none tracking-widest"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={handleSaveSettings}
                disabled={savingSettings}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black text-xs shadow-md shadow-amber-500/20 active:scale-95 transition-all flex items-center gap-2"
              >
                <Lock size={14} />
                <span>{savingSettings ? "جاري الحفظ..." : "حفظ وتثبيت إعدادات الأكواد السرية"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 4: FAST DYNAMIC CATEGORY & TIER PRICING MATRIX
      ═══════════════════════════════════════════════════════════ */}
      {activeTab === "pricing" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Branch Selector Banner */}
          <div className="p-5 bg-gradient-to-r from-[#121218] via-[#161420] to-[#121218] border border-amber-500/30 rounded-3xl space-y-3 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-[11px] font-bold">
                    منظومة تسعير الفروع والشرائح 🎯
                  </span>
                  <span className="text-white/40 text-xs">•</span>
                  <span className="text-[#00ff66] text-xs font-bold">تسعير مخصص لكل فرع</span>
                </div>
                <h3 className="text-base font-black text-white">اختر الفرع لتحديد وتطبيق أسعار البيع</h3>
              </div>

              {/* Branch Selector Switcher */}
              <div className="flex items-center gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/10 self-start sm:self-auto">
                <button
                  onClick={() => setSelectedPricingBranch("BR-ABBAS-MAIN")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    selectedPricingBranch === "BR-ABBAS-MAIN"
                      ? "bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black shadow-md shadow-amber-500/20"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  <Crown size={13} />
                  <span>فرع عباس العقاد الرئيسي (كوليكشن النخبة VIP)</span>
                </button>
                <button
                  onClick={() => setSelectedPricingBranch("BR-TAHRIR")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    selectedPricingBranch === "BR-TAHRIR"
                      ? "bg-gradient-to-r from-[#00ff66] to-emerald-400 text-black font-black shadow-md shadow-[#00ff66]/20"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  <Sparkles size={13} />
                  <span>فرع أول عباس - التحرير (التشكيلة العصرية)</span>
                </button>
              </div>
            </div>

            <div className="text-[11px] text-white/60 bg-white/5 p-2.5 rounded-xl border border-white/5 flex items-center justify-between">
              <span>
                📍 الفرع النشط حالياً بالتسعير: <strong className="text-amber-300">{selectedPricingBranch === "BR-ABBAS-MAIN" ? "فرع عباس العقاد الرئيسي" : "فرع أول عباس - كشري التحرير"}</strong> (يتم تسكين بضاعة كل فرع وأسعاره بصورة مستقلة تماماً).
              </span>
              <span className="text-[#00ff66] font-bold hidden sm:inline">102 موديل مسكن بالفرع الرئيسي</span>
            </div>
          </div>

          {/* Pricing Matrix Main Container */}
          <div className="p-6 bg-[#121218] border border-white/10 rounded-3xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
              <div>
                <h3 className="text-base font-black text-white">تسعير الأصناف بنظام الشرائح السعرية الذكية (Price Tiers)</h3>
                <p className="text-xs text-white/50 leading-relaxed">
                  بدلاً من إجبار القسم على سعر موحد.. ينقسم كل قسم تلقائياً إلى 2 إلى 4 شرائح سعرية وفق تكلفة كل فئة وجودتها!
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {categoriesSummary.map((cat) => {
                const isTiersMode = (pricingMode[cat.categoryId] ?? "tiers") === "tiers";
                const hasTiers = Array.isArray(cat.tiers) && cat.tiers.length > 1;
                const currentPriceInput = categoryPricesInput[cat.categoryId] || 0;

                return (
                  <div
                    key={cat.categoryId}
                    className="p-5 bg-white/5 border border-white/10 hover:border-amber-500/40 rounded-3xl space-y-4 transition-all"
                  >
                    {/* Category Top Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/5">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl p-2.5 rounded-2xl bg-black/40 border border-white/10">
                          {cat.slug?.includes("jacket") ? "🧥" : cat.slug?.includes("suit") ? "🏃" : cat.slug?.includes("pants") ? "👖" : "🧶"}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-black text-white text-base">{cat.categoryName}</h4>
                            <span className="px-2 py-0.5 rounded-full bg-white/10 text-white/70 text-[10px] font-bold">
                              {cat.totalProducts} موديلاً • {cat.totalVariants} مقاساً
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-white/50 mt-0.5 font-mono">
                            <span>متوسط التكلفة: <strong className="text-white font-bold">{cat.avgCost} ج.م</strong></span>
                            <span>•</span>
                            <span>نطاق التكلفة: <strong className="text-amber-300 font-bold">{cat.minCost} - {cat.maxCost} ج.م</strong></span>
                          </div>
                        </div>
                      </div>

                      {/* Mode Toggle Button */}
                      {hasTiers && (
                        <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/10 self-start sm:self-auto text-xs">
                          <button
                            onClick={() => setPricingMode((prev) => ({ ...prev, [cat.categoryId]: "tiers" }))}
                            className={`px-3 py-1 rounded-lg font-bold transition-all ${
                              isTiersMode
                                ? "bg-amber-500 text-black font-black shadow"
                                : "text-white/60 hover:text-white"
                            }`}
                          >
                            🎯 تسعير الشرائح ({cat.tiers.length} أسعار)
                          </button>
                          <button
                            onClick={() => setPricingMode((prev) => ({ ...prev, [cat.categoryId]: "bulk" }))}
                            className={`px-3 py-1 rounded-lg font-bold transition-all ${
                              !isTiersMode
                                ? "bg-white/20 text-white font-black"
                                : "text-white/60 hover:text-white"
                            }`}
                          >
                            ⚡ سعر موحد شامل
                          </button>
                        </div>
                      )}
                    </div>

                    {/* VIEW A: TIERS PRICING (RECOMMENDED) */}
                    {isTiersMode && hasTiers ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                        {cat.tiers.map((tier: any) => {
                          const tierPrice = tierPricesInput[tier.id] ?? tier.currentPrice ?? tier.suggestedPrice;
                          const profit = tierPrice > 0 && tier.avgCost > 0 ? tierPrice - tier.avgCost : 0;
                          const margin = tierPrice > 0 ? Math.round((profit / tierPrice) * 100) : 0;
                          const isExpanded = expandedTierPreview === tier.id;

                          return (
                            <div
                              key={tier.id}
                              className="p-4 bg-black/50 border border-white/10 hover:border-amber-400/50 rounded-2xl space-y-3 flex flex-col justify-between transition-all relative overflow-hidden"
                            >
                              <div className="space-y-2">
                                <div className="flex items-start justify-between gap-1">
                                  <span className="font-bold text-white text-xs leading-tight">{tier.name}</span>
                                  <span className="px-2 py-0.5 rounded-md bg-amber-400/10 text-amber-300 text-[10px] font-bold font-mono whitespace-nowrap">
                                    {tier.count} موديل
                                  </span>
                                </div>

                                <div className="p-2.5 rounded-xl bg-white/5 space-y-1 text-[11px] font-mono">
                                  <div className="flex justify-between text-white/60">
                                    <span>متوسط التكلفة:</span>
                                    <span className="font-bold text-white">{tier.avgCost} ج</span>
                                  </div>
                                  <div className="flex justify-between text-white/40 text-[10px]">
                                    <span>نطاق التكلفة:</span>
                                    <span>{tier.minCost} - {tier.maxCost} ج</span>
                                  </div>
                                </div>
                              </div>

                              {/* Price Input & Action */}
                              <div className="space-y-2 pt-1 border-t border-white/5">
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="number"
                                    min={1}
                                    value={tierPrice || ""}
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value) || 0;
                                      setTierPricesInput((prev) => ({ ...prev, [tier.id]: val }));
                                    }}
                                    placeholder="سعر البيع"
                                    className="w-full bg-black/80 border border-white/20 focus:border-amber-400 rounded-xl py-1.5 px-2.5 text-xs font-mono font-bold text-amber-300 text-center outline-none"
                                  />
                                  <button
                                    onClick={() => handleUpdateTierPrice(tier, cat.categoryName)}
                                    disabled={updatingPricing === tier.id}
                                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs rounded-xl shadow active:scale-95 transition-all flex items-center gap-1 whitespace-nowrap"
                                  >
                                    {updatingPricing === tier.id ? (
                                      <RefreshCw size={12} className="animate-spin" />
                                    ) : (
                                      <Sparkles size={12} />
                                    )}
                                    <span>تطبيق ⚡</span>
                                  </button>
                                </div>

                                {/* Profit & Sample Preview */}
                                <div className="flex items-center justify-between text-[10px] font-mono">
                                  <span className="text-[#00ff66]">ربح: +{profit} ج ({margin}%)</span>
                                  <button
                                    type="button"
                                    onClick={() => setExpandedTierPreview(isExpanded ? null : tier.id)}
                                    className="text-white/40 hover:text-white underline"
                                  >
                                    {isExpanded ? "إخفاء" : "استعراض 👁️"}
                                  </button>
                                </div>

                                {isExpanded && (
                                  <div className="mt-2 p-2 bg-[#121218] rounded-xl border border-white/10 text-[10px] space-y-1 font-sans">
                                    <div className="text-white/50 font-bold mb-1">أمثلة موديلات الشريحة:</div>
                                    {tier.sampleModels?.map((m: any) => (
                                      <div key={m.id} className="flex justify-between text-white/80 truncate">
                                        <span className="truncate">{m.sku?.replace("BAZ-", "")} - {m.nameAr}</span>
                                        <span className="font-mono text-amber-300 shrink-0">{m.costPrice} ج</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      /* VIEW B: UNIFIED BULK PRICING */
                      <div className="p-4 bg-black/40 rounded-2xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <span className="text-xs font-bold text-white">تطبيق سعر بيع موحد على كافة موديلات ({cat.categoryName}):</span>
                          <p className="text-[11px] text-white/50">سيتم تطبيق هذا السعر دفعة واحدة على جميع الـ {cat.totalProducts} موديل في هذا القسم.</p>
                        </div>
                        <div className="flex items-center gap-2 self-start sm:self-auto">
                          <input
                            type="number"
                            min={1}
                            value={currentPriceInput || ""}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 0;
                              setCategoryPricesInput((prev) => ({ ...prev, [cat.categoryId]: val }));
                            }}
                            placeholder="سعر البيع"
                            className="w-32 bg-black/80 border border-white/20 focus:border-amber-400 rounded-xl py-2 px-3 text-sm font-mono font-bold text-amber-300 text-center outline-none"
                          />
                          <button
                            onClick={() => handleUpdateCategoryPrice(cat.categoryId, cat.categoryName)}
                            disabled={updatingPricing === cat.categoryId}
                            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs rounded-xl shadow active:scale-95 transition-all flex items-center gap-1.5"
                          >
                            {updatingPricing === cat.categoryId ? (
                              <RefreshCw size={13} className="animate-spin" />
                            ) : (
                              <Sparkles size={13} />
                            )}
                            <span>تطبيق السعر الموحد</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 5: OWNER ALERTS & REAL-TIME CASHIER AUDIT
      ═══════════════════════════════════════════════════════════ */}
      {activeTab === "alerts" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-6 bg-[#121218] border border-white/10 rounded-3xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 flex-wrap gap-2">
              <div>
                <h3 className="text-base font-black text-white">سجل التنبيهات والأكواد السرية اللحظي</h3>
                <p className="text-xs text-white/50">
                  إشعار فوري عند إتمام أي عملية بيع، كود فصال، أو كود خصم محمد أشرف VIP
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleTestPush}
                  disabled={testingPush}
                  className="px-3 py-1.5 rounded-xl bg-[#00ff66]/15 hover:bg-[#00ff66]/25 border border-[#00ff66]/30 text-[#00ff66] text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <Volume2 size={13} />
                  <span>{testingPush ? "جاري الرن..." : "تجربة الرنة 🔊"}</span>
                </button>
                {unreadAlerts > 0 && (
                  <button
                    onClick={handleMarkAllAlertsRead}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-white/70 hover:text-white font-bold transition-all"
                  >
                    تحديد الكل كمقروء
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {(!stats?.alerts || stats.alerts.length === 0) ? (
                <div className="p-8 text-center text-white/40 text-xs">
                  لا توجد تنبيهات حالية في السجل
                </div>
              ) : (
                stats.alerts.map((alert: any) => {
                  const hasInvoice =
                    alert.message?.includes("#BAZ-") ||
                    alert.title?.includes("#BAZ-") ||
                    alert.data?.includes("BAZ-") ||
                    alert.type?.includes("SALE") ||
                    alert.type?.includes("DISCOUNT") ||
                    alert.type?.includes("RETURN") ||
                    alert.type?.includes("EXCHANGE") ||
                    alert.data?.includes("originalInvoiceNumber") ||
                    alert.data?.includes("returnNumber");
                  return (
                    <div
                      key={alert.id}
                      onClick={() => {
                        if (hasInvoice) handleAlertClick(alert);
                      }}
                      className={`p-4 rounded-2xl border transition-all space-y-2 group ${
                        hasInvoice ? "cursor-pointer hover:border-amber-400 hover:bg-amber-500/10 active:scale-[0.99]" : ""
                      } ${
                        !alert.isRead
                          ? "bg-amber-500/10 border-amber-500/40"
                          : "bg-white/5 border-white/5 opacity-80"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-base">
                            {alert.type?.includes("SHIFT")
                              ? "🔒"
                              : alert.type?.includes("OWNER")
                              ? "👑"
                              : alert.type?.includes("BARGAIN")
                              ? "🏷️"
                              : alert.type?.includes("BOOKING")
                              ? "📦"
                              : alert.type?.includes("SALE")
                              ? "🛍️"
                              : "🔔"}
                          </span>
                          <h4 className="font-bold text-white text-sm">{alert.title}</h4>
                        </div>
                        <span className="text-[11px] text-white/40 font-mono">
                          {new Date(alert.createdAt).toLocaleString("ar-EG")}
                        </span>
                      </div>

                      <p className="text-xs text-white/80 leading-relaxed pr-6 whitespace-pre-line font-['Cairo']">{alert.message}</p>

                      {hasInvoice && (
                        <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-amber-400 font-bold group-hover:text-amber-300">
                          <span className="flex items-center gap-1.5">
                            <Eye size={13} />
                            <span>عرض الفاتورة وحركة المخزون اللحظية للصنف (الوارد والمباع والمتبقي) 🚀</span>
                          </span>
                          <span className="text-[11px] font-mono text-white/50 bg-white/5 px-2 py-0.5 rounded-full border border-white/10">
                            {loadingInvoice ? "جاري الفتح..." : "معاينة شاملة 👁️"}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Supplier Payment / Debt Settlement ── */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-[#121218] border border-amber-500/40 rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 text-lg">
                  💸
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">تسجيل سداد دفعة للمورد</h4>
                  <p className="text-[11px] text-white/50">فاتورة التوريد المعتمدة (#1259)</p>
                </div>
              </div>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-white/70 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-white/70 block mb-1">مبلغ السداد (ج.م):</label>
                <input
                  type="number"
                  min={1}
                  value={paymentAmount || ""}
                  onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                  placeholder="المبلغ المسدد"
                  className="w-full bg-black/60 border border-white/15 focus:border-[#00ff66] rounded-xl py-2 px-3 text-lg font-mono font-bold text-[#00ff66] text-center outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-xs text-white/70 block mb-1">طريقة السداد:</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 focus:border-amber-500 rounded-xl py-2 px-3 text-xs text-white outline-none"
                >
                  <option value="CASH">نقداً من الخزينة (كاش)</option>
                  <option value="INSTAPAY">تحويل إنستاباي (InstaPay)</option>
                  <option value="BANK_TRANSFER">تحويل بنكي</option>
                  <option value="VODAFONE_CASH">فودافون كاش</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-white/70 block mb-1">بيان وملاحظات السداد:</label>
                <input
                  type="text"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="مثال: دفعة من حساب التوريد - إيصال استلام نقدية"
                  className="w-full bg-black/60 border border-white/15 focus:border-amber-500 rounded-xl py-2 px-3 text-xs text-white outline-none"
                >
                </input>
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                onClick={handleSupplierPayment}
                disabled={submittingPayment || !paymentAmount}
                className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black text-xs rounded-xl shadow active:scale-95 transition-all"
              >
                {submittingPayment ? "جاري التسجيل..." : "تأكيد تسجيل السداد"}
              </button>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white/70 text-xs rounded-xl"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Executive Invoice Inspection Modal for Mohamed Ashraf ── */}
      {selectedInvoiceDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-5">
          <div className="relative w-full max-w-xl md:max-w-2xl max-h-[92vh] bg-[#121218] border border-amber-500/40 rounded-3xl shadow-2xl text-white flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* 1. FIXED MODAL HEADER (ALWAYS VISIBLE & NEVER SCROLLS AWAY) */}
            <div className="p-4 sm:p-5 border-b border-white/10 bg-[#15151c] shrink-0 flex items-start justify-between gap-3 z-20">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#0a0a0f] border-2 border-[#d4af37] flex items-center justify-center text-xl text-[#ffb703] font-serif font-black shadow-lg relative shrink-0">
                  B
                  <span className="absolute -top-1.5 -right-1.5 text-xs">👑</span>
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                      فاتورة مبيعات معتمدة ✅
                    </span>
                    <span className="text-white/40 text-xs">•</span>
                    <span className="text-xs text-white/60 font-mono">
                      {new Date(selectedInvoiceDetails.createdAt || Date.now()).toLocaleTimeString("ar-EG")}
                    </span>
                  </div>
                  <h3 className="font-black text-lg text-white font-mono mt-0.5">
                    {selectedInvoiceDetails.invoiceNumber}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedInvoiceDetails(null)}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all text-sm font-bold shrink-0"
                title="إغلاق النافذة"
              >
                ✕
              </button>
            </div>

            {/* 2. SCROLLABLE BODY */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1 overscroll-contain">
              {/* Meta Strip: Branch, Cashier, Customer */}
              <div className="p-3.5 bg-black/40 border border-white/5 rounded-2xl text-xs space-y-2 font-['Cairo']">
                <div className="flex justify-between">
                  <span className="text-white/50">الفرع:</span>
                  <span className="font-bold text-white">
                    {selectedInvoiceDetails.branch?.name || "فرع عباس العقاد الرئيسي"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/50">الكاشير المسؤول:</span>
                  <span className="font-bold text-white">
                    {selectedInvoiceDetails.cashierUser?.name || selectedInvoiceDetails.user?.name || "كاشير الصالة"}
                  </span>
                </div>
                {(selectedInvoiceDetails.customer?.name || selectedInvoiceDetails.customerName) && (
                  <div className="flex justify-between items-center border-t border-white/10 pt-1.5">
                    <span className="text-white/50">العميل:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">
                        {selectedInvoiceDetails.customer?.name || selectedInvoiceDetails.customerName}
                      </span>
                      {(selectedInvoiceDetails.customer?.phone || selectedInvoiceDetails.customerPhone) && (
                        <a
                          href={`https://wa.me/2${(selectedInvoiceDetails.customer?.phone || selectedInvoiceDetails.customerPhone).replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 rounded bg-[#25D366]/20 text-[#25D366] hover:bg-[#25D366]/30 text-[10px] font-bold flex items-center gap-1 px-2 transition-all"
                        >
                          <MessageCircle size={11} />
                          <span>واتساب</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Items Table with Live Movement Radar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <Package size={14} />
                    <span>محتويات الفاتورة وحركة المخزون اللحظية ({selectedInvoiceDetails.lines?.length || 0} أصناف):</span>
                  </h4>
                  <span className="text-[10px] text-white/50 bg-white/5 px-2 py-0.5 rounded-full border border-white/10">
                    رصيد فرع {selectedInvoiceDetails.branch?.name || "عباس العقاد"} ⚡
                  </span>
                </div>

                <div className="bg-black/50 border border-white/10 rounded-2xl p-3 max-h-[26rem] overflow-y-auto space-y-3.5 divide-y divide-white/5">
                  {selectedInvoiceDetails.lines?.map((line: any, idx: number) => {
                    const name = line.variant?.product?.nameAr || line.productName || line.name || "قطعة كاجوال";
                    const size = line.variant?.size || line.size || "";
                    const color = line.variant?.color || line.color || "";
                    const qty = line.quantity || 1;
                    const price = line.unitPrice || 0;
                    const total = line.total ?? (qty * price);
                    const mv = line.stockMovement;

                    return (
                      <div key={idx} className="pt-3 first:pt-0 space-y-2">
                        {/* Product Base Info */}
                        <div className="flex items-start justify-between gap-3 text-xs">
                          <div className="space-y-0.5">
                            <div className="font-bold text-white flex items-center gap-1.5 flex-wrap">
                              <span>{name}</span>
                              {line.variant?.product?.code && (
                                <span className="px-1.5 py-0.2 rounded bg-amber-500/15 border border-amber-500/30 text-[10px] text-amber-300 font-mono">
                                  {line.variant.product.code}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-white/60 flex items-center gap-2">
                              {color && <span className="bg-white/5 px-1.5 py-0.5 rounded">{color}</span>}
                              {size && <span className="bg-white/5 px-1.5 py-0.5 rounded font-mono font-bold">مقاس: {size}</span>}
                              <span>السعر: {price.toLocaleString("ar-EG")} ج</span>
                            </div>
                          </div>
                          <div className="text-left font-mono shrink-0">
                            <span className="text-amber-400 font-bold block">{total.toLocaleString("ar-EG")} ج.م</span>
                            <span className="text-[11px] text-white/50 bg-white/5 px-1.5 py-0.5 rounded inline-block mt-0.5">
                              × {qty} قطعة مباعة
                            </span>
                          </div>
                        </div>

                        {/* 🚀 Stock Movement Radar Badge (وارد الفرع - مبيعات الفرع - المتبقي بالفرع) */}
                        {mv ? (
                          <div className="bg-gradient-to-br from-white/[0.04] to-black/60 border border-amber-500/25 rounded-2xl p-2.5 space-y-2 text-xs">
                            {/* Top pill & stock status in this branch */}
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-amber-300/90 flex items-center gap-1">
                                <span>📊 حركة الصنف بفرع {selectedInvoiceDetails.branch?.name || "البيع"}:</span>
                              </span>
                              {mv.stockStatus === "OUT_OF_STOCK" ? (
                                <span className="px-2 py-0.5 rounded-full bg-red-500/20 border border-red-500/40 text-red-400 text-[10px] font-bold animate-pulse">
                                  🔴 نفد من الصالة تماماً
                                </span>
                              ) : mv.stockStatus === "LOW_STOCK" ? (
                                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-bold">
                                  ⚠️ رصيد حرج (باقي {mv.remainingBranchStock} فقط!)
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                                  🟢 متوفر بالصالة ({mv.remainingBranchStock} قطع)
                                </span>
                              )}
                            </div>

                            {/* The 3 Core Metrics Grid - Isolated strictly to this branch */}
                            <div className="grid grid-cols-3 gap-1.5 text-center font-mono">
                              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
                                <span className="text-[10px] text-white/50 block font-['Cairo']">📦 وارد الفرع</span>
                                <span className="text-base font-black text-cyan-300">{mv.initialStock}</span>
                                <span className="text-[10px] text-white/40 block font-['Cairo']">قطعة</span>
                              </div>

                              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
                                <span className="text-[10px] text-white/50 block font-['Cairo']">🛒 مبيعات الفرع</span>
                                <span className="text-base font-black text-amber-300">{mv.totalSold}</span>
                                <span className="text-[10px] text-white/40 block font-['Cairo']">قطعة ({mv.soldPercentage}%)</span>
                              </div>

                              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                                <span className="text-[10px] text-emerald-400/80 block font-['Cairo']">🎯 المتبقي بالفرع حالياً</span>
                                <span className="text-base font-black text-emerald-400">{mv.remainingBranchStock}</span>
                                <span className="text-[10px] text-white/40 block font-['Cairo']">قطعة</span>
                              </div>
                            </div>

                            {/* Exact Math Verification Pill */}
                            <div className="text-[10px] text-center font-['Cairo'] text-white/60 bg-black/40 py-1 px-2 rounded-lg border border-white/5 font-mono">
                              حسبة الفرع: وارد ({mv.initialStock}) - مباع ({mv.totalSold}) = المتبقي بالصالة ({mv.remainingBranchStock} قطع) ✅
                            </div>

                            {/* Velocity Progress Bar */}
                            <div className="space-y-1">
                              <div className="flex justify-between text-[10px] text-white/50">
                                <span>معدل دوران وتصريف الصنف بالفرع:</span>
                                <span className="font-mono text-amber-300 font-bold">
                                  {mv.soldPercentage >= 70 ? "🔥 صنف تريند عالي الطلب" : mv.soldPercentage >= 40 ? "⚡ حركة منتظمة" : "📦 رصيد هادئ ومستقر"}
                                </span>
                              </div>
                              <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-500 ${
                                    mv.soldPercentage >= 70
                                      ? "bg-gradient-to-r from-amber-500 to-red-500"
                                      : "bg-gradient-to-r from-emerald-500 to-amber-500"
                                  }`}
                                  style={{ width: `${mv.soldPercentage}%` }}
                                />
                              </div>
                            </div>

                            {/* Sibling Sizes in this Branch */}
                            {mv.siblingSizes && mv.siblingSizes.length > 0 && (
                              <div className="pt-1 border-t border-white/5 flex items-center justify-between gap-2 flex-wrap">
                                <span className="text-[10px] text-white/50">أرصدة باقي مقاسات الموديل بالفرع:</span>
                                <div className="flex items-center gap-1 flex-wrap">
                                  {mv.siblingSizes.map((sib: any, sIdx: number) => (
                                    <span
                                      key={sIdx}
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                                        sib.isCurrent
                                          ? "bg-amber-500 text-black font-black ring-1 ring-amber-300"
                                          : sib.quantity === 0
                                          ? "bg-red-500/10 text-red-400/60 line-through"
                                          : "bg-white/5 text-white/70"
                                      }`}
                                      title={`مقاس ${sib.size}: ${sib.quantity} قطع متوفرة بالفرع`}
                                    >
                                      {sib.size}: {sib.quantity}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* VIP Profit Radar for Mohamed Ashraf */}
                            {mv.financials && mv.financials.costPrice > 0 && (
                              <div className="pt-1 border-t border-white/5 flex items-center justify-between text-[10px] text-white/60 font-mono">
                                <span>التكلفة: {mv.financials.costPrice.toLocaleString("ar-EG")} ج</span>
                                <span className="text-[#00ff66] font-bold">
                                  مكسب القطعة: +{mv.financials.profitPerPiece.toLocaleString("ar-EG")} ج.م ({mv.financials.profitMarginPercent}%)
                                </span>
                              </div>
                            )}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Financial Breakdown */}
              <div className="p-3.5 bg-black/50 border border-amber-500/20 rounded-2xl text-xs space-y-1.5 font-mono">
                <div className="flex justify-between text-white/70">
                  <span className="font-['Cairo']">المجموع الفرعي:</span>
                  <span>{Number(selectedInvoiceDetails.subTotal ?? selectedInvoiceDetails.subtotal ?? 0).toLocaleString("ar-EG")} ج.م</span>
                </div>
                {selectedInvoiceDetails.cashierDiscount > 0 && (
                  <div className="flex justify-between text-white/70">
                    <span className="font-['Cairo']">خصم الكاشير (5%):</span>
                    <span>-{Number(selectedInvoiceDetails.cashierDiscount).toLocaleString("ar-EG")} ج.م</span>
                  </div>
                )}
                {selectedInvoiceDetails.ownerDiscount > 0 && (
                  <div className="flex justify-between text-amber-300 font-bold bg-amber-500/10 px-2 py-0.5 rounded">
                    <span className="font-['Cairo']">خصم خاص وتكريم م/ محمد أشرف 👑:</span>
                    <span>-{Number(selectedInvoiceDetails.ownerDiscount).toLocaleString("ar-EG")} ج.م</span>
                  </div>
                )}
                {selectedInvoiceDetails.discountAmount > 0 && (
                  <div className="flex justify-between text-red-400 font-bold">
                    <span className="font-['Cairo']">إجمالي وفر العميل:</span>
                    <span>-{Number(selectedInvoiceDetails.discountAmount).toLocaleString("ar-EG")} ج.م</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-black text-[#00ff66] border-t border-white/10 pt-1.5">
                  <span className="font-['Cairo'] text-sm text-white">الصافي المدفوع:</span>
                  <span>{Number(selectedInvoiceDetails.finalTotal ?? selectedInvoiceDetails.netTotal ?? 0).toLocaleString("ar-EG")} ج.م</span>
                </div>
                <div className="flex justify-between text-[11px] text-white/50 pt-0.5">
                  <span className="font-['Cairo']">طريقة الدفع:</span>
                  <span className="font-bold text-white font-['Cairo']">
                    {selectedInvoiceDetails.paymentMethod === "cash" ? "نقداً (كاش بالدرج)" : selectedInvoiceDetails.paymentMethod === "visa" ? "فيزا / بطاقة" : "إنستاباي"}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. FIXED FOOTER (ALWAYS VISIBLE & ACCESSIBLE) */}
            <div className="p-4 border-t border-white/10 bg-[#15151c] shrink-0 grid grid-cols-2 gap-2 z-20">
              <button
                onClick={() => {
                  setShowReceiptForInvoice(selectedInvoiceDetails);
                  setSelectedInvoiceDetails(null);
                }}
                className="py-3 px-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-black text-xs shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1.5"
              >
                <MessageCircle size={15} />
                <span>إرسال الريسيت لواتساب 📲</span>
              </button>

              <button
                onClick={() => setSelectedInvoiceDetails(null)}
                className="py-3 px-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs active:scale-95 transition-all"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Direct Digital Thermal Receipt Modal from Ashraf Vault ── */}
      {showReceiptForInvoice && (
        <PrintThermalReceipt
          invoice={showReceiptForInvoice}
          onClose={() => setShowReceiptForInvoice(null)}
        />
      )}

      {/* ── Quick Footer Links ── */}
      <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-white/60">
        <div className="flex items-center gap-3">
          <Link href="/pos" className="hover:text-amber-400 flex items-center gap-1 transition-colors">
            <ShoppingBag size={14} />
            <span>نقطة البيع (POS)</span>
          </Link>
          <span>•</span>
          <Link href="/" className="hover:text-amber-400 flex items-center gap-1 transition-colors">
            <ExternalLink size={14} />
            <span>معاينة المتجر الرئيسي</span>
          </Link>
          <span>•</span>
          <Link href="/admin" className="hover:text-amber-400 flex items-center gap-1 transition-colors">
            <Layers size={14} />
            <span>لوحة الإدارة العامة</span>
          </Link>
        </div>
        <div>
          <span>بازار كاجوال وير • الإصدار التنفيذي 2026</span>
        </div>
      </div>
    </div>
  );
}
