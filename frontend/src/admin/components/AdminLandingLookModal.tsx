"use client";

import React, { useRef, useState } from "react";
import { X, Upload } from "lucide-react";
import type { GarmentProduct, RunwayLook } from "@/data/lookbook";
import { uploadMediaToBackend } from "@/admin/adminStore";
import { isSafeMediaUrl, sanitizeInputText } from "@/lib/sanitize";

interface AdminLandingLookModalProps {
  initialLook: RunwayLook | null;
  availableProducts: GarmentProduct[];
  onSave: (data: {
    title: string;
    editorialNote: string;
    modelImage: string;
    products: [GarmentProduct, GarmentProduct];
  }) => void;
  onClose: () => void;
}

export default function AdminLandingLookModal({
  initialLook,
  availableProducts,
  onSave,
  onClose,
}: AdminLandingLookModalProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [title, setTitle] = useState(initialLook?.title || "");
  const [editorialNote, setEditorialNote] = useState(
    initialLook?.editorialNote ||
      "Architectural monochrome silhouette engineered for movement and clean proportion.",
  );
  const [modelImage, setModelImage] = useState(
    initialLook?.modelImage || "",
  );
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [firstProductId, setFirstProductId] = useState(
    initialLook?.products[0]?.id || availableProducts[0]?.id || "",
  );
  const [secondProductId, setSecondProductId] = useState(
    initialLook?.products[1]?.id ||
      availableProducts[1]?.id ||
      availableProducts[0]?.id ||
      "",
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    setUploading(true);
    setUploadError(null);
    const uploadedUrl = await uploadMediaToBackend(file, "image", "looks");
    if (uploadedUrl) {
      setModelImage(uploadedUrl);
    } else {
      setUploadError(
        "Cloudinary upload failed. Check CLOUDINARY_* credentials in your backend.",
      );
    }
    setUploading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const safeUrl = modelImage.trim();
    if (!isSafeMediaUrl(safeUrl)) {
      setUploadError("Please upload an image or enter a valid https:// URL.");
      return;
    }
    const p1 =
      availableProducts.find((p) => p.id === firstProductId) ||
      availableProducts[0];
    const p2 =
      availableProducts.find((p) => p.id === secondProductId) ||
      availableProducts[1] ||
      availableProducts[0];

    onSave({
      title: sanitizeInputText(title, 160).toUpperCase() || "NEW RUNWAY LOOK",
      editorialNote:
        sanitizeInputText(editorialNote, 600) ||
        "Architectural monochrome silhouette crafted for the AW26 runway.",
      modelImage: safeUrl,
      products: [p1, p2],
    });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] flex items-center justify-center p-4 select-text"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="noir-popup-card relative w-full max-w-[620px] max-h-[90dvh] overflow-y-auto no-scrollbar rounded-2xl bg-[#F4F5F8] border border-[#16171A]/12 shadow-[0_24px_64px_rgba(16,18,24,0.22)] p-7"
      >
        <button
          type="button"
          aria-label="Close modal"
          onClick={onClose}
          className="absolute top-5 right-5 p-1 text-[#16171A]/60 hover:text-[#16171A] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <p className="font-mono text-[9.5px] font-medium tracking-[0.2em] text-[#6E737F] uppercase">
          LANDING PAGE RUNWAY
        </p>
        <h2 className="font-sans text-[22px] font-bold text-[#111111] mt-0.5">
          {initialLook ? "Edit Landing Image" : "Add Landing Image"}
        </h2>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Runway Model Image Preview + Upload */}
          <div className="flex items-center gap-5 border-t border-b border-[#111111]/12 py-4">
            <div className="w-24 h-32 rounded-xl bg-black/[0.04] p-2 flex items-center justify-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={modelImage}
                alt="Runway preview"
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#6E737F] uppercase">
                MODEL CUTOUT IMAGE (PNG RECOMMENDED)
              </p>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#16171A]/25 text-[#16171A] font-sans text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#16171A] hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? "Uploading..." : "Upload Image"}</span>
              </button>
              {uploadError && (
                <p className="font-body text-[11px] text-[#A13E3E]">
                  {uploadError}
                </p>
              )}
              <input
                type="text"
                value={modelImage}
                onChange={(e) => setModelImage(e.target.value)}
                placeholder="/looks/look_01.png"
                className="w-full rounded-xl bg-transparent border border-[#16171A]/15 px-3 py-1.5 text-[11.5px] font-mono text-[#4C515C] focus:border-[#16171A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
              LOOK TITLE
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="MONOLITH UTILITY"
              className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[12.5px] text-[#111111] focus:border-[#16171A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
              EDITORIAL CAPTION
            </label>
            <textarea
              required
              rows={3}
              value={editorialNote}
              onChange={(e) => setEditorialNote(e.target.value)}
              placeholder="Describe the look silhouette and garments..."
              className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[12.5px] text-[#111111] focus:border-[#16171A] focus:outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                LINKED PIECE 01
              </label>
              <select
                value={firstProductId}
                onChange={(e) => setFirstProductId(e.target.value)}
                className="w-full rounded-xl bg-[#F4F5F8] border border-[#16171A]/20 px-3 py-2.5 text-[12px] text-[#111111] focus:border-[#16171A] focus:outline-none"
              >
                {availableProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                LINKED PIECE 02
              </label>
              <select
                value={secondProductId}
                onChange={(e) => setSecondProductId(e.target.value)}
                className="w-full rounded-xl bg-[#F4F5F8] border border-[#16171A]/20 px-3 py-2.5 text-[12px] text-[#111111] focus:border-[#16171A] focus:outline-none"
              >
                {availableProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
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
              {initialLook ? "Save Changes" : "Add to Landing Page"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

