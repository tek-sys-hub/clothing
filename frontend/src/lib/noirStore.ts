"use client";

import { useSyncExternalStore } from "react";
import type { CartItem } from "@/components/LookbookOverlays";
import {
  MOCK_DEFAULT_CLIENT_ORDERS,
  MOCK_DEFAULT_PAYMENTS,
  MOCK_DEFAULT_PROFILE,
  MOCK_DEFAULT_WISHLIST,
  MOCK_SUPPORT_MESSAGES,
} from "@/data/mockData";

const WISHLIST_KEY = "noir_wishlist_ids";
const CART_KEY = "noir_cart_items";
const PROFILE_KEY = "noir_client_profile";
const SIGNED_OUT_SENTINEL = "__noir_signed_out__";
const ORDERS_KEY = "noir_client_orders";
const PAYMENTS_KEY = "noir_payment_methods";
const SUPPORT_KEY = "noir_support_messages";
const STORE_EVENT = "noir-store-change";

export interface NoirClientProfile {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  avatar?: string;
  preferredSize: string;
}

export interface NoirOrder {
  id: string;
  orderCode?: string;
  date: string;
  status: string;
  total: number;
  items: CartItem[];
}

export interface NoirPaymentMethod {
  id: string;
  kind: "CARD" | "WALLET" | "COD";
  label: string;
  detail: string;
  expiry?: string;
  isDefault: boolean;
}

export interface NoirSupportMessage {
  id: string;
  clientName: string;
  clientEmail: string;
  message: string;
  date: string;
  status: "OPEN" | "RESOLVED";
}

const DEFAULT_WISHLIST_SET = new Set<string>(MOCK_DEFAULT_WISHLIST);
const EMPTY_CART: CartItem[] = [];

let cachedWishlistRaw: string | null = null;
let cachedWishlistValue: Set<string> = DEFAULT_WISHLIST_SET;

let cachedCartRaw: string | null = null;
let cachedCartValue: CartItem[] = EMPTY_CART;

let cachedProfileRaw: string | null = null;
let cachedProfileValue: NoirClientProfile | null = MOCK_DEFAULT_PROFILE;

let cachedOrdersRaw: string | null = null;
let cachedOrdersValue: NoirOrder[] = MOCK_DEFAULT_CLIENT_ORDERS;

let cachedPaymentsRaw: string | null = null;
let cachedPaymentsValue: NoirPaymentMethod[] = MOCK_DEFAULT_PAYMENTS;

let cachedSupportRaw: string | null = null;
let cachedSupportValue: NoirSupportMessage[] = MOCK_SUPPORT_MESSAGES;

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(STORE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(STORE_EVENT, handler);
  };
}

function notifyStore(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORE_EVENT));
  }
}

function getWishlistSnapshot(): Set<string> {
  if (typeof window === "undefined") return DEFAULT_WISHLIST_SET;
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    if (raw === cachedWishlistRaw) return cachedWishlistValue;
    cachedWishlistRaw = raw;
    if (raw === null) {
      cachedWishlistValue = DEFAULT_WISHLIST_SET;
      return cachedWishlistValue;
    }
    const parsed = JSON.parse(raw);
    cachedWishlistValue = Array.isArray(parsed)
      ? new Set(parsed.filter((v): v is string => typeof v === "string"))
      : DEFAULT_WISHLIST_SET;
    return cachedWishlistValue;
  } catch {
    return DEFAULT_WISHLIST_SET;
  }
}

function getCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (raw === cachedCartRaw) return cachedCartValue;
    cachedCartRaw = raw;
    if (!raw) {
      cachedCartValue = EMPTY_CART;
      return cachedCartValue;
    }
    const parsed = JSON.parse(raw);
    cachedCartValue = Array.isArray(parsed) ? parsed : EMPTY_CART;
    return cachedCartValue;
  } catch {
    return EMPTY_CART;
  }
}

function getProfileSnapshot(): NoirClientProfile | null {
  if (typeof window === "undefined") return MOCK_DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (raw === cachedProfileRaw) return cachedProfileValue;
    cachedProfileRaw = raw;
    if (raw === null) {
      cachedProfileValue = MOCK_DEFAULT_PROFILE;
      return cachedProfileValue;
    }
    if (raw === SIGNED_OUT_SENTINEL) {
      cachedProfileValue = null;
      return null;
    }
    const parsed = JSON.parse(raw);
    cachedProfileValue =
      parsed && typeof parsed.email === "string"
        ? (parsed as NoirClientProfile)
        : null;
    return cachedProfileValue;
  } catch {
    return MOCK_DEFAULT_PROFILE;
  }
}

function getOrdersSnapshot(): NoirOrder[] {
  if (typeof window === "undefined") return MOCK_DEFAULT_CLIENT_ORDERS;
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY);
    if (raw === cachedOrdersRaw) return cachedOrdersValue;
    cachedOrdersRaw = raw;
    if (raw === null) {
      cachedOrdersValue = MOCK_DEFAULT_CLIENT_ORDERS;
      return cachedOrdersValue;
    }
    const parsed = JSON.parse(raw);
    cachedOrdersValue = Array.isArray(parsed)
      ? parsed
      : MOCK_DEFAULT_CLIENT_ORDERS;
    return cachedOrdersValue;
  } catch {
    return MOCK_DEFAULT_CLIENT_ORDERS;
  }
}

function getPaymentsSnapshot(): NoirPaymentMethod[] {
  if (typeof window === "undefined") return MOCK_DEFAULT_PAYMENTS;
  try {
    const raw = window.localStorage.getItem(PAYMENTS_KEY);
    if (raw === cachedPaymentsRaw) return cachedPaymentsValue;
    cachedPaymentsRaw = raw;
    if (!raw) {
      cachedPaymentsValue = MOCK_DEFAULT_PAYMENTS;
      return cachedPaymentsValue;
    }
    const parsed = JSON.parse(raw);
    cachedPaymentsValue =
      Array.isArray(parsed) && parsed.length > 0
        ? parsed
        : MOCK_DEFAULT_PAYMENTS;
    return cachedPaymentsValue;
  } catch {
    return MOCK_DEFAULT_PAYMENTS;
  }
}

function getSupportSnapshot(): NoirSupportMessage[] {
  if (typeof window === "undefined") return MOCK_SUPPORT_MESSAGES;
  try {
    const raw = window.localStorage.getItem(SUPPORT_KEY);
    if (raw === cachedSupportRaw) return cachedSupportValue;
    cachedSupportRaw = raw;
    if (raw === null) {
      cachedSupportValue = MOCK_SUPPORT_MESSAGES;
      return cachedSupportValue;
    }
    const parsed = JSON.parse(raw);
    cachedSupportValue = Array.isArray(parsed)
      ? parsed
      : MOCK_SUPPORT_MESSAGES;
    return cachedSupportValue;
  } catch {
    return MOCK_SUPPORT_MESSAGES;
  }
}

function saveSupportMessages(messages: NoirSupportMessage[]): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(messages);
    window.localStorage.setItem(SUPPORT_KEY, raw);
    cachedSupportRaw = raw;
    cachedSupportValue = messages;
    notifyStore();
  } catch {
    cachedSupportValue = messages;
    notifyStore();
  }
}

export function useNoirWishlist(): Set<string> {
  return useSyncExternalStore(
    subscribe,
    getWishlistSnapshot,
    () => DEFAULT_WISHLIST_SET,
  );
}

export function useNoirCart(): CartItem[] {
  return useSyncExternalStore(subscribe, getCartSnapshot, () => EMPTY_CART);
}

export function useNoirProfile(): NoirClientProfile | null {
  return useSyncExternalStore(
    subscribe,
    getProfileSnapshot,
    () => MOCK_DEFAULT_PROFILE,
  );
}

export function useNoirOrders(): NoirOrder[] {
  return useSyncExternalStore(
    subscribe,
    getOrdersSnapshot,
    () => MOCK_DEFAULT_CLIENT_ORDERS,
  );
}

export function useNoirPayments(): NoirPaymentMethod[] {
  return useSyncExternalStore(
    subscribe,
    getPaymentsSnapshot,
    () => MOCK_DEFAULT_PAYMENTS,
  );
}

export async function refreshSupportMessages(): Promise<void> {
  notifyStore();
}

export function useNoirSupportMessages(): NoirSupportMessage[] {
  return useSyncExternalStore(
    subscribe,
    getSupportSnapshot,
    () => MOCK_SUPPORT_MESSAGES,
  );
}

export async function addSupportMessage(
  existing: NoirSupportMessage[],
  clientName: string,
  clientEmail: string,
  message: string,
): Promise<boolean> {
  const trimmedMessage = message.trim();
  if (!trimmedMessage) return false;

  const email = clientEmail.includes("@")
    ? clientEmail.trim()
    : "guest@noir.studio";
  const current = existing.length > 0 ? existing : getSupportSnapshot();
  const nextMessage: NoirSupportMessage = {
    id: `msg-${Date.now()}`,
    clientName: clientName.trim() || "Guest Client",
    clientEmail: email,
    message: trimmedMessage,
    date: new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }),
    status: "OPEN",
  };

  saveSupportMessages([nextMessage, ...current]);
  return true;
}

export async function updateSupportMessageStatus(
  existing: NoirSupportMessage[],
  id: string,
  status: "OPEN" | "RESOLVED",
): Promise<void> {
  const current = existing.length > 0 ? existing : getSupportSnapshot();
  saveSupportMessages(
    current.map((m) => (m.id === id ? { ...m, status } : m)),
  );
}

export async function deleteSupportMessage(
  existing: NoirSupportMessage[],
  id: string,
): Promise<void> {
  const current = existing.length > 0 ? existing : getSupportSnapshot();
  saveSupportMessages(current.filter((m) => m.id !== id));
}

export async function submitOrderToBackend(input: {
  clientName: string;
  clientEmail: string;
  shippingAddress?: string;
  total: number;
  items: CartItem[];
}): Promise<NoirOrder | null> {
  const code = `NR-${String(Date.now()).slice(-6)}`;
  return {
    id: `ord-${Date.now()}`,
    orderCode: code,
    date: new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }),
    status: "RESERVED",
    total: input.total,
    items: input.items,
  };
}

export function saveWishlistIds(ids: Set<string>): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(Array.from(ids));
    window.localStorage.setItem(WISHLIST_KEY, raw);
    cachedWishlistRaw = raw;
    cachedWishlistValue = new Set(ids);
    notifyStore();
  } catch {
    // ignore storage errors
  }
}

export function saveCartItems(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(items);
    window.localStorage.setItem(CART_KEY, raw);
    cachedCartRaw = raw;
    cachedCartValue = items;
    notifyStore();
  } catch {
    // ignore storage errors
  }
}

export function saveClientProfile(profile: NoirClientProfile | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!profile) {
      window.localStorage.setItem(PROFILE_KEY, SIGNED_OUT_SENTINEL);
      cachedProfileRaw = SIGNED_OUT_SENTINEL;
      cachedProfileValue = null;
    } else {
      const raw = JSON.stringify(profile);
      window.localStorage.setItem(PROFILE_KEY, raw);
      cachedProfileRaw = raw;
      cachedProfileValue = profile;
    }
    notifyStore();
  } catch {
    // ignore storage errors
  }
}

export function createOrderRecord(items: CartItem[], total: number): NoirOrder {
  const code = `NR-${String(Date.now()).slice(-6)}`;
  return {
    id: code,
    orderCode: code,
    date: new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }),
    status: "RESERVED",
    total,
    items,
  };
}

export function saveClientOrders(orders: NoirOrder[]): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(orders);
    window.localStorage.setItem(ORDERS_KEY, raw);
    cachedOrdersRaw = raw;
    cachedOrdersValue = orders;
    notifyStore();
  } catch {
    // ignore storage errors
  }
}

export function createPaymentMethod(
  kind: "CARD" | "WALLET",
  label: string,
  detail: string,
  expiry?: string,
): NoirPaymentMethod {
  return {
    id: `pm-${Date.now()}`,
    kind,
    label,
    detail,
    expiry,
    isDefault: false,
  };
}

export function savePaymentMethods(methods: NoirPaymentMethod[]): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(methods);
    window.localStorage.setItem(PAYMENTS_KEY, raw);
    cachedPaymentsRaw = raw;
    cachedPaymentsValue = methods;
    notifyStore();
  } catch {
    // ignore storage errors
  }
}

const SIZE_EQUIVALENTS: Record<string, string[]> = {
  XS: ["XS", "28"],
  S: ["S", "28"],
  M: ["M", "30"],
  L: ["L", "32"],
  XL: ["XL", "34"],
};

export function getSuggestedSizesForProduct(
  productSizes: string[],
  preferredSize?: string | null,
): string[] {
  if (!preferredSize) return productSizes;
  const targets = SIZE_EQUIVALENTS[preferredSize.toUpperCase()] || [
    preferredSize.toUpperCase(),
  ];
  return productSizes.filter((sz) => targets.includes(sz.toUpperCase()));
}

export function productMatchesPreferredSize(
  productSizes: string[],
  preferredSize?: string | null,
): boolean {
  if (!preferredSize) return true;
  return getSuggestedSizesForProduct(productSizes, preferredSize).length > 0;
}
