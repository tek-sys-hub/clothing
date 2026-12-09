"use client";

import React, { useRef, useState } from "react";
import { X, Upload, Plus } from "lucide-react";
import type { GarmentColorOption, GarmentProduct } from "@/data/lookbook";
import { uploadMediaToBackend } from "@/admin/adminStore";
import { isSafeMediaUrl } from "@/lib/sanitize";

const PRESET_COLORS: GarmentColorOption[] = [
  { name: "Jet Black", hex: "#141518" },
  { name: "Charcoal", hex: "#3A3D45" },
  { name: "Ash Grey", hex: "#9499A3" },
  { name: "Chalk White", hex: "#ECEEF2" },
  { name: "Warm Stone", hex: "#C8C3B8" },
  { name: "Midnight Navy", hex: "#1F2633" },
  { name: "Olive Moss", hex: "#4A5043" },
];

const ALL_SIZE_PRESETS = ["XS", "S", "M", "L", "XL", "28", "30", "32", "34"];

interface AdminProductModalProps {
  initialProduct: GarmentProduct | null;
  categories: string[];
  defaultCategory?: string;
  onCreateCategory?: (name: string) => Promise<string> | string;
  onSave: (data: Omit<GarmentProduct, "id" | "lookNumber">) => void;
  onClose: () => void;
}

export default function AdminProductModal({
  initialProduct,
  categories,
  defaultCategory,
  onCreateCategory,
  onSave,
  onClose,
}: AdminProductModalProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState(initialProduct?.name || "");
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : "",
  );
  const [category, setCategory] = useState<string>(
    initialProduct?.category || defaultCategory || categories[0] || "TOPS",
  );
  const [newCategoryDraft, setNewCategoryDraft] = useState("");
  const [colors, setColors] = useState<GarmentColorOption[]>(() => {
    if (initialProduct?.colors && initialProduct.colors.length > 0) {
      return initialProduct.colors;
    }
    if (initialProduct?.colorway) {
      const matched = PRESET_COLORS.find(
        (c) => c.name.toLowerCase() === initialProduct.colorway.toLowerCase(),
      );
      return [
        { name: initialProduct.colorway, hex: matched?.hex || "#141518" },
      ];
    }
    return [{ name: "Jet Black", hex: "#141518" }];
  });
  const [customColorHex, setCustomColorHex] = useState("#2B2E36");
  const [customColorName, setCustomColorName] = useState("");
  const [fabrication, setFabrication] = useState(
    initialProduct?.fabrication || "320gsm Heavyweight Cotton",
  );
  const [images, setImages] = useState<string[]>(() => {
    if (initialProduct?.images && initialProduct.images.length > 0) {
      return initialProduct.images;
    }
    if (initialProduct?.image) {
      return [initialProduct.image];
    }
    return [];
  });
  const [urlDraft, setUrlDraft] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [sizes, setSizes] = useState<string[]>(
    initialProduct?.sizes || ["S", "M", "L", "XL"],
  );

  const toggleSize = (sz: string) => {
    setSizes((prev) =>
      prev.includes(sz)
        ? prev.length > 1
          ? prev.filter((s) => s !== sz)
          : prev
        : [...prev, sz],
    );
  };

  const handleFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    e.target.value = "";

    setUploading(true);
    setUploadError(null);
    let failed = 0;

    for (const file of files) {
      const uploadedUrl = await uploadMediaToBackend(file, "image", "products");
      if (uploadedUrl) {
        setImages((prev) => [...prev, uploadedUrl]);
      } else {
        failed += 1;
      }
    }

    if (failed > 0) {
      setUploadError(
        "Cloudinary upload failed. Check CLOUDINARY_* credentials in your backend.",
      );
    }
    setUploading(false);
  };

  const handleAddUrl = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    if (!isSafeMediaUrl(trimmed)) {
      setUploadError("Please enter a valid https:// or relative / image URL.");
      return;
    }
    setUploadError(null);
    setImages((prev) => [...prev, trimmed]);
    setUrlDraft("");
  };

  const handleSetPrimary = (idx: number) => {
    if (idx === 0) return;
    setImages((prev) => {
      const chosen = prev[idx];
      return [chosen, ...prev.filter((_, i) => i !== idx)];
    });
  };

  const handleRemoveImage = (idx: number) => {
    setImages((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev,
    );
  };

  const handleAddPresetColor = (opt: GarmentColorOption) => {
    setColors((prev) => {
      if (prev.some((c) => c.name.toLowerCase() === opt.name.toLowerCase())) {
        return prev;
      }
      return [...prev, opt];
    });
  };

  const handleAddCustomColor = () => {
    const label = customColorName.trim() || customColorHex.toUpperCase();
    setColors((prev) => {
      if (prev.some((c) => c.name.toLowerCase() === label.toLowerCase())) {
        return prev;
      }
      return [...prev, { name: label, hex: customColorHex }];
    });
    setCustomColorName("");
  };

  const handleRemoveColor = (nameToRemove: string) => {
    setColors((prev) =>
      prev.length > 1 ? prev.filter((c) => c.name !== nameToRemove) : prev,
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(0, Number(price) || 0);
    const cleanImages =
      images.length > 0 ? images : ["/products/top_01.png"];
    const cleanColors =
      colors.length > 0 ? colors : [{ name: "Jet Black", hex: "#141518" }];

    onSave({
      name: name.trim().toUpperCase(),
      price: numericPrice,
      category,
      colorway: cleanColors[0].name,
      colors: cleanColors,
      fabrication: fabrication.trim() || "Heavyweight Cotton",
      image: cleanImages[0],
      images: cleanImages,
      sizes,
    });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] flex items-center justify-center p-4 select-text"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="noir-popup-card relative w-full max-w-[660px] max-h-[90dvh] overflow-y-auto no-scrollbar rounded-2xl bg-[#F4F5F8] border border-[#16171A]/12 shadow-[0_24px_64px_rgba(16,18,24,0.22)] p-7"
      >
        <button
          type="button"
          aria-label="Close product modal"
          onClick={onClose}
          className="absolute top-5 right-5 p-1 text-[#16171A]/60 hover:text-[#16171A] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <p className="font-mono text-[9.5px] font-medium tracking-[0.2em] text-[#6E737F] uppercase">
          CATALOG INVENTORY
        </p>
        <h2 className="font-sans text-[22px] font-bold text-[#111111] mt-0.5">
          {initialProduct ? "Edit Piece" : "Add New Piece"}
        </h2>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Multi-Image Gallery Manager */}
          <div className="border-t border-b border-[#111111]/12 py-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase">
                PRODUCT IMAGES ({images.length}) · CLICK TO SET COVER
              </span>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFilesChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#16171A]/25 text-[#16171A] font-sans text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#16171A] hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? "Uploading..." : "Add Images"}</span>
              </button>
            </div>
            {uploadError && (
              <p className="font-body text-[11px] text-[#A13E3E]">
                {uploadError}
              </p>
            )}

            {/* Thumbnail Strip */}
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
              {images.map((imgSrc, idx) => (
                <div
                  key={`${imgSrc.slice(0, 32)}-${idx}`}
                  onClick={() => handleSetPrimary(idx)}
                  className={`relative w-20 h-20 rounded-xl bg-black/[0.04] p-2 flex items-center justify-center shrink-0 cursor-pointer border transition-colors ${
                    idx === 0
                      ? "border-[#16171A]"
                      : "border-transparent hover:border-[#16171A]/35"
                  }`}
                >
                  {idx === 0 && (
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-[#16171A] text-white font-mono text-[7.5px] uppercase tracking-[0.1em]">
                      COVER
                    </span>
                  )}
                  {images.length > 1 && (
                    <button
                      type="button"
                      aria-label="Remove image"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveImage(idx);
                      }}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#16171A] text-white flex items-center justify-center hover:bg-[#A13E3E] transition-colors cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt={`Product view ${idx + 1}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ))}
            </div>

            {/* Optional URL Adder */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                placeholder="Or paste image path/URL (e.g. /products/top_02.png)"
                className="flex-1 rounded-xl bg-transparent border border-[#16171A]/15 px-3 py-1.5 text-[11.5px] font-mono text-[#4C515C] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddUrl}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#16171A]/20 text-[#16171A] hover:bg-[#16171A] hover:text-white font-sans text-[10px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                PIECE NAME
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="MONOLITH HEAVY TEE"
                className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[12.5px] text-[#111111] focus:border-[#16171A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                PRICE (NPR Rs.)
              </label>
              <input
                type="number"
                required
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="3500"
                className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[12.5px] font-mono text-[#111111] focus:border-[#16171A] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                CATEGORY
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl bg-[#F4F5F8] border border-[#16171A]/20 px-3.5 py-2.5 text-[12.5px] text-[#111111] focus:border-[#16171A] focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                {onCreateCategory && (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newCategoryDraft}
                      onChange={(e) => setNewCategoryDraft(e.target.value)}
                      placeholder="New category (e.g. FOOTWEAR)"
                      className="flex-1 rounded-xl bg-transparent border border-[#16171A]/20 px-3 py-2.5 text-[12px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const created = await onCreateCategory(newCategoryDraft);
                        if (created) {
                          setCategory(created);
                          setNewCategoryDraft("");
                        }
                      }}
                      className="px-3 py-2.5 rounded-xl border border-[#16171A]/25 text-[#16171A] hover:bg-[#16171A] hover:text-white font-sans text-[10px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer shrink-0"
                    >
                      Create
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-2">
                AVAILABLE COLORS ({colors.length})
              </label>

              {/* Selected Colors Chips */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {colors.map((c) => (
                  <span
                    key={c.name}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#16171A] text-white font-body text-[11.5px]"
                  >
                    <span
                      style={{ backgroundColor: c.hex }}
                      className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0"
                    />
                    <span>{c.name}</span>
                    {colors.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Remove ${c.name}`}
                        onClick={() => handleRemoveColor(c.name)}
                        className="text-white/70 hover:text-white cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </span>
                ))}
              </div>

              {/* Quick Preset Swatches */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {PRESET_COLORS.map((preset) => {
                  const selected = colors.some(
                    (c) => c.name.toLowerCase() === preset.name.toLowerCase(),
                  );
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      title={`Add ${preset.name}`}
                      onClick={() => handleAddPresetColor(preset)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10.5px] font-body transition-colors cursor-pointer ${
                        selected
                          ? "border-[#16171A] bg-black/[0.06] text-[#111111]"
                          : "border-[#16171A]/15 text-[#4C515C] hover:border-[#16171A]"
                      }`}
                    >
                      <span
                        style={{ backgroundColor: preset.hex }}
                        className="w-3 h-3 rounded-full border border-black/15"
                      />
                      <span>{preset.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Custom Color Picker + Name */}
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Pick custom color"
                  value={customColorHex}
                  onChange={(e) => setCustomColorHex(e.target.value)}
                  className="w-10 h-9 rounded-lg border border-[#16171A]/20 bg-transparent p-0.5 cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  value={customColorName}
                  onChange={(e) => setCustomColorName(e.target.value)}
                  placeholder="Custom color name (e.g. Deep Burgundy)"
                  className="flex-1 rounded-xl bg-transparent border border-[#16171A]/20 px-3 py-2 text-[12px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomColor}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#16171A] text-white font-sans text-[10px] font-semibold tracking-[0.12em] uppercase hover:bg-[#2C2F37] transition-colors cursor-pointer shrink-0"
                >
                  <Plus className="w-3 h-3" /> Add Color
                </button>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                FABRICATION
              </label>
              <input
                type="text"
                required
                value={fabrication}
                onChange={(e) => setFabrication(e.target.value)}
                placeholder="320gsm Combed Organic Cotton"
                className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[12.5px] text-[#111111] focus:border-[#16171A] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                AVAILABLE SIZES
              </label>
              <div className="flex flex-wrap gap-2 font-mono">
                {ALL_SIZE_PRESETS.map((sz) => {
                  const active = sizes.includes(sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => toggleSize(sz)}
                      className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? "border-[#16171A] bg-[#16171A] text-white"
                          : "border-[#16171A]/20 text-[#16171A] hover:border-[#16171A]"
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-[#16171A]/20 text-[#4C515C] hover:text-[#111111] font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#16171A] text-white font-sans text-[10.5px] font-semibold tracking-[0.16em] uppercase hover:bg-[#2C2F37] transition-colors cursor-pointer"
            >
              {initialProduct ? "Save Changes" : "Add Piece"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
