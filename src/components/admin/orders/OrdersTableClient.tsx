"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  RotateCcw,
  ShoppingBag,
  ExternalLink,
} from "lucide-react";
import type { AdminOrderRecord, OrderStatus, PaymentStatus } from "@/types/adminOrders";
import { useAdminLanguage } from "@/components/admin/AdminLanguageContext";
import OrderStatusBadge from "./OrderStatusBadge";
import PaymentStatusBadge from "./PaymentStatusBadge";

interface OrdersTableClientProps {
  initialOrders: AdminOrderRecord[];
}

const ITEMS_PER_PAGE = 10;

export default function OrdersTableClient({ initialOrders }: OrdersTableClientProps) {
  const { t, isRtl, language } = useAdminLanguage();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Formatting helpers
  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(d);
    } catch {
      return dateStr;
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    try {
      return new Intl.NumberFormat(language === "ar" ? "ar-EG" : "en-US", {
        style: "currency",
        currency: currency || "TRY",
        minimumFractionDigits: 2,
      }).format(amount);
    } catch {
      return `${currency} ${Number(amount).toFixed(2)}`;
    }
  };

  // Filter & Sort
  const filteredOrders = useMemo(() => {
    return initialOrders
      .filter((order) => {
        // Search filter: order_number, customer_name, customer_email
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchNum = order.order_number?.toLowerCase().includes(q);
          const matchName = order.customer_name?.toLowerCase().includes(q);
          const matchEmail = order.customer_email?.toLowerCase().includes(q);
          if (!matchNum && !matchName && !matchEmail) return false;
        }

        // Status filter
        if (statusFilter !== "all") {
          if (order.order_status?.toLowerCase() !== statusFilter.toLowerCase()) {
            return false;
          }
        }

        // Payment filter
        if (paymentFilter !== "all") {
          if (order.payment_status?.toLowerCase() !== paymentFilter.toLowerCase()) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "oldest") {
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        }
        if (sortBy === "highest") {
          return Number(b.total_amount) - Number(a.total_amount);
        }
        if (sortBy === "lowest") {
          return Number(a.total_amount) - Number(b.total_amount);
        }
        // Default "newest"
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [initialOrders, searchQuery, statusFilter, paymentFilter, sortBy]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ITEMS_PER_PAGE));
  const currentOrders = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredOrders.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredOrders, currentPage]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setPaymentFilter("all");
    setSortBy("newest");
    setCurrentPage(1);
  };

  const startRecord = filteredOrders.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endRecord = Math.min(currentPage * ITEMS_PER_PAGE, filteredOrders.length);

  return (
    <div className="space-y-6">
      {/* Search, Filter & Sort Controls */}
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
              placeholder={t.orders.searchPlaceholder}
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
          <div className="lg:col-span-2.5 relative">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full py-2.5 px-3 bg-white border border-[#351E28]/15 rounded-lg text-sm text-[#351E28] focus:outline-none focus:border-[#B99558] focus:ring-1 focus:ring-[#B99558] appearance-none cursor-pointer"
            >
              <option value="all">{t.orders.filterStatusAll}</option>
              <option value="pending">{t.orders.statuses.pending}</option>
              <option value="processing">{t.orders.statuses.processing}</option>
              <option value="shipped">{t.orders.statuses.shipped}</option>
              <option value="delivered">{t.orders.statuses.delivered}</option>
              <option value="cancelled">{t.orders.statuses.cancelled}</option>
            </select>
            <Filter
              className={`absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#351E28]/40 pointer-events-none ${
                isRtl ? "left-3" : "right-3"
              }`}
            />
          </div>

          {/* Payment Status Filter */}
          <div className="lg:col-span-2.5 relative">
            <select
              value={paymentFilter}
              onChange={(e) => {
                setPaymentFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full py-2.5 px-3 bg-white border border-[#351E28]/15 rounded-lg text-sm text-[#351E28] focus:outline-none focus:border-[#B99558] focus:ring-1 focus:ring-[#B99558] appearance-none cursor-pointer"
            >
              <option value="all">{t.orders.filterPaymentAll}</option>
              <option value="pending">{t.orders.paymentStatuses.pending}</option>
              <option value="paid">{t.orders.paymentStatuses.paid}</option>
              <option value="failed">{t.orders.paymentStatuses.failed}</option>
              <option value="refunded">{t.orders.paymentStatuses.refunded}</option>
            </select>
            <Filter
              className={`absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#351E28]/40 pointer-events-none ${
                isRtl ? "left-3" : "right-3"
              }`}
            />
          </div>

          {/* Sort By Dropdown */}
          <div className="lg:col-span-2 relative">
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full py-2.5 px-3 bg-white border border-[#351E28]/15 rounded-lg text-sm text-[#351E28] focus:outline-none focus:border-[#B99558] focus:ring-1 focus:ring-[#B99558] appearance-none cursor-pointer"
            >
              <option value="newest">{t.orders.sortNewest}</option>
              <option value="oldest">{t.orders.sortOldest}</option>
              <option value="highest">{t.orders.sortHighestAmount}</option>
              <option value="lowest">{t.orders.sortLowestAmount}</option>
            </select>
            <ArrowUpDown
              className={`absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#351E28]/40 pointer-events-none ${
                isRtl ? "left-3" : "right-3"
              }`}
            />
          </div>
        </div>

        {/* Active Filters Bar */}
        {(searchQuery || statusFilter !== "all" || paymentFilter !== "all" || sortBy !== "newest") && (
          <div className="flex items-center justify-between pt-2 border-t border-[#351E28]/10 text-xs text-[#351E28]/70">
            <span>
              {t.orders.paginationShowing} <strong className="text-[#351E28]">{filteredOrders.length}</strong> {t.orders.paginationOf}{" "}
              <strong className="text-[#351E28]">{initialOrders.length}</strong> {t.orders.paginationOrders}
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B99558] hover:text-[#8C6D32] transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t.orders.clearFilters}</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Table / Cards Container */}
      {filteredOrders.length === 0 ? (
        // Empty / No Results State
        <div className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 p-12 text-center shadow-sm">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[#351E28]/5 flex items-center justify-center text-[#B99558]">
            <ShoppingBag className="w-6 h-6 stroke-[1.5]" />
          </div>
          {initialOrders.length === 0 ? (
            <>
              <h3 className="font-serif text-lg font-normal text-[#351E28] mb-1">
                {t.orders.emptyTitle}
              </h3>
              <p className="text-sm text-[#351E28]/60 max-w-md mx-auto">
                {t.orders.emptySubtitle}
              </p>
            </>
          ) : (
            <>
              <h3 className="font-serif text-lg font-normal text-[#351E28] mb-1">
                {t.orders.noResultsTitle}
              </h3>
              <p className="text-sm text-[#351E28]/60 max-w-md mx-auto mb-5">
                {t.orders.noResultsSubtitle}
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#351E28] text-[#FFFFF4] rounded-lg text-xs tracking-wider uppercase hover:bg-[#351E28]/90 transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.orders.clearFilters}</span>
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
                    <th className="py-3.5 px-4 text-start">{t.orders.orderNumber}</th>
                    <th className="py-3.5 px-4 text-start">{t.orders.date}</th>
                    <th className="py-3.5 px-4 text-start">{t.orders.customer}</th>
                    <th className="py-3.5 px-4 text-start">{t.orders.total}</th>
                    <th className="py-3.5 px-4 text-start">{t.orders.status}</th>
                    <th className="py-3.5 px-4 text-start">{t.orders.payment}</th>
                    <th className="py-3.5 px-4 text-end">{t.orders.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#351E28]/5 text-sm">
                  {currentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-[#351E28]/[0.015] transition-colors group"
                    >
                      {/* Order Number */}
                      <td className="py-4 px-4 font-mono font-medium text-xs text-[#351E28]">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="hover:text-[#B99558] hover:underline transition-colors inline-flex items-center gap-1.5"
                        >
                          <span>{order.order_number}</span>
                          <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-[#B99558]" />
                        </Link>
                      </td>

                      {/* Date */}
                      <td className="py-4 px-4 text-xs text-[#351E28]/70 whitespace-nowrap">
                        {formatDate(order.created_at)}
                      </td>

                      {/* Customer */}
                      <td className="py-4 px-4">
                        <div className="font-medium text-xs text-[#351E28]">
                          {order.customer_name}
                        </div>
                        <div className="text-[11px] text-[#351E28]/50 truncate max-w-[180px]">
                          {order.customer_email}
                        </div>
                      </td>

                      {/* Total */}
                      <td className="py-4 px-4 font-medium text-xs text-[#351E28] whitespace-nowrap">
                        {formatCurrency(order.total_amount, order.currency_code)}
                      </td>

                      {/* Order Status */}
                      <td className="py-4 px-4">
                        <OrderStatusBadge status={order.order_status} size="sm" />
                      </td>

                      {/* Payment Status */}
                      <td className="py-4 px-4">
                        <PaymentStatusBadge status={order.payment_status} size="sm" />
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-end">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#351E28]/15 bg-white text-xs font-medium text-[#351E28] hover:border-[#B99558] hover:text-[#8C6D32] hover:bg-[#B99558]/5 transition-all shadow-2xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{t.orders.viewDetails}</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3.5">
            {currentOrders.map((order) => (
              <div
                key={order.id}
                className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 p-4 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-mono text-xs font-semibold text-[#351E28] hover:text-[#B99558]"
                    >
                      {order.order_number}
                    </Link>
                    <p className="text-[11px] text-[#351E28]/50 mt-0.5">
                      {formatDate(order.created_at)}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.order_status} size="sm" />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#351E28]/5 text-xs">
                  <div>
                    <span className="text-[11px] text-[#351E28]/50 block">
                      {t.orders.customer}
                    </span>
                    <span className="font-medium text-[#351E28] block truncate">
                      {order.customer_name}
                    </span>
                    <span className="text-[11px] text-[#351E28]/50 block truncate">
                      {order.customer_email}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] text-[#351E28]/50 block">
                      {t.orders.total}
                    </span>
                    <span className="font-semibold text-[#351E28] block">
                      {formatCurrency(order.total_amount, order.currency_code)}
                    </span>
                    <div className="mt-1">
                      <PaymentStatusBadge status={order.payment_status} size="sm" />
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#351E28]/5 flex justify-end">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-[#351E28]/15 bg-white text-xs font-medium text-[#351E28] hover:border-[#B99558] hover:text-[#8C6D32] transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{t.orders.viewDetails}</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 px-4 py-3 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm text-xs text-[#351E28]/70">
              <div>
                <span>
                  {t.orders.paginationShowing}{" "}
                  <strong className="text-[#351E28]">{startRecord}</strong> -{" "}
                  <strong className="text-[#351E28]">{endRecord}</strong> {t.orders.paginationOf}{" "}
                  <strong className="text-[#351E28]">{filteredOrders.length}</strong> {t.orders.paginationOrders}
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
                  <span>{t.orders.previous}</span>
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
                  <span>{t.orders.next}</span>
                  <ChevronRight className={`w-3.5 h-3.5 ${isRtl ? "rotate-180" : ""}`} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
