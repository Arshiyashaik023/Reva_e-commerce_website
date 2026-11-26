"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Filter,
  ArrowUpDown,
  Mail,
  Clock,
  Eye,
  Trash2,
  CheckCircle2,
  RotateCcw,
  Archive,
  ChevronLeft,
  ChevronRight,
  X,
  AlertTriangle,
  RefreshCw,
  Send,
  MessageSquare,
} from "lucide-react";
import { useAdminLanguage } from "@/components/admin/AdminLanguageContext";
import type { ContactMessage, ContactMessageStatus } from "@/types/adminInquiries";

interface MessagesTableClientProps {
  initialMessages: ContactMessage[];
  initialPagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  initialCounts: {
    all: number;
    new: number;
    read: number;
    replied: number;
    archived: number;
  };
}

export default function MessagesTableClient({
  initialMessages,
  initialPagination,
  initialCounts,
}: MessagesTableClientProps) {
  const { t, isRtl } = useAdminLanguage();

  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [pagination, setPagination] = useState(initialPagination);
  const [counts, setCounts] = useState(initialCounts);
  const [isLoading, setIsLoading] = useState(false);

  // Filter & Search states
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Message Detail Modal
  const [activeMessage, setActiveMessage] = useState<ContactMessage | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Delete Modal
  const [messageToDelete, setMessageToDelete] = useState<ContactMessage | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast feedback
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const showFeedback = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  // Fetch messages from API
  const fetchMessages = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "10",
        search: search.trim(),
        status: statusFilter,
        sort: sortOrder,
      });

      const res = await fetch(`/api/admin/messages?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to load messages.");

      setMessages(data.messages);
      setPagination(data.pagination);
      setCounts(data.counts);
    } catch (err: any) {
      showFeedback("error", err.message || "Failed to fetch messages.");
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, search, statusFilter, sortOrder]);

  // Refetch when filters change
  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // Handle status update
  const handleUpdateStatus = async (messageId: number, nextStatus: ContactMessageStatus) => {
    setIsUpdatingStatus(true);
    try {
      const res = await fetch(`/api/admin/messages/${messageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update status.");

      const updated: ContactMessage = data.message;
      setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      if (activeMessage && activeMessage.id === updated.id) {
        setActiveMessage(updated);
      }

      showFeedback("success", t.messages.statusUpdatedSuccess || "Status updated.");
      // Refresh counts
      fetchMessages();
    } catch (err: any) {
      showFeedback("error", err.message || "Failed to update status.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Open modal and auto-mark 'new' as 'read'
  const handleOpenMessage = (msg: ContactMessage) => {
    setActiveMessage(msg);
    if (msg.status === "new") {
      handleUpdateStatus(msg.id, "read");
    }
  };

  // Handle message deletion
  const handleConfirmDelete = async () => {
    if (!messageToDelete) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/admin/messages/${messageToDelete.id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete message.");

      setMessages((prev) => prev.filter((m) => m.id !== messageToDelete.id));
      if (activeMessage && activeMessage.id === messageToDelete.id) {
        setActiveMessage(null);
      }
      setMessageToDelete(null);
      showFeedback("success", t.messages.messageDeletedSuccess || "Message deleted.");
      fetchMessages();
    } catch (err: any) {
      showFeedback("error", err.message || "Failed to delete message.");
    } finally {
      setIsDeleting(false);
    }
  };

  const statusBadge = (status: ContactMessageStatus) => {
    switch (status) {
      case "new":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide bg-blue-50 text-blue-700 border border-blue-200 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
            {t.messages.statusNew}
          </span>
        );
      case "read":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-neutral-100 text-neutral-600 border border-neutral-200">
            {t.messages.statusRead}
          </span>
        );
      case "replied":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            {t.messages.statusReplied}
          </span>
        );
      case "archived":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-neutral-100 text-neutral-400 border border-neutral-200">
            <Archive className="w-3 h-3 text-neutral-400" />
            {t.messages.statusArchived}
          </span>
        );
      default:
        return null;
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

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#351E28]/10 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif text-[#351E28] tracking-wide">
            {t.messages.pageTitle}
          </h1>
          <p className="mt-1 text-sm text-[#351E28]/70">
            {t.messages.pageSubtitle}
          </p>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#351E28]/5">
        {[
          { key: "all", label: t.messages.filterStatusAll, count: counts.all },
          { key: "new", label: t.messages.statusNew, count: counts.new },
          { key: "read", label: t.messages.statusRead, count: counts.read },
          { key: "replied", label: t.messages.statusReplied, count: counts.replied },
          { key: "archived", label: t.messages.statusArchived, count: counts.archived },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              setStatusFilter(tab.key);
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              statusFilter === tab.key
                ? "bg-[#351E28] text-white shadow-sm"
                : "bg-white text-[#351E28]/70 hover:bg-[#FFFFF4] border border-[#351E28]/10"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                statusFilter === tab.key
                  ? "bg-white/20 text-white"
                  : "bg-neutral-100 text-[#351E28]/60"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search & Sort Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 rounded-xl border border-[#351E28]/10 shadow-sm">
        {/* Search Input */}
        <div className="sm:col-span-8 relative">
          <Search className={`w-4 h-4 text-neutral-400 absolute top-1/2 -translate-y-1/2 ${isRtl ? "right-3" : "left-3"}`} />
          <input
            type="text"
            placeholder={t.messages.searchPlaceholder}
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
            <option value="newest">{t.messages.sortNewest}</option>
            <option value="oldest">{t.messages.sortOldest}</option>
          </select>
        </div>
      </div>

      {/* Messages Table */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-[#351E28]/10 p-12 text-center shadow-sm">
          <RefreshCw className="w-6 h-6 animate-spin text-[#B99558] mx-auto mb-2" />
          <p className="text-xs text-[#351E28]/60">{t.messages.loading}</p>
        </div>
      ) : messages.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#351E28]/10 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#FFFFF4] border border-[#B99558]/30 mx-auto flex items-center justify-center text-[#B99558] mb-4">
            <Mail className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-serif text-[#351E28] font-medium">
            {t.messages.emptyTitle}
          </h3>
          <p className="mt-1 text-xs text-[#351E28]/60 max-w-md mx-auto">
            {t.messages.emptySubtitle}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#351E28]/10 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#351E28]">
              <thead className="bg-[#FFFFF4] text-[#351E28]/70 border-b border-[#351E28]/10 font-medium">
                <tr>
                  <th className="py-3 px-4">{t.messages.status}</th>
                  <th className="py-3 px-4">{t.messages.name}</th>
                  <th className="py-3 px-4">{t.messages.subject}</th>
                  <th className="py-3 px-4">{t.messages.receivedDate}</th>
                  <th className="py-3 px-4 text-right">{t.messages.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#351E28]/5">
                {messages.map((msg) => (
                  <tr
                    key={msg.id}
                    className={`hover:bg-[#FFFFF4]/60 transition-colors cursor-pointer ${
                      msg.status === "new" ? "bg-blue-50/20 font-medium" : ""
                    }`}
                    onClick={() => handleOpenMessage(msg)}
                  >
                    <td className="py-3.5 px-4">{statusBadge(msg.status)}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#351E28]">{msg.name}</div>
                      <div className="text-[11px] text-neutral-400">{msg.email}</div>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs sm:max-w-md">
                      <div className="text-xs text-[#351E28] truncate">{msg.subject}</div>
                      <div className="text-[11px] text-neutral-400 truncate mt-0.5">
                        {msg.message}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-neutral-500">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-neutral-400" />
                        <span>{new Date(msg.created_at).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenMessage(msg)}
                          className="p-1.5 rounded-lg text-[#351E28]/70 hover:text-[#B99558] hover:bg-[#FFFFF4] transition-colors"
                          title={t.messages.viewMessage}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setMessageToDelete(msg)}
                          className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                          title={t.messages.deleteMessage}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {pagination.totalPages > 1 && (
            <div className="p-4 border-t border-[#351E28]/10 flex items-center justify-between bg-[#FFFFF4]/30 text-xs text-[#351E28]/70">
              <div>
                {t.messages.paginationShowing} <strong>{(pagination.page - 1) * pagination.limit + 1}</strong> -{" "}
                <strong>{Math.min(pagination.page * pagination.limit, pagination.total)}</strong> {t.messages.paginationOf}{" "}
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

      {/* Message Detail Modal */}
      {activeMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-[#351E28]/15 shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-5 border-b border-[#351E28]/10 flex items-center justify-between bg-[#FFFFF4]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#351E28]/10 flex items-center justify-center text-[#351E28]">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-base font-medium text-[#351E28]">
                    {activeMessage.subject}
                  </h3>
                  <p className="text-[11px] text-[#351E28]/60 mt-0.5">
                    {new Date(activeMessage.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {statusBadge(activeMessage.status)}
                <button
                  onClick={() => setActiveMessage(null)}
                  className="text-neutral-400 hover:text-neutral-700 p-1 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-5">
              {/* Sender Details Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FFFFF4]/60 p-4 rounded-xl border border-[#351E28]/10 text-xs">
                <div>
                  <span className="text-neutral-400 block mb-0.5">{t.messages.senderName}:</span>
                  <span className="font-medium text-[#351E28] text-sm">{activeMessage.name}</span>
                </div>
                <div>
                  <span className="text-neutral-400 block mb-0.5">{t.messages.senderEmail}:</span>
                  <a
                    href={`mailto:${activeMessage.email}?subject=Re: ${encodeURIComponent(activeMessage.subject)}`}
                    className="text-[#B99558] hover:underline font-medium text-sm flex items-center gap-1"
                  >
                    <span>{activeMessage.email}</span>
                    <Send className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Message Body */}
              <div>
                <span className="text-xs font-medium text-[#351E28] block mb-2">
                  {t.messages.messageContent}:
                </span>
                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs leading-relaxed text-[#351E28] whitespace-pre-wrap font-sans max-h-72 overflow-y-auto">
                  {activeMessage.message}
                </div>
              </div>

              {/* Status Action Buttons */}
              <div className="pt-4 border-t border-[#351E28]/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#351E28]/70">{t.messages.markAs}:</span>
                  <button
                    type="button"
                    disabled={isUpdatingStatus || activeMessage.status === "read"}
                    onClick={() => handleUpdateStatus(activeMessage.id, "read")}
                    className="px-2.5 py-1.5 rounded-lg border border-[#351E28]/15 bg-white hover:bg-[#FFFFF4] text-xs font-medium text-[#351E28] disabled:opacity-40"
                  >
                    {t.messages.statusRead}
                  </button>
                  <button
                    type="button"
                    disabled={isUpdatingStatus || activeMessage.status === "replied"}
                    onClick={() => handleUpdateStatus(activeMessage.id, "replied")}
                    className="px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-xs font-medium text-emerald-800 disabled:opacity-40"
                  >
                    {t.messages.statusReplied}
                  </button>
                  <button
                    type="button"
                    disabled={isUpdatingStatus || activeMessage.status === "archived"}
                    onClick={() => handleUpdateStatus(activeMessage.id, "archived")}
                    className="px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-neutral-100 hover:bg-neutral-200 text-xs font-medium text-neutral-700 disabled:opacity-40"
                  >
                    {t.messages.statusArchived}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMessageToDelete(activeMessage)}
                    className="px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 text-xs font-medium border border-red-200"
                  >
                    {t.messages.deleteMessage}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveMessage(null)}
                    className="px-4 py-1.5 rounded-lg bg-[#351E28] text-white text-xs font-medium hover:bg-[#4a2b39]"
                  >
                    {t.messages.close}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {messageToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-red-200 shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-serif text-lg font-medium text-center text-[#351E28]">
              {t.messages.deleteConfirmTitle}
            </h3>
            <p className="mt-2 text-xs text-center text-[#351E28]/70 leading-relaxed">
              {t.messages.deleteConfirmDesc}
            </p>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setMessageToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-medium text-[#351E28]/70 hover:text-[#351E28] rounded-lg border border-[#351E28]/15"
              >
                {t.messages.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium tracking-wide transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isDeleting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{t.messages.confirm}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
