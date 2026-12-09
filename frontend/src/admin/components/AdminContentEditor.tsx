"use client";

import React, { useState } from "react";
import { Check, Film, FileText, RotateCcw } from "lucide-react";
import type { NoirChapter } from "@/data/noirAbout";
import {
  refreshPublicStore,
  saveAdminAboutContent,
  saveAdminVideoConfig,
  useAdminAboutContent,
  useAdminVideoConfig,
  type AdminAboutContent,
  type AdminVideoConfig,
} from "@/admin/adminStore";

export default function AdminContentEditor() {
  const storedVideo = useAdminVideoConfig();
  const storedAbout = useAdminAboutContent();

  // Draft overrides (null means "use live store value", avoiding setState-in-effect)
  const [videoDraft, setVideoDraft] = useState<AdminVideoConfig | null>(null);
  const [aboutDraft, setAboutDraft] = useState<AdminAboutContent | null>(null);
  const [videoSaved, setVideoSaved] = useState(false);
  const [aboutSaved, setAboutSaved] = useState(false);

  const video = videoDraft ?? storedVideo;
  const about = aboutDraft ?? storedAbout;

  const updateVideoField = (key: keyof AdminVideoConfig, value: string) => {
    setVideoDraft({ ...video, [key]: value });
    setVideoSaved(false);
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveAdminVideoConfig({
      videoSrc: video.videoSrc.trim() || storedVideo.videoSrc,
      eyebrow: video.eyebrow.trim(),
      headingLine1: video.headingLine1.trim(),
      headingLine2: video.headingLine2.trim(),
      subtext: video.subtext.trim(),
    });
    setVideoDraft(null);
    setVideoSaved(true);
    window.setTimeout(() => setVideoSaved(false), 2000);
  };

  const handleResetVideo = () => {
    setVideoDraft(null);
    setVideoSaved(false);
    void refreshPublicStore();
  };

  const updateChapter = (
    idx: number,
    patch: Partial<NoirChapter>,
  ) => {
    const nextChapters = about.chapters.map((ch, i) =>
      i === idx ? { ...ch, ...patch } : ch,
    );
    setAboutDraft({ ...about, chapters: nextChapters });
    setAboutSaved(false);
  };

  const handleSaveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveAdminAboutContent({
      intro: about.intro.trim(),
      chapters: about.chapters.map((ch) => ({
        ...ch,
        title: ch.title.trim(),
        eyebrow: ch.eyebrow.trim(),
        copy: ch.copy.trim(),
        items: ch.items
          .map((item) => item.trim())
          .filter(Boolean),
      })),
    });
    setAboutDraft(null);
    setAboutSaved(true);
    window.setTimeout(() => setAboutSaved(false), 2000);
  };

  const handleResetAbout = () => {
    setAboutDraft(null);
    setAboutSaved(false);
    void refreshPublicStore();
  };

  return (
    <section className="flex-1 min-h-0 flex flex-col">
      <div className="pb-4 border-b border-[#111111]/12 shrink-0">
        <h1 className="font-sans text-[24px] font-bold text-[#111111]">
          Site Content
        </h1>
        <p className="font-body text-[12px] text-[#6E737F]">
          Edit the Collection Film overlay and About section chapters synced
          live to the storefront
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar pr-1 pt-5 pb-8 space-y-10">
        {/* 1. COLLECTION FILM / VIDEO SECTION */}
        <form onSubmit={handleSaveVideo} className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Film className="w-4 h-4 text-[#16171A]" strokeWidth={1.7} />
              <div>
                <h2 className="font-sans text-[16px] font-bold text-[#111111]">
                  Collection Film Section
                </h2>
                <p className="font-body text-[11.5px] text-[#6E737F]">
                  Full-width video banner above the collection grid
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetVideo}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#16171A]/20 text-[#4C515C] hover:text-[#111111] font-sans text-[10px] font-semibold tracking-[0.14em] uppercase cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#16171A] text-white font-sans text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#2C2F37] transition-colors cursor-pointer"
              >
                {videoSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Saved</span>
                  </>
                ) : (
                  <span>Save Film</span>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                VIDEO SOURCE PATH OR URL
              </label>
              <input
                type="text"
                required
                value={video.videoSrc}
                onChange={(e) => updateVideoField("videoSrc", e.target.value)}
                placeholder="/videos/collection-film.mp4"
                className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[13px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                EYEBROW LABEL
              </label>
              <input
                type="text"
                value={video.eyebrow}
                onChange={(e) => updateVideoField("eyebrow", e.target.value)}
                placeholder="AW26 · COLLECTION FILM"
                className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[13px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                HEADING LINE 1
              </label>
              <input
                type="text"
                value={video.headingLine1}
                onChange={(e) =>
                  updateVideoField("headingLine1", e.target.value)
                }
                placeholder="MOTION IN"
                className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[13px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                HEADING LINE 2
              </label>
              <input
                type="text"
                value={video.headingLine2}
                onChange={(e) =>
                  updateVideoField("headingLine2", e.target.value)
                }
                placeholder="MONOCHROME"
                className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[13px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                SUBTEXT
              </label>
              <textarea
                rows={2}
                value={video.subtext}
                onChange={(e) => updateVideoField("subtext", e.target.value)}
                placeholder="Architectural wool, raw denim, and sculptural outerwear captured in raw studio motion."
                className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[13px] text-[#111111] placeholder:text-[#8A8F99] focus:border-[#16171A] focus:outline-none resize-none"
              />
            </div>
          </div>
        </form>

        {/* 2. ABOUT SECTION */}
        <form
          onSubmit={handleSaveAbout}
          className="pt-8 border-t border-[#111111]/12 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <FileText className="w-4 h-4 text-[#16171A]" strokeWidth={1.7} />
              <div>
                <h2 className="font-sans text-[16px] font-bold text-[#111111]">
                  About Section
                </h2>
                <p className="font-body text-[11.5px] text-[#6E737F]">
                  Intro statement and the 4 sticky-stacking manifesto chapters
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetAbout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#16171A]/20 text-[#4C515C] hover:text-[#111111] font-sans text-[10px] font-semibold tracking-[0.14em] uppercase cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#16171A] text-white font-sans text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#2C2F37] transition-colors cursor-pointer"
              >
                {aboutSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Saved</span>
                  </>
                ) : (
                  <span>Save About</span>
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
              INTRO STATEMENT
            </label>
            <textarea
              rows={3}
              value={about.intro}
              onChange={(e) => {
                setAboutDraft({ ...about, intro: e.target.value });
                setAboutSaved(false);
              }}
              className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2.5 text-[13px] text-[#111111] focus:border-[#16171A] focus:outline-none resize-none"
            />
          </div>

          <div className="divide-y divide-[#111111]/12 border-t border-[#111111]/12">
            {about.chapters.map((chapter, idx) => (
              <div key={chapter.id} className="py-5 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#16171A] text-white font-mono text-[10px] font-semibold">
                    {chapter.number}
                  </span>
                  <span className="font-sans text-[13px] font-bold tracking-[0.06em] text-[#111111] uppercase">
                    {chapter.title || `Chapter ${chapter.number}`}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                      CHAPTER TITLE
                    </label>
                    <input
                      type="text"
                      value={chapter.title}
                      onChange={(e) =>
                        updateChapter(idx, { title: e.target.value })
                      }
                      className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2 text-[13px] text-[#111111] focus:border-[#16171A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                      EYEBROW
                    </label>
                    <input
                      type="text"
                      value={chapter.eyebrow}
                      onChange={(e) =>
                        updateChapter(idx, { eyebrow: e.target.value })
                      }
                      className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2 text-[13px] text-[#111111] focus:border-[#16171A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                      BULLET ITEMS (ONE PER LINE)
                    </label>
                    <textarea
                      rows={4}
                      value={chapter.items.join("\n")}
                      onChange={(e) =>
                        updateChapter(idx, {
                          items: e.target.value.split("\n"),
                        })
                      }
                      className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2 text-[12.5px] text-[#111111] focus:border-[#16171A] focus:outline-none resize-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[9.5px] tracking-[0.16em] text-[#6E737F] uppercase mb-1.5">
                      EDITORIAL COPY
                    </label>
                    <textarea
                      rows={4}
                      value={chapter.copy}
                      onChange={(e) =>
                        updateChapter(idx, { copy: e.target.value })
                      }
                      className="w-full rounded-xl bg-transparent border border-[#16171A]/20 px-3.5 py-2 text-[12.5px] text-[#111111] focus:border-[#16171A] focus:outline-none resize-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </form>
      </div>
    </section>
  );
}

