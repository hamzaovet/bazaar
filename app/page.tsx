"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Sparkles,
  ShoppingBag,
  MapPin,
  Phone,
  Search,
  Flame,
  Check,
  ChevronDown,
  X,
  Plus,
  Minus,
  MessageCircle,
  Share2,
  SlidersHorizontal,
  QrCode,
  ShieldCheck,
  Heart,
  User,
  Mail,
  KeyRound,
  ArrowRight,
  Crown,
  LogOut,
  ExternalLink,
  Menu,
  Truck,
  Gift,
  Percent,
  ChevronLeft,
  ChevronRight,
  Eye,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import PrintableCard from "@/components/PrintableCard";
import CardQRModal from "@/components/CardQRModal";
import BookingDepositModal from "@/components/BookingDepositModal";
import { useToast } from "@/components/Toast";
import PwaInstallButton from "@/components/PwaInstallButton";

const defaultOffersCards = [
  {
    id: "combo-1",
    title: "كومبو الشارع الملكي",
    desc: "تيشرت أوفر سايز هيفي ويت + بنطلون كارجو تكتيكال بسعر 850 ج.م بدل 1100 ج.م",
    badge: "وفر 250 ج.م",
    icon: "flame",
  },
  {
    id: "combo-2",
    title: "شحن وتوصيل فوري للباب",
    desc: "توصيل خلال 24 ساعة لجميع مناطق القاهرة والجيزة لأي طلبية من المتجر",
    badge: "شحن مجاني +1000",
    icon: "truck",
  },
  {
    id: "combo-3",
    title: "ضمان الاستبدال الفوري",
    desc: "معاينة القطع عند الاستلام مع إمكانية استبدال المقاس أو الموديل مجاناً",
    badge: "ضمان 100%",
    icon: "shield",
  },
];

function renderOfferCardIcon(iconName?: string) {
  switch (iconName) {
    case "truck":
    case "delivery":
      return <Truck size={22} className="text-[#00ff66]" />;
    case "shield":
    case "guarantee":
      return <ShieldCheck size={22} className="text-[#00ff66]" />;
    case "gift":
      return <Gift size={22} className="text-[#ffb703]" />;
    case "flame":
    default:
      return <Flame size={22} className="text-[#ffb703]" />;
  }
}

interface Branch {
  id: string;
  name: string;
  code: string;
  address: string;
  phone: string;
  whatsapp?: string;
  googleMapsUrl?: string;
  isDayOffEnabled?: boolean;
}

interface Category {
  id: string;
  nameAr: string;
  slug: string;
  icon?: string;
}

interface ProductVariant {
  id: string;
  color: string;
  colorHex?: string;
  image?: string;
  size: string;
  barcode: string;
  priceOverride?: number;
  stockCentral: number;
  branchStocks?: { branchId: string; quantity: number }[];
}

interface Product {
  id: string;
  nameAr: string;
  sku?: string;
  description?: string;
  basePrice: number;
  costPrice: number;
  discountPrice?: number;
  featuredImage?: string;
  material?: string;
  category?: Category;
  variants: ProductVariant[];
}

interface CartItem {
  variantId: string;
  productId: string;
  name: string;
  color: string;
  size: string;
  image?: string;
  price: number;
  quantity: number;
}

export default function StorefrontPage() {
  const { showToast } = useToast();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState<string>("all");
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  // Mobile navigation drawer toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Modals
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [showCardModal, setShowCardModal] = useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [chosenColor, setChosenColor] = useState<string>("");
  const [chosenSize, setChosenSize] = useState<string>("");
  const [activeImage, setActiveImage] = useState<string>("");

  // Online Booking with InstaPay Deposit Modal
  const [bookingItem, setBookingItem] = useState<any>(null);
  const [showBookingModal, setShowBookingModal] = useState<boolean>(false);

  // Cart
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState<boolean>(false);

  // Dynamic 5-Second Category Rotating Carousel
  const [heroIndex, setHeroIndex] = useState<number>(0);
  const [isHeroPaused, setIsHeroPaused] = useState<boolean>(false);

  // Customer Auth (OTP + Registration)
  const [customer, setCustomer] = useState<any>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authStep, setAuthStep] = useState<"DETAILS" | "OTP">("DETAILS");
  const [authName, setAuthName] = useState<string>("");
  const [authPhone, setAuthPhone] = useState<string>("");
  const [authEmail, setAuthEmail] = useState<string>("");
  const [otpInput, setOtpInput] = useState<string>("");
  const [otpLoading, setOtpLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>("");
  const [authSuccessMsg, setAuthSuccessMsg] = useState<string>("");

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProduct(null);
        setShowAuthModal(false);
        setShowCart(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Fetch initial data
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [bRes, cRes, pRes, sRes] = await Promise.all([
          fetch("/api/branches"),
          fetch("/api/categories"),
          fetch("/api/products"),
          fetch("/api/settings"),
        ]);

        const bData = await bRes.json();
        const cData = await cRes.json();
        const pData = await pRes.json();
        const sData = await sRes.json();

        if (bData.branches) setBranches(bData.branches);
        if (cData.categories) setCategories(cData.categories);
        if (pData.products) setProducts(pData.products);
        if (sData.settings) setSettings(sData.settings);
      } catch (err) {
        console.error("Storefront fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();

    // Check logged in customer from localStorage
    const savedCustomer = localStorage.getItem("bazaar_customer");
    if (savedCustomer) {
      try {
        setCustomer(JSON.parse(savedCustomer));
      } catch (e) {
        // Ignored
      }
    }
  }, []);

  // Filtered Products: Only display products with authentic photography
  const filteredProducts = products.filter((p) => {
    const hasImage = Boolean(p.featuredImage || p.variants?.some((v) => v.image));
    if (!hasImage) return false;

    const matchesCategory =
      selectedCategory === "all" || p.category?.slug === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      p.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.material?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.variants.some(
        (v) =>
          v.color.toLowerCase().includes(searchQuery.toLowerCase()) ||
          v.size.toLowerCase().includes(searchQuery.toLowerCase())
      );

    const matchesBranch =
      selectedBranchId === "all" ||
      !p.variants?.some((v) => v.branchStocks && v.branchStocks.length > 0) ||
      p.variants.some((v) =>
        v.branchStocks?.some((bs) => bs.branchId === selectedBranchId && bs.quantity > 0)
      );

    return matchesCategory && matchesSearch && matchesBranch;
  });

  // Dynamic 5-Second Category Rotating Showcase:
  // Intelligently samples flagship pieces across all available store categories
  const heroShowcaseItems = useMemo(() => {
    if (!products || products.length === 0) {
      return [
        {
          id: "default-1",
          product: null as Product | null,
          categoryName: "جاكيت",
          categorySlug: "jackets",
          image: "/products/bazaar_jacket_67.jpg",
          nameAr: "جاكيت جوخ صوف كحلي داكن بأكمام جلد أسود",
          material: "جوخ صوف ثقيل معالج ووتر بروف - كوليكشن النخبة",
          price: 3541,
          discountPrice: undefined as number | undefined,
          badge: "جاكيت VIP 👑",
          tagline: "كوليكشن الشتاء الملكي 2026 بفروع عباس العقاد",
        },
      ];
    }

    // Group products by category slug
    const catMap = new Map<string, Product[]>();
    for (const p of products) {
      if (!p.featuredImage) continue;
      const slug = p.category?.slug || "general";
      if (!catMap.has(slug)) {
        catMap.set(slug, []);
      }
      catMap.get(slug)!.push(p);
    }

    const items: Array<{
      id: string;
      product: Product;
      categoryName: string;
      categorySlug: string;
      image: string;
      nameAr: string;
      material?: string;
      price: number;
      discountPrice?: number;
      badge: string;
      tagline: string;
    }> = [];

    // Prioritize categories in order of available categories
    const slugs =
      categories.length > 0
        ? categories
            .map((c) => c.slug)
            .filter((s) => catMap.has(s) && (catMap.get(s)?.length || 0) > 0)
        : Array.from(catMap.keys());

    for (const slug of slugs) {
      const prods = catMap.get(slug) || [];
      if (prods.length > 0) {
        // Pick primary flagship product
        const p1 = prods[0];
        const catName = p1.category?.nameAr || "تشكيلة النخبة";
        items.push({
          id: p1.id,
          product: p1,
          categoryName: catName,
          categorySlug: slug,
          image: p1.featuredImage || "/products/bazaar_jacket_67.jpg",
          nameAr: p1.nameAr,
          material: p1.material || "خامات شتوية إيطالية ثقيلة بريميوم",
          price: p1.basePrice,
          discountPrice: p1.discountPrice,
          badge: `${catName} فاخر 🔥`,
          tagline: "تصميم ملكي فريد متوفر بفرعي عباس العقاد وأول عباس",
        });

        // If category has 4 or more products, pick another distinct item for rich visual variety
        if (prods.length >= 4) {
          const p2 = prods[Math.min(prods.length - 1, 3)];
          items.push({
            id: p2.id,
            product: p2,
            categoryName: catName,
            categorySlug: slug,
            image: p2.featuredImage || "/products/bazaar_jacket_69.jpg",
            nameAr: p2.nameAr,
            material: p2.material || "خامات شتوية إيطالية ثقيلة بريميوم",
            price: p2.basePrice,
            discountPrice: p2.discountPrice,
            badge: `${catName} - الأكثر طلباً ⚡`,
            tagline: "كوليكشن الشارع الملكي 2026 بفروع عباس العقاد",
          });
        }
      }
    }

    return items.length > 0
      ? items
      : [
          {
            id: "fallback-item",
            product: products[0] || null,
            categoryName: products[0]?.category?.nameAr || "كوليكشن النخبة",
            categorySlug: "jackets",
            image: products[0]?.featuredImage || "/products/bazaar_jacket_67.jpg",
            nameAr: products[0]?.nameAr || "جاكيت جوخ صوف كحلي داكن بأكمام جلد أسود",
            material: products[0]?.material || "جوخ صوف ثقيل معالج ووتر بروف",
            price: products[0]?.basePrice || 3541,
            discountPrice: undefined as number | undefined,
            badge: "الأكثر مبيعاً ⚡",
            tagline: "كوليكشن الشارع الملكي 2026 بفروع عباس العقاد",
          },
        ];
  }, [products, categories]);

  // 5-Second auto-rotation timer with pause-on-hover
  useEffect(() => {
    if (heroShowcaseItems.length <= 1 || isHeroPaused) return;

    const interval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroShowcaseItems.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [heroShowcaseItems.length, isHeroPaused]);

  // Active showcase item safe lookup
  const activeHeroItem =
    heroShowcaseItems[heroIndex % heroShowcaseItems.length] ||
    heroShowcaseItems[0];

  // Open Product Variant Selection Modal
  const openProductModal = (product: Product, initialColor?: string) => {
    setSelectedProduct(product);
    if (product.variants && product.variants.length > 0) {
      const targetVariant = initialColor
        ? product.variants.find((v) => v.color === initialColor) || product.variants[0]
        : product.variants[0];

      setChosenColor(targetVariant.color);
      setChosenSize(targetVariant.size);
      setActiveImage(targetVariant.image || product.featuredImage || "");
    } else {
      setActiveImage(product.featuredImage || "");
    }
  };

  // Change Color and update picture dynamically
  const handleColorChange = (color: string) => {
    setChosenColor(color);
    if (selectedProduct) {
      const match = selectedProduct.variants.find((v) => v.color === color && v.image);
      if (match?.image) {
        setActiveImage(match.image);
      }
      // Also adjust size if current chosen size isn't in this color
      const availableSizes = selectedProduct.variants
        .filter((v) => v.color === color)
        .map((v) => v.size);
      if (!availableSizes.includes(chosenSize) && availableSizes.length > 0) {
        setChosenSize(availableSizes[0]);
      }
    }
  };

  // Add to cart
  const addToCart = () => {
    if (!selectedProduct) return;
    const variant = selectedProduct.variants.find(
      (v) => v.color === chosenColor && v.size === chosenSize
    );
    if (!variant) return;

    const price = variant.priceOverride || selectedProduct.basePrice;

    setCart((prev) => {
      const existing = prev.find((item) => item.variantId === variant.id);
      if (existing) {
        return prev.map((item) =>
          item.variantId === variant.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          variantId: variant.id,
          productId: selectedProduct.id,
          name: selectedProduct.nameAr,
          color: chosenColor,
          size: chosenSize,
          image: variant.image || selectedProduct.featuredImage,
          price,
          quantity: 1,
        },
      ];
    });

    setSelectedProduct(null);
    setShowCart(true);
  };

  const updateCartQty = (variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.variantId === variantId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  // WhatsApp checkout
  const handleWhatsAppCheckout = () => {
    const selectedBranch = branches.find((b) => b.id === selectedBranchId);
    const branchName = selectedBranch ? selectedBranch.name : "الفرع الأقرب لي (عباس العقاد)";

    let text = `مرحباً بازار كاجوال وير، أود طلب الأصناف التالية من (${branchName}):\n\n`;
    cart.forEach((item, idx) => {
      text += `${idx + 1}. ${item.name} - لون: ${item.color} - مقاس: ${item.size} - عدد: ${item.quantity} (السعر: ${item.price * item.quantity} ج.م)\n`;
    });
    text += `\nإجمالي الأوردر: ${cartTotal} ج.م`;
    if (customer?.name) {
      text += `\nاسم العميل: ${customer.name} (${customer.phone || ""})`;
    }
    text += `\nيرجى تأكيد التوافر وتفاصيل الاستلام أو الدليفري.`;

    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/201008038041?text=${encoded}`, "_blank");
  };

  // Customer Send OTP
  const handleSendOtp = async () => {
    if (!authPhone || !authEmail || !authEmail.includes("@")) {
      setAuthError("يرجى إدخال رقم الهاتف وبريد إلكتروني صحيح لاستلام كود التفعيل");
      return;
    }

    try {
      setOtpLoading(true);
      setAuthError("");
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SEND",
          email: authEmail,
          phone: authPhone,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setAuthStep("OTP");
        setAuthSuccessMsg(`تم إرسال كود التفعيل المكون من 6 أرقام إلى بريدك: ${authEmail}`);
      } else {
        setAuthError(data.error || "فشل إرسال كود التفعيل");
      }
    } catch (e) {
      setAuthError("حدث خطأ في الاتصال بالخادم");
    } finally {
      setOtpLoading(false);
    }
  };

  // Customer Verify OTP
  const handleVerifyOtp = async () => {
    if (!otpInput || otpInput.length < 4) {
      setAuthError("يرجى إدخال كود التفعيل المستلم");
      return;
    }

    try {
      setOtpLoading(true);
      setAuthError("");
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "VERIFY",
          email: authEmail,
          phone: authPhone,
          code: otpInput,
        }),
      });

      const data = await res.json();
      if (data.success) {
        const cRes = await fetch(`/api/customers?phone=${authPhone}`);
        const cData = await cRes.json();
        const customerProfile = cData.customer || {
          name: authName || "عميل بازار كاجوال",
          phone: authPhone,
          email: authEmail,
          points: 50,
          totalPurchases: 0,
        };

        setCustomer(customerProfile);
        localStorage.setItem("bazaar_customer", JSON.stringify(customerProfile));
        setShowAuthModal(false);
        setAuthStep("DETAILS");
        setOtpInput("");
        showToast(`أهلاً بك يا ${customerProfile.name} في بازار كاجوال وير 👑! تم تفعيل حسابك بنجاح.`, "success");
      } else {
        setAuthError(data.error || "كود التفعيل غير صحيح");
      }
    } catch (e) {
      setAuthError("حدث خطأ أثناء فحص الكود");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleCustomerLogout = () => {
    localStorage.removeItem("bazaar_customer");
    setCustomer(null);
  };

  return (
    <div className="min-h-screen bg-[#07070b] text-gray-100 flex flex-col selection:bg-[#00ff66] selection:text-black">
      {/* Top Banner Ticker with Neon Accents */}
      <div className="bg-gradient-to-r from-[#ffb703] via-[#fb8500] to-[#00ff66] text-black py-1.5 px-4 text-xs font-black text-center flex items-center justify-center gap-2 tracking-wide">
        <Sparkles size={14} />
        <span>كولكشن الشارع المصري الجديد • قطن تركي وأوفر سايز عصري بجميع الفروع | خدمة التوصيل متاحة 🚀</span>
      </div>

      {/* Main Navbar - Fully Responsive Mobile & Desktop */}
      <header className="sticky top-0 z-40 bg-[#0a0a10]/95 backdrop-blur-md border-b border-white/10 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Brand Logo matching Store Signage */}
          <div className="flex items-center gap-3">
            <a href="/" className="hover:opacity-95 transition-opacity">
              <BrandLogo size="md" />
            </a>
          </div>

          {/* Desktop Nav Actions */}
          <div className="hidden md:flex items-center gap-2">
            {/* PWA / Desktop App Install Button */}
            <PwaInstallButton variant="compact" />

            {/* Direct POS Cashier Access */}
            <a
              href="/pos"
              className="bg-[#00ff66]/10 hover:bg-[#00ff66]/20 border border-[#00ff66]/40 text-[#00ff66] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md active:scale-95"
              title="نقطة البيع والكاشير المباشر"
            >
              <ShoppingBag size={15} />
              <span>الكاشير POS</span>
            </a>

            {/* Direct Admin Access Button */}
            <a
              href="/admin"
              className="bg-white/5 hover:bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:text-amber-300 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md active:scale-95"
              title="لوحة إدارة المنتجات والمخزن"
            >
              <ShieldCheck size={15} />
              <span>لوحة الإدارة</span>
            </a>

            {/* The Royal 1-QR Card Button */}
            <button
              type="button"
              onClick={() => setShowCardModal(true)}
              className="bg-white/5 hover:bg-white/10 border border-white/15 text-white/80 hover:text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
              title="كارت وستاند الـ 1-QR الذكي للعملاء"
            >
              <QrCode size={15} className="text-amber-400" />
              <span>كارت 1-QR 📱</span>
            </button>

            {/* Customer Login / Loyalty Account */}
            {customer ? (
              <button
                onClick={() => setShowAuthModal(true)}
                className="bg-white/10 border border-[#ffb703]/40 text-[#ffb703] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
              >
                <User size={15} />
                <span className="max-w-[80px] truncate">{customer.name}</span>
                <span className="text-[10px] bg-black/40 px-1.5 py-0.2 rounded-full text-[#00ff66]">
                  {customer.points || 0}🌟
                </span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setAuthStep("DETAILS");
                  setShowAuthModal(true);
                }}
                className="bg-white/5 hover:bg-white/10 border border-white/10 text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95"
              >
                <User size={15} className="text-[#00ff66]" />
                <span>حساب العميل (OTP)</span>
              </button>
            )}

            {/* Desktop Cart Button */}
            <button
              onClick={() => setShowCart(true)}
              className="relative bg-gradient-to-r from-[#ffb703] to-[#fb8500] hover:brightness-110 text-black px-3.5 py-1.5 rounded-xl font-black text-xs flex items-center gap-2 shadow-lg shadow-[#ffb703]/20 active:scale-95 transition-all"
            >
              <ShoppingBag size={16} />
              <span>السلة</span>
              {cart.length > 0 && (
                <span className="w-5 h-5 bg-black text-[#00ff66] rounded-full flex items-center justify-center text-[10px] font-black">
                  {cart.reduce((a, b) => a + b.quantity, 0)}
                </span>
              )}
            </button>
          </div>

          {/* Mobile Right Actions: Cart & Quick Menu Drawer Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setShowCart(true)}
              className="relative bg-gradient-to-r from-[#ffb703] to-[#fb8500] text-black px-3 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-md shadow-[#ffb703]/20 active:scale-95"
            >
              <ShoppingBag size={15} />
              <span>السلة</span>
              {cart.length > 0 && (
                <span className="w-4 h-4 bg-black text-[#00ff66] rounded-full flex items-center justify-center text-[9px] font-black">
                  {cart.reduce((a, b) => a + b.quantity, 0)}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-white/10 border border-white/10 text-white active:scale-95 transition-all"
              aria-label="القائمة السريعة"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu Sheet */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-white/10 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="grid grid-cols-4 gap-2">
              <a
                href="/pos"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl bg-[#00ff66]/10 border border-[#00ff66]/30 text-[#00ff66] text-[10px] font-bold flex flex-col items-center justify-center gap-1 text-center"
              >
                <ShoppingBag size={16} />
                <span>الكاشير</span>
              </a>

              <a
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-bold flex flex-col items-center justify-center gap-1 text-center"
              >
                <ShieldCheck size={16} />
                <span>الإدارة</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowCardModal(true);
                }}
                className="p-2 rounded-xl bg-white/5 border border-white/10 text-white/80 text-[10px] font-bold flex flex-col items-center justify-center gap-1 text-center cursor-pointer"
              >
                <QrCode size={16} className="text-amber-400" />
                <span>كارت 1-QR</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthStep("DETAILS");
                  setShowAuthModal(true);
                }}
                className="p-2 rounded-xl bg-white/5 border border-white/10 text-white text-[10px] font-bold flex flex-col items-center justify-center gap-1 text-center"
              >
                <User size={16} className="text-[#00ff66]" />
                <span className="truncate max-w-[50px]">{customer ? customer.name.slice(0, 6) : "حسابي"}</span>
              </button>
            </div>

            <PwaInstallButton variant="banner" />
          </div>
        )}
      </header>

      {/* Branch & Collection Selector Bar (عباس العقاد / كشري التحرير / الكل) */}
      <div className="bg-[#0b0b14] border-b border-white/5 px-4 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[11px] text-white/50 font-bold whitespace-nowrap hidden sm:inline">
            📍 المعرض والتشكيلة:
          </span>
          <button
            onClick={() => setSelectedBranchId("all")}
            className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              selectedBranchId === "all"
                ? "bg-[#ffb703] text-black border-[#ffb703] shadow-md shadow-[#ffb703]/20 font-black"
                : "bg-white/5 text-white/70 border-white/10 hover:border-white/20"
            }`}
          >
            🔥 جميع التشكيلات والمعارض
          </button>
          {branches.map((b) => {
            const isMain = b.code?.includes("MAIN") || b.name?.includes("الرئيسي");
            return (
              <button
                key={b.id}
                onClick={() => setSelectedBranchId(b.id)}
                className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                  selectedBranchId === b.id
                    ? isMain
                      ? "bg-gradient-to-r from-amber-400 to-amber-500 text-black border-amber-400 shadow-md shadow-amber-500/20 font-black"
                      : "bg-[#00ff66] text-black border-[#00ff66] shadow-md shadow-[#00ff66]/20 font-black"
                    : "bg-white/5 text-white/70 border-white/10 hover:border-white/20"
                }`}
              >
                {isMain ? <Crown size={12} className={selectedBranchId === b.id ? "text-black" : "text-amber-400"} /> : <MapPin size={12} />}
                <span>{isMain ? `${b.name} (Signature Collection)` : `${b.name} (Casual Collection)`}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* PWA / Desktop App Install Banner */}
      <div className="max-w-7xl mx-auto px-4 mt-3">
        <PwaInstallButton variant="banner" />
      </div>

      {/* Hero Section: Minimalist & Stylish Streetwear Visual */}
      <section className="relative px-4 py-6 md:py-10 max-w-7xl mx-auto w-full">
        <div className="bg-gradient-to-br from-[#101018] via-[#141422] to-[#0d0d16] border border-[#00ff66]/25 rounded-3xl p-5 md:p-8 relative overflow-hidden shadow-2xl">
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-[#ffb703]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-[#00ff66]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-center relative z-10">
            {/* Right Column: Monumental Brand Identity & Fast Search */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-5 text-right">
              {/* Grand Monumental Brand Centerpiece (Removed top pill & subtitle as requested) */}
              <div className="relative py-2 sm:py-4 flex flex-col items-center justify-center">
                <BrandLogo size="hero" animated={true} />
              </div>

              {/* Search Input with Neon Accent */}
              <div className="relative pt-1 max-w-xl w-full mx-auto lg:mx-0">
                <Search className="absolute right-3.5 top-5 text-[#00ff66]" size={18} />
                <input
                  type="text"
                  placeholder="ابحث بالاسم، الموديل، اللون (أسود، زيتي...) أو المقاس (XL, 34)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-black/70 border border-white/20 focus:border-[#00ff66] rounded-2xl py-3 pr-11 pl-4 text-xs md:text-sm text-white placeholder-white/40 outline-none transition-all shadow-inner"
                />
              </div>

              {/* Quick Filter Tags */}
              <div className="flex flex-wrap gap-2 pt-1">
                {["بنطلون", "جينز", "كلاسيك", "سوفت", "جاكيت", "هودي"].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSearchQuery(tag)}
                    className="text-[11px] font-bold text-white/60 hover:text-[#00ff66] bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded-lg border border-white/5 transition-all"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Left Column: Dynamic 5-Second Category Rotating Carousel */}
            <div className="lg:col-span-5">
              <div
                className="relative rounded-3xl overflow-hidden border border-[#00ff66]/30 hover:border-[#ffb703]/60 shadow-[0_0_35px_rgba(0,255,102,0.12)] group bg-gradient-to-b from-[#141418] via-[#0d0d12] to-[#07070b] transition-all duration-500"
                onMouseEnter={() => setIsHeroPaused(true)}
                onMouseLeave={() => setIsHeroPaused(false)}
                onTouchStart={() => setIsHeroPaused(true)}
                onTouchEnd={() => setIsHeroPaused(false)}
              >
                {/* 5-Second Animated Progress Bar */}
                <div className="absolute top-0 inset-x-0 h-1 bg-white/10 z-30 overflow-hidden">
                  <div
                    key={heroIndex}
                    className="h-full bg-gradient-to-r from-[#00ff66] via-[#ffb703] to-[#00ff66]"
                    style={{
                      width: isHeroPaused ? "100%" : undefined,
                      animation: isHeroPaused ? "none" : "heroProgress 5s linear forwards",
                    }}
                  />
                </div>

                {/* Top Floating Glass Badges */}
                <div className="absolute top-3 inset-x-3 z-20 flex items-center justify-between pointer-events-none">
                  <div className="flex items-center gap-1.5 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 shadow-lg">
                    <span className="w-2 h-2 rounded-full bg-[#00ff66] animate-pulse" />
                    <span className="text-[11px] font-black text-[#ffb703]">
                      {activeHeroItem.badge}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 text-[10px] font-mono text-white/70">
                    <span className="text-white font-bold">
                      {((heroIndex % heroShowcaseItems.length) + 1)
                        .toString()
                        .padStart(2, "0")}
                    </span>
                    <span>/</span>
                    <span>
                      {heroShowcaseItems.length.toString().padStart(2, "0")}
                    </span>
                  </div>
                </div>

                {/* Carousel Image Container with Smooth Crossfade */}
                <div
                  onClick={() => {
                    if (activeHeroItem.product)
                      openProductModal(activeHeroItem.product);
                  }}
                  className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] w-full overflow-hidden flex items-center justify-center p-3 bg-gradient-to-b from-[#18181f] via-[#0e0e14] to-black cursor-pointer"
                >
                  {/* Subtle Ambient Radial Glow */}
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.06)_0%,_rgba(0,0,0,0)_70%)] pointer-events-none" />

                  {/* Crossfading Slide Images */}
                  {heroShowcaseItems.map((item, idx) => {
                    const isActive =
                      idx === (heroIndex % heroShowcaseItems.length);
                    return (
                      <div
                        key={item.id + "-" + idx}
                        className={`absolute inset-0 p-2 flex items-center justify-center transition-all duration-700 ease-in-out ${
                          isActive
                            ? "opacity-100 scale-100 pointer-events-auto"
                            : "opacity-0 scale-95 pointer-events-none"
                        }`}
                      >
                        <img
                          src={item.image}
                          alt={item.nameAr}
                          className="w-full h-full object-contain object-center transition-transform duration-700 group-hover:scale-105 filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.85)]"
                        />
                      </div>
                    );
                  })}

                  {/* Manual Arrow Controls (Appear on hover) */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setHeroIndex(
                        (prev) =>
                          (prev - 1 + heroShowcaseItems.length) %
                          heroShowcaseItems.length
                      );
                    }}
                    aria-label="السابق"
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 border border-white/15 text-white/80 hover:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm shadow-lg"
                  >
                    <ChevronRight size={18} />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setHeroIndex(
                        (prev) => (prev + 1) % heroShowcaseItems.length
                      );
                    }}
                    aria-label="التالي"
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 border border-white/15 text-white/80 hover:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm shadow-lg"
                  >
                    <ChevronLeft size={18} />
                  </button>
                </div>

                {/* Ambient Bottom Card Details */}
                <div className="relative z-20 p-4 bg-gradient-to-t from-black via-black/95 to-black/60 border-t border-white/5 flex flex-col gap-1.5 text-right">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono tracking-wider font-bold text-white/60 bg-white/5 px-2 py-0.5 rounded border border-white/10">
                      {activeHeroItem.categoryName}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {activeHeroItem.discountPrice && (
                        <span className="text-[11px] text-white/40 line-through">
                          {activeHeroItem.price.toLocaleString("ar-EG")} ج.م
                        </span>
                      )}
                      <span className="text-sm md:text-base font-black text-[#ffb703]">
                        {(
                          activeHeroItem.discountPrice || activeHeroItem.price
                        ).toLocaleString("ar-EG")}{" "}
                        ج.م
                      </span>
                    </div>
                  </div>

                  <h4 className="text-xs md:text-sm font-black text-white line-clamp-1 group-hover:text-[#00ff66] transition-colors">
                    {activeHeroItem.nameAr}
                  </h4>

                  <p className="text-[11px] text-white/60 line-clamp-1">
                    {activeHeroItem.material}
                  </p>

                  {/* Quick Dots & Action Button */}
                  <div className="flex items-center justify-between pt-1">
                    {/* Category Dots Indicator */}
                    <div className="flex items-center gap-1.5">
                      {heroShowcaseItems.map((item, idx) => (
                        <button
                          key={"dot-" + idx}
                          onClick={(e) => {
                            e.stopPropagation();
                            setHeroIndex(idx);
                          }}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            idx === (heroIndex % heroShowcaseItems.length)
                              ? "w-6 bg-[#ffb703]"
                              : "w-1.5 bg-white/20 hover:bg-white/40"
                          }`}
                          title={item.categoryName}
                        />
                      ))}
                    </div>

                    {/* Preview / Book Button */}
                    {activeHeroItem.product ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openProductModal(activeHeroItem.product!);
                        }}
                        className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#00ff66] to-emerald-400 hover:from-emerald-400 hover:to-[#00ff66] text-black font-black text-[11px] px-3.5 py-1.5 rounded-xl shadow-lg shadow-[#00ff66]/20 active:scale-95 transition-all cursor-pointer"
                      >
                        <Eye size={12} />
                        <span>معاينة واختيار المقاس</span>
                      </button>
                    ) : (
                      <a
                        href="#collection"
                        className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white font-black text-[11px] px-3 py-1.5 rounded-xl transition-all"
                      >
                        <span>تصفح التشكيلة</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          LUXURY OFFERS & COMBOS SECTION (منقول ومطور من شوكو هاوس)
      ══════════════════════════════════════════════════════════ */}
      {settings?.offersSectionEnabled !== false && (
        <section id="offers" className="px-4 max-w-7xl mx-auto w-full mb-8">
          {/* Header */}
          <div className="mb-5 text-right">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffb703]/10 border border-[#ffb703]/30 text-[#ffb703] text-xs font-black mb-2">
              <Sparkles size={13} />
              {settings?.offersBadge || "عروض حصرية محدودة 🔥"}
            </div>
            <h2 className="text-xl md:text-3xl font-black text-white tracking-tight">
              {settings?.offersTitle || "العروض الخاصة والكومبوهات الملكية"}
            </h2>
            <p className="text-xs md:text-sm text-white/60 mt-1 max-w-2xl font-medium">
              {settings?.offersSubtitle || "عروض استثنائية وباقات متجددة أسبوعياً — اسأل الكاشير عن عرض اليوم"}
            </p>
          </div>

          {/* 3 Offer Cards Grid */}
          {(() => {
            let cards = defaultOffersCards;
            if (settings?.offersCards) {
              try {
                const parsed = typeof settings.offersCards === "string" ? JSON.parse(settings.offersCards) : settings.offersCards;
                if (Array.isArray(parsed) && parsed.length > 0) cards = parsed;
              } catch (e) {
                // fallback to default
              }
            }
            return (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                {cards.map((c: any, i: number) => (
                  <div
                    key={c.id || i}
                    className="bg-[#12121a]/90 backdrop-blur-md border border-[#00ff66]/20 hover:border-[#00ff66]/50 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-lg hover:shadow-[#00ff66]/10 hover:-translate-y-0.5 transition-all group"
                  >
                    <div className="flex-1 text-right">
                      {c.badge && (
                        <span className="inline-block text-[10px] font-black bg-[#00ff66]/10 text-[#00ff66] border border-[#00ff66]/30 px-2 py-0.5 rounded-full mb-1">
                          {c.badge}
                        </span>
                      )}
                      <h3 className="text-sm font-black text-[#ffb703] group-hover:text-white transition-colors">
                        {c.title}
                      </h3>
                      <p className="text-xs text-white/70 mt-1 leading-relaxed line-clamp-2">
                        {c.desc}
                      </p>
                    </div>

                    <div className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:border-[#00ff66]/30 transition-colors">
                      {renderOfferCardIcon(c.icon)}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}

          {/* Featured Big Promo Banner */}
          <a
            href={settings?.offersBannerLinkHref || "#collection"}
            className="block relative rounded-3xl overflow-hidden border border-[#ffb703]/30 hover:border-[#ffb703]/70 group transition-all duration-300 shadow-xl hover:shadow-[#ffb703]/20"
          >
            {/* Background Image */}
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{
                backgroundImage: `url('${settings?.offersBannerImage || "/products/bazaar_jacket_68.jpg"}')`,
              }}
            />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />

            {/* Content */}
            <div className="relative z-10 p-6 md:p-8 flex flex-col justify-center items-start max-w-xl text-right">
              <span className="inline-block text-[11px] font-black bg-[#ffb703] text-black px-3 py-1 rounded-full mb-2 shadow-md">
                {settings?.offersBannerBadge || "الأكثر طلباً هذا الأسبوع ⚡"}
              </span>
              <h3 className="text-lg md:text-2xl font-black text-white leading-tight">
                {settings?.offersBannerTitle || "طقم الأوفر سايز والكارجو التكتيكال"}
              </h3>
              <p className="text-xs md:text-sm text-white/70 mt-2 mb-4 leading-relaxed">
                خامات شتوية ثقيلة معالجة ومستوردة تدوم لسنوات متوفرة الآن بفروعنا
              </p>
              <div className="inline-flex items-center gap-2 bg-[#00ff66] hover:bg-emerald-400 text-black font-black text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-[#00ff66]/20 active:scale-95 transition-all">
                <span>{settings?.offersBannerLinkText || "تصفح العرض في التشكيلة"}</span>
                <ArrowRight size={14} className="rotate-180" />
              </div>
            </div>
          </a>
        </section>
      )}

      {/* Categories Horizontal Wrap Bar - Fully Responsive with No Cutting Off! */}
      <section className="px-4 max-w-7xl mx-auto w-full mb-4">
        <div className="flex flex-wrap gap-2 py-2">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`whitespace-nowrap px-4 py-2 rounded-2xl text-xs font-bold transition-all border ${
              selectedCategory === "all"
                ? "bg-gradient-to-r from-[#ffb703] to-[#fb8500] text-black border-[#ffb703] shadow-md shadow-[#ffb703]/20 font-black"
                : "bg-white/5 text-white/70 border-white/10 hover:border-white/20"
            }`}
          >
            🔥 جميع التشكيلة ({products.filter((p) => p.featuredImage).length})
          </button>
          {categories
            .filter((c) =>
              products.some(
                (p) => p.category?.slug === c.slug && p.featuredImage
              )
            )
            .map((c) => {
              const count = products.filter(
                (p) => p.category?.slug === c.slug && p.featuredImage
              ).length;
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedCategory(c.slug)}
                  className={`whitespace-nowrap px-4 py-2 rounded-2xl text-xs font-bold transition-all border ${
                    selectedCategory === c.slug
                      ? "bg-[#00ff66] text-black border-[#00ff66] shadow-md shadow-[#00ff66]/20 font-black"
                      : "bg-white/5 text-white/70 border-white/10 hover:border-white/20"
                  }`}
                >
                  {c.nameAr} ({count})
                </button>
              );
            })}
        </div>
      </section>

      {/* Products Grid with Color Previews */}
      <section className="px-4 max-w-7xl mx-auto w-full flex-1 mb-12">
        {loading ? (
          <div className="text-center py-20 text-white/60">
            <div className="animate-spin text-4xl mb-3">👑</div>
            <p className="font-bold text-sm">جاري تحميل تشكيلة بازار كاجوال وير...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white/5 rounded-3xl border border-white/10 p-8">
            <p className="text-base font-bold text-white mb-2">لم يتم العثور على قطع تطابق بحثك</p>
            <p className="text-xs text-white/50">جرب البحث بكلمات أخرى أو تصفح الأقسام من الأعلى</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filteredProducts.map((p) => {
              const colors = Array.from(new Set(p.variants.map((v) => v.color)));
              const sizes = Array.from(new Set(p.variants.map((v) => v.size)));
              const displayImg = p.featuredImage || p.variants[0]?.image;

              return (
                <div
                  key={p.id}
                  className="bg-[#12121a] border border-white/10 hover:border-[#00ff66]/50 rounded-2xl p-3 flex flex-col justify-between transition-all group hover:shadow-2xl hover:shadow-[#00ff66]/10"
                >
                  <div>
                    {/* Badge & Category */}
                    <div className="flex items-center justify-between text-[10px] text-white/50 mb-2 font-bold">
                      <span className="bg-white/5 px-2 py-0.5 rounded-md border border-white/5 text-[#00ff66]">
                        {p.category?.nameAr || "كاجوال"}
                      </span>
                      {p.sku && <span className="font-mono text-[#ffb703]">{p.sku}</span>}
                    </div>

                    {/* Product Image */}
                    <div
                      onClick={() => openProductModal(p)}
                      className="w-full aspect-[3/4] rounded-xl bg-black/60 border border-white/5 overflow-hidden cursor-pointer relative group-hover:scale-[1.02] transition-transform"
                    >
                      {displayImg ? (
                        <img
                          src={displayImg}
                          alt={p.nameAr}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-4xl">
                          👕
                        </div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 py-2 bg-gradient-to-t from-black via-black/80 to-transparent text-center text-[10px] text-[#00ff66] font-black opacity-0 group-hover:opacity-100 transition-opacity">
                        معاينة واختيار المقاس واللون
                      </div>
                    </div>

                    {/* Title */}
                    <h3
                      onClick={() => openProductModal(p)}
                      className="font-bold text-sm text-white mt-3 line-clamp-2 hover:text-[#ffb703] cursor-pointer transition-colors leading-snug"
                    >
                      {p.nameAr}
                    </h3>

                    {/* Material info */}
                    {p.material && (
                      <p className="text-[11px] text-white/50 line-clamp-1 mt-1">{p.material}</p>
                    )}

                    {/* Interactive Color Dots Preview */}
                    <div className="flex items-center gap-1.5 mt-2.5">
                      <span className="text-[10px] text-white/40">الألوان:</span>
                      <div className="flex gap-1.5 flex-wrap">
                        {p.variants
                          .filter((v, idx, arr) => arr.findIndex((x) => x.color === v.color) === idx)
                          .slice(0, 5)
                          .map((v, idx) => (
                            <button
                              key={idx}
                              onClick={(e) => {
                                e.stopPropagation();
                                openProductModal(p, v.color);
                              }}
                              className="w-3.5 h-3.5 rounded-full border border-black/40 shadow-sm hover:scale-125 transition-transform"
                              style={{ backgroundColor: v.colorHex || "#444" }}
                              title={`اختر لون ${v.color}`}
                            />
                          ))}
                      </div>
                    </div>

                    {/* Available Sizes preview */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {sizes.slice(0, 5).map((s) => (
                        <span
                          key={s}
                          className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-white/70"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Price & Action Button */}
                  <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                    <div>
                      <div className="text-base font-black text-[#ffb703]">
                        {p.basePrice} <span className="text-[10px] text-white/70 font-normal">ج.م</span>
                      </div>
                    </div>
                    <button
                      onClick={() => openProductModal(p)}
                      className="bg-gradient-to-r from-[#00ff66] to-emerald-500 hover:brightness-110 text-black px-3.5 py-1.5 rounded-xl text-xs font-black shadow-md shadow-[#00ff66]/20 active:scale-95 transition-all"
                    >
                      اختيار
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Dynamic Product Variant Selection Modal (الصورة والمقاسات تتغير مع اللون!) */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-md p-3 sm:p-6 flex justify-center items-start pt-6 pb-20"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-[#101018] border border-[#00ff66]/30 rounded-3xl p-5 sm:p-6 w-full max-w-lg shadow-2xl text-white relative animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Modal Top Bar - Never cut off on mobile! */}
            <div className="sticky top-0 z-30 bg-[#101018]/95 backdrop-blur-md -mx-5 sm:-mx-6 -mt-5 sm:-mt-6 p-4 border-b border-white/10 flex items-center justify-between rounded-t-3xl mb-4">
              <button
                onClick={() => setSelectedProduct(null)}
                className="bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 border border-white/10 transition-all"
              >
                <ArrowRight size={16} />
                <span>الرجوع للمتجر</span>
              </button>

              <button
                onClick={() => setSelectedProduct(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 active:scale-95 transition-all"
                title="إغلاق"
              >
                <X size={18} />
              </button>
            </div>

            {/* Product Image switches when color changes! */}
            <div className="w-full aspect-[3/4] max-h-[440px] rounded-2xl bg-black/60 overflow-hidden mb-4 border border-white/10 relative mx-auto">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={selectedProduct.nameAr}
                  className="w-full h-full object-cover transition-all duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-5xl">
                  👕
                </div>
              )}
              <div className="absolute top-3 right-3 flex items-center gap-2">
                <div className="bg-black/85 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-[#00ff66] border border-[#00ff66]/40 shadow-lg">
                  اللون: {chosenColor}
                </div>
                <div className="bg-amber-400 text-black px-2.5 py-1 rounded-full text-[10px] font-black flex items-center gap-1 shadow-lg shadow-amber-500/30">
                  <span>✨</span>
                  <span>توقيع بازار • VIP ORIGINAL</span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs bg-[#ffb703]/10 text-[#ffb703] px-3 py-1 rounded-full border border-[#ffb703]/30 font-bold">
                {selectedProduct.category?.nameAr || "كاجوال"}
              </span>
              <h3 className="text-xl font-black text-white mt-2 leading-snug">
                {selectedProduct.nameAr}
              </h3>
              {selectedProduct.material && (
                <p className="text-xs text-white/60 mt-1 font-medium">{selectedProduct.material}</p>
              )}
              <div className="text-2xl font-black text-[#ffb703] mt-2">
                {selectedProduct.basePrice} <span className="text-xs text-white/70 font-normal">ج.م</span>
              </div>
            </div>

            {/* Color Selector */}
            <div className="mt-5 text-right">
              <label className="text-xs font-bold text-white/70 block mb-2">
                اضغط على اللون لتغيير الصورة والمقاس: <strong className="text-[#00ff66]">{chosenColor}</strong>
              </label>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set(selectedProduct.variants.map((v) => v.color))).map((c) => {
                  const variant = selectedProduct.variants.find((v) => v.color === c);
                  const isSelected = chosenColor === c;
                  return (
                    <button
                      key={c}
                      onClick={() => handleColorChange(c)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                        isSelected
                          ? "bg-[#00ff66] text-black border-[#00ff66] shadow-lg shadow-[#00ff66]/30 font-black scale-105"
                          : "bg-white/5 text-white/80 border-white/10 hover:border-white/20"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/40 shadow"
                        style={{ backgroundColor: variant?.colorHex || "#333" }}
                      />
                      <span>{c}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector for this specific color */}
            <div className="mt-4 text-right">
              <label className="text-xs font-bold text-white/70 block mb-2">
                المقاسات المتوفرة للون ({chosenColor}): <strong className="text-[#ffb703]">{chosenSize}</strong>
              </label>
              <div className="flex flex-wrap gap-2">
                {Array.from(
                  new Set(
                    selectedProduct.variants
                      .filter((v) => v.color === chosenColor)
                      .map((v) => v.size)
                  )
                ).map((s) => {
                  const isSelected = chosenSize === s;
                  return (
                    <button
                      key={s}
                      onClick={() => setChosenSize(s)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                        isSelected
                          ? "bg-[#ffb703] text-black border-[#ffb703] shadow-lg shadow-[#ffb703]/30 font-black"
                          : "bg-white/5 text-white/80 border-white/10 hover:border-white/20"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Branch Stock Availability */}
            <div className="mt-5 p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs">
              <div className="font-bold text-[#00ff66] flex items-center gap-1.5">
                <MapPin size={14} />
                <span>رصيد القطعة بالمقاس ({chosenSize}) واللون ({chosenColor}) بالفروع:</span>
              </div>
              {branches.map((b) => {
                const variant = selectedProduct.variants.find(
                  (v) => v.color === chosenColor && v.size === chosenSize
                );
                const bStock = variant?.branchStocks?.find((bs) => bs.branchId === b.id);
                const qty = bStock ? bStock.quantity : 0;
                return (
                  <div key={b.id} className="flex justify-between items-center text-white/80">
                    <span>{b.name}</span>
                    <span
                      className={`font-bold px-2 py-0.5 rounded ${
                        qty > 2
                          ? "bg-emerald-500/20 text-[#00ff66]"
                          : qty > 0
                          ? "bg-amber-500/20 text-amber-400"
                          : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {qty > 0 ? `متوفر (${qty} قطع بالصالة)` : "نفد من صالة هذا الفرع"}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Add to Cart & Booking Actions */}
            <div className="flex flex-col sm:flex-row gap-2.5 mt-6">
              <button
                onClick={addToCart}
                className="flex-1 bg-white/10 hover:bg-white/15 text-white font-bold py-3 px-4 rounded-2xl flex items-center justify-center gap-2 border border-white/10 active:scale-95 transition-all text-xs"
              >
                <ShoppingBag size={16} />
                <span>إضافة إلى سلة الشراء</span>
              </button>

              <button
                onClick={() => {
                  const targetVariant = selectedProduct.variants.find(
                    (v) => v.color === chosenColor && v.size === chosenSize
                  );
                  const price = targetVariant?.priceOverride || selectedProduct.basePrice;
                  setBookingItem({
                    variantId: targetVariant?.id,
                    name: selectedProduct.nameAr,
                    color: chosenColor,
                    size: chosenSize,
                    price,
                    image: activeImage || selectedProduct.featuredImage,
                  });
                  setShowBookingModal(true);
                }}
                className="flex-1 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:brightness-110 text-black font-black py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all text-xs"
              >
                <Truck size={16} />
                <span>حجز ودليفري (ديبوزيت إنستاباي) 📦</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Registration & OTP Verification Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="bg-[#101018] border border-[#00ff66]/40 rounded-3xl p-6 w-full max-w-md shadow-2xl text-white relative">
            <button
              onClick={() => {
                setShowAuthModal(false);
                setAuthError("");
                setAuthSuccessMsg("");
              }}
              className="absolute top-5 left-5 p-2 rounded-2xl bg-white/5 hover:bg-white/10 text-white/70"
            >
              <X size={20} />
            </button>

            {/* If Customer is already logged in, show Profile and Loyalty status */}
            {customer ? (
              <div className="text-center space-y-4 py-2">
                <span className="p-3 bg-[#00ff66]/10 text-[#00ff66] rounded-2xl inline-block text-3xl">
                  👑
                </span>
                <h3 className="text-xl font-black text-white">{customer.name}</h3>
                <p className="text-xs text-white/50">{customer.email} • {customer.phone}</p>

                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl text-center space-y-2">
                  <div className="text-xs text-white/70">رصيد نقاط الولاء الملكية:</div>
                  <div className="text-3xl font-black text-[#ffb703] font-mono">
                    {customer.points || 0} <span className="text-sm font-normal text-white">نقطة 🌟</span>
                  </div>
                  <p className="text-[10px] text-white/50">
                    تحصل على 1 نقطة مقابل كل 20 ج.م مشتريات من فروع بازار كاجوال وير
                  </p>
                </div>

                <button
                  onClick={handleCustomerLogout}
                  className="w-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 py-2.5 rounded-xl text-xs font-bold transition-all"
                >
                  تسجيل الخروج من الحساب
                </button>
              </div>
            ) : (
              /* OTP Registration / Login Form */
              <div>
                <div className="text-center pb-4">
                  <span className="p-3 bg-[#00ff66]/10 text-[#00ff66] rounded-2xl inline-block text-2xl mb-2">
                    🔐
                  </span>
                  <h3 className="text-xl font-black text-white">تسجيل حساب عميل بالـ OTP</h3>
                  <p className="text-xs text-white/50 mt-1">
                    أدخل بياناتك لتصلك رسالة كود التفعيل السري على بريدك الإلكتروني
                  </p>
                </div>

                {authError && (
                  <div className="p-3 bg-red-500/15 border border-red-500/30 rounded-xl text-xs text-red-300 mb-3 text-center font-bold">
                    {authError}
                  </div>
                )}

                {authSuccessMsg && (
                  <div className="p-3 bg-[#00ff66]/15 border border-[#00ff66]/30 rounded-xl text-xs text-[#00ff66] mb-3 text-center font-bold">
                    {authSuccessMsg}
                  </div>
                )}

                {authStep === "DETAILS" ? (
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block mb-1 text-white/70 font-bold">اسم العميل:</label>
                      <input
                        type="text"
                        placeholder="مثال: أحمد مصطفى"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        className="w-full bg-black/50 border border-white/15 focus:border-[#00ff66] rounded-xl p-2.5 text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-white/70 font-bold">رقم الموبايل:</label>
                      <input
                        type="tel"
                        placeholder="010XXXXXXXX"
                        value={authPhone}
                        onChange={(e) => setAuthPhone(e.target.value)}
                        className="w-full bg-black/50 border border-white/15 focus:border-[#00ff66] rounded-xl p-2.5 text-white outline-none font-mono text-center"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-white/70 font-bold">البريد الإلكتروني (لاستلام كود الـ OTP):</label>
                      <input
                        type="email"
                        placeholder="yourname@gmail.com"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        className="w-full bg-black/50 border border-white/15 focus:border-[#00ff66] rounded-xl p-2.5 text-white outline-none font-mono text-center"
                      />
                    </div>

                    <button
                      onClick={handleSendOtp}
                      disabled={otpLoading}
                      className="w-full mt-2 bg-gradient-to-r from-[#00ff66] to-emerald-500 hover:brightness-110 text-black font-black py-3 rounded-xl text-xs shadow-lg shadow-[#00ff66]/20 active:scale-95 transition-all"
                    >
                      {otpLoading ? "جاري إرسال كود التفعيل..." : "إرسال كود التفعيل (Send OTP) ✉️"}
                    </button>
                  </div>
                ) : (
                  /* OTP Entry Step */
                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="block mb-2 text-white/70 text-center font-bold">
                        أدخل كود التفعيل المكون من 6 أرقام:
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="••••••"
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value)}
                        className="w-full bg-black/60 border border-[#00ff66]/50 rounded-2xl py-3 px-4 text-center font-mono text-2xl font-black text-[#00ff66] tracking-[8px] outline-none"
                      />
                    </div>

                    <button
                      onClick={handleVerifyOtp}
                      disabled={otpLoading}
                      className="w-full bg-gradient-to-r from-[#00ff66] to-emerald-500 hover:brightness-110 text-black font-black py-3 rounded-xl text-xs shadow-lg shadow-[#00ff66]/20 active:scale-95 transition-all"
                    >
                      {otpLoading ? "جاري التحقق..." : "تأكيد وتفعيل الحساب الآن 🚀"}
                    </button>

                    <button
                      onClick={() => setAuthStep("DETAILS")}
                      className="w-full text-center text-white/50 hover:text-white py-1 text-xs"
                    >
                      تغيير البريد الإلكتروني أو إعادة الإرسال
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Shopping Cart Drawer */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#101018] border-l border-white/10 h-full flex flex-col p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-[#00ff66]/10 text-[#00ff66] rounded-xl">🛍️</span>
                <h3 className="font-bold text-lg text-white">سلة المشتريات ({cart.length})</h3>
              </div>
              <button
                onClick={() => setShowCart(false)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {cart.length === 0 ? (
                <div className="text-center py-20 text-white/50">
                  <div className="text-4xl mb-2">🛒</div>
                  <p className="font-bold text-sm">سلتك فارغة حالياً</p>
                  <p className="text-xs mt-1">تصفح الكتالوج وأضف القطع التي تناسب ذوقك</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.variantId}
                    className="p-3 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 rounded-xl object-cover border border-white/10"
                        />
                      )}
                      <div>
                        <h4 className="font-bold text-xs text-white line-clamp-1">{item.name}</h4>
                        <p className="text-[10px] text-white/50">
                          {item.color} • مقاس {item.size} • {item.price} ج
                        </p>
                        <div className="font-black text-[#ffb703] text-xs mt-1">
                          {item.price * item.quantity} ج.م
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 bg-black/40 px-2 py-1 rounded-xl border border-white/10">
                      <button
                        onClick={() => updateCartQty(item.variantId, -1)}
                        className="text-white/70 hover:text-white p-1"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-xs font-bold font-mono px-1">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQty(item.variantId, 1)}
                        className="text-white/70 hover:text-white p-1"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-4 border-t border-white/10 space-y-3">
                <div className="flex justify-between text-sm font-bold">
                  <span>إجمالي الطلب:</span>
                  <span className="text-lg font-black text-[#ffb703]">{cartTotal} ج.م</span>
                </div>
                <button
                  onClick={handleWhatsAppCheckout}
                  className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 hover:brightness-110 text-white font-black py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 active:scale-95 transition-all text-sm"
                >
                  <MessageCircle size={18} />
                  <span>تأكيد الطلب عبر واتساب المباشر</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Printable VIP Card Modal */}
      {showPrintModal && <PrintableCard onClose={() => setShowPrintModal(false)} />}

      {/* 1-QR Code Reception & Mobile Scan Modal */}
      {showCardModal && <CardQRModal onClose={() => setShowCardModal(false)} />}

      {/* Footer with Orca Tech Signature */}
      <footer className="bg-[#050508] border-t border-white/10 pt-8 pb-4 px-4 text-xs text-white/50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 pb-6">
          <BrandLogo size="sm" showTagline={false} />
          <p>© {new Date().getFullYear()} بازار كاجوال وير - BAZAAR Casual Wear. جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-4">
            <a href="/card" className="hover:text-[#00ff66] font-bold">
              كارت العلامة الذكي 1-QR
            </a>
            <a href="/admin" className="text-amber-400 hover:underline flex items-center gap-1 font-bold">
              <ShieldCheck size={14} />
              <span>لوحة الإدارة ونقاط البيع POS</span>
            </a>
            <a href="/ashraf" className="text-amber-300 hover:text-amber-400 flex items-center gap-1 font-black bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-xl transition-all">
              <span>👑</span>
              <span>ركن م / محمد أشرف</span>
            </a>
          </div>
        </div>

        {/* Orca Tech Signature Bottom Bar (Direct from Saddam system) */}
        <div className="border-t border-amber-500/20 bg-black/60 py-5 px-4 sm:px-8 text-center space-y-2 rounded-2xl max-w-7xl mx-auto">
          <p className="text-xs text-slate-400 font-bold">
            جميع الحقوق محفوظة © {new Date().getFullYear()} لـ <span className="text-[#ffb703]">بازار كاجوال وير • BAZAAR Casual Wear</span>
          </p>

          <p className="text-[11px] text-amber-300/90 font-medium">
            تصميم وتطوير المنظومة الذكية:{" "}
            <strong className="text-white font-black">م / حمزة عباس</strong> — شركة{" "}
            <strong className="text-amber-400 font-black">أوركا للحلول البرمجية والذكاء الاصطناعي (Orca Tech) 🐬</strong>
          </p>

          <p className="text-[10px] text-slate-500 font-mono">
            خدمة الدعم الفني المباشر وتطوير الأنظمة: 01018671000
          </p>
        </div>
      </footer>

      {/* Online Booking & Delivery with Deposit Modal */}
      <BookingDepositModal
        item={bookingItem}
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
      />
    </div>
  );
}
