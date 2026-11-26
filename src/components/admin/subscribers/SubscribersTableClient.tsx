"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  ArrowUpDown,
  Mail,
  Calendar,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  X,
  RefreshCw,
  Send,
  Users,
} from "lucide-react";
import { useAdminLanguage } from "@/components/admin/AdminLanguageContext";
import type { NewsletterSubscriber } from "@/types/adminInquiries";

interface SubscribersTableClientProps {
  initialSubscribers: NewsletterSubscriber[];
  initialPagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export default function SubscribersTableClient({
  initialSubscribers,
  initialPagination,
}: SubscribersTableClientProps) {
  const { t, isRtl } = useAdminLanguage();

  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>(initialSubscribers);
  const [pagination, setPagination] = useState(initialPagination);
  const [isLoading, setIsLoading] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Delete modal state
  const [subscriberToDelete, setSubscriberToDelete] = useState<NewsletterSubscriber | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast feedback
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const showFeedback = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchSubscribers = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "10",
        search: search.trim(),
        sort: sortOrder,
      });

      const res = await fetch(`/api/admin/subscribers?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to load subscribers.");

      setSubscribers(data.subscribers);
      setPagination(data.pagination);
    } catch (err: any) {
      showFeedback("error", err.message || "Failed to fetch subscribers.");
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, search, sortOrder]);

  useEffect(() => {
    fetchSubscribers();
  }, [fetchSubscribers]);

  const handleConfirmDelete = async () => {
    if (!subscriberToDelete) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/admin/subscribers/${subscriberToDelete.id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete subscriber.");

      setSubscribers((prev) => prev.filter((s) => s.id !== subscriberToDelete.id));
      setSubscriberToDelete(null);
      showFeedback("success", t.newsletter.subscriberRemovedSuccess || "Subscriber removed.");
      fetchSubscribers();
    } catch (err: any) {
      showFeedback("error", err.message || "Failed to remove subscriber.");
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
            {t.newsletter.pageTitle}
          </h1>
          <p className="mt-1 text-sm text-[#351E28]/70">
            {t.newsletter.pageSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 bg-white rounded-xl border border-[#351E28]/10 shadow-sm self-start sm:self-auto">
          <Users className="w-4 h-4 text-[#B99558]" />
          <span className="text-xs text-[#351E28]/70">{t.newsletter.totalSubscribers}:</span>
          <strong className="text-xs text-[#351E28] font-bold">{pagination.total}</strong>
        </div>
      </div>

      {/* Search & Sort Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 rounded-xl border border-[#351E28]/10 shadow-sm">
        {/* Search Input */}
        <div className="sm:col-span-8 relative">
          <Search className={`w-4 h-4 text-neutral-400 absolute top-1/2 -translate-y-1/2 ${isRtl ? "right-3" : "left-3"}`} />
          <input
            type="text"
            placeholder={t.newsletter.searchPlaceholder}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className={`w-full py-2 text-xs bg-[#FFFFF4]/40 border border-[#351E28]/15 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#B99558] ${
              isRtl ? "pr-9 pl-3" : "pl-9 pr-3"
            }`}
          />
        </div>

        {/* Sort Select */}
        <div className="sm:col-span-4 flex items-center justify-end gap-2">
          <ArrowUpDown className="w-3.5 h-3.5 text-neutral-400" />
          <select
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value as "newest" | "oldest");
              setCurrentPage(1);
            }}
            className="w-full sm:w-auto px-3 py-2 text-xs bg-white border border-[#351E28]/15 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#B99558] text-[#351E28]"
          >
            <option value="newest">{t.newsletter.sortNewest}</option>
            <option value="oldest">{t.newsletter.sortOldest}</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-[#351E28]/10 p-12 text-center shadow-sm">
          <RefreshCw className="w-6 h-6 animate-spin text-[#B99558] mx-auto mb-2" />
          <p className="text-xs text-[#351E28]/60">{t.newsletter.loading}</p>
        </div>
      ) : subscribers.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#351E28]/10 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#FFFFF4] border border-[#B99558]/30 mx-auto flex items-center justify-center text-[#B99558] mb-4">
            <Send className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-serif text-[#351E28] font-medium">
            {t.newsletter.emptyTitle}
          </h3>
          <p className="mt-1 text-xs text-[#351E28]/60 max-w-md mx-auto">
            {t.newsletter.emptySubtitle}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#351E28]/10 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#351E28]">
              <thead className="bg-[#FFFFF4] text-[#351E28]/70 border-b border-[#351E28]/10 font-medium">
                <tr>
                  <th className="py-3 px-4">{t.newsletter.email}</th>
                  <th className="py-3 px-4">{t.newsletter.subscribedDate}</th>
                  <th className="py-3 px-4 text-right">{t.newsletter.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#351E28]/5">
                {subscribers.map((sub) => (
                  <tr key={sub.id} className="hover:bg-[#FFFFF4]/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#351E28]/10 flex items-center justify-center text-[#351E28] flex-shrink-0">
                          <Mail className="w-3.5 h-3.5" />
                        </div>
                        <a
                          href={`mailto:${sub.email}`}
                          className="font-medium text-[#351E28] hover:text-[#B99558] transition-colors"
                        >
                          {sub.email}
                        </a>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-neutral-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 text-neutral-400" />
                        <span>{new Date(sub.created_at).toLocaleDateString()}</span>
                        <span className="text-[10px] text-neutral-400">
                          {new Date(sub.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSubscriberToDelete(sub)}
                        className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                        title={t.newsletter.removeSubscriber}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="p-4 border-t border-[#351E28]/10 flex items-center justify-between bg-[#FFFFF4]/30 text-xs text-[#351E28]/70">
              <div>
                {t.newsletter.paginationShowing} <strong>{(pagination.page - 1) * pagination.limit + 1}</strong> -{" "}
                <strong>{Math.min(pagination.page * pagination.limit, pagination.total)}</strong> {t.newsletter.paginationOf}{" "}
                <strong>{pagination.total}</strong>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={pagination.page <= 1}
                  className="px-2.5 py-1.5 rounded border border-[#351E28]/15 bg-white disabled:opacity-30 hover:bg-[#FFFFF4]"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span>
                  {pagination.page} / {pagination.totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={pagination.page >= pagination.totalPages}
                  className="px-2.5 py-1.5 rounded border border-[#351E28]/15 bg-white disabled:opacity-30 hover:bg-[#FFFFF4]"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {subscriberToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-red-200 shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-serif text-lg font-medium text-center text-[#351E28]">
              {t.newsletter.removeConfirmTitle}
            </h3>
            <p className="mt-2 text-xs text-center text-[#351E28]/70 leading-relaxed">
              {t.newsletter.removeConfirmDesc}
            </p>
            <div className="mt-3 p-2.5 bg-neutral-50 rounded-lg text-center text-xs font-mono text-[#351E28]">
              {subscriberToDelete.email}
            </div>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setSubscriberToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-medium text-[#351E28]/70 hover:text-[#351E28] rounded-lg border border-[#351E28]/15"
              >
                {t.newsletter.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium tracking-wide transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isDeleting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{t.newsletter.confirm}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
