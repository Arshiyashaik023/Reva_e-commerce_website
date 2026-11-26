"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  ExternalLink,
  Power,
  RotateCcw,
  Tag,
  Boxes,
  AlertTriangle,
  RefreshCw,
  Save,
  CheckCircle2,
  Info,
} from "lucide-react";
import type { AdminCategoryListItem } from "@/types/adminCategories";
import { useAdminLanguage } from "@/components/admin/AdminLanguageContext";
import CategoryStatusBadge from "./CategoryStatusBadge";

interface CategoriesTableClientProps {
  initialCategories: AdminCategoryListItem[];
}

const ITEMS_PER_PAGE = 10;

export default function CategoriesTableClient({
  initialCategories,
}: CategoriesTableClientProps) {
  const router = useRouter();
  const { t, isRtl, language } = useAdminLanguage();

  const [categories, setCategories] = useState<AdminCategoryListItem[]>(initialCategories);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("display_order");
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Quick reorder state: tracking modified display orders { [id]: order }
  const [displayOrders, setDisplayOrders] = useState<Record<number, number>>(() => {
    const map: Record<number, number> = {};
    initialCategories.forEach((c) => {
      map[c.id] = c.display_order;
    });
    return map;
  });
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [orderFeedback, setOrderFeedback] = useState<string | null>(null);

  // Modal confirmation states
  const [targetCategory, setTargetCategory] = useState<AdminCategoryListItem | null>(null);
  const [modalAction, setModalAction] = useState<"activate" | "deactivate" | "delete" | "blocked_delete" | null>(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Check if any display order has changed
  const hasOrderChanges = useMemo(() => {
    return categories.some((c) => displayOrders[c.id] !== c.display_order);
  }, [categories, displayOrders]);

  const handleOrderChange = (id: number, val: string) => {
    const num = parseInt(val, 10);
    if (!isNaN(num)) {
      setDisplayOrders((prev) => ({ ...prev, [id]: num }));
    }
  };

  const handleSaveOrders = async () => {
    setIsSavingOrder(true);
    setOrderFeedback(null);
    try {
      const items = Object.entries(displayOrders).map(([idStr, order]) => ({
        id: parseInt(idStr, 10),
        display_order: order,
      }));

      const res = await fetch("/api/admin/categories/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t.categories.orderSaveError);
      }

      // Update local categories state
      setCategories((prev) =>
        prev.map((c) => ({
          ...c,
          display_order: displayOrders[c.id] ?? c.display_order,
        }))
      );
      setOrderFeedback(t.categories.orderSavedSuccess);
      setTimeout(() => setOrderFeedback(null), 3500);
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t.categories.orderSaveError;
      setOrderFeedback(msg);
    } finally {
      setIsSavingOrder(false);
    }
  };

  // Filter & Sort
  const filteredCategories = useMemo(() => {
    return categories
      .filter((c) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchEn = c.name_en?.toLowerCase().includes(q);
          const matchAr = c.name_ar?.toLowerCase().includes(q);
          const matchTr = c.name_tr?.toLowerCase().includes(q);
          const matchSlug = c.slug?.toLowerCase().includes(q);
          if (!matchEn && !matchAr && !matchTr && !matchSlug) return false;
        }

        // Status filter
        if (statusFilter === "active" && !c.is_active) return false;
        if (statusFilter === "inactive" && c.is_active) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "display_order") {
          return (Number(a.display_order) || 0) - (Number(b.display_order) || 0);
        }
        if (sortBy === "display_order_desc") {
          return (Number(b.display_order) || 0) - (Number(a.display_order) || 0);
        }
        if (sortBy === "name_asc") {
          return a.name_en.localeCompare(b.name_en);
        }
        if (sortBy === "name_desc") {
          return b.name_en.localeCompare(a.name_en);
        }
        if (sortBy === "newest") {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return (Number(a.display_order) || 0) - (Number(b.display_order) || 0);
      });
  }, [categories, searchQuery, statusFilter, sortBy]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredCategories.length / ITEMS_PER_PAGE) || 1;
  const currentCategories = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredCategories.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredCategories, currentPage]);

  const startRecord =
    filteredCategories.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endRecord = Math.min(currentPage * ITEMS_PER_PAGE, filteredCategories.length);

  // Action Handlers
  const requestToggleStatus = (category: AdminCategoryListItem) => {
    setTargetCategory(category);
    setActionError(null);
    setModalAction(category.is_active ? "deactivate" : "activate");
  };

  const requestDelete = (category: AdminCategoryListItem) => {
    setTargetCategory(category);
    setActionError(null);
    if (category.product_count > 0) {
      setModalAction("blocked_delete");
    } else {
      setModalAction("delete");
    }
  };

  const executeModalAction = async () => {
    if (!targetCategory || !modalAction || modalAction === "blocked_delete") return;

    setIsProcessingAction(true);
    setActionError(null);

    try {
      if (modalAction === "activate" || modalAction === "deactivate") {
        const nextActive = modalAction === "activate";
        const res = await fetch(`/api/admin/categories/${targetCategory.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_active: nextActive }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to update category status.");
        }

        setCategories((prev) =>
          prev.map((c) =>
            c.id === targetCategory.id ? { ...c, is_active: nextActive } : c
          )
        );
        setModalAction(null);
        setTargetCategory(null);
        router.refresh();
      } else if (modalAction === "delete") {
        const res = await fetch(`/api/admin/categories/${targetCategory.id}`, {
          method: "DELETE",
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to delete category.");
        }

        setCategories((prev) => prev.filter((c) => c.id !== targetCategory.id));
        setModalAction(null);
        setTargetCategory(null);
        router.refresh();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An unexpected error occurred.";
      setActionError(msg);
    } finally {
      setIsProcessingAction(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls: Search, Status, Sort & Save Reorder */}
      <div className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
          {/* Search Input */}
          <div className="lg:col-span-5 relative">
            <Search
              className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-[#351E28]/40 pointer-events-none ${
                isRtl ? "right-3.5" : "left-3.5"
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={t.categories.searchPlaceholder}
              className={`w-full py-2.5 bg-white border border-[#351E28]/15 rounded-lg text-sm text-[#351E28] placeholder-[#351E28]/40 focus:outline-none focus:border-[#B99558] focus:ring-1 focus:ring-[#B99558] transition-all ${
                isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
                className={`absolute top-1/2 -translate-y-1/2 text-xs text-[#351E28]/40 hover:text-[#351E28] ${
                  isRtl ? "left-3" : "right-3"
                }`}
              >
                ✕
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="lg:col-span-3.5 relative">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full py-2.5 px-3 bg-white border border-[#351E28]/15 rounded-lg text-sm text-[#351E28] focus:outline-none focus:border-[#B99558] focus:ring-1 focus:ring-[#B99558] appearance-none cursor-pointer"
            >
              <option value="all">{t.categories.filterStatusAll}</option>
              <option value="active">{t.categories.filterStatusActive}</option>
              <option value="inactive">{t.categories.filterStatusInactive}</option>
            </select>
            <Filter
              className={`absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#351E28]/40 pointer-events-none ${
                isRtl ? "left-3" : "right-3"
              }`}
            />
          </div>

          {/* Sort By Dropdown */}
          <div className="lg:col-span-3.5 relative">
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full py-2.5 px-3 bg-white border border-[#351E28]/15 rounded-lg text-sm text-[#351E28] focus:outline-none focus:border-[#B99558] focus:ring-1 focus:ring-[#B99558] appearance-none cursor-pointer"
            >
              <option value="display_order">{t.categories.sortDisplayOrder}</option>
              <option value="display_order_desc">{t.categories.sortDisplayOrderDesc}</option>
              <option value="name_asc">{t.categories.sortNameAsc}</option>
              <option value="name_desc">{t.categories.sortNameDesc}</option>
              <option value="newest">{t.categories.sortNewest}</option>
            </select>
            <ArrowUpDown
              className={`absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#351E28]/40 pointer-events-none ${
                isRtl ? "left-3" : "right-3"
              }`}
            />
          </div>
        </div>

        {/* Quick Reorder Save Notification Bar */}
        {(hasOrderChanges || orderFeedback) && (
          <div className="pt-2 border-t border-[#351E28]/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              {orderFeedback ? (
                <span className="flex items-center gap-1.5 text-emerald-800 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  {orderFeedback}
                </span>
              ) : (
                <span className="text-[#351E28]/70">
                  {isRtl
                    ? "تم تعديل قيم ترتيب العرض في الجدول. اضغط لحفظ الترتيب الجديد:"
                    : "Display order values have been modified. Save the new order:"}
                </span>
              )}
            </div>

            {hasOrderChanges && (
              <button
                type="button"
                disabled={isSavingOrder}
                onClick={handleSaveOrders}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#B99558] text-[#351E28] rounded-lg text-xs font-semibold hover:bg-[#B99558]/90 transition-all shadow-xs shrink-0"
              >
                {isSavingOrder ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>
                  {isSavingOrder
                    ? t.categories.savingOrder
                    : t.categories.saveOrder}
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Categories Table */}
      {filteredCategories.length === 0 ? (
        <div className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 p-12 text-center shadow-sm">
          <Tag className="w-10 h-10 text-[#351E28]/25 mx-auto mb-3" />
          <h3 className="font-serif text-lg text-[#351E28]">
            {searchQuery || statusFilter !== "all"
              ? t.categories.noResultsTitle
              : t.categories.emptyTitle}
          </h3>
          <p className="text-xs text-[#351E28]/60 mt-1 max-w-sm mx-auto">
            {searchQuery || statusFilter !== "all"
              ? t.categories.noResultsSubtitle
              : t.categories.emptySubtitle}
          </p>

          {(searchQuery || statusFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
                setCurrentPage(1);
              }}
              className="mt-4 px-4 py-2 border border-[#351E28]/20 rounded-lg text-xs font-medium text-[#351E28] hover:bg-[#351E28]/5 transition-colors"
            >
              {t.categories.clearFilters}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden md:block bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="border-b border-[#351E28]/10 bg-[#351E28]/[0.02] text-[11px] font-semibold text-[#351E28]/60 uppercase tracking-wider">
                    <th className="py-3.5 px-4 text-start">{t.categories.categoryName}</th>
                    <th className="py-3.5 px-4 text-start">{t.categories.slug}</th>
                    <th className="py-3.5 px-4 text-center w-28">{t.categories.displayOrder}</th>
                    <th className="py-3.5 px-4 text-center">{t.categories.productCount}</th>
                    <th className="py-3.5 px-4 text-start">{t.categories.status}</th>
                    <th className="py-3.5 px-4 text-end">{t.categories.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#351E28]/5 text-sm">
                  {currentCategories.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-[#351E28]/[0.015] transition-colors group"
                    >
                      {/* Category Name & Multilingual info */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-[#351E28]/5 border border-[#351E28]/10 overflow-hidden shrink-0 flex items-center justify-center">
                            {c.image_url ? (
                              <img
                                src={c.image_url}
                                alt={c.name_en}
                                className="w-full h-full object-cover"
                                loading="lazy"
                                onError={(e) => {
                                  (e.currentTarget as HTMLElement).style.display = "none";
                                }}
                              />
                            ) : (
                              <Tag className="w-4 h-4 text-[#351E28]/25" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/admin/categories/${c.id}`}
                              className="font-medium text-xs text-[#351E28] hover:text-[#B99558] hover:underline transition-colors block truncate max-w-[200px]"
                            >
                              {c.name_en}
                            </Link>
                            {language === "ar" && c.name_ar && (
                              <span className="text-[11px] text-[#351E28]/60 block truncate max-w-[200px]">
                                {c.name_ar}
                              </span>
                            )}
                            {c.name_tr && (
                              <span className="text-[10px] text-[#351E28]/40 block truncate max-w-[200px]">
                                TR: {c.name_tr}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Slug with Storefront Link */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1.5">
                          <code className="text-xs font-mono text-[#351E28]/70 bg-[#351E28]/5 px-2 py-0.5 rounded border border-[#351E28]/10">
                            /{c.slug}
                          </code>
                          <a
                            href={`/category/${c.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            title={t.categories.viewCategoryStorefront}
                            className="p-1 text-[#351E28]/35 hover:text-[#B99558] hover:bg-[#B99558]/10 rounded transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>

                      {/* Quick Display Order Input */}
                      <td className="py-4 px-4 text-center">
                        <input
                          type="number"
                          value={displayOrders[c.id] ?? c.display_order}
                          onChange={(e) => handleOrderChange(c.id, e.target.value)}
                          className="w-16 py-1 px-2 text-center font-mono text-xs border border-[#351E28]/20 rounded-md bg-white text-[#351E28] focus:outline-none focus:border-[#B99558]"
                        />
                      </td>

                      {/* Assigned Products Count */}
                      <td className="py-4 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                            c.product_count > 0
                              ? "bg-[#351E28]/5 text-[#351E28] border-[#351E28]/15"
                              : "bg-stone-50 text-stone-400 border-stone-200"
                          }`}
                        >
                          <Boxes className="w-3 h-3 text-[#B99558]" />
                          <span>{c.product_count}</span>
                        </span>
                      </td>

                      {/* Status Badge */}
                      <td className="py-4 px-4">
                        <CategoryStatusBadge isActive={c.is_active} size="sm" />
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-end">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Edit */}
                          <Link
                            href={`/admin/categories/${c.id}`}
                            className="p-1.5 rounded-lg border border-[#351E28]/10 bg-white text-[#351E28]/70 hover:text-[#B99558] hover:border-[#B99558]/30 hover:bg-[#B99558]/5 transition-all shadow-2xs"
                            title={t.categories.edit}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Link>

                          {/* Toggle Active / Deactivate */}
                          <button
                            type="button"
                            onClick={() => requestToggleStatus(c)}
                            className={`p-1.5 rounded-lg border bg-white transition-all shadow-2xs ${
                              c.is_active
                                ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                                : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                            }`}
                            title={
                              c.is_active
                                ? t.categories.deactivate
                                : t.categories.activate
                            }
                          >
                            <Power className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => requestDelete(c)}
                            className="p-1.5 rounded-lg border border-[#351E28]/10 bg-white text-rose-700 hover:bg-rose-50 hover:border-rose-200 transition-all shadow-2xs"
                            title={t.categories.delete}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3.5">
            {currentCategories.map((c) => (
              <div
                key={c.id}
                className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 p-4 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-lg bg-[#351E28]/5 border border-[#351E28]/10 overflow-hidden shrink-0 flex items-center justify-center">
                      {c.image_url ? (
                        <img
                          src={c.image_url}
                          alt={c.name_en}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={(e) => {
                            (e.currentTarget as HTMLElement).style.display = "none";
                          }}
                        />
                      ) : (
                        <Tag className="w-4 h-4 text-[#351E28]/25" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/admin/categories/${c.id}`}
                        className="font-medium text-sm text-[#351E28] hover:text-[#B99558] block truncate"
                      >
                        {c.name_en}
                      </Link>
                      {language === "ar" && c.name_ar && (
                        <span className="text-xs text-[#351E28]/60 block truncate">
                          {c.name_ar}
                        </span>
                      )}
                      <div className="flex items-center gap-1.5 mt-1">
                        <code className="text-[11px] font-mono text-[#351E28]/65 bg-[#351E28]/5 px-1.5 py-0.2 rounded">
                          /{c.slug}
                        </code>
                        <a
                          href={`/category/${c.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#351E28]/40 hover:text-[#B99558]"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>

                  <CategoryStatusBadge isActive={c.is_active} size="sm" />
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-[#351E28]/10">
                  <div className="flex items-center gap-3">
                    <span className="text-[#351E28]/60">
                      {t.categories.displayOrder}:{" "}
                      <input
                        type="number"
                        value={displayOrders[c.id] ?? c.display_order}
                        onChange={(e) => handleOrderChange(c.id, e.target.value)}
                        className="w-12 py-0.5 px-1 text-center font-mono text-xs border border-[#351E28]/20 rounded bg-white text-[#351E28]"
                      />
                    </span>

                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-[#351E28]/5 text-[#351E28]">
                      <Boxes className="w-3 h-3 text-[#B99558]" />
                      <span>{c.product_count}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/admin/categories/${c.id}`}
                      className="p-1.5 rounded-lg border border-[#351E28]/10 bg-white text-[#351E28]/70"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => requestToggleStatus(c)}
                      className={`p-1.5 rounded-lg border bg-white ${
                        c.is_active
                          ? "border-amber-200 text-amber-700"
                          : "border-emerald-200 text-emerald-700"
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => requestDelete(c)}
                      className="p-1.5 rounded-lg border border-[#351E28]/10 bg-white text-rose-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 p-3.5 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#351E28]/60 shadow-2xs">
              <div>
                {t.categories.paginationShowing}{" "}
                <span className="font-semibold text-[#351E28]">
                  {startRecord}-{endRecord}
                </span>{" "}
                {t.categories.paginationOf}{" "}
                <span className="font-semibold text-[#351E28]">
                  {filteredCategories.length}
                </span>{" "}
                {t.categories.paginationCategories}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#351E28]/15 bg-white text-[#351E28] hover:border-[#B99558] disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>{t.categories.previous}</span>
                </button>

                <span className="font-mono text-xs px-2 text-[#351E28]">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#351E28]/15 bg-white text-[#351E28] hover:border-[#B99558] disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <span>{t.categories.next}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modals */}
      {modalAction && targetCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#351E28]/40 backdrop-blur-xs">
          <div
            className="w-full max-w-md bg-[#FFFFF4] rounded-2xl border border-[#351E28]/15 shadow-2xl p-6 space-y-4"
            dir={isRtl ? "rtl" : "ltr"}
          >
            {/* Modal Header Icon & Title */}
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  modalAction === "delete" || modalAction === "blocked_delete"
                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : modalAction === "deactivate"
                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                {modalAction === "blocked_delete" ? (
                  <AlertTriangle className="w-5 h-5 text-rose-600" />
                ) : modalAction === "delete" ? (
                  <Trash2 className="w-5 h-5" />
                ) : (
                  <Power className="w-5 h-5" />
                )}
              </div>

              <div>
                <h3 className="font-serif text-base font-semibold text-[#351E28]">
                  {modalAction === "blocked_delete"
                    ? t.categories.deleteBlockedHasProductsTitle
                    : modalAction === "delete"
                    ? t.categories.deleteConfirmTitle
                    : modalAction === "deactivate"
                    ? t.categories.deactivateConfirmTitle
                    : t.categories.activateConfirmTitle}
                </h3>
                <span className="font-mono text-xs text-[#351E28]/60">
                  {targetCategory.name_en}
                </span>
              </div>
            </div>

            {/* Modal Description */}
            <p className="text-xs text-[#351E28]/70 leading-relaxed">
              {modalAction === "blocked_delete"
                ? `${t.categories.deleteBlockedHasProductsDesc} (${targetCategory.product_count} products assigned)`
                : modalAction === "delete"
                ? t.categories.deleteConfirmDesc
                : modalAction === "deactivate"
                ? t.categories.deactivateConfirmDesc
                : t.categories.activateConfirmDesc}
            </p>

            {actionError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
                {actionError}
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2">
              {modalAction === "blocked_delete" ? (
                <button
                  type="button"
                  onClick={() => {
                    setModalAction(null);
                    setTargetCategory(null);
                  }}
                  className="px-4 py-2 bg-[#351E28] text-[#FFFFF4] rounded-lg text-xs font-medium hover:bg-[#351E28]/90 transition-colors"
                >
                  {t.categories.understood}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={isProcessingAction}
                    onClick={() => {
                      setModalAction(null);
                      setTargetCategory(null);
                    }}
                    className="px-4 py-2 border border-[#351E28]/20 rounded-lg text-xs font-medium text-[#351E28] hover:bg-[#351E28]/5 transition-colors disabled:opacity-50"
                  >
                    {t.categories.cancel}
                  </button>

                  <button
                    type="button"
                    disabled={isProcessingAction}
                    onClick={executeModalAction}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-colors shadow-xs disabled:opacity-50 ${
                      modalAction === "delete"
                        ? "bg-rose-700 text-white hover:bg-rose-800"
                        : modalAction === "deactivate"
                        ? "bg-amber-700 text-white hover:bg-amber-800"
                        : "bg-emerald-700 text-white hover:bg-emerald-800"
                    }`}
                  >
                    {isProcessingAction && (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    )}
                    <span>{t.categories.confirm}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
