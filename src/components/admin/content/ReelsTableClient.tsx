"use client";

import React, { useState, useMemo } from "react";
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
  RefreshCw,
  Video,
  ExternalLink,
  Play,
} from "lucide-react";
import { useAdminLanguage } from "@/components/admin/AdminLanguageContext";
import type { InstagramReelItem } from "@/types/adminContent";

interface ReelsTableClientProps {
  initialReels: InstagramReelItem[];
}

export default function ReelsTableClient({
  initialReels,
}: ReelsTableClientProps) {
  const { t, isRtl } = useAdminLanguage();

  const [reels, setReels] = useState<InstagramReelItem[]>(initialReels);
  const [displayOrders, setDisplayOrders] = useState<Record<number, number>>(() => {
    const map: Record<number, number> = {};
    initialReels.forEach((r) => {
      map[r.id] = r.display_order;
    });
    return map;
  });

  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReel, setEditingReel] = useState<InstagramReelItem | null>(null);
  const [formData, setFormData] = useState({
    reel_url: "",
    display_order: 1,
    is_active: true,
  });
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [isSavingReel, setIsSavingReel] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Delete modal state
  const [reelToDelete, setReelToDelete] = useState<InstagramReelItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Order modification tracking
  const hasOrderChanges = useMemo(() => {
    return reels.some((r) => displayOrders[r.id] !== r.display_order);
  }, [reels, displayOrders]);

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
    if (targetIndex < 0 || targetIndex >= reels.length) return;

    const currentReel = reels[index];
    const targetReel = reels[targetIndex];

    const currentOrder = displayOrders[currentReel.id] ?? currentReel.display_order;
    const targetOrder = displayOrders[targetReel.id] ?? targetReel.display_order;

    setDisplayOrders((prev) => ({
      ...prev,
      [currentReel.id]: targetOrder,
      [targetReel.id]: currentOrder,
    }));
  };

  const handleSaveOrder = async () => {
    setIsSavingOrder(true);
    setFeedback(null);
    try {
      const items = Object.entries(displayOrders).map(([idStr, order]) => ({
        id: parseInt(idStr, 10),
        display_order: order,
      }));

      const res = await fetch("/api/admin/content/reels/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.content.instagramReels.orderSavedSuccess);

      setReels((prev) =>
        [...prev]
          .map((r) => ({ ...r, display_order: displayOrders[r.id] ?? r.display_order }))
          .sort((a, b) => a.display_order - b.display_order || a.id - b.id)
      );

      showFeedback("success", t.content.instagramReels.orderSavedSuccess);
    } catch (err: any) {
      showFeedback("error", err.message || "Failed to update reel order.");
    } finally {
      setIsSavingOrder(false);
    }
  };

  const handleToggleActive = async (reel: InstagramReelItem) => {
    try {
      const nextActive = !reel.is_active;
      const res = await fetch(`/api/admin/content/reels/${reel.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: nextActive }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to toggle status");

      setReels((prev) =>
        prev.map((r) => (r.id === reel.id ? { ...r, is_active: nextActive } : r))
      );
      showFeedback("success", t.content.instagramReels.reelSavedSuccess);
    } catch (err: any) {
      showFeedback("error", err.message || "Failed to toggle status");
    }
  };

  const handleOpenCreate = () => {
    setEditingReel(null);
    const maxOrder = reels.length > 0 ? Math.max(...reels.map((r) => r.display_order)) + 1 : 1;
    setFormData({
      reel_url: "",
      display_order: maxOrder,
      is_active: true,
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (reel: InstagramReelItem) => {
    setEditingReel(reel);
    setFormData({
      reel_url: reel.reel_url,
      display_order: reel.display_order,
      is_active: reel.is_active,
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleVideoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingVideo(true);
    setModalError(null);

    try {
      const uploadFormData = new FormData();
      uploadFormData.append("file", file);

      const res = await fetch("/api/admin/content/reels/upload-video", {
        method: "POST",
        body: uploadFormData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to upload video.");

      setFormData((prev) => ({ ...prev, reel_url: data.url }));
    } catch (err: any) {
      setModalError(err.message || "Failed to upload video.");
    } finally {
      setIsUploadingVideo(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = formData.reel_url.trim();
    if (!url) {
      setModalError("Please provide a reel video URL or upload a video file.");
      return;
    }

    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      setModalError("Reel URL must begin with https:// or http://");
      return;
    }

    setIsSavingReel(true);
    setModalError(null);

    try {
      const endpoint = editingReel
        ? `/api/admin/content/reels/${editingReel.id}`
        : `/api/admin/content/reels`;
      const method = editingReel ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reel_url: url,
          display_order: formData.display_order,
          is_active: formData.is_active,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save reel.");

      const savedReel: InstagramReelItem = data.reel;

      if (editingReel) {
        setReels((prev) =>
          prev
            .map((r) => (r.id === savedReel.id ? savedReel : r))
            .sort((a, b) => a.display_order - b.display_order || a.id - b.id)
        );
        setDisplayOrders((prev) => ({ ...prev, [savedReel.id]: savedReel.display_order }));
      } else {
        setReels((prev) =>
          [...prev, savedReel].sort(
            (a, b) => a.display_order - b.display_order || a.id - b.id
          )
        );
        setDisplayOrders((prev) => ({ ...prev, [savedReel.id]: savedReel.display_order }));
      }

      setIsModalOpen(false);
      showFeedback("success", t.content.instagramReels.reelSavedSuccess);
    } catch (err: any) {
      setModalError(err.message || "Failed to save reel.");
    } finally {
      setIsSavingReel(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!reelToDelete) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/admin/content/reels/${reelToDelete.id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete reel.");

      setReels((prev) => prev.filter((r) => r.id !== reelToDelete.id));
      setDisplayOrders((prev) => {
        const next = { ...prev };
        delete next[reelToDelete.id];
        return next;
      });

      setReelToDelete(null);
      showFeedback("success", t.content.instagramReels.reelDeletedSuccess);
    } catch (err: any) {
      showFeedback("error", err.message || "Failed to delete reel.");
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
            {t.content.instagramReels.pageTitle}
          </h1>
          <p className="mt-1 text-sm text-[#351E28]/70">
            {t.content.instagramReels.pageSubtitle}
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
              <span>{isSavingOrder ? t.content.instagramReels.savingOrder : t.content.instagramReels.saveOrder}</span>
            </button>
          )}

          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#351E28] hover:bg-[#4a2b39] text-white text-xs font-medium tracking-wide transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>{t.content.instagramReels.addReel}</span>
          </button>
        </div>
      </div>

      {/* Reels Listing */}
      {reels.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#351E28]/10 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#FFFFF4] border border-[#B99558]/30 mx-auto flex items-center justify-center text-[#B99558] mb-4">
            <Video className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-serif text-[#351E28] font-medium">
            {t.content.instagramReels.emptyTitle}
          </h3>
          <p className="mt-1 text-xs text-[#351E28]/60 max-w-md mx-auto">
            {t.content.instagramReels.emptySubtitle}
          </p>
          <button
            onClick={handleOpenCreate}
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#351E28] text-white text-xs font-medium hover:bg-[#B99558] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t.content.instagramReels.addReel}</span>
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#351E28]/10 shadow-sm overflow-hidden">
          <div className="divide-y divide-[#351E28]/5">
            {reels.map((reel, index) => {
              const currentOrder = displayOrders[reel.id] ?? reel.display_order;
              return (
                <div
                  key={reel.id}
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FFFFF4]/60 transition-colors"
                >
                  {/* Left: Video Preview & URL */}
                  <div className="flex items-center gap-4">
                    <div className="relative w-20 sm:w-24 aspect-[9/14] rounded-lg overflow-hidden bg-neutral-900 border border-[#351E28]/10 flex-shrink-0 group">
                      <video
                        src={reel.reel_url}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
                        <div className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white">
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-[#351E28]">
                          Reel #{reel.id}
                        </span>
                        <span
                          className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full ${
                            reel.is_active
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-neutral-100 text-neutral-600 border border-neutral-200"
                          }`}
                        >
                          {reel.is_active
                            ? t.content.instagramReels.active
                            : t.content.instagramReels.inactive}
                        </span>
                      </div>
                      <a
                        href={reel.reel_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#B99558] hover:underline flex items-center gap-1 mt-1 truncate max-w-xs sm:max-w-md"
                      >
                        <span className="truncate">{reel.reel_url}</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </a>
                    </div>
                  </div>

                  {/* Right: Order, Active Toggle & Actions */}
                  <div className="flex items-center gap-3 self-end md:self-center">
                    {/* Move Up / Down */}
                    <div className="flex items-center border border-[#351E28]/10 rounded-lg overflow-hidden bg-white">
                      <button
                        type="button"
                        onClick={() => handleMove(index, "up")}
                        disabled={index === 0}
                        title={t.content.instagramReels.moveUp}
                        className="p-1.5 hover:bg-[#FFFFF4] text-[#351E28]/70 disabled:opacity-30 disabled:hover:bg-transparent"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(index, "down")}
                        disabled={index === reels.length - 1}
                        title={t.content.instagramReels.moveDown}
                        className="p-1.5 hover:bg-[#FFFFF4] text-[#351E28]/70 border-l border-[#351E28]/10 disabled:opacity-30 disabled:hover:bg-transparent"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Numeric Order Input */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-[#351E28]/60 font-medium">#</span>
                      <input
                        type="number"
                        min="1"
                        value={currentOrder}
                        onChange={(e) => handleOrderChange(reel.id, e.target.value)}
                        className="w-14 px-2 py-1 text-xs border border-[#351E28]/15 rounded-md text-center focus:outline-none focus:ring-1 focus:ring-[#B99558] bg-white"
                        title={t.content.instagramReels.displayOrder}
                      />
                    </div>

                    {/* Active Status Switch */}
                    <button
                      type="button"
                      onClick={() => handleToggleActive(reel)}
                      className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        reel.is_active ? "bg-emerald-600" : "bg-neutral-300"
                      }`}
                      title={reel.is_active ? t.content.instagramReels.active : t.content.instagramReels.inactive}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          reel.is_active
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
                      onClick={() => handleOpenEdit(reel)}
                      title={t.content.instagramReels.editReel}
                      className="p-2 rounded-lg text-[#351E28]/70 hover:text-[#B99558] hover:bg-[#FFFFF4] transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    {/* Delete button */}
                    <button
                      type="button"
                      onClick={() => setReelToDelete(reel)}
                      title={t.content.instagramReels.deleteReel}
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
            <div className="p-5 border-b border-[#351E28]/10 flex items-center justify-between bg-[#FFFFF4]">
              <h3 className="font-serif text-lg font-medium text-[#351E28]">
                {editingReel
                  ? t.content.instagramReels.editReel
                  : t.content.instagramReels.addReel}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 space-y-4">
              {modalError && (
                <div className="p-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              {/* Video URL input */}
              <div>
                <label className="block text-xs font-medium text-[#351E28] mb-1">
                  {t.content.instagramReels.urlLabel} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder={t.content.instagramReels.urlPlaceholder}
                  value={formData.reel_url}
                  onChange={(e) => setFormData((prev) => ({ ...prev, reel_url: e.target.value }))}
                  className="w-full px-3 py-2 text-xs border border-[#351E28]/15 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#B99558]"
                />
                <p className="text-[11px] text-[#351E28]/50 mt-1">
                  {t.content.instagramReels.urlHelp}
                </p>
              </div>

              {/* Optional Video File Upload */}
              <div className="p-3 bg-[#FFFFF4] rounded-xl border border-[#351E28]/10">
                <label className="block text-xs font-medium text-[#351E28] mb-1.5">
                  {t.content.instagramReels.uploadVideo}
                </label>
                <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-[#351E28]/15 hover:border-[#B99558] text-[#351E28] text-xs font-medium transition-colors">
                  <UploadCloud className="w-4 h-4 text-[#B99558]" />
                  <span>
                    {isUploadingVideo
                      ? t.content.instagramReels.uploading
                      : t.content.instagramReels.uploadVideo}
                  </span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    onChange={handleVideoFileChange}
                    disabled={isUploadingVideo}
                    className="hidden"
                  />
                </label>
                {formData.reel_url && (
                  <div className="mt-3 relative aspect-[9/14] w-28 mx-auto rounded-lg overflow-hidden bg-neutral-900 border border-[#351E28]/15">
                    <video
                      src={formData.reel_url}
                      controls
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Display Order & Active Toggle */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-[#351E28] mb-1">
                    {t.content.instagramReels.displayOrder}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.display_order}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        display_order: parseInt(e.target.value, 10) || 1,
                      }))
                    }
                    className="w-full px-3 py-2 text-xs border border-[#351E28]/15 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#B99558]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#351E28] mb-1">
                    {t.content.instagramReels.status}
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
                        ? t.content.instagramReels.active
                        : t.content.instagramReels.inactive}
                    </span>
                  </button>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-[#351E28]/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSavingReel}
                  className="px-4 py-2 text-xs font-medium text-[#351E28]/70 hover:text-[#351E28] rounded-lg transition-colors"
                >
                  {t.content.instagramReels.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isSavingReel || isUploadingVideo}
                  className="px-5 py-2 rounded-lg bg-[#351E28] hover:bg-[#B99558] text-white text-xs font-medium tracking-wide transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {isSavingReel && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {isSavingReel
                      ? t.content.instagramReels.savingReel
                      : t.content.instagramReels.saveReel}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {reelToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-red-200 shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-serif text-lg font-medium text-center text-[#351E28]">
              {t.content.instagramReels.deleteConfirmTitle}
            </h3>
            <p className="mt-2 text-xs text-center text-[#351E28]/70 leading-relaxed">
              {t.content.instagramReels.deleteConfirmDesc}
            </p>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setReelToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-medium text-[#351E28]/70 hover:text-[#351E28] rounded-lg border border-[#351E28]/15"
              >
                {t.content.instagramReels.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium tracking-wide transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isDeleting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{t.content.instagramReels.confirm}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
