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
  Archive,
  RotateCcw,
  ShoppingBag,
  ExternalLink,
  Trash2,
  AlertTriangle,
  RefreshCw,
  Tag,
  Boxes,
} from "lucide-react";
import type {
  AdminCategoryOption,
  AdminProductListItem,
} from "@/types/adminProducts";
import { useAdminLanguage } from "@/components/admin/AdminLanguageContext";
import ProductStatusBadge from "./ProductStatusBadge";
import { calculateProductDiscount } from "@/lib/discountUtils";

interface ProductsTableClientProps {
  initialProducts: AdminProductListItem[];
  categories: AdminCategoryOption[];
}

const ITEMS_PER_PAGE = 10;

export default function ProductsTableClient({
  initialProducts,
  categories,
}: ProductsTableClientProps) {
  const router = useRouter();
  const { t, isRtl, language } = useAdminLanguage();

  const [products, setProducts] = useState<AdminProductListItem[]>(initialProducts);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Modal confirmation states
  const [targetProduct, setTargetProduct] = useState<AdminProductListItem | null>(null);
  const [modalAction, setModalAction] = useState<"archive" | "unarchive" | "delete" | null>(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(d);
    } catch {
      return dateStr;
    }
  };

  const formatCurrency = (amount: number) => {
    try {
      return new Intl.NumberFormat(language === "ar" ? "ar-EG" : "en-US", {
        style: "currency",
        currency: "TRY",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(amount);
    } catch {
      return `TRY ${Number(amount).toFixed(2)}`;
    }
  };

  // Filter & Sort
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchEn = p.name_en?.toLowerCase().includes(q);
          const matchAr = p.name_ar?.toLowerCase().includes(q);
          const matchTr = p.name_tr?.toLowerCase().includes(q);
          const matchSlug = p.slug?.toLowerCase().includes(q);
          if (!matchEn && !matchAr && !matchTr && !matchSlug) return false;
        }

        // Status filter
        if (statusFilter === "active" && !p.active) return false;
        if (statusFilter === "archived" && p.active) return false;

        // Category filter
        if (categoryFilter !== "all") {
          if (String(p.category_id) !== String(categoryFilter)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "oldest") {
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        }
        if (sortBy === "price_high") {
          const priceA = calculateProductDiscount(a).effectivePrice;
          const priceB = calculateProductDiscount(b).effectivePrice;
          return Number(priceB) - Number(priceA);
        }
        if (sortBy === "price_low") {
          const priceA = calculateProductDiscount(a).effectivePrice;
          const priceB = calculateProductDiscount(b).effectivePrice;
          return Number(priceA) - Number(priceB);
        }
        if (sortBy === "display_order") {
          return (Number(a.display_order) || 0) - (Number(b.display_order) || 0);
        }
        // Default "newest"
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [products, searchQuery, statusFilter, categoryFilter, sortBy]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const currentProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setSortBy("newest");
    setCurrentPage(1);
  };

  // Perform Archive / Reactivate / Delete
  const handleExecuteModalAction = async () => {
    if (!targetProduct || !modalAction) return;

    setIsProcessingAction(true);
    setActionError(null);

    try {
      if (modalAction === "archive" || modalAction === "unarchive") {
        const nextActive = modalAction === "unarchive";
        const res = await fetch(`/api/admin/products/${targetProduct.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ active: nextActive }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to update product status.");
        }

        // Update local state
        setProducts((prev) =>
          prev.map((item) =>
            item.id === targetProduct.id ? { ...item, active: nextActive } : item
          )
        );
        setModalAction(null);
        setTargetProduct(null);
        router.refresh();
      } else if (modalAction === "delete") {
        const res = await fetch(`/api/admin/products/${targetProduct.id}`, {
          method: "DELETE",
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || t.products.deleteBlockedHasOrders);
        }

        // Remove from local state
        setProducts((prev) => prev.filter((item) => item.id !== targetProduct.id));
        setModalAction(null);
        setTargetProduct(null);
        router.refresh();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An error occurred.";
      setActionError(msg);
    } finally {
      setIsProcessingAction(false);
    }
  };

  const startRecord =
    filteredProducts.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endRecord = Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length);

  return (
    <div className="space-y-6">
      {/* Search, Filter & Sort Controls */}
      <div className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
          {/* Search Input */}
          <div className="lg:col-span-4 relative">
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
              placeholder={t.products.searchPlaceholder}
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

          {/* Category Filter */}
          <div className="lg:col-span-3 relative">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full py-2.5 px-3 bg-white border border-[#351E28]/15 rounded-lg text-sm text-[#351E28] focus:outline-none focus:border-[#B99558] focus:ring-1 focus:ring-[#B99558] appearance-none cursor-pointer"
            >
              <option value="all">{t.products.filterCategoryAll}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {language === "ar" ? c.name_ar || c.name_en : c.name_en}
                </option>
              ))}
            </select>
            <Filter
              className={`absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#351E28]/40 pointer-events-none ${
                isRtl ? "left-3" : "right-3"
              }`}
            />
          </div>

          {/* Status Filter */}
          <div className="lg:col-span-2.5 relative">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full py-2.5 px-3 bg-white border border-[#351E28]/15 rounded-lg text-sm text-[#351E28] focus:outline-none focus:border-[#B99558] focus:ring-1 focus:ring-[#B99558] appearance-none cursor-pointer"
            >
              <option value="all">{t.products.filterStatusAll}</option>
              <option value="active">{t.products.filterStatusActive}</option>
              <option value="archived">{t.products.filterStatusArchived}</option>
            </select>
            <Filter
              className={`absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#351E28]/40 pointer-events-none ${
                isRtl ? "left-3" : "right-3"
              }`}
            />
          </div>

          {/* Sort By Dropdown */}
          <div className="lg:col-span-2.5 relative">
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full py-2.5 px-3 bg-white border border-[#351E28]/15 rounded-lg text-sm text-[#351E28] focus:outline-none focus:border-[#B99558] focus:ring-1 focus:ring-[#B99558] appearance-none cursor-pointer"
            >
              <option value="newest">{t.products.sortNewest}</option>
              <option value="oldest">{t.products.sortOldest}</option>
              <option value="price_high">{t.products.sortPriceHigh}</option>
              <option value="price_low">{t.products.sortPriceLow}</option>
              <option value="display_order">{t.products.sortDisplayOrder}</option>
            </select>
            <ArrowUpDown
              className={`absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#351E28]/40 pointer-events-none ${
                isRtl ? "left-3" : "right-3"
              }`}
            />
          </div>
        </div>

        {/* Active Filters Bar */}
        {(searchQuery ||
          statusFilter !== "all" ||
          categoryFilter !== "all" ||
          sortBy !== "newest") && (
          <div className="flex items-center justify-between pt-2 border-t border-[#351E28]/10 text-xs text-[#351E28]/70">
            <span>
              {t.products.paginationShowing}{" "}
              <strong className="text-[#351E28]">{filteredProducts.length}</strong>{" "}
              {t.products.paginationOf}{" "}
              <strong className="text-[#351E28]">{products.length}</strong>{" "}
              {t.products.paginationProducts}
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B99558] hover:text-[#8C6D32] transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t.products.clearFilters}</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Table / Cards View */}
      {filteredProducts.length === 0 ? (
        <div className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 p-12 text-center shadow-sm">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[#351E28]/5 flex items-center justify-center text-[#B99558]">
            <ShoppingBag className="w-6 h-6 stroke-[1.5]" />
          </div>
          {products.length === 0 ? (
            <>
              <h3 className="font-serif text-lg font-normal text-[#351E28] mb-1">
                {t.products.emptyTitle}
              </h3>
              <p className="text-sm text-[#351E28]/60 max-w-md mx-auto mb-5">
                {t.products.emptySubtitle}
              </p>
              <Link
                href="/admin/products/new"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#351E28] text-[#FFFFF4] rounded-lg text-xs tracking-wider uppercase hover:bg-[#351E28]/90 transition-all shadow-sm"
              >
                {t.products.addProduct}
              </Link>
            </>
          ) : (
            <>
              <h3 className="font-serif text-lg font-normal text-[#351E28] mb-1">
                {t.products.noResultsTitle}
              </h3>
              <p className="text-sm text-[#351E28]/60 max-w-md mx-auto mb-5">
                {t.products.noResultsSubtitle}
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#351E28] text-[#FFFFF4] rounded-lg text-xs tracking-wider uppercase hover:bg-[#351E28]/90 transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.products.clearFilters}</span>
              </button>
            </>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-[#351E28]/[0.02] border-b border-[#351E28]/10 text-xs font-medium text-[#351E28]/70 tracking-wider">
                    <th className="py-3.5 px-4 text-start">{t.products.productName}</th>
                    <th className="py-3.5 px-4 text-start">{t.products.category}</th>
                    <th className="py-3.5 px-4 text-start">{t.products.price}</th>
                    <th className="py-3.5 px-4 text-start">Stock</th>
                    <th className="py-3.5 px-4 text-start">{t.products.status}</th>
                    <th className="py-3.5 px-4 text-start">{t.products.createdDate}</th>
                    <th className="py-3.5 px-4 text-end">{t.products.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#351E28]/5 text-sm">
                  {currentProducts.map((p) => {
                    const discount = calculateProductDiscount(p);

                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-[#351E28]/[0.015] transition-colors group"
                      >
                        {/* Product Thumbnail & Name */}
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-14 rounded bg-[#351E28]/5 border border-[#351E28]/10 overflow-hidden shrink-0 flex items-center justify-center">
                              {p.primary_image_url ? (
                                <img
                                  src={p.primary_image_url}
                                  alt={p.name_en}
                                  className="w-full h-full object-cover"
                                  loading="lazy"
                                  onError={(e) => {
                                    (e.currentTarget as HTMLElement).style.display =
                                      "none";
                                  }}
                                />
                              ) : (
                                <ShoppingBag className="w-5 h-5 text-[#351E28]/20" />
                              )}
                            </div>

                            <div className="min-w-0">
                              <Link
                                href={`/admin/products/${p.id}`}
                                className="font-medium text-xs text-[#351E28] hover:text-[#B99558] hover:underline transition-colors block truncate max-w-[200px]"
                              >
                                {p.name_en}
                              </Link>
                              <span className="font-mono text-[10px] text-[#351E28]/45 block">
                                /{p.slug}
                              </span>
                              {language === "ar" && p.name_ar && (
                                <span className="text-[11px] text-[#351E28]/60 block truncate max-w-[200px]">
                                  {p.name_ar}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-4 px-4 text-xs text-[#351E28]/70">
                          {p.category_name_en}
                        </td>

                        {/* Price & Discounts */}
                        <td className="py-4 px-4 whitespace-nowrap">
                          {discount.hasDiscount ? (
                            <div>
                              <div className="font-semibold text-xs text-emerald-800">
                                {formatCurrency(discount.effectivePrice)}
                              </div>
                              <div className="text-[10px] text-[#351E28]/40 line-through">
                                {formatCurrency(discount.originalPrice)}
                              </div>
                              {discount.discountPercentage > 0 && (
                                <span className="inline-block mt-0.5 text-[9px] font-medium text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                                  {discount.discountPercentage}% OFF
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="font-medium text-xs text-[#351E28]">
                              {formatCurrency(p.price)}
                            </span>
                          )}
                        </td>

                        {/* Stock Quantity */}
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center gap-1 font-mono text-xs ${
                              (p.total_stock ?? 0) > 0
                                ? "text-[#351E28]"
                                : "text-rose-600 font-medium"
                            }`}
                          >
                            <Boxes className="w-3.5 h-3.5 text-[#351E28]/40" />
                            <span>{p.total_stock ?? 0}</span>
                          </span>
                        </td>

                        {/* Active / Archived */}
                        <td className="py-4 px-4">
                          <ProductStatusBadge active={p.active} size="sm" />
                        </td>

                        {/* Date */}
                        <td className="py-4 px-4 text-xs text-[#351E28]/60 whitespace-nowrap">
                          {formatDate(p.created_at)}
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-4 text-end">
                          <div className="inline-flex items-center gap-1.5 justify-end">
                            {/* View in Storefront */}
                            <a
                              href={`/products/${p.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              title={t.products.viewStorefront}
                              className="p-1.5 rounded-lg border border-[#351E28]/10 text-[#351E28]/60 hover:text-[#B99558] hover:border-[#B99558] transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>

                            {/* Edit */}
                            <Link
                              href={`/admin/products/${p.id}`}
                              title={t.products.edit}
                              className="p-1.5 rounded-lg border border-[#351E28]/10 text-[#351E28]/70 hover:text-[#351E28] hover:border-[#351E28]/30 transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </Link>

                            {/* Archive / Reactivate */}
                            <button
                              type="button"
                              onClick={() => {
                                setTargetProduct(p);
                                setModalAction(p.active ? "archive" : "unarchive");
                                setActionError(null);
                              }}
                              title={p.active ? t.products.archive : t.products.unarchive}
                              className={`p-1.5 rounded-lg border transition-colors ${
                                p.active
                                  ? "border-[#351E28]/10 text-[#351E28]/70 hover:text-amber-800 hover:border-amber-300 hover:bg-amber-50/50"
                                  : "border-emerald-200 text-emerald-800 bg-emerald-50/50 hover:bg-emerald-100/50"
                              }`}
                            >
                              <Archive className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete */}
                            <button
                              type="button"
                              onClick={() => {
                                setTargetProduct(p);
                                setModalAction("delete");
                                setActionError(null);
                              }}
                              title={t.products.delete}
                              className="p-1.5 rounded-lg border border-[#351E28]/10 text-[#351E28]/50 hover:text-rose-700 hover:border-rose-300 hover:bg-rose-50/50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3.5">
            {currentProducts.map((p) => {
              const discount = calculateProductDiscount(p);

              return (
                <div
                  key={p.id}
                  className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 p-4 shadow-sm space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-14 h-16 rounded bg-[#351E28]/5 border border-[#351E28]/10 overflow-hidden shrink-0 flex items-center justify-center">
                      {p.primary_image_url ? (
                        <img
                          src={p.primary_image_url}
                          alt={p.name_en}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ShoppingBag className="w-5 h-5 text-[#351E28]/20" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/admin/products/${p.id}`}
                          className="font-medium text-xs text-[#351E28] hover:text-[#B99558] block truncate"
                        >
                          {p.name_en}
                        </Link>
                        <ProductStatusBadge active={p.active} size="sm" />
                      </div>

                      <span className="text-[11px] text-[#351E28]/50 block">
                        {p.category_name_en}
                      </span>

                      <div className="mt-1 flex items-baseline gap-2">
                        {discount.hasDiscount ? (
                          <>
                            <span className="font-semibold text-xs text-emerald-800">
                              {formatCurrency(discount.effectivePrice)}
                            </span>
                            <span className="text-[10px] text-[#351E28]/40 line-through">
                              {formatCurrency(discount.originalPrice)}
                            </span>
                          </>
                        ) : (
                          <span className="font-medium text-xs text-[#351E28]">
                            {formatCurrency(p.price)}
                          </span>
                        )}

                        <span className="text-[11px] text-[#351E28]/60 font-mono ml-auto">
                          Stock: {p.total_stock ?? 0}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#351E28]/5 flex items-center justify-between gap-2">
                    <a
                      href={`/products/${p.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#351E28]/60 hover:text-[#B99558]"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>{t.products.viewStorefront}</span>
                    </a>

                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="px-2.5 py-1 rounded border border-[#351E28]/15 text-xs text-[#351E28] hover:bg-white"
                      >
                        {t.products.edit}
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          setTargetProduct(p);
                          setModalAction(p.active ? "archive" : "unarchive");
                          setActionError(null);
                        }}
                        className="px-2.5 py-1 rounded border border-[#351E28]/15 text-xs text-[#351E28] hover:bg-white"
                      >
                        {p.active ? t.products.archive : t.products.unarchive}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setTargetProduct(p);
                          setModalAction("delete");
                          setActionError(null);
                        }}
                        className="p-1 rounded border border-[#351E28]/15 text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 px-4 py-3 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm text-xs text-[#351E28]/70">
              <div>
                <span>
                  {t.products.paginationShowing}{" "}
                  <strong className="text-[#351E28]">{startRecord}</strong> -{" "}
                  <strong className="text-[#351E28]">{endRecord}</strong>{" "}
                  {t.products.paginationOf}{" "}
                  <strong className="text-[#351E28]">{filteredProducts.length}</strong>{" "}
                  {t.products.paginationProducts}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#351E28]/15 bg-white font-medium text-[#351E28] hover:bg-[#351E28]/5 disabled:opacity-30 disabled:pointer-events-none transition-all"
                >
                  <ChevronLeft className={`w-3.5 h-3.5 ${isRtl ? "rotate-180" : ""}`} />
                  <span>{t.products.previous}</span>
                </button>

                <span className="px-3 py-1 font-mono text-xs text-[#351E28]">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#351E28]/15 bg-white font-medium text-[#351E28] hover:bg-[#351E28]/5 disabled:opacity-30 disabled:pointer-events-none transition-all"
                >
                  <span>{t.products.next}</span>
                  <ChevronRight className={`w-3.5 h-3.5 ${isRtl ? "rotate-180" : ""}`} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Confirmation Modal */}
      {modalAction && targetProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#351E28]/40 backdrop-blur-xs">
          <div className="bg-[#FFFFF4] rounded-2xl border border-[#351E28]/15 p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={`p-2.5 rounded-full shrink-0 ${
                  modalAction === "delete"
                    ? "bg-rose-100 text-rose-700"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-lg font-normal text-[#351E28]">
                  {modalAction === "archive"
                    ? t.products.archiveConfirmTitle
                    : modalAction === "unarchive"
                    ? t.products.unarchiveConfirmTitle
                    : t.products.deleteConfirmTitle}
                </h3>
                <p className="text-xs text-[#351E28]/70 leading-relaxed">
                  {modalAction === "archive"
                    ? t.products.archiveConfirmDesc
                    : modalAction === "unarchive"
                    ? t.products.unarchiveConfirmDesc
                    : t.products.deleteConfirmDesc}
                </p>
                <p className="text-xs font-medium text-[#351E28] pt-1">
                  &ldquo;{targetProduct.name_en}&rdquo;
                </p>
              </div>
            </div>

            {actionError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 leading-relaxed">
                {actionError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setModalAction(null);
                  setTargetProduct(null);
                  setActionError(null);
                }}
                disabled={isProcessingAction}
                className="px-4 py-2 border border-[#351E28]/15 bg-white text-xs font-medium text-[#351E28] rounded-lg hover:bg-stone-50 transition-colors"
              >
                {t.products.cancel}
              </button>

              <button
                type="button"
                onClick={handleExecuteModalAction}
                disabled={isProcessingAction}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg text-white transition-all ${
                  modalAction === "delete"
                    ? "bg-rose-700 hover:bg-rose-800"
                    : "bg-[#351E28] hover:bg-[#351E28]/90"
                }`}
              >
                {isProcessingAction && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{t.products.confirm}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
