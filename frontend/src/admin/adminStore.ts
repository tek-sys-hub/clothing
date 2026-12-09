"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { GarmentProduct, RunwayLook } from "@/data/lookbook";
import type { NoirChapter } from "@/data/noirAbout";
import type { NoirOrder } from "@/lib/noirStore";
import {
  MOCK_ABOUT_CONTENT,
  MOCK_ADMIN_CLIENTS,
  MOCK_ADMIN_ORDERS,
  MOCK_DEFAULT_CATEGORIES,
  MOCK_LANDING_LOOKS,
  MOCK_PRODUCTS,
  MOCK_SEASON_TITLE,
  MOCK_VIDEO_CONFIG,
} from "@/data/mockData";

export interface AdminVideoConfig {
  videoSrc: string;
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  subtext: string;
}

export interface AdminAboutContent {
  intro: string;
  chapters: NoirChapter[];
}

export const ORDER_STATUSES = [
  "RESERVED",
  "PROCESSING",
  "IN TRANSIT",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface AdminClientRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  preferredSize: string;
  ordersCount: number;
  totalSpend: number;
  lastActive: string;
  isLongOffline?: boolean;
  avatar?: string;
}

const STORAGE_KEYS = {
  products: "noir_demo_products",
  looks: "noir_demo_looks",
  categories: "noir_demo_categories",
  orders: "noir_demo_admin_orders",
  clients: "noir_demo_admin_clients",
  video: "noir_demo_video_config",
  about: "noir_demo_about_content",
  season: "noir_demo_season_title",
} as const;

const DEFAULT_CATEGORY_SET = new Set<string>(MOCK_DEFAULT_CATEGORIES);

// In-memory store initialized immediately with rich frontend mock data
let productsState: GarmentProduct[] = MOCK_PRODUCTS;
let looksState: RunwayLook[] = MOCK_LANDING_LOOKS;
let categoriesState: string[] = MOCK_DEFAULT_CATEGORIES;
let ordersState: NoirOrder[] = MOCK_ADMIN_ORDERS;
let clientsState: AdminClientRecord[] = MOCK_ADMIN_CLIENTS;
let videoState: AdminVideoConfig = MOCK_VIDEO_CONFIG;
let aboutState: AdminAboutContent = MOCK_ABOUT_CONTENT;
let seasonState: string = MOCK_SEASON_TITLE;

let hydratedFromStorage = false;
const listeners = new Set<() => void>();

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function emit(): void {
  listeners.forEach((fn) => fn());
}

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors in demo mode
  }
}

function syncLooksWithProducts(
  looks: RunwayLook[],
  products: GarmentProduct[],
): RunwayLook[] {
  const byId = new Map(products.map((p) => [p.id, p]));
  const fallback = products[0] ?? MOCK_PRODUCTS[0];
  return looks.map((lk) => {
    const first = byId.get(lk.products[0]?.id) ?? lk.products[0] ?? fallback;
    const second =
      byId.get(lk.products[1]?.id) ?? lk.products[1] ?? products[1] ?? first;
    return {
      ...lk,
      products: [first, second],
    };
  });
}

function hydrateFromLocalStorage(): void {
  if (typeof window === "undefined" || hydratedFromStorage) return;
  hydratedFromStorage = true;

  const savedProducts = readStorage<GarmentProduct[] | null>(
    STORAGE_KEYS.products,
    null,
  );
  if (Array.isArray(savedProducts) && savedProducts.length > 0) {
    productsState = savedProducts;
  }

  const savedCategories = readStorage<string[] | null>(
    STORAGE_KEYS.categories,
    null,
  );
  if (Array.isArray(savedCategories) && savedCategories.length > 0) {
    categoriesState = savedCategories;
  }

  const savedLooks = readStorage<RunwayLook[] | null>(STORAGE_KEYS.looks, null);
  if (Array.isArray(savedLooks) && savedLooks.length > 0) {
    looksState = syncLooksWithProducts(savedLooks, productsState);
  } else {
    looksState = syncLooksWithProducts(MOCK_LANDING_LOOKS, productsState);
  }

  const savedOrders = readStorage<NoirOrder[] | null>(STORAGE_KEYS.orders, null);
  if (Array.isArray(savedOrders)) {
    ordersState = savedOrders;
  }

  const savedClients = readStorage<AdminClientRecord[] | null>(
    STORAGE_KEYS.clients,
    null,
  );
  if (Array.isArray(savedClients)) {
    clientsState = savedClients;
  }

  const savedVideo = readStorage<AdminVideoConfig | null>(
    STORAGE_KEYS.video,
    null,
  );
  if (savedVideo && typeof savedVideo.videoSrc === "string") {
    videoState = savedVideo;
  }

  const savedAbout = readStorage<AdminAboutContent | null>(
    STORAGE_KEYS.about,
    null,
  );
  if (savedAbout && Array.isArray(savedAbout.chapters)) {
    aboutState = savedAbout;
  }

  const savedSeason = readStorage<string | null>(STORAGE_KEYS.season, null);
  if (typeof savedSeason === "string" && savedSeason.trim()) {
    seasonState = savedSeason;
  }

  emit();
}

export async function refreshPublicStore(): Promise<void> {
  hydrateFromLocalStorage();
  emit();
}

export async function refreshAdminStore(): Promise<void> {
  hydrateFromLocalStorage();
  emit();
}

export function isDefaultCategory(name: string): boolean {
  return DEFAULT_CATEGORY_SET.has(name);
}

// --- Public Storefront & Admin Hooks ---

export function useAdminProducts(): GarmentProduct[] {
  useEffect(() => {
    hydrateFromLocalStorage();
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => productsState,
    () => MOCK_PRODUCTS,
  );
}

export function useAdminLandingLooks(): RunwayLook[] {
  useEffect(() => {
    hydrateFromLocalStorage();
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => looksState,
    () => MOCK_LANDING_LOOKS,
  );
}

export function useAdminCategories(): string[] {
  useEffect(() => {
    hydrateFromLocalStorage();
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => categoriesState,
    () => MOCK_DEFAULT_CATEGORIES,
  );
}

export function useAdminVideoConfig(): AdminVideoConfig {
  useEffect(() => {
    hydrateFromLocalStorage();
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => videoState,
    () => MOCK_VIDEO_CONFIG,
  );
}

export function useAdminAboutContent(): AdminAboutContent {
  useEffect(() => {
    hydrateFromLocalStorage();
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => aboutState,
    () => MOCK_ABOUT_CONTENT,
  );
}

export function useAdminSeasonTitle(): string {
  useEffect(() => {
    hydrateFromLocalStorage();
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => seasonState,
    () => MOCK_SEASON_TITLE,
  );
}

export function useAdminOrders(): NoirOrder[] {
  useEffect(() => {
    hydrateFromLocalStorage();
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => ordersState,
    () => MOCK_ADMIN_ORDERS,
  );
}

export function useAdminClients(): AdminClientRecord[] {
  useEffect(() => {
    hydrateFromLocalStorage();
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => clientsState,
    () => MOCK_ADMIN_CLIENTS,
  );
}

// --- Local Demo Mutations ---

export function prependAdminOrder(order: NoirOrder): void {
  ordersState = [order, ...ordersState];
  writeStorage(STORAGE_KEYS.orders, ordersState);
  emit();
}

export async function createAdminProduct(
  input: Omit<GarmentProduct, "id" | "lookNumber">,
): Promise<GarmentProduct | null> {
  const created: GarmentProduct = {
    id: `noir-prod-${Date.now()}`,
    lookNumber: 1,
    name: input.name,
    category: input.category,
    price: input.price,
    colorway: input.colorway || input.colors?.[0]?.name || "Jet Black",
    colors:
      input.colors && input.colors.length > 0
        ? input.colors
        : [{ name: input.colorway || "Jet Black", hex: "#141518" }],
    image: input.image || input.images?.[0] || "/products/top_01.png",
    images:
      input.images && input.images.length > 0
        ? input.images
        : [input.image || "/products/top_01.png"],
    fabrication: input.fabrication || "Heavyweight Cotton",
    sizes: input.sizes && input.sizes.length > 0 ? input.sizes : ["M"],
  };

  productsState = [created, ...productsState];
  writeStorage(STORAGE_KEYS.products, productsState);

  if (!categoriesState.includes(created.category)) {
    categoriesState = [...categoriesState, created.category];
    writeStorage(STORAGE_KEYS.categories, categoriesState);
  }

  looksState = syncLooksWithProducts(looksState, productsState);
  emit();
  return created;
}

export async function updateAdminProduct(
  id: string,
  input: Omit<GarmentProduct, "id" | "lookNumber">,
): Promise<GarmentProduct | null> {
  const existing = productsState.find((p) => p.id === id);
  if (!existing) return null;

  const updated: GarmentProduct = {
    ...existing,
    name: input.name,
    category: input.category,
    price: input.price,
    colorway: input.colorway || input.colors?.[0]?.name || existing.colorway,
    colors:
      input.colors && input.colors.length > 0
        ? input.colors
        : existing.colors ?? [{ name: input.colorway || "Jet Black", hex: "#141518" }],
    image: input.image || input.images?.[0] || existing.image,
    images:
      input.images && input.images.length > 0
        ? input.images
        : [input.image || existing.image],
    fabrication: input.fabrication || existing.fabrication,
    sizes: input.sizes && input.sizes.length > 0 ? input.sizes : existing.sizes,
  };

  productsState = productsState.map((p) => (p.id === id ? updated : p));
  writeStorage(STORAGE_KEYS.products, productsState);
  looksState = syncLooksWithProducts(looksState, productsState);
  writeStorage(STORAGE_KEYS.looks, looksState);
  emit();
  return updated;
}

export async function deleteAdminProduct(id: string): Promise<void> {
  productsState = productsState.filter((p) => p.id !== id);
  writeStorage(STORAGE_KEYS.products, productsState);
  looksState = syncLooksWithProducts(looksState, productsState);
  emit();
}

export async function addAdminCategory(
  _categories: string[],
  name: string,
): Promise<string> {
  const formatted = name.trim().toUpperCase();
  if (!formatted) return categoriesState[0] || "OUTERWEAR";
  if (!categoriesState.includes(formatted)) {
    categoriesState = [...categoriesState, formatted];
    writeStorage(STORAGE_KEYS.categories, categoriesState);
    emit();
  }
  return formatted;
}

export async function deleteAdminCategory(
  _categories: string[],
  name: string,
): Promise<void> {
  if (DEFAULT_CATEGORY_SET.has(name)) return;
  categoriesState = categoriesState.filter((c) => c !== name);
  writeStorage(STORAGE_KEYS.categories, categoriesState);
  emit();
}

export async function createAdminLandingLook(input: {
  title: string;
  editorialNote: string;
  modelImage: string;
  products: [GarmentProduct, GarmentProduct];
  lookNumber: number;
}): Promise<void> {
  const created: RunwayLook = {
    id: `look-${Date.now()}`,
    lookNumber: input.lookNumber,
    title: input.title,
    editorialNote: input.editorialNote,
    modelImage: input.modelImage,
    products: input.products,
  };
  looksState = [...looksState, created];
  writeStorage(STORAGE_KEYS.looks, looksState);
  emit();
}

export async function updateAdminLandingLook(
  id: string,
  input: {
    title: string;
    editorialNote: string;
    modelImage: string;
    products: [GarmentProduct, GarmentProduct];
  },
): Promise<void> {
  looksState = looksState.map((lk) =>
    lk.id === id
      ? {
          ...lk,
          title: input.title,
          editorialNote: input.editorialNote,
          modelImage: input.modelImage,
          products: input.products,
        }
      : lk,
  );
  writeStorage(STORAGE_KEYS.looks, looksState);
  emit();
}

export async function deleteAdminLandingLook(id: string): Promise<void> {
  looksState = looksState.filter((lk) => lk.id !== id);
  writeStorage(STORAGE_KEYS.looks, looksState);
  emit();
}

export async function updateOrderStatus(
  _orders: NoirOrder[],
  orderId: string,
  status: OrderStatus,
): Promise<void> {
  ordersState = ordersState.map((o) =>
    o.id === orderId ? { ...o, status } : o,
  );
  writeStorage(STORAGE_KEYS.orders, ordersState);
  emit();
}

export async function deleteOrderRecord(
  _orders: NoirOrder[],
  orderId: string,
): Promise<void> {
  ordersState = ordersState.filter((o) => o.id !== orderId);
  writeStorage(STORAGE_KEYS.orders, ordersState);
  emit();
}

export async function deleteAdminClient(
  _clients: AdminClientRecord[],
  clientId: string,
): Promise<void> {
  clientsState = clientsState.filter((c) => c.id !== clientId);
  writeStorage(STORAGE_KEYS.clients, clientsState);
  emit();
}

export async function saveAdminSeasonTitle(title: string): Promise<void> {
  const clean = title.trim().toUpperCase();
  if (!clean) return;
  seasonState = clean;
  writeStorage(STORAGE_KEYS.season, seasonState);
  emit();
}

export async function saveAdminVideoConfig(
  config: AdminVideoConfig,
): Promise<void> {
  videoState = config;
  writeStorage(STORAGE_KEYS.video, videoState);
  emit();
}

export async function saveAdminAboutContent(
  content: AdminAboutContent,
): Promise<void> {
  aboutState = content;
  writeStorage(STORAGE_KEYS.about, aboutState);
  emit();
}

export async function uploadMediaToBackend(
  file: File,
  kind: "image" | "video" = "image",
  _folder = "products",
): Promise<string | null> {
  void _folder;
  if (typeof window === "undefined") return null;

  if (kind === "video") {
    return URL.createObjectURL(file);
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(typeof reader.result === "string" ? reader.result : null);
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}
