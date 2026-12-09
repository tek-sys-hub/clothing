"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Image as ImageIcon,
  Shirt,
  Package,
  Users,
  FileText,
  MessageSquare,
  Plus,
  Search,
  Pencil,
  Trash2,
  RotateCcw,
  IndianRupee,
  X,
  Check,
  LogOut,
} from "lucide-react";
import type { GarmentProduct, RunwayLook } from "@/data/lookbook";
import {
  deleteSupportMessage,
  updateSupportMessageStatus,
  useNoirProfile,
  useNoirSupportMessages,
  type NoirSupportMessage,
} from "@/lib/noirStore";
import {
  ORDER_STATUSES,
  addAdminCategory,
  createAdminLandingLook,
  createAdminProduct,
  deleteAdminCategory,
  deleteAdminClient,
  deleteAdminLandingLook,
  deleteAdminProduct,
  deleteOrderRecord,
  isDefaultCategory,
  refreshPublicStore,
  saveAdminSeasonTitle,
  updateAdminLandingLook,
  updateAdminProduct,
  updateOrderStatus,
  useAdminCategories,
  useAdminClients,
  useAdminLandingLooks,
  useAdminOrders,
  useAdminProducts,
  useAdminSeasonTitle,
  type AdminClientRecord,
  type OrderStatus,
} from "@/admin/adminStore";
import AdminProductModal from "@/admin/components/AdminProductModal";
import AdminLandingLookModal from "@/admin/components/AdminLandingLookModal";
import AdminContentEditor from "@/admin/components/AdminContentEditor";

type AdminTab =
  | "OVERVIEW"
  | "LANDING"
  | "PRODUCTS"
  | "ORDERS"
  | "CLIENTS"
  | "CONTENT"
  | "MESSAGES";

interface AdminDashboardProps {
  adminEmail: string;
}

export default function AdminDashboard({ adminEmail }: AdminDashboardProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("OVERVIEW");
  const products = useAdminProducts();
  const categories = useAdminCategories();
  const landingLooks = useAdminLandingLooks();
  const seasonTitle = useAdminSeasonTitle();
  const orders = useAdminOrders();
  const storedClients = useAdminClients();
  const activeClient = useNoirProfile();
  const supportMessages = useNoirSupportMessages();

  // Season title inline editor state
  const [seasonDraft, setSeasonDraft] = useState<string | null>(null);
  const [seasonSaved, setSeasonSaved] = useState(false);

  // Support messages filter
  const [messageFilter, setMessageFilter] = useState<
    "ALL" | NoirSupportMessage["status"]
  >("ALL");

  // Landing page looks modal state
  const [lookModalOpen, setLookModalOpen] = useState(false);
  const [editingLook, setEditingLook] = useState<RunwayLook | null>(null);

  const clients: AdminClientRecord[] = useMemo(() => {
    if (!activeClient) return storedClients;
    const exists = storedClients.some(
      (c) => c.email.toLowerCase() === activeClient.email.toLowerCase(),
    );
    if (exists) return storedClients;
    return [
      {
        id: "cl-live",
        name: activeClient.name,
        email: activeClient.email,
        phone: activeClient.phone || "Not added",
        address: activeClient.address || "Not added",
        preferredSize: activeClient.preferredSize || "M",
        ordersCount: orders.length,
        totalSpend: orders.reduce((s, o) => s + o.total, 0),
        lastActive: "Last login: Today",
        avatar: activeClient.avatar,
      },
      ...storedClients,
    ];
  }, [activeClient, orders, storedClients]);

  // Products & Categories state
  const [productQuery, setProductQuery] = useState("");
  const [productFilter, setProductFilter] = useState<string>("ALL");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<GarmentProduct | null>(
    null,
  );

  // Orders filter
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    "ALL" | OrderStatus
  >("ALL");

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== "CANCELLED")
        .reduce((sum, o) => sum + o.total, 0),
    [orders],
  );

  const pendingOrdersCount = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status === "RESERVED" ||
          o.status === "PROCESSING" ||
          o.status === "IN TRANSIT",
      ).length,
    [orders],
  );

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    categories.forEach((c) => {
      map[c] = 0;
    });
    products.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return map;
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch = productFilter === "ALL" || p.category === productFilter;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.colorway.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, productFilter, productQuery]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === "ALL") return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const openMessagesCount = useMemo(
    () => supportMessages.filter((m) => m.status === "OPEN").length,
    [supportMessages],
  );

  const filteredMessages = useMemo(() => {
    if (messageFilter === "ALL") return supportMessages;
    return supportMessages.filter((m) => m.status === messageFilter);
  }, [supportMessages, messageFilter]);

  const handleSaveProduct = async (
    data: Omit<GarmentProduct, "id" | "lookNumber">,
  ) => {
    if (editingProduct) {
      await updateAdminProduct(editingProduct.id, data);
    } else {
      await createAdminProduct(data);
    }
    setModalOpen(false);
    setEditingProduct(null);
  };

  const handleDeleteProduct = async (id: string) => {
    await deleteAdminProduct(id);
  };

  const handleSaveLook = async (data: {
    title: string;
    editorialNote: string;
    modelImage: string;
    products: [GarmentProduct, GarmentProduct];
  }) => {
    if (editingLook) {
      await updateAdminLandingLook(editingLook.id, data);
    } else {
      await createAdminLandingLook({
        ...data,
        lookNumber: landingLooks.length + 1,
      });
    }
    setLookModalOpen(false);
    setEditingLook(null);
  };

  const handleDeleteLook = async (id: string) => {
    if (landingLooks.length <= 2) return;
    await deleteAdminLandingLook(id);
  };

  const navItems: {
    id: AdminTab;
    label: string;
    mobileLabel: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }[] = [
    {
      id: "OVERVIEW",
      label: "Overview",
      mobileLabel: "Home",
      icon: LayoutDashboard,
    },
    {
      id: "LANDING",
      label: "Landing Page",
      mobileLabel: "Landing",
      icon: ImageIcon,
      count: landingLooks.length,
    },
    {
      id: "PRODUCTS",
      label: "Products",
      mobileLabel: "Items",
      icon: Shirt,
      count: products.length,
    },
    {
      id: "ORDERS",
      label: "Orders",
      mobileLabel: "Orders",
      icon: Package,
      count: orders.length,
    },
    {
      id: "CLIENTS",
      label: "Clients",
      mobileLabel: "Clients",
      icon: Users,
      count: clients.length,
    },
    {
      id: "CONTENT",
      label: "Content",
      mobileLabel: "Content",
      icon: FileText,
    },
    {
      id: "MESSAGES",
      label: "Messages",
      mobileLabel: "Inbox",
      icon: MessageSquare,
      count: openMessagesCount,
    },
  ];

  const getStatusBadgeClass = (status: string) => {
    if (status === "DELIVERED") return "bg-[#1C3F2A] text-white";
    if (status === "CANCELLED") return "bg-[#7F2323] text-white";
    if (status === "IN TRANSIT") return "bg-[#6B4A12] text-white";
    return "bg-[#16171A] text-white";
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } finally {
      router.refresh();
    }
  };

  return (
    <div className="h-dvh w-screen overflow-y-auto lg:overflow-hidden overflow-x-hidden no-scrollbar bg-[#F3F4F7] text-[#141518] select-text flex flex-col">
      {/* Top Admin Header (Admin-only, no Storefront link) */}
      <header className="w-full h-[64px] px-5 md:px-10 border-b border-[#111111]/12 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/noir-full.png"
            alt="NOIR"
            className="h-8 md:h-9 w-auto object-contain"
          />
          <span className="h-5 w-px bg-[#111111]/15" />
          <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5C616D] uppercase">
            ADMIN STUDIO
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline font-mono text-[10.5px] text-[#5C616D]">
            {adminEmail}
          </span>
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#16171A]/20 text-[#16171A] hover:bg-[#16171A] hover:text-white font-sans text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors disabled:opacity-50 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>{signingOut ? "Signing Out..." : "Sign Out"}</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 min-h-0 w-full px-5 md:px-10 pb-24 lg:pb-6 pt-5 grid grid-cols-1 lg:grid-cols-[235px_1fr] gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col lg:border-r lg:border-[#111111]/12 lg:pr-6">
          <nav aria-label="Admin sections" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-body text-[13px] font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[#16171A] text-white"
                      : "text-[#3A3D45] hover:bg-black/[0.04] hover:text-[#111111]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" strokeWidth={1.65} />
                    <span>{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`font-mono text-[10px] ${
                        active ? "text-white/75" : "text-[#8A8F99]"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right Workspace */}
        <main className="w-full min-w-0 lg:h-full min-h-0 flex flex-col gap-5">
          {/* 1. OVERVIEW TAB */}
          {activeTab === "OVERVIEW" && (
            <>
              <div className="flex items-end justify-between gap-4 shrink-0">
                <div>
                  <p className="font-mono text-[9.5px] tracking-[0.2em] text-[#6E737F] uppercase">
                    STUDIO METRICS
                  </p>
                  <h1 className="font-sans text-[26px] md:text-[32px] font-bold tracking-[-0.02em] text-[#111111] leading-tight mt-0.5">
                    Admin Overview
                  </h1>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingLook(null);
                      setLookModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#16171A]/20 text-[#16171A] font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase hover:bg-[#16171A] hover:text-white hover:border-[#16171A] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>Landing Image</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16171A] text-white font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase hover:bg-[#2C2F37] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>Add Piece</span>
                  </button>
                </div>
              </div>

              {/* 4 KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-4 lg:gap-y-0 lg:divide-x lg:divide-[#111111]/12 border-t border-b border-[#111111]/12 py-4 shrink-0">
                <div className="lg:pr-6">
                  <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase flex items-center gap-1.5">
                    <IndianRupee className="w-3 h-3" /> Total Revenue
                  </p>
                  <p className="font-sans text-[22px] md:text-[26px] font-bold text-[#111111] mt-1 tabular-nums">
                    Rs. {totalRevenue.toLocaleString()}
                  </p>
                </div>

                <div className="lg:px-6">
                  <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase">
                    Active Orders
                  </p>
                  <p className="font-sans text-[22px] md:text-[26px] font-bold text-[#111111] mt-1 tabular-nums">
                    {String(pendingOrdersCount).padStart(2, "0")}
                    <span className="font-mono text-[11px] font-normal text-[#6E737F] ml-2">
                      / {orders.length} total
                    </span>
                  </p>
                </div>

                <div className="lg:px-6">
                  <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase">
                    Catalog Pieces
                  </p>
                  <p className="font-sans text-[22px] md:text-[26px] font-bold text-[#111111] mt-1 tabular-nums">
                    {String(products.length).padStart(2, "0")}
                  </p>
                </div>

                <div className="lg:pl-6">
                  <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase">
                    Active Clients
                  </p>
                  <p className="font-sans text-[22px] md:text-[26px] font-bold text-[#111111] mt-1 tabular-nums">
                    {String(clients.length).padStart(2, "0")}
                  </p>
                </div>
              </div>

              {/* Lower Overview Grid: Recent Orders + Category Breakdown */}
              <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-[1.35fr_1fr] gap-8">
                {/* Recent Orders */}
                <section className="flex flex-col min-h-0">
                  <div className="flex items-center justify-between mb-3 shrink-0">
                    <h2 className="font-sans text-[16px] font-bold text-[#111111]">
                      Recent Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("ORDERS")}
                      className="font-mono text-[10px] tracking-[0.14em] text-[#5C616D] hover:text-[#111111] uppercase cursor-pointer"
                    >
                      Manage All
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-10">
                      <Package
                        className="w-6 h-6 text-[#8A8F99] mb-2"
                        strokeWidth={1.4}
                      />
                      <p className="font-body text-[13px] text-[#6E737F]">
                        No orders yet. Checkout a piece on the storefront to see
                        it live here.
                      </p>
                    </div>
                  ) : (
                    <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar divide-y divide-[#111111]/10 pr-1">
                      {orders.map((order) => (
                        <div
                          key={order.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="font-mono text-[11.5px] font-bold text-[#111111]">
                              #{order.orderCode || order.id}
                            </p>
                            <p className="font-body text-[11.5px] text-[#6E737F]">
                              {order.date} · {order.items.length} piece(s)
                            </p>
                          </div>

                          <div className="flex items-center gap-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-mono text-[9.5px] font-semibold uppercase ${getStatusBadgeClass(order.status)}`}
                            >
                              {order.status}
                            </span>
                            <span className="font-mono text-[12px] font-bold text-[#111111]">
                              Rs. {order.total.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Inventory Category Breakdown */}
                <section className="xl:border-l xl:border-[#111111]/12 xl:pl-7 flex flex-col">
                  <h2 className="font-sans text-[16px] font-bold text-[#111111] mb-4">
                    Catalog Breakdown
                  </h2>
                  <div className="space-y-4">
                    {categories.map((cat) => {
                      const count = categoryCounts[cat] || 0;
                      const pct =
                        products.length > 0
                          ? Math.round((count / products.length) * 100)
                          : 0;
                      return (
                        <div key={cat}>
                          <div className="flex items-center justify-between font-mono text-[10.5px] mb-1.5">
                            <span className="text-[#16171A] font-medium">
                              {cat}
                            </span>
                            <span className="text-[#6E737F]">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-[3px] w-full bg-[#111111]/10 overflow-hidden">
                            <div
                              style={{ width: `${pct}%` }}
                              className="h-full bg-[#16171A] transition-all duration-300"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* 1B. LANDING PAGE RUNWAY IMAGES TAB */}
          {activeTab === "LANDING" && (
            <section className="flex-1 min-h-0 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#111111]/12 shrink-0">
                <div>
                  <h1 className="font-sans text-[24px] font-bold text-[#111111]">
                    Landing Page Images
                  </h1>
                  <p className="font-body text-[12px] text-[#6E737F]">
                    Add, edit, or replace the scrolling runway model looks on
                    the home page
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void refreshPublicStore()}
                    title="Refresh runway looks from backend"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#16171A]/20 text-[#4C515C] hover:text-[#111111] font-sans text-[10px] font-semibold tracking-[0.14em] uppercase cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Sync</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingLook(null);
                      setLookModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16171A] text-white font-sans text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#2C2F37] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>Add Landing Image</span>
                  </button>
                </div>
              </div>

              {/* Season Heading Editor */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const next = (seasonDraft ?? seasonTitle).trim();
                  if (!next) return;
                  saveAdminSeasonTitle(next);
                  setSeasonDraft(null);
                  setSeasonSaved(true);
                  window.setTimeout(() => setSeasonSaved(false), 2000);
                }}
                className="py-3.5 border-b border-[#111111]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0"
              >
                <div className="min-w-0">
                  <label
                    htmlFor="season-title-input"
                    className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase"
                  >
                    RUNWAY SEASON HEADING
                  </label>
                  <p className="font-body text-[11.5px] text-[#6E737F]">
                    Displayed top-left over the scrolling runway hero
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <input
                    id="season-title-input"
                    type="text"
                    value={seasonDraft ?? seasonTitle}
                    onChange={(e) => {
                      setSeasonDraft(e.target.value);
                      setSeasonSaved(false);
                    }}
                    placeholder="AUTUMN WINTER 2026"
                    className="flex-1 sm:w-[260px] rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2 text-[12.5px] font-semibold tracking-[0.06em] uppercase text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16171A] text-white font-sans text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#2C2F37] transition-colors cursor-pointer shrink-0"
                  >
                    {seasonSaved ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Saved</span>
                      </>
                    ) : (
                      <span>Save</span>
                    )}
                  </button>
                </div>
              </form>

              <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar pr-1 pt-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5 pb-4">
                  {landingLooks.map((lk) => (
                    <div
                      key={lk.id}
                      className="group relative rounded-2xl bg-black/[0.025] hover:bg-black/[0.045] p-4 flex flex-col justify-between transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[9.5px] font-semibold tracking-[0.14em] text-[#16171A] uppercase">
                          LOOK {String(lk.lookNumber).padStart(2, "0")}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={`Edit ${lk.title}`}
                            onClick={() => {
                              setEditingLook(lk);
                              setLookModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-[#4C515C] hover:text-[#111111] hover:bg-black/[0.05] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {landingLooks.length > 2 && (
                            <button
                              type="button"
                              aria-label={`Delete ${lk.title}`}
                              onClick={() => handleDeleteLook(lk.id)}
                              className="p-1.5 rounded-lg text-[#A13E3E]/75 hover:text-[#A13E3E] hover:bg-[#A13E3E]/10 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="h-[200px] sm:h-[225px] flex items-end justify-center py-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={lk.modelImage}
                          alt={lk.title}
                          className="max-h-full max-w-[85%] object-contain drop-shadow-[0_12px_20px_rgba(18,20,28,0.1)] transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>

                      <div>
                        <p className="font-sans text-[10.5px] font-bold tracking-[0.09em] text-[#111111] uppercase truncate">
                          {lk.title}
                        </p>
                        <p className="font-body text-[11px] text-[#6E737F] line-clamp-2 mt-0.5 leading-snug">
                          {lk.editorialNote}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 2. PRODUCTS TAB */}
          {activeTab === "PRODUCTS" && (
            <section className="flex-1 min-h-0 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#111111]/12 shrink-0">
                <div>
                  <h1 className="font-sans text-[24px] font-bold text-[#111111]">
                    Products
                  </h1>
                  <p className="font-body text-[12px] text-[#6E737F]">
                    Add, edit, or remove pieces from the NOIR catalog
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void refreshPublicStore()}
                    title="Refresh catalog from backend"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#16171A]/20 text-[#4C515C] hover:text-[#111111] font-sans text-[10px] font-semibold tracking-[0.14em] uppercase cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Sync</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16171A] text-white font-sans text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#2C2F37] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>
                      {productFilter === "ALL"
                        ? "Add Piece"
                        : `Add to ${productFilter}`}
                    </span>
                  </button>
                </div>
              </div>

              {/* Search + Create Category + Dynamic Category Pills */}
              <div className="py-3.5 space-y-3 shrink-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative w-full sm:w-[250px]">
                    <Search
                      className="w-3.5 h-3.5 text-[#6E737F] absolute left-3 top-1/2 -translate-y-1/2"
                      strokeWidth={1.7}
                    />
                    <input
                      type="text"
                      value={productQuery}
                      onChange={(e) => setProductQuery(e.target.value)}
                      placeholder="Search pieces..."
                      className="w-full rounded-xl bg-transparent border border-[#16171A]/18 pl-9 pr-3 py-2 text-[12px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
                    />
                  </div>

                  {/* Inline Create Category Form */}
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!newCategoryName.trim()) return;
                      const created = await addAdminCategory(
                        categories,
                        newCategoryName,
                      );
                      setProductFilter(created);
                      setNewCategoryName("");
                    }}
                    className="flex items-center gap-2 w-full sm:w-auto"
                  >
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="New category (e.g. FOOTWEAR)"
                      className="flex-1 sm:w-[210px] rounded-xl bg-transparent border border-[#16171A]/18 px-3 py-2 text-[12px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#16171A]/25 text-[#16171A] hover:bg-[#16171A] hover:text-white font-sans text-[10px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer shrink-0"
                    >
                      <Plus className="w-3 h-3" /> Category
                    </button>
                  </form>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {["ALL", ...categories].map((cat) => {
                    const isCustom =
                      cat !== "ALL" && !isDefaultCategory(cat);
                    const active = productFilter === cat;
                    return (
                      <div
                        key={cat}
                        className={`inline-flex items-center rounded-full transition-colors ${
                          active
                            ? "bg-[#16171A] text-white"
                            : "bg-black/[0.04] text-[#4E535E] hover:text-[#111111]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setProductFilter(cat)}
                          className="px-3 py-1.5 font-sans text-[9.5px] font-bold tracking-[0.14em] uppercase cursor-pointer"
                        >
                          {cat}
                        </button>
                        {isCustom && (
                          <button
                            type="button"
                            aria-label={`Delete category ${cat}`}
                            onClick={() => {
                              deleteAdminCategory(categories, cat);
                              if (productFilter === cat) {
                                setProductFilter("ALL");
                              }
                            }}
                            className={`pr-2.5 py-1.5 cursor-pointer ${
                              active
                                ? "text-white/70 hover:text-white"
                                : "text-[#6E737F] hover:text-[#A13E3E]"
                            }`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Scrollable Product Inventory Grid */}
              <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar pr-1 pt-2">
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5 pb-4">
                  {filteredProducts.map((prod) => {
                    const photoCount = prod.images?.length || 1;
                    return (
                      <div
                        key={prod.id}
                        className="group relative rounded-2xl bg-black/[0.025] hover:bg-black/[0.045] p-4 flex flex-col justify-between transition-colors"
                      >
                        {/* Top Row: Photo count badge + Edit / Delete actions */}
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[9px] tracking-[0.12em] text-[#6E737F] uppercase">
                            {photoCount > 1
                              ? `${photoCount} PHOTOS`
                              : prod.category}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Edit ${prod.name}`}
                              onClick={() => {
                                setEditingProduct(prod);
                                setModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-[#4C515C] hover:text-[#111111] hover:bg-black/[0.05] transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${prod.name}`}
                              onClick={() => handleDeleteProduct(prod.id)}
                              className="p-1.5 rounded-lg text-[#A13E3E]/75 hover:text-[#A13E3E] hover:bg-[#A13E3E]/10 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Center Garment Cutout */}
                        <div className="h-[160px] sm:h-[185px] flex items-center justify-center py-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="max-h-full max-w-[82%] object-contain drop-shadow-[0_10px_18px_rgba(18,20,28,0.08)] transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>

                        {/* Bottom Meta */}
                        <div>
                          <p className="font-sans text-[10.5px] font-bold tracking-[0.09em] text-[#111111] uppercase truncate">
                            {prod.name}
                          </p>
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-semibold text-[#4C515C] tabular-nums">
                              Rs. {prod.price.toLocaleString()}
                            </span>
                            <span className="font-mono text-[9.5px] text-[#6E737F] truncate">
                              {prod.sizes.join("/")}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* 3. ORDERS TAB */}
          {activeTab === "ORDERS" && (
            <section className="flex-1 min-h-0 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#111111]/12 shrink-0">
                <div>
                  <h1 className="font-sans text-[24px] font-bold text-[#111111]">
                    Orders
                  </h1>
                  <p className="font-body text-[12px] text-[#6E737F]">
                    Update order status live and sync directly to client Order
                    History
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(["ALL", ...ORDER_STATUSES] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-full font-sans text-[9.5px] font-bold tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                        orderStatusFilter === st
                          ? "bg-[#16171A] text-white"
                          : "bg-black/[0.04] text-[#4E535E] hover:text-[#111111]"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
                  <Package
                    className="w-7 h-7 text-[#8A8F99] mb-3"
                    strokeWidth={1.4}
                  />
                  <p className="font-body text-[13px] text-[#6E737F]">
                    No matching orders found.
                  </p>
                </div>
              ) : (
                <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar divide-y divide-[#111111]/12 pr-1">
                  {filteredOrders.map((order) => (
                    <div key={order.id} className="py-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-[12px] font-bold text-[#111111]">
                            Order #{order.orderCode || order.id}
                          </span>
                          <span className="font-body text-[12px] text-[#6E737F]">
                            {order.date}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <select
                            aria-label={`Update status for order ${order.id}`}
                            value={order.status}
                            onChange={(e) =>
                              updateOrderStatus(
                                orders,
                                order.id,
                                e.target.value as OrderStatus,
                              )
                            }
                            className="rounded-lg bg-[#F3F4F7] border border-[#16171A]/20 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[#16171A] focus:border-[#16171A] focus:outline-none cursor-pointer"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>

                          <span className="font-mono text-[13px] font-bold text-[#111111]">
                            Rs. {order.total.toLocaleString()}
                          </span>

                          <button
                            type="button"
                            aria-label={`Delete order ${order.id}`}
                            onClick={() => deleteOrderRecord(orders, order.id)}
                            className="p-1 text-[#A13E3E]/75 hover:text-[#A13E3E] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {order.items.map((item) => (
                          <div
                            key={`${order.id}-${item.product.id}-${item.size}-${item.color}`}
                            className="flex items-center gap-3"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="w-11 h-12 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-body text-[12px] font-semibold text-[#111111] truncate">
                                {item.product.name}
                              </p>
                              <p className="font-body text-[10.5px] text-[#6E737F]">
                                {item.color} · {item.size} · Qty {item.quantity}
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

          {/* 4. CLIENTS TAB */}
          {activeTab === "CLIENTS" && (
            <section className="flex-1 min-h-0 flex flex-col">
              <div className="pb-4 border-b border-[#111111]/12 shrink-0">
                <h1 className="font-sans text-[24px] font-bold text-[#111111]">
                  Clients
                </h1>
                <p className="font-body text-[12px] text-[#6E737F]">
                  Registered NOIR client profiles, fit preferences, and order
                  spend
                </p>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar divide-y divide-[#111111]/12 pr-1">
                {clients.map((client) => (
                  <div
                    key={client.id}
                    className="py-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-11 h-11 rounded-full overflow-hidden bg-[#16171A] text-white flex items-center justify-center font-sans text-[15px] font-bold uppercase shrink-0">
                        {client.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={client.avatar}
                            alt={client.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          client.name.charAt(0)
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-body text-[14px] font-semibold text-[#111111] truncate">
                            {client.name}
                          </p>
                          <span
                            className={`px-2 py-0.5 rounded-full font-mono text-[9px] font-semibold uppercase ${
                              client.isLongOffline
                                ? "bg-[#7F2323] text-white"
                                : "bg-[#16171A] text-white"
                            }`}
                          >
                            {client.lastActive}
                          </span>
                        </div>
                        <p className="font-body text-[12px] text-[#6E737F] truncate">
                          {client.email}
                          {client.phone ? ` · ${client.phone}` : ""}
                        </p>
                        {client.address && (
                          <p className="font-body text-[11.5px] text-[#6E737F] truncate mt-0.5">
                            {client.address}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-6 font-mono text-[11px] shrink-0">
                      <div>
                        <span className="block text-[#6E737F] text-[9px] uppercase">
                          FIT SIZE
                        </span>
                        <span className="font-bold text-[#111111]">
                          {client.preferredSize}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[#6E737F] text-[9px] uppercase">
                          ORDERS
                        </span>
                        <span className="font-bold text-[#111111]">
                          {String(client.ordersCount).padStart(2, "0")}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[#6E737F] text-[9px] uppercase">
                          SPEND
                        </span>
                        <span className="font-bold text-[#111111]">
                          Rs. {client.totalSpend.toLocaleString()}
                        </span>
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete user ${client.name}`}
                        title="Delete user"
                        onClick={() =>
                          deleteAdminClient(storedClients, client.id)
                        }
                        className="p-2 rounded-lg text-[#A13E3E] hover:bg-[#A13E3E]/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
          {/* 5. CONTENT TAB (Video + About Editor) */}
          {activeTab === "CONTENT" && <AdminContentEditor />}

          {/* 6. MESSAGES TAB (Support Inbox) */}
          {activeTab === "MESSAGES" && (
            <section className="flex-1 min-h-0 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#111111]/12 shrink-0">
                <div>
                  <h1 className="font-sans text-[24px] font-bold text-[#111111]">
                    Support Messages
                  </h1>
                  <p className="font-body text-[12px] text-[#6E737F]">
                    Client inquiries submitted through the Profile Help &amp;
                    Support concierge
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {(["ALL", "OPEN", "RESOLVED"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setMessageFilter(st)}
                      className={`px-3 py-1.5 rounded-full font-sans text-[9.5px] font-bold tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                        messageFilter === st
                          ? "bg-[#16171A] text-white"
                          : "bg-black/[0.04] text-[#4E535E] hover:text-[#111111]"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {filteredMessages.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
                  <MessageSquare
                    className="w-7 h-7 text-[#8A8F99] mb-3"
                    strokeWidth={1.4}
                  />
                  <p className="font-body text-[13px] text-[#6E737F]">
                    No support messages found.
                  </p>
                </div>
              ) : (
                <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar divide-y divide-[#111111]/12 pr-1">
                  {filteredMessages.map((msg) => {
                    const isOpen = msg.status === "OPEN";
                    return (
                      <div key={msg.id} className="py-5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-body text-[14px] font-semibold text-[#111111]">
                              {msg.clientName}
                            </span>
                            <span className="font-body text-[12px] text-[#6E737F]">
                              {msg.clientEmail}
                            </span>
                            <span className="font-mono text-[10.5px] text-[#6E737F]">
                              · {msg.date}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-mono text-[9px] font-semibold uppercase ${
                                isOpen
                                  ? "bg-[#7F2323] text-white"
                                  : "bg-[#1C3F2A] text-white"
                              }`}
                            >
                              {msg.status}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                updateSupportMessageStatus(
                                  supportMessages,
                                  msg.id,
                                  isOpen ? "RESOLVED" : "OPEN",
                                )
                              }
                              className="px-3 py-1.5 rounded-lg border border-[#16171A]/20 text-[#16171A] hover:bg-[#16171A] hover:text-white font-mono text-[9.5px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
                            >
                              {isOpen ? "Mark Resolved" : "Reopen"}
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete message from ${msg.clientName}`}
                              onClick={() =>
                                deleteSupportMessage(supportMessages, msg.id)
                              }
                              className="p-1.5 rounded-lg text-[#A13E3E]/75 hover:text-[#A13E3E] hover:bg-[#A13E3E]/10 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="font-body text-[13.5px] leading-[1.6] text-[#2C2F37] max-w-[780px]">
                          {msg.message}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile admin navigation"
        className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-[#F3F4F7]/95 backdrop-blur-md border-t border-[#111111]/12 px-2 py-2"
      >
        <div className="flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[54px] shrink-0 flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors cursor-pointer ${
                  active ? "text-[#111111]" : "text-[#7A7F8A]"
                }`}
              >
                <Icon
                  className="w-[18px] h-[18px]"
                  strokeWidth={active ? 2 : 1.6}
                />
                <span className="font-sans text-[9px] font-semibold tracking-[0.03em] whitespace-nowrap">
                  {tab.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <AdminProductModal
          initialProduct={editingProduct}
          categories={categories}
          defaultCategory={
            productFilter !== "ALL" ? productFilter : categories[0]
          }
          onCreateCategory={(name) => addAdminCategory(categories, name)}
          onSave={handleSaveProduct}
          onClose={() => {
            setModalOpen(false);
            setEditingProduct(null);
          }}
        />
      )}

      {/* Add / Edit Landing Page Look Modal */}
      {lookModalOpen && (
        <AdminLandingLookModal
          initialLook={editingLook}
          availableProducts={products}
          onSave={handleSaveLook}
          onClose={() => {
            setLookModalOpen(false);
            setEditingLook(null);
          }}
        />
      )}
    </div>
  );
}

