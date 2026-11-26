"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import {
  Plus,
  ArrowUp,
  ArrowDown,
  Edit2,
  Trash2,
  Save,
  CheckCircle2,
  AlertTriangle,
  UploadCloud,
  X,
  Eye,
  RefreshCw,
  ImageIcon,
} from "lucide-react";
import { useAdminLanguage } from "@/components/admin/AdminLanguageContext";
import type { HeroSlideItem } from "@/types/adminContent";

interface HeroSlidesTableClientProps {
  initialSlides: HeroSlideItem[];
}

export default function HeroSlidesTableClient({
  initialSlides,
}: HeroSlidesTableClientProps) {
  const { t, isRtl } = useAdminLanguage();

  const [slides, setSlides] = useState<HeroSlideItem[]>(initialSlides);
  const [displayOrders, setDisplayOrders] = useState<Record<number, number>>(() => {
    const map: Record<number, number> = {};
    initialSlides.forEach((s) => {
      map[s.id] = s.displsyorder;
    });
    return map;
  });

  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState<HeroSlideItem | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    image_url: "",
    displsyorder: 1,
    is_active: true,
  });
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSavingSlide, setIsSavingSlide] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Delete modal state
  const [slideToDelete, setSlideToDelete] = useState<HeroSlideItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Check order modifications
  const hasOrderChanges = useMemo(() => {
    return slides.some((s) => displayOrders[s.id] !== s.displsyorder);
  }, [slides, displayOrders]);

  const showFeedback = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleOrderChange = (id: number, val: string) => {
    const num = parseInt(val, 10);
    if (!isNaN(num)) {
      setDisplayOrders((prev) => ({ ...prev, [id]: num }));
    }
  };

  const handleMove = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= slides.length) return;

    const currentSlide = slides[index];
    const targetSlide = slides[targetIndex];

    const currentOrder = displayOrders[currentSlide.id] ?? currentSlide.displsyorder;
    const targetOrder = displayOrders[targetSlide.id] ?? targetSlide.displsyorder;

    setDisplayOrders((prev) => ({
      ...prev,
      [currentSlide.id]: targetOrder,
      [targetSlide.id]: currentOrder,
    }));
  };

  const handleSaveOrder = async () => {
    setIsSavingOrder(true);
    setFeedback(null);
    try {
      const items = Object.entries(displayOrders).map(([idStr, order]) => ({
        id: parseInt(idStr, 10),
        displsyorder: order,
      }));

      const res = await fetch("/api/admin/content/hero-slides/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.content.heroSlides.orderSavedSuccess);

      setSlides((prev) =>
        [...prev]
          .map((s) => ({ ...s, displsyorder: displayOrders[s.id] ?? s.displsyorder }))
          .sort((a, b) => a.displsyorder - b.displsyorder || a.id - b.id)
      );

      showFeedback("success", t.content.heroSlides.orderSavedSuccess);
    } catch (err: any) {
      showFeedback("error", err.message || "Failed to update slide order.");
    } finally {
      setIsSavingOrder(false);
    }
  };

  const handleToggleActive = async (slide: HeroSlideItem) => {
    try {
      const nextActive = !slide.is_active;
      const res = await fetch(`/api/admin/content/hero-slides/${slide.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: nextActive }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to toggle status");

      setSlides((prev) =>
        prev.map((s) => (s.id === slide.id ? { ...s, is_active: nextActive } : s))
      );
      showFeedback("success", t.content.heroSlides.slideSavedSuccess);
    } catch (err: any) {
      showFeedback("error", err.message || "Failed to toggle status");
    }
  };

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingSlide(null);
    const maxOrder = slides.length > 0 ? Math.max(...slides.map((s) => s.displsyorder)) + 1 : 1;
    setFormData({
      title: "",
      subtitle: "",
      image_url: "",
      displsyorder: maxOrder,
      is_active: true,
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (slide: HeroSlideItem) => {
    setEditingSlide(slide);
    setFormData({
      title: slide.title || "",
      subtitle: slide.subtitle || "",
      image_url: slide.image_url,
      displsyorder: slide.displsyorder,
      is_active: slide.is_active,
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  // Handle image upload
  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    setModalError(null);

    try {
      const uploadFormData = new FormData();
      uploadFormData.append("file", file);

      const res = await fetch("/api/admin/content/hero-slides/upload-image", {
        method: "POST",
        body: uploadFormData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to upload image.");

      setFormData((prev) => ({ ...prev, image_url: data.url }));
    } catch (err: any) {
      setModalError(err.message || "Failed to upload image.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Handle Form Submit
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.image_url.trim()) {
      setModalError("Please upload or provide an editorial slide image.");
      return;
    }

    setIsSavingSlide(true);
    setModalError(null);

    try {
      const url = editingSlide
        ? `/api/admin/content/hero-slides/${editingSlide.id}`
        : `/api/admin/content/hero-slides`;
      const method = editingSlide ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title.trim() || null,
          subtitle: formData.subtitle.trim() || null,
          image_url: formData.image_url.trim(),
          displsyorder: formData.displsyorder,
          is_active: formData.is_active,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save slide.");

      const savedSlide: HeroSlideItem = data.slide;

      if (editingSlide) {
        setSlides((prev) =>
          prev
            .map((s) => (s.id === savedSlide.id ? savedSlide : s))
            .sort((a, b) => a.displsyorder - b.displsyorder || a.id - b.id)
        );
        setDisplayOrders((prev) => ({ ...prev, [savedSlide.id]: savedSlide.displsyorder }));
      } else {
        setSlides((prev) =>
          [...prev, savedSlide].sort(
            (a, b) => a.displsyorder - b.displsyorder || a.id - b.id
          )
        );
        setDisplayOrders((prev) => ({ ...prev, [savedSlide.id]: savedSlide.displsyorder }));
      }

      setIsModalOpen(false);
      showFeedback("success", t.content.heroSlides.slideSavedSuccess);
    } catch (err: any) {
      setModalError(err.message || "Failed to save slide.");
    } finally {
      setIsSavingSlide(false);
    }
  };

  // Handle Delete Confirmation
  const handleConfirmDelete = async () => {
    if (!slideToDelete) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/admin/content/hero-slides/${slideToDelete.id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete slide.");

      setSlides((prev) => prev.filter((s) => s.id !== slideToDelete.id));
      setDisplayOrders((prev) => {
        const next = { ...prev };
        delete next[slideToDelete.id];
        return next;
      });

      setSlideToDelete(null);
      showFeedback("success", t.content.heroSlides.slideDeletedSuccess);
    } catch (err: any) {
      showFeedback("error", err.message || "Failed to delete slide.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6" dir={isRtl ? "rtl" : "ltr"}>
      {/* Toast Feedback */}
      {feedback && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between text-sm transition-all duration-300 ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-600" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-neutral-400 hover:text-neutral-700 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#351E28]/10 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif text-[#351E28] tracking-wide">
            {t.content.heroSlides.pageTitle}
          </h1>
          <p className="mt-1 text-sm text-[#351E28]/70">
            {t.content.heroSlides.pageSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {hasOrderChanges && (
            <button
              onClick={handleSaveOrder}
              disabled={isSavingOrder}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#B99558] hover:bg-[#a38249] text-white text-xs font-medium tracking-wide transition-colors shadow-sm disabled:opacity-50"
            >
              {isSavingOrder ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>{isSavingOrder ? t.content.heroSlides.savingOrder : t.content.heroSlides.saveOrder}</span>
            </button>
          )}

          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#351E28] hover:bg-[#4a2b39] text-white text-xs font-medium tracking-wide transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>{t.content.heroSlides.addSlide}</span>
          </button>
        </div>
      </div>

      {/* Slides Listing */}
      {slides.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#351E28]/10 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#FFFFF4] border border-[#B99558]/30 mx-auto flex items-center justify-center text-[#B99558] mb-4">
            <ImageIcon className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-serif text-[#351E28] font-medium">
            {t.content.heroSlides.emptyTitle}
          </h3>
          <p className="mt-1 text-xs text-[#351E28]/60 max-w-md mx-auto">
            {t.content.heroSlides.emptySubtitle}
          </p>
          <button
            onClick={handleOpenCreate}
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#351E28] text-white text-xs font-medium hover:bg-[#B99558] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t.content.heroSlides.addSlide}</span>
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#351E28]/10 shadow-sm overflow-hidden">
          <div className="divide-y divide-[#351E28]/5">
            {slides.map((slide, index) => {
              const currentOrder = displayOrders[slide.id] ?? slide.displsyorder;
              return (
                <div
                  key={slide.id}
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FFFFF4]/60 transition-colors"
                >
                  {/* Left: Thumbnail & Details */}
                  <div className="flex items-center gap-4">
                    {/* Thumbnail */}
                    <div className="relative w-24 sm:w-32 aspect-[16/9] rounded-lg overflow-hidden bg-neutral-900 border border-[#351E28]/10 flex-shrink-0">
                      <Image
                        src={slide.image_url}
                        alt={slide.title || "Hero Slide"}
                        fill
                        sizes="160px"
                        className="object-cover"
                      />
                    </div>

                    {/* Metadata */}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-[#351E28]">
                          {slide.title || (
                            <span className="text-neutral-400 italic">No Title</span>
                          )}
                        </span>
                        <span
                          className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full ${
                            slide.is_active
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-neutral-100 text-neutral-600 border border-neutral-200"
                          }`}
                        >
                          {slide.is_active
                            ? t.content.heroSlides.active
                            : t.content.heroSlides.inactive}
                        </span>
                      </div>
                      <p className="text-xs text-[#351E28]/60 mt-0.5 line-clamp-1">
                        {slide.subtitle || (
                          <span className="text-neutral-400 italic">No Subtitle</span>
                        )}
                      </p>
                      <p className="text-[11px] text-neutral-400 mt-1 truncate max-w-xs sm:max-w-md">
                        {slide.image_url}
                      </p>
                    </div>
                  </div>

                  {/* Right: Order Input, Active Toggle & Actions */}
                  <div className="flex items-center gap-3 self-end md:self-center">
                    {/* Move Up / Down Buttons */}
                    <div className="flex items-center border border-[#351E28]/10 rounded-lg overflow-hidden bg-white">
                      <button
                        type="button"
                        onClick={() => handleMove(index, "up")}
                        disabled={index === 0}
                        title={t.content.heroSlides.moveUp}
                        className="p-1.5 hover:bg-[#FFFFF4] text-[#351E28]/70 disabled:opacity-30 disabled:hover:bg-transparent"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(index, "down")}
                        disabled={index === slides.length - 1}
                        title={t.content.heroSlides.moveDown}
                        className="p-1.5 hover:bg-[#FFFFF4] text-[#351E28]/70 border-l border-[#351E28]/10 disabled:opacity-30 disabled:hover:bg-transparent"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Order Numeric Input */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-[#351E28]/60 font-medium">#</span>
                      <input
                        type="number"
                        min="1"
                        value={currentOrder}
                        onChange={(e) => handleOrderChange(slide.id, e.target.value)}
                        className="w-14 px-2 py-1 text-xs border border-[#351E28]/15 rounded-md text-center focus:outline-none focus:ring-1 focus:ring-[#B99558] bg-white"
                        title={t.content.heroSlides.displayOrder}
                      />
                    </div>

                    {/* Active Status Switch */}
                    <button
                      type="button"
                      onClick={() => handleToggleActive(slide)}
                      className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        slide.is_active ? "bg-emerald-600" : "bg-neutral-300"
                      }`}
                      title={slide.is_active ? t.content.heroSlides.active : t.content.heroSlides.inactive}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          slide.is_active
                            ? isRtl
                              ? "-translate-x-4"
                              : "translate-x-4"
                            : "translate-x-0"
                        }`}
                      />
                    </button>

                    {/* Edit button */}
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(slide)}
                      title={t.content.heroSlides.editSlide}
                      className="p-2 rounded-lg text-[#351E28]/70 hover:text-[#B99558] hover:bg-[#FFFFF4] transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    {/* Delete button */}
                    <button
                      type="button"
                      onClick={() => setSlideToDelete(slide)}
                      title={t.content.heroSlides.deleteSlide}
                      className="p-2 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Form Modal (Add / Edit) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-[#351E28]/15 shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#351E28]/10 flex items-center justify-between bg-[#FFFFF4]">
              <h3 className="font-serif text-lg font-medium text-[#351E28]">
                {editingSlide
                  ? t.content.heroSlides.editSlide
                  : t.content.heroSlides.addSlide}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleFormSubmit} className="p-5 space-y-4">
              {modalError && (
                <div className="p-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              {/* Image Upload / Preview */}
              <div>
                <label className="block text-xs font-medium text-[#351E28] mb-1.5">
                  {t.content.heroSlides.imageLabel} <span className="text-red-500">*</span>
                </label>

                {formData.image_url ? (
                  <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-neutral-900 border border-[#351E28]/15 group">
                    <Image
                      src={formData.image_url}
                      alt="Slide Preview"
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-white/90 text-[#351E28] hover:bg-white text-xs font-medium flex items-center gap-1.5 shadow-md">
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>{t.content.heroSlides.replaceImage}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          onChange={handleImageFileChange}
                          disabled={isUploadingImage}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-[#351E28]/20 hover:border-[#B99558] rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors bg-[#FFFFF4]/50">
                    <UploadCloud className="w-8 h-8 text-[#B99558] mb-2" />
                    <span className="text-xs font-medium text-[#351E28]">
                      {isUploadingImage
                        ? t.content.heroSlides.uploading
                        : t.content.heroSlides.uploadImage}
                    </span>
                    <span className="text-[11px] text-[#351E28]/50 mt-1 text-center">
                      {t.content.heroSlides.imageHelp}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={handleImageFileChange}
                      disabled={isUploadingImage}
                      className="hidden"
                    />
                  </label>
                )}

                {/* Direct URL input fallback */}
                <input
                  type="text"
                  placeholder="Or paste direct image URL (https://...)"
                  value={formData.image_url}
                  onChange={(e) => setFormData((prev) => ({ ...prev, image_url: e.target.value }))}
                  className="mt-2 w-full px-3 py-1.5 text-xs border border-[#351E28]/15 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#B99558]"
                />
              </div>

              {/* Title input */}
              <div>
                <label className="block text-xs font-medium text-[#351E28] mb-1">
                  {t.content.heroSlides.titleLabel}
                </label>
                <input
                  type="text"
                  placeholder={t.content.heroSlides.titlePlaceholder}
                  value={formData.title}
                  onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  className="w-full px-3 py-2 text-xs border border-[#351E28]/15 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#B99558]"
                />
              </div>

              {/* Subtitle input */}
              <div>
                <label className="block text-xs font-medium text-[#351E28] mb-1">
                  {t.content.heroSlides.subtitleLabel}
                </label>
                <input
                  type="text"
                  placeholder={t.content.heroSlides.subtitlePlaceholder}
                  value={formData.subtitle}
                  onChange={(e) => setFormData((prev) => ({ ...prev, subtitle: e.target.value }))}
                  className="w-full px-3 py-2 text-xs border border-[#351E28]/15 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#B99558]"
                />
              </div>

              {/* Display Order & Active Toggle Grid */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-[#351E28] mb-1">
                    {t.content.heroSlides.displayOrder}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.displsyorder}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        displsyorder: parseInt(e.target.value, 10) || 1,
                      }))
                    }
                    className="w-full px-3 py-2 text-xs border border-[#351E28]/15 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#B99558]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#351E28] mb-1">
                    {t.content.heroSlides.status}
                  </label>
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, is_active: !prev.is_active }))}
                    className={`w-full py-2 px-3 rounded-lg text-xs font-medium border flex items-center justify-center gap-2 transition-colors ${
                      formData.is_active
                        ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                        : "bg-neutral-100 text-neutral-600 border-neutral-300"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        formData.is_active ? "bg-emerald-500" : "bg-neutral-400"
                      }`}
                    />
                    <span>
                      {formData.is_active
                        ? t.content.heroSlides.active
                        : t.content.heroSlides.inactive}
                    </span>
                  </button>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-[#351E28]/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSavingSlide}
                  className="px-4 py-2 text-xs font-medium text-[#351E28]/70 hover:text-[#351E28] rounded-lg transition-colors"
                >
                  {t.content.heroSlides.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isSavingSlide || isUploadingImage}
                  className="px-5 py-2 rounded-lg bg-[#351E28] hover:bg-[#B99558] text-white text-xs font-medium tracking-wide transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {isSavingSlide && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {isSavingSlide
                      ? t.content.heroSlides.savingSlide
                      : t.content.heroSlides.saveSlide}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {slideToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-red-200 shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-serif text-lg font-medium text-center text-[#351E28]">
              {t.content.heroSlides.deleteConfirmTitle}
            </h3>
            <p className="mt-2 text-xs text-center text-[#351E28]/70 leading-relaxed">
              {t.content.heroSlides.deleteConfirmDesc}
            </p>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setSlideToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-medium text-[#351E28]/70 hover:text-[#351E28] rounded-lg border border-[#351E28]/15"
              >
                {t.content.heroSlides.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium tracking-wide transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isDeleting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{t.content.heroSlides.confirm}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
