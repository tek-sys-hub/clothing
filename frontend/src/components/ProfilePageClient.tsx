"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  Package,
  Heart,
  MapPin,
  CreditCard,
  Settings,
  Headphones,
  LogIn,
  LogOut,
  ShoppingBag,
  Star,
  ArrowRight,
  ArrowLeft,
  Pencil,
  Camera,
  User,
  Mail,
  Phone,
  Plus,
  Check,
  X,
} from "lucide-react";
import type { GarmentProduct } from "@/data/lookbook";
import { useAdminProducts } from "@/admin/adminStore";
import { sanitizeInputText } from "@/lib/sanitize";
import type { CartItem } from "@/components/LookbookOverlays";
import NoirAuthModal from "@/components/NoirAuthModal";
import {
  addSupportMessage,
  createPaymentMethod,
  saveCartItems,
  saveClientProfile,
  savePaymentMethods,
  saveWishlistIds,
  useNoirCart,
  useNoirOrders,
  useNoirPayments,
  useNoirProfile,
  useNoirSupportMessages,
  useNoirWishlist,
  type NoirClientProfile,
} from "@/lib/noirStore";

type SidebarTab =
  | "DASHBOARD"
  | "ORDERS"
  | "WISHLIST"
  | "ADDRESSES"
  | "PAYMENTS"
  | "SETTINGS"
  | "SUPPORT";

export default function ProfilePageClient() {
  const [activeTab, setActiveTab] = useState<SidebarTab>("DASHBOARD");
  const wishlistIds = useNoirWishlist();
  const cart = useNoirCart();
  const profile = useNoirProfile();
  const orders = useNoirOrders();
  const paymentMethods = useNoirPayments();
  const supportMessages = useNoirSupportMessages();

  // Add Payment Method form state
  const [addingPayment, setAddingPayment] = useState(false);
  const [paymentKind, setPaymentKind] = useState<"CARD" | "WALLET">("CARD");
  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [walletProvider, setWalletProvider] = useState<"eSewa" | "Khalti" | "Fonepay">("eSewa");
  const [walletId, setWalletId] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [editName, setEditName] = useState<string | null>(null);
  const [editEmail, setEditEmail] = useState<string | null>(null);
  const [editPhone, setEditPhone] = useState<string | null>(null);
  const [editAddress, setEditAddress] = useState<string | null>(null);
  const [editSize, setEditSize] = useState<string | null>(null);
  const [editAvatar, setEditAvatar] = useState<string | null | undefined>(
    undefined,
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [supportMessage, setSupportMessage] = useState("");
  const [supportSent, setSupportSent] = useState(false);

  // Mobile Account tab sub-view: MENU (Edit Profile, Payment Methods, Support, Auth) vs EDIT_PROFILE form
  const [mobileAccountView, setMobileAccountView] = useState<
    "MENU" | "EDIT_PROFILE"
  >("MENU");

  // Login / Sign Up modal state when user is not signed in
  const [authModal, setAuthModal] = useState<null | "LOGIN" | "SIGNUP">(null);

  const isSignedIn = Boolean(profile);
  const catalogProducts = useAdminProducts();
  const wishlistProducts = catalogProducts.filter((p) => wishlistIds.has(p.id));

  const displayName = profile?.name || "Guest";
  const firstName = displayName.split(" ")[0] || "Guest";
  const displayEmail = profile?.email || "Not signed in";
  const displayPhone = profile?.phone || "Not added";
  const displayAddress = profile?.address || "Not added";
  const displaySize = profile?.preferredSize || "M";
  const displayAvatar = profile?.avatar || "";

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    let created;
    if (paymentKind === "CARD") {
      const digits = cardNumber.replace(/\D/g, "");
      const last4 = digits.slice(-4) || "0000";
      created = createPaymentMethod(
        "CARD",
        cardHolder.trim() || displayName,
        `•••• •••• •••• ${last4}`,
        cardExpiry.trim() || "12/28",
      );
    } else {
      created = createPaymentMethod(
        "WALLET",
        walletProvider,
        walletId.trim() || displayPhone,
      );
    }
    savePaymentMethods([created, ...paymentMethods]);
    setCardHolder("");
    setCardNumber("");
    setCardExpiry("");
    setWalletId("");
    setAddingPayment(false);
  };

  const handleSetDefaultPayment = (id: string) => {
    savePaymentMethods(
      paymentMethods.map((pm) => ({ ...pm, isDefault: pm.id === id })),
    );
  };

  const handleRemovePayment = (id: string) => {
    const remaining = paymentMethods.filter((pm) => pm.id !== id);
    if (remaining.length > 0 && !remaining.some((pm) => pm.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    savePaymentMethods(remaining);
  };

  const formName = editName ?? profile?.name ?? "";
  const formEmail = editEmail ?? profile?.email ?? "";
  const formPhone = editPhone ?? profile?.phone ?? "";
  const formAddress = editAddress ?? profile?.address ?? "";
  const formSize = editSize ?? profile?.preferredSize ?? "M";
  const formAvatar =
    editAvatar === undefined ? profile?.avatar || "" : editAvatar || "";

  const openAccountSettings = () => {
    setEditName(profile?.name || "");
    setEditEmail(profile?.email || "");
    setEditPhone(profile?.phone || "");
    setEditAddress(profile?.address || "");
    setEditSize(profile?.preferredSize || "M");
    setEditAvatar(profile?.avatar || "");
    setSavedNotice(false);
    setMobileAccountView("EDIT_PROFILE");
    setActiveTab("SETTINGS");
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;
      const img = new window.Image();
      img.onload = () => {
        const maxDim = 320;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setEditAvatar(canvas.toDataURL("image/jpeg", 0.85));
        } else {
          setEditAvatar(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: NoirClientProfile = {
      name: formName.trim() || "NOIR Client",
      email: formEmail.trim() || "client@noir.studio",
      phone: formPhone.trim(),
      address: formAddress.trim(),
      avatar: formAvatar || undefined,
      preferredSize: formSize,
    };
    saveClientProfile(updated);
    setEditName(null);
    setEditEmail(null);
    setEditPhone(null);
    setEditAddress(null);
    setEditSize(null);
    setEditAvatar(undefined);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleSignOut = () => {
    saveClientProfile(null);
    setEditName(null);
    setEditEmail(null);
    setEditPhone(null);
    setEditAddress(null);
    setEditSize(null);
    setEditAvatar(undefined);
  };

  const handleRemoveWishlist = (product: GarmentProduct) => {
    const next = new Set(wishlistIds);
    next.delete(product.id);
    saveWishlistIds(next);
  };

  const handleAddToCart = (product: GarmentProduct) => {
    const size = displaySize || product.sizes[1] || product.sizes[0];
    const color = product.colorway;
    const idx = cart.findIndex(
      (item) =>
        item.product.id === product.id &&
        item.size === size &&
        item.color === color,
    );
    let next: CartItem[];
    if (idx >= 0) {
      next = [...cart];
      next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
    } else {
      next = [...cart, { product, size, color, quantity: 1 }];
    }
    saveCartItems(next);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 1100);
  };

  const navItems: {
    id: SidebarTab;
    label: string;
    icon: typeof LayoutGrid;
  }[] = [
    { id: "DASHBOARD", label: "Dashboard", icon: LayoutGrid },
    { id: "ORDERS", label: "My Orders", icon: Package },
    { id: "WISHLIST", label: "Wishlist", icon: Heart },
    { id: "ADDRESSES", label: "Addresses", icon: MapPin },
    { id: "PAYMENTS", label: "Payment Methods", icon: CreditCard },
    { id: "SETTINGS", label: "Account Settings", icon: Settings },
    { id: "SUPPORT", label: "Help & Support", icon: Headphones },
  ];

  const recentOrderRows = orders.flatMap((order) =>
    order.items.map((item) => ({
      key: `${order.id}-${item.product.id}-${item.size}-${item.color}`,
      orderId: order.id,
      date: order.date,
      status: order.status,
      product: item.product,
      price: item.product.price * item.quantity,
    })),
  );

  return (
    <div className="h-dvh w-screen overflow-y-auto lg:overflow-hidden overflow-x-hidden no-scrollbar bg-[#F3F4F7] text-[#141518] select-text flex flex-col">
      {/* Top Bar: Logo (Left) + Back to Home (Right) */}
      <header className="w-full h-[62px] px-5 md:px-10 flex items-center justify-between shrink-0">
        <Link
          href="/"
          aria-label="Return to NOIR"
          className="inline-flex items-center hover:opacity-75 transition-opacity"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/noir-full.png"
            alt="NOIR"
            className="h-9 md:h-10 w-auto object-contain"
          />
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#16171A]/20 font-mono text-[10px] font-medium tracking-[0.14em] text-[#16171A] uppercase hover:bg-[#16171A] hover:text-white hover:border-[#16171A] transition-colors"
        >
          <ArrowLeft className="w-3 h-3" strokeWidth={1.7} />
          <span>Back to Home</span>
        </Link>
      </header>

      {/* Main Single-Screen Dashboard Wrapper */}
      <div className="flex-1 min-h-0 w-full px-5 md:px-10 pb-24 lg:pb-5 flex flex-col gap-4">
        {/* Hero Row: Welcome Greeting + Uploaded Hero Banner (Banner hidden on phone) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center shrink-0">
          <div className="lg:col-span-4">
            <h1 className="font-sans text-[26px] sm:text-[32px] xl:text-[36px] font-bold tracking-[-0.01em] text-[#111111] leading-[1.12]">
              {isSignedIn ? `Welcome back, ${firstName}` : "Welcome to NOIR"}
            </h1>
            <p className="font-body mt-1.5 text-[13px] md:text-[13.5px] text-[#5C616D] leading-snug">
              {isSignedIn
                ? "Manage your profile, orders and preferences all in one place."
                : "Sign in or create an account to access your profile, orders, and preferences."}
            </p>
          </div>

          <div className="hidden lg:block lg:col-span-8">
            <div className="relative h-[190px] md:h-[205px] xl:h-[220px] w-full rounded-2xl overflow-hidden bg-[#111215]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/profile/hero-banner.jpg"
                alt="NOIR Wear The Confidence"
                className="w-full h-full object-cover object-right"
              />
            </div>
          </div>
        </section>

        {/* Bottom Split Layout: Desktop Sidebar + Right Workspace */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[248px_1fr] gap-6 pt-2">
          {/* Left Sidebar (Desktop only; mobile uses bottom nav) */}
          <aside className="hidden lg:flex bg-transparent py-1 lg:pr-6 lg:border-r lg:border-[#111111]/12 flex-col justify-between lg:h-full">
            <div>
              {/* Avatar + Small Edit Pencil */}
              <div className="flex flex-col items-center text-center pt-1 pb-4">
                <div className="relative">
                  <div className="w-[74px] h-[74px] rounded-full overflow-hidden bg-gradient-to-br from-[#23262D] to-[#111216] text-white flex items-center justify-center font-sans text-[24px] font-bold uppercase shadow-sm">
                    {displayAvatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={displayAvatar}
                        alt={displayName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      displayName.charAt(0)
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={openAccountSettings}
                    aria-label="Edit profile"
                    className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#FAFBFD] border border-[#111111]/15 text-[#16171A] hover:bg-[#16171A] hover:text-white flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                  >
                    <Pencil className="w-2.5 h-2.5" strokeWidth={1.8} />
                  </button>
                </div>

                <h2 className="font-sans text-[13.5px] font-bold text-[#111111] mt-2.5">
                  {displayName}
                </h2>
                <p className="font-body text-[11px] text-[#6E737F] mt-0.5 truncate max-w-full">
                  {displayEmail}
                </p>
              </div>

              {/* Navigation Pills */}
              <nav
                aria-label="Account sections"
                className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar pb-1 lg:pb-0"
              >
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl font-body text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? "bg-[#16171A] text-white"
                          : "text-[#3A3D45] hover:bg-black/[0.04] hover:text-[#111111]"
                      }`}
                    >
                      <Icon className="w-[14px] h-[14px]" strokeWidth={1.65} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Auth Action: Sign Out if signed in, Login / Sign Up if guest */}
            <div className="hidden lg:block pt-3">
              {isSignedIn ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl font-body text-[12.5px] font-medium text-[#A13E3E] hover:bg-[#A13E3E]/[0.06] transition-colors cursor-pointer"
                >
                  <LogOut className="w-[14px] h-[14px]" strokeWidth={1.65} />
                  <span>Sign Out</span>
                </button>
              ) : (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setAuthModal("LOGIN")}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#16171A] text-white font-sans text-[11px] font-semibold tracking-[0.12em] uppercase hover:bg-[#2C2F37] transition-colors cursor-pointer"
                  >
                    <LogIn className="w-[14px] h-[14px]" strokeWidth={1.7} />
                    <span>Login</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthModal("SIGNUP")}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-[#16171A]/20 text-[#16171A] font-sans text-[11px] font-semibold tracking-[0.12em] uppercase hover:border-[#16171A] transition-colors cursor-pointer"
                  >
                    <span>Sign Up</span>
                  </button>
                </div>
              )}
            </div>
          </aside>

          {/* Right Workspace */}
          <main className="w-full min-w-0 lg:h-full min-h-0 flex flex-col gap-4">
            {/* TAB: DASHBOARD */}
            {activeTab === "DASHBOARD" && (
              <>
                {/* 1. Top 3 Stat Items (Desktop only) */}
                <div className="hidden lg:grid grid-cols-3 divide-x divide-[#111111]/12 border-b border-[#111111]/12 pb-3 shrink-0 lg:order-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab("ORDERS")}
                    className="group bg-transparent py-1.5 sm:pr-6 flex items-center text-left transition-opacity hover:opacity-75 cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <ShoppingBag
                        className="w-5 h-5 text-[#16171A]"
                        strokeWidth={1.55}
                      />
                      <div>
                        <p className="font-sans text-[22px] font-bold text-[#111111] leading-none">
                          {String(orders.length).padStart(2, "0")}
                        </p>
                        <p className="font-body text-[11.5px] text-[#6E737F] mt-1">
                          Total Orders
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("WISHLIST")}
                    className="group bg-transparent py-1.5 sm:px-6 flex items-center text-left transition-opacity hover:opacity-75 cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <Heart
                        className="w-5 h-5 text-[#16171A]"
                        strokeWidth={1.55}
                      />
                      <div>
                        <p className="font-sans text-[22px] font-bold text-[#111111] leading-none">
                          {String(wishlistProducts.length).padStart(2, "0")}
                        </p>
                        <p className="font-body text-[11.5px] text-[#6E737F] mt-1">
                          Wishlist Items
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("SETTINGS")}
                    className="group bg-transparent py-1.5 sm:pl-6 flex items-center text-left transition-opacity hover:opacity-75 cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <Star
                        className="w-5 h-5 text-[#16171A]"
                        strokeWidth={1.55}
                        fill="#16171A"
                      />
                      <div>
                        <p className="font-sans text-[22px] font-bold text-[#111111] leading-none">
                          4.8
                        </p>
                        <p className="font-body text-[11.5px] text-[#6E737F] mt-1">
                          Member Rating
                        </p>
                      </div>
                    </div>
                  </button>
                </div>

                {/* 2. Middle Row: Recent Orders + Wishlist Preview (Below Personal Info on phone) */}
                <div className="order-2 lg:order-2 flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-[1.15fr_1fr] gap-6">
                  {/* Recent Orders */}
                  <section className="bg-transparent py-1 flex flex-col min-h-0">
                    <div className="mb-3 shrink-0">
                      <h3 className="font-sans text-[17px] font-bold text-[#111111] leading-tight">
                        Recent Orders
                      </h3>
                      <p className="font-body text-[11.5px] text-[#6E737F] mt-0.5">
                        Track your latest purchases
                      </p>
                    </div>

                    {recentOrderRows.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-center py-4">
                        <p className="font-body text-[12.5px] text-[#6E737F]">
                          No orders placed yet.
                        </p>
                      </div>
                    ) : (
                      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar space-y-2.5 pr-1">
                        {recentOrderRows.map((row) => (
                          <div
                            key={row.key}
                            className="flex items-center justify-between gap-3 py-1"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-[#F0F1F5] p-1 flex items-center justify-center shrink-0">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={row.product.image}
                                  alt={row.product.name}
                                  className="max-h-full max-w-full object-contain"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-body text-[12.5px] font-semibold text-[#111111] truncate">
                                  {row.product.name}
                                </p>
                                <p className="font-body text-[10.5px] text-[#6E737F] truncate">
                                  Order #{row.orderId} · {row.date}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#16171A] text-white font-mono text-[10px] font-semibold uppercase">
                                {row.status}
                              </span>
                              <span className="font-sans text-[12.5px] font-bold text-[#111111] tabular-nums">
                                Rs. {row.price.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* Wishlist Preview */}
                  <section className="bg-transparent py-1 xl:border-l xl:border-[#111111]/12 xl:pl-7 flex flex-col min-h-0">
                    <div className="mb-3 shrink-0">
                      <h3 className="font-sans text-[17px] font-bold text-[#111111] leading-tight">
                        Wishlist
                      </h3>
                      <p className="font-body text-[11.5px] text-[#6E737F] mt-0.5">
                        Your saved items
                      </p>
                    </div>

                    {wishlistProducts.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-center py-4">
                        <p className="font-body text-[12.5px] text-[#6E737F]">
                          Save garments with the heart icon to see them here.
                        </p>
                      </div>
                    ) : (
                      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar space-y-2.5 pr-1">
                        {wishlistProducts.map((prod) => (
                          <div
                            key={prod.id}
                            className="flex items-center justify-between gap-3 py-1"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 p-1 flex items-center justify-center shrink-0">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={prod.image}
                                  alt={prod.name}
                                  className="max-h-full max-w-full object-contain"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-body text-[12.5px] font-semibold text-[#111111] truncate">
                                  {prod.name}
                                </p>
                                <p className="font-body text-[10.5px] text-[#6E737F] truncate">
                                  {prod.colorway}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <span className="font-sans text-[12.5px] font-bold text-[#111111] tabular-nums">
                                Rs. {prod.price.toLocaleString()}
                              </span>
                              <button
                                type="button"
                                aria-label={`Remove ${prod.name}`}
                                onClick={() => handleRemoveWishlist(prod)}
                                className="p-1 text-[#16171A] hover:opacity-60 transition-opacity cursor-pointer"
                              >
                                <Heart
                                  className="w-3.5 h-3.5"
                                  strokeWidth={1.6}
                                  fill="#16171A"
                                />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>

                {/* 3. Personal Information + Promo Banner (Top on phone, Bottom on desktop) */}
                <div className="order-1 lg:order-3 grid grid-cols-1 xl:grid-cols-[1.15fr_1fr] gap-6 border-b border-[#111111]/12 pb-5 lg:border-b-0 lg:pb-0 lg:border-t lg:border-[#111111]/12 lg:pt-4 shrink-0">
                  {/* Personal Information */}
                  <section className="bg-transparent py-1">
                    <div className="mb-3.5">
                      <h3 className="font-sans text-[17px] font-bold text-[#111111] leading-tight">
                        Personal Information
                      </h3>
                      <p className="font-body text-[11.5px] text-[#6E737F] mt-0.5">
                        Your basic details
                      </p>
                    </div>

                    {isSignedIn ? (
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gradient-to-br from-[#23262D] to-[#111216] text-white flex items-center justify-center font-sans text-[26px] font-bold uppercase shrink-0">
                          {displayAvatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={displayAvatar}
                              alt={displayName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            displayName.charAt(0)
                          )}
                        </div>

                        <div className="flex-1 w-full space-y-1.5 text-[12px] font-body">
                          <div className="grid grid-cols-[115px_1fr] items-center gap-2">
                            <span className="flex items-center gap-2 text-[#6E737F]">
                              <User className="w-3.5 h-3.5" strokeWidth={1.6} />
                              Full Name
                            </span>
                            <span className="font-semibold text-[#111111] truncate">
                              {displayName}
                            </span>
                          </div>

                          <div className="grid grid-cols-[115px_1fr] items-center gap-2">
                            <span className="flex items-center gap-2 text-[#6E737F]">
                              <Mail className="w-3.5 h-3.5" strokeWidth={1.6} />
                              Email Address
                            </span>
                            <span className="font-semibold text-[#111111] truncate">
                              {displayEmail}
                            </span>
                          </div>

                          <div className="grid grid-cols-[115px_1fr] items-center gap-2">
                            <span className="flex items-center gap-2 text-[#6E737F]">
                              <Phone
                                className="w-3.5 h-3.5"
                                strokeWidth={1.6}
                              />
                              Phone Number
                            </span>
                            <span className="font-semibold text-[#111111] truncate">
                              {displayPhone}
                            </span>
                          </div>

                          <div className="grid grid-cols-[115px_1fr] items-center gap-2">
                            <span className="flex items-center gap-2 text-[#6E737F]">
                              <MapPin
                                className="w-3.5 h-3.5"
                                strokeWidth={1.6}
                              />
                              Address
                            </span>
                            <span className="font-semibold text-[#111111] truncate">
                              {displayAddress}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <p className="font-body text-[12.5px] text-[#5C616D] max-w-[340px] leading-relaxed">
                          Sign in or create an account to view and manage your
                          personal details.
                        </p>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setAuthModal("LOGIN")}
                            className="px-5 py-2 rounded-xl bg-[#16171A] text-white font-sans text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#2C2F37] transition-colors cursor-pointer"
                          >
                            Login
                          </button>
                          <button
                            type="button"
                            onClick={() => setAuthModal("SIGNUP")}
                            className="px-5 py-2 rounded-xl border border-[#16171A]/20 text-[#16171A] font-sans text-[10px] font-semibold tracking-[0.14em] uppercase hover:border-[#16171A] transition-colors cursor-pointer"
                          >
                            Sign Up
                          </button>
                        </div>
                      </div>
                    )}
                  </section>

                  {/* Dark Promo Banner (Desktop only) */}
                  <section className="hidden lg:flex relative rounded-2xl overflow-hidden bg-[#111215] p-6 flex-col justify-between min-h-[168px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/profile/promo-banner.jpg"
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-right"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0E0F12]/90 via-[#0E0F12]/50 to-transparent"
                    />

                    <div className="relative z-10">
                      <p className="font-sans text-[24px] font-bold tracking-[0.04em] text-white leading-none">
                        NOIR.
                      </p>
                      <p className="font-body text-[12.5px] text-white/80 mt-1.5">
                        More style. More you.
                      </p>
                    </div>

                    <div className="relative z-10 mt-4">
                      <Link
                        href="/#collections"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/35 text-white font-body text-[11.5px] font-medium hover:bg-white hover:text-[#111111] transition-colors"
                      >
                        <span>Explore Collections</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </section>
                </div>
              </>
            )}

            {/* TAB: MY ORDERS */}
            {activeTab === "ORDERS" && (
              <section className="flex-1 min-h-0 overflow-y-auto no-scrollbar bg-transparent py-2">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="font-sans text-[20px] font-bold text-[#111111]">
                      My Orders
                    </h2>
                    <p className="font-body text-[12px] text-[#6E737F] mt-0.5">
                      Complete order history and status
                    </p>
                  </div>
                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#6E737F] uppercase">
                    {orders.length} ORDERS
                  </span>
                </div>

                {orders.length === 0 ? (
                  <div className="py-16 text-center">
                    <Package
                      className="w-7 h-7 text-[#8A8F99] mx-auto mb-3"
                      strokeWidth={1.4}
                    />
                    <p className="font-body text-[13px] text-[#5C616D]">
                      You have not placed any orders yet.
                    </p>
                    <Link
                      href="/#collections"
                      className="mt-5 inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#16171A] text-white font-sans text-[10px] font-semibold tracking-[0.16em] uppercase hover:bg-[#2C2F37] transition-colors"
                    >
                      Browse Collection
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="rounded-2xl bg-[#F3F4F7] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[11px] font-bold text-[#111111]">
                              Order #{order.id}
                            </span>
                            <span className="font-body text-[11.5px] text-[#6E737F]">
                              {order.date}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#16171A] text-white font-mono text-[10px] font-semibold uppercase">
                              {order.status}
                            </span>
                            <span className="font-sans text-[13px] font-bold text-[#111111]">
                              Rs. {order.total.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                          {order.items.map((item) => (
                            <div
                              key={`${order.id}-${item.product.id}-${item.size}-${item.color}`}
                              className="flex items-center gap-3"
                            >
                              <div className="w-12 h-12 rounded-xl bg-[#FAFBFD] p-1 flex items-center justify-center shrink-0">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={item.product.image}
                                  alt={item.product.name}
                                  className="max-h-full max-w-full object-contain"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-body text-[12px] font-semibold text-[#111111] truncate">
                                  {item.product.name}
                                </p>
                                <p className="font-body text-[10.5px] text-[#6E737F]">
                                  {item.color} · {item.size} · Qty{" "}
                                  {item.quantity}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* TAB: WISHLIST */}
            {activeTab === "WISHLIST" && (
              <section className="flex-1 min-h-0 overflow-y-auto no-scrollbar bg-transparent py-2">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="font-sans text-[20px] font-bold text-[#111111]">
                      Wishlist
                    </h2>
                    <p className="font-body text-[12px] text-[#6E737F] mt-0.5">
                      Your saved garments
                    </p>
                  </div>
                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#6E737F] uppercase">
                    {wishlistProducts.length} ITEMS
                  </span>
                </div>

                {wishlistProducts.length === 0 ? (
                  <div className="py-16 text-center">
                    <Heart
                      className="w-7 h-7 text-[#8A8F99] mx-auto mb-3"
                      strokeWidth={1.4}
                    />
                    <p className="font-body text-[13px] text-[#5C616D]">
                      Your wishlist is empty. Tap the heart on any garment to
                      save it here.
                    </p>
                    <Link
                      href="/#collections"
                      className="mt-5 inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#16171A] text-white font-sans text-[10px] font-semibold tracking-[0.16em] uppercase hover:bg-[#2C2F37] transition-colors"
                    >
                      Browse Collection
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                    {wishlistProducts.map((prod) => {
                      const justAdded = recentlyAddedId === prod.id;
                      return (
                        <div key={prod.id} className="flex flex-col">
                          <div className="relative h-[180px] rounded-2xl bg-[#F0F1F5] p-3 flex items-center justify-center">
                            <button
                              type="button"
                              aria-label={`Remove ${prod.name}`}
                              onClick={() => handleRemoveWishlist(prod)}
                              className="absolute top-2 right-2 p-1 text-[#6E737F] hover:text-[#111111] transition-colors cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="max-h-full max-w-[82%] object-contain"
                            />
                          </div>
                          <p className="font-body text-[12px] font-semibold text-[#111111] truncate mt-2">
                            {prod.name}
                          </p>
                          <p className="font-body text-[11px] text-[#6E737F]">
                            Rs. {prod.price.toLocaleString()}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleAddToCart(prod)}
                            className="mt-2 w-full py-2 rounded-xl bg-[#16171A] text-white font-sans text-[9.5px] font-semibold tracking-[0.15em] uppercase hover:bg-[#2C2F37] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            {justAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" /> ADDED
                              </>
                            ) : (
                              "BUY"
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* TAB: ADDRESSES */}
            {activeTab === "ADDRESSES" && (
              <section className="flex-1 min-h-0 overflow-y-auto no-scrollbar bg-transparent py-2">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="font-sans text-[20px] font-bold text-[#111111]">
                      Addresses
                    </h2>
                    <p className="font-body text-[12px] text-[#6E737F] mt-0.5">
                      Primary shipping destination
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAccountSettings}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#16171A]/20 font-body text-[12px] font-medium text-[#16171A] hover:bg-[#16171A] hover:text-white transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" /> Edit
                  </button>
                </div>

                <div className="border-t border-b border-[#111111]/12 py-5 max-w-[520px]">
                  <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#6E737F]">
                    DEFAULT SHIPPING
                  </span>
                  <p className="font-body text-[14.5px] font-semibold text-[#111111] mt-2">
                    {displayName}
                  </p>
                  <p className="font-body text-[13px] text-[#4C515C] mt-1">
                    {displayAddress}
                  </p>
                  <p className="font-body text-[12.5px] text-[#6E737F] mt-1">
                    {displayPhone}
                  </p>
                </div>
              </section>
            )}

            {/* TAB: PAYMENT METHODS */}
            {activeTab === "PAYMENTS" && (
              <section className="flex-1 min-h-0 overflow-y-auto no-scrollbar bg-transparent py-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileAccountView("MENU");
                    setActiveTab("SETTINGS");
                  }}
                  className="lg:hidden inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[#5C616D] hover:text-[#111111] uppercase mb-3 cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" /> Back to Account
                </button>

                <div className="flex items-start justify-between gap-4 mb-5">
                  <div>
                    <h2 className="font-sans text-[20px] font-bold text-[#111111]">
                      Payment Methods
                    </h2>
                    <p className="font-body text-[12px] text-[#6E737F] mt-0.5">
                      Manage saved cards, digital wallets, and cash on delivery
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setAddingPayment((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16171A] text-white font-sans text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#2C2F37] transition-colors shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.8} />
                    <span>{addingPayment ? "Close" : "Add Method"}</span>
                  </button>
                </div>

                {/* Add New Payment Method Form */}
                {addingPayment && (
                  <form
                    onSubmit={handleAddPayment}
                    className="mb-6 border-t border-b border-[#111111]/12 py-5 max-w-[680px] space-y-4"
                  >
                    <div className="flex items-center gap-2">
                      {(["CARD", "WALLET"] as const).map((kind) => (
                        <button
                          key={kind}
                          type="button"
                          onClick={() => setPaymentKind(kind)}
                          className={`px-4 py-1.5 rounded-full font-sans text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                            paymentKind === kind
                              ? "bg-[#16171A] text-white"
                              : "border border-[#16171A]/20 text-[#4C515C] hover:border-[#16171A]"
                          }`}
                        >
                          {kind === "CARD" ? "Debit / Credit Card" : "Digital Wallet"}
                        </button>
                      ))}
                    </div>

                    {paymentKind === "CARD" ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <input
                          type="text"
                          required
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                          placeholder="Cardholder Name"
                          className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[12.5px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
                        />
                        <input
                          type="text"
                          required
                          inputMode="numeric"
                          maxLength={19}
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="Card Number (16 digits)"
                          className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[12.5px] font-mono text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
                        />
                        <input
                          type="text"
                          required
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="Expiry (MM/YY)"
                          className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[12.5px] font-mono text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
                        />
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="flex items-center gap-2">
                          {(["eSewa", "Khalti", "Fonepay"] as const).map((prov) => (
                            <button
                              key={prov}
                              type="button"
                              onClick={() => setWalletProvider(prov)}
                              className={`flex-1 py-2.5 rounded-xl border text-[11.5px] font-semibold transition-colors cursor-pointer ${
                                walletProvider === prov
                                  ? "border-[#16171A] bg-[#16171A] text-white"
                                  : "border-[#16171A]/20 text-[#16171A] hover:border-[#16171A]"
                              }`}
                            >
                              {prov}
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          required
                          value={walletId}
                          onChange={(e) => setWalletId(e.target.value)}
                          placeholder="Wallet Phone / Account ID"
                          className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[12.5px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
                        />
                      </div>
                    )}

                    <div className="flex items-center gap-2.5">
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-xl bg-[#16171A] text-white font-sans text-[10px] font-semibold tracking-[0.16em] uppercase hover:bg-[#2C2F37] transition-colors cursor-pointer"
                      >
                        Save Payment Method
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddingPayment(false)}
                        className="px-4 py-2.5 rounded-xl border border-[#16171A]/20 text-[#4C515C] hover:text-[#111111] font-sans text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* Saved Payment Methods List */}
                <div className="divide-y divide-[#111111]/12 border-t border-b border-[#111111]/12 max-w-[680px]">
                  {paymentMethods.map((pm) => (
                    <div
                      key={pm.id}
                      className="py-4 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#16171A] text-white flex items-center justify-center shrink-0">
                          <CreditCard className="w-4 h-4" strokeWidth={1.6} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-body text-[13.5px] font-semibold text-[#111111] truncate">
                              {pm.label}
                            </p>
                            {pm.isDefault && (
                              <span className="font-mono text-[9px] font-semibold tracking-[0.14em] px-2 py-0.5 rounded-full bg-[#16171A] text-white uppercase">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="font-mono text-[11px] text-[#5C616D] mt-0.5 truncate">
                            {pm.detail}
                            {pm.expiry ? ` · Exp ${pm.expiry}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {!pm.isDefault && (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultPayment(pm.id)}
                            className="font-mono text-[10px] font-medium tracking-[0.12em] text-[#4C515C] hover:text-[#111111] uppercase cursor-pointer"
                          >
                            Set Default
                          </button>
                        )}
                        {pm.kind !== "COD" && (
                          <button
                            type="button"
                            onClick={() => handleRemovePayment(pm.id)}
                            className="font-mono text-[10px] font-medium tracking-[0.12em] text-[#A13E3E] hover:opacity-75 uppercase cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* TAB: ACCOUNT SETTINGS (Mobile: clean option list -> Edit Profile / Payments / Support; Desktop: direct Edit Profile form) */}
            {activeTab === "SETTINGS" && (
              <section className="flex-1 min-h-0 overflow-y-auto no-scrollbar bg-transparent py-2">
                {/* Mobile Account Menu List (< lg when mobileAccountView === "MENU") */}
                {mobileAccountView === "MENU" && (
                  <div className="lg:hidden">
                    <div className="mb-5">
                      <h2 className="font-sans text-[20px] font-bold text-[#111111]">
                        Account
                      </h2>
                      <p className="font-body text-[12px] text-[#6E737F] mt-0.5">
                        Manage your profile, payment methods, and support
                      </p>
                    </div>

                    <div className="divide-y divide-[#111111]/12 border-t border-b border-[#111111]/12">
                      <button
                        type="button"
                        onClick={() => setMobileAccountView("EDIT_PROFILE")}
                        className="w-full py-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-3.5">
                          <Pencil
                            className="w-4 h-4 text-[#16171A]"
                            strokeWidth={1.65}
                          />
                          <div>
                            <p className="font-body text-[13.5px] font-semibold text-[#111111]">
                              Edit Profile
                            </p>
                            <p className="font-body text-[11.5px] text-[#6E737F]">
                              Photo, name, phone, address &amp; fit size
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#6E737F]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab("PAYMENTS")}
                        className="w-full py-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-3.5">
                          <CreditCard
                            className="w-4 h-4 text-[#16171A]"
                            strokeWidth={1.65}
                          />
                          <div>
                            <p className="font-body text-[13.5px] font-semibold text-[#111111]">
                              Edit Payment
                            </p>
                            <p className="font-body text-[11.5px] text-[#6E737F]">
                              Saved cards &amp; cash on delivery
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#6E737F]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab("SUPPORT")}
                        className="w-full py-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-3.5">
                          <Headphones
                            className="w-4 h-4 text-[#16171A]"
                            strokeWidth={1.65}
                          />
                          <div>
                            <p className="font-body text-[13.5px] font-semibold text-[#111111]">
                              Help &amp; Support
                            </p>
                            <p className="font-body text-[11.5px] text-[#6E737F]">
                              Sizing, repairs &amp; order concierge
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#6E737F]" />
                      </button>
                    </div>

                    <div className="mt-6">
                      {isSignedIn ? (
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="inline-flex items-center gap-2 font-body text-[13px] font-medium text-[#A13E3E] cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" strokeWidth={1.65} />
                          <span>Sign Out</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setAuthModal("LOGIN")}
                            className="flex-1 py-2.5 rounded-xl bg-[#16171A] text-white font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase cursor-pointer"
                          >
                            Login
                          </button>
                          <button
                            type="button"
                            onClick={() => setAuthModal("SIGNUP")}
                            className="flex-1 py-2.5 rounded-xl border border-[#16171A]/20 text-[#16171A] font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase cursor-pointer"
                          >
                            Sign Up
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Full Edit Profile Form (Always shown on desktop; shown on mobile when Edit Profile is selected) */}
                <div
                  className={
                    mobileAccountView === "MENU" ? "hidden lg:block" : "block"
                  }
                >
                  <button
                    type="button"
                    onClick={() => setMobileAccountView("MENU")}
                    className="lg:hidden inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[#5C616D] hover:text-[#111111] uppercase mb-3 cursor-pointer"
                  >
                    <ArrowLeft className="w-3 h-3" /> Back to Account
                  </button>

                  <div className="mb-5">
                    <h2 className="font-sans text-[20px] font-bold text-[#111111]">
                      Edit Profile
                    </h2>
                    <p className="font-body text-[12px] text-[#6E737F] mt-0.5">
                      Update your profile photo, personal details, address, and
                      preferred fit size
                    </p>
                  </div>

                  <form
                    onSubmit={handleSaveProfile}
                    className="max-w-[720px] space-y-5 border-t border-[#111111]/12 pt-5"
                  >
                    {/* Profile Photo Picker */}
                    <div className="flex items-center gap-5">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gradient-to-br from-[#23262D] to-[#111216] text-white flex items-center justify-center font-sans text-[26px] font-bold uppercase shrink-0">
                        {formAvatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={formAvatar}
                            alt="Profile preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          (formName || displayName).charAt(0)
                        )}
                      </div>

                      <div>
                        <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-2">
                          PROFILE PHOTO
                        </p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarFileChange}
                          className="hidden"
                        />
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#16171A]/25 text-[#16171A] font-sans text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#16171A] hover:text-white transition-colors cursor-pointer"
                          >
                            <Camera className="w-3.5 h-3.5" strokeWidth={1.6} />
                            <span>Choose Image</span>
                          </button>
                          {formAvatar && (
                            <button
                              type="button"
                              onClick={() => setEditAvatar("")}
                              className="px-3 py-2 rounded-xl text-[#6E737F] hover:text-[#111111] font-sans text-[10px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Editable Fields Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                          FULL NAME
                        </label>
                        <input
                          type="text"
                          required
                          value={formName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Your full name"
                          className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[13px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                          EMAIL ADDRESS
                        </label>
                        <input
                          type="email"
                          required
                          value={formEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[13px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                          PHONE NUMBER
                        </label>
                        <input
                          type="tel"
                          value={formPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          placeholder="+977 98XXXXXXXX"
                          className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[13px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                          PREFERRED FIT SIZE
                        </label>
                        <div className="grid grid-cols-4 gap-2 font-mono">
                          {["S", "M", "L", "XL"].map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => setEditSize(sz)}
                              className={`py-2.5 rounded-xl border text-[11px] font-semibold tracking-[0.12em] transition-colors cursor-pointer ${
                                formSize === sz
                                  ? "border-[#16171A] bg-[#16171A] text-white"
                                  : "border-[#16171A]/20 text-[#16171A] hover:border-[#16171A]"
                              }`}
                            >
                              {sz}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                          SHIPPING ADDRESS
                        </label>
                        <input
                          type="text"
                          value={formAddress}
                          onChange={(e) => setEditAddress(e.target.value)}
                          placeholder="Street, City, Postal Code"
                          className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[13px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="submit"
                        className="px-7 py-2.5 rounded-xl bg-[#16171A] text-white font-sans text-[10.5px] font-semibold tracking-[0.16em] uppercase hover:bg-[#2C2F37] transition-colors inline-flex items-center gap-2 cursor-pointer"
                      >
                        {savedNotice ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> SAVED
                          </>
                        ) : (
                          "SAVE CHANGES"
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </section>
            )}

            {/* TAB: HELP & SUPPORT */}
            {activeTab === "SUPPORT" && (
              <section className="flex-1 min-h-0 overflow-y-auto no-scrollbar bg-transparent py-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileAccountView("MENU");
                    setActiveTab("SETTINGS");
                  }}
                  className="lg:hidden inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[#5C616D] hover:text-[#111111] uppercase mb-3 cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" /> Back to Account
                </button>
                <h2 className="font-sans text-[20px] font-bold text-[#111111]">
                  Help &amp; Support
                </h2>
                <p className="font-body text-[12px] text-[#6E737F] mt-0.5 mb-5">
                  Reach the NOIR studio concierge for sizing, repairs, or order
                  assistance
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const cleanMsg = sanitizeInputText(supportMessage, 2000);
                    if (cleanMsg.length < 3) return;
                    void addSupportMessage(
                      supportMessages,
                      sanitizeInputText(displayName, 120),
                      displayEmail,
                      cleanMsg,
                    );
                    setSupportSent(true);
                    setSupportMessage("");
                  }}
                  className="max-w-[520px] space-y-4"
                >
                  <textarea
                    required
                    rows={4}
                    value={supportMessage}
                    onChange={(e) => {
                      setSupportMessage(e.target.value);
                      setSupportSent(false);
                    }}
                    placeholder="How can our atelier assist you?"
                    className="w-full rounded-xl bg-[#F3F4F7] border border-[#16171A]/15 p-4 text-[13px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none resize-none"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#16171A] text-white font-sans text-[10.5px] font-semibold tracking-[0.16em] uppercase hover:bg-[#2C2F37] transition-colors cursor-pointer"
                  >
                    {supportSent ? "Message Sent" : "Send Message"}
                  </button>
                </form>
              </section>
            )}
          </main>
        </div>
      </div>

      {/* Split-Card Editorial Login / Sign Up Modal */}
      {authModal && (
        <NoirAuthModal
          mode={authModal}
          onChangeMode={setAuthModal}
          onClose={() => setAuthModal(null)}
        />
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile profile navigation"
        className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-[#F3F4F7]/95 backdrop-blur-md border-t border-[#111111]/12 px-2 py-2"
      >
        <div className="grid grid-cols-5 items-center gap-1">
          {(
            [
              { id: "DASHBOARD", label: "Home", icon: LayoutGrid },
              { id: "ORDERS", label: "Orders", icon: Package },
              { id: "WISHLIST", label: "Wishlist", icon: Heart },
              { id: "ADDRESSES", label: "Address", icon: MapPin },
              { id: "SETTINGS", label: "Account", icon: Settings },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id === "SETTINGS") {
                    setMobileAccountView("MENU");
                  }
                  setActiveTab(tab.id);
                }}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors cursor-pointer ${
                  active ||
                  (tab.id === "SETTINGS" &&
                    (activeTab === "PAYMENTS" || activeTab === "SUPPORT"))
                    ? "text-[#111111]"
                    : "text-[#7A7F8A]"
                }`}
              >
                <Icon
                  className="w-[18px] h-[18px]"
                  strokeWidth={active ? 2 : 1.6}
                />
                <span className="font-sans text-[9.5px] font-semibold tracking-[0.04em]">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
