"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  ArrowUpDown,
  User,
  Mail,
  Phone,
  Globe,
  ShoppingBag,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  X,
  RefreshCw,
  MapPin,
  Calendar,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import { useAdminLanguage } from "@/components/admin/AdminLanguageContext";
import type { CustomerListItem, CustomerDetail } from "@/types/adminInquiries";

interface CustomersTableClientProps {
  initialCustomers: CustomerListItem[];
  initialPagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export default function CustomersTableClient({
  initialCustomers,
  initialPagination,
}: CustomersTableClientProps) {
  const { t, isRtl } = useAdminLanguage();

  const [customers, setCustomers] = useState<CustomerListItem[]>(initialCustomers);
  const [pagination, setPagination] = useState(initialPagination);
  const [isLoading, setIsLoading] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<string>("newest");
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Detail Modal
  const [activeCustomerId, setActiveCustomerId] = useState<number | null>(null);
  const [activeCustomerDetail, setActiveCustomerDetail] = useState<CustomerDetail | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  const fetchCustomers = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "10",
        search: search.trim(),
        sort: sortOrder,
      });

      const res = await fetch(`/api/admin/customers?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to load customers.");

      setCustomers(data.customers);
      setPagination(data.pagination);
    } catch (err) {
      console.error("Error fetching customers:", err);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, search, sortOrder]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Load customer detail
  const handleOpenDetail = async (customerId: number) => {
    setActiveCustomerId(customerId);
    setIsLoadingDetail(true);
    try {
      const res = await fetch(`/api/admin/customers/${customerId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load customer details.");
      setActiveCustomerDetail(data.customer);
    } catch (err) {
      console.error("Error loading customer detail:", err);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  return (
    <div className="space-y-6" dir={isRtl ? "rtl" : "ltr"}>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#351E28]/10 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif text-[#351E28] tracking-wide">
            {t.customers.pageTitle}
          </h1>
          <p className="mt-1 text-sm text-[#351E28]/70">
            {t.customers.pageSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 bg-white rounded-xl border border-[#351E28]/10 shadow-sm self-start sm:self-auto">
          <User className="w-4 h-4 text-[#B99558]" />
          <span className="text-xs text-[#351E28]/70">{t.customers.totalCustomers}:</span>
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
            placeholder={t.customers.searchPlaceholder}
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
              setSortOrder(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full sm:w-auto px-3 py-2 text-xs bg-white border border-[#351E28]/15 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#B99558] text-[#351E28]"
          >
            <option value="newest">{t.customers.sortNewest}</option>
            <option value="oldest">{t.customers.sortOldest}</option>
            <option value="orders_desc">{t.customers.sortOrdersDesc}</option>
            <option value="spend_desc">{t.customers.sortSpendDesc}</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-[#351E28]/10 p-12 text-center shadow-sm">
          <RefreshCw className="w-6 h-6 animate-spin text-[#B99558] mx-auto mb-2" />
          <p className="text-xs text-[#351E28]/60">{t.customers.loading}</p>
        </div>
      ) : customers.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#351E28]/10 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#FFFFF4] border border-[#B99558]/30 mx-auto flex items-center justify-center text-[#B99558] mb-4">
            <User className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-serif text-[#351E28] font-medium">
            {t.customers.emptyTitle}
          </h3>
          <p className="mt-1 text-xs text-[#351E28]/60 max-w-md mx-auto">
            {t.customers.emptySubtitle}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#351E28]/10 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#351E28]">
              <thead className="bg-[#FFFFF4] text-[#351E28]/70 border-b border-[#351E28]/10 font-medium">
                <tr>
                  <th className="py-3 px-4">{t.customers.customer}</th>
                  <th className="py-3 px-4">{t.customers.phone}</th>
                  <th className="py-3 px-4">{t.customers.location}</th>
                  <th className="py-3 px-4 text-center">{t.customers.totalOrders}</th>
                  <th className="py-3 px-4 text-right">{t.customers.totalSpend}</th>
                  <th className="py-3 px-4">{t.customers.latestOrder}</th>
                  <th className="py-3 px-4 text-right">{t.customers.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#351E28]/5">
                {customers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="hover:bg-[#FFFFF4]/60 transition-colors cursor-pointer"
                    onClick={() => handleOpenDetail(customer.id)}
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#351E28] text-sm">
                        {customer.name}
                      </div>
                      <div className="text-[11px] text-neutral-400 mt-0.5">
                        {customer.email}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-neutral-600">
                      {customer.phone || (
                        <span className="text-neutral-400 italic">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-neutral-600">
                      <div className="flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-neutral-400" />
                        <span>
                          {customer.city ? `${customer.city}, ` : ""}
                          {customer.country || "—"}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-neutral-100 text-[#351E28]">
                        {customer.total_orders}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap font-medium text-[#351E28]">
                      {customer.total_spend > 0 ? (
                        <span>{customer.total_spend.toLocaleString()} TRY</span>
                      ) : (
                        <span className="text-neutral-400">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-neutral-500">
                      {customer.latest_order_date ? (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3 h-3 text-neutral-400" />
                          <span>{new Date(customer.latest_order_date).toLocaleDateString()}</span>
                        </div>
                      ) : (
                        <span className="text-neutral-400 italic">No orders</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => handleOpenDetail(customer.id)}
                        className="px-3 py-1.5 rounded-lg border border-[#351E28]/15 hover:border-[#B99558] hover:text-[#B99558] text-xs font-medium transition-colors"
                      >
                        {t.customers.viewDetails}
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
                {t.customers.paginationShowing} <strong>{(pagination.page - 1) * pagination.limit + 1}</strong> -{" "}
                <strong>{Math.min(pagination.page * pagination.limit, pagination.total)}</strong> {t.customers.paginationOf}{" "}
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

      {/* Customer Detail Modal */}
      {activeCustomerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-[#351E28]/15 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#351E28]/10 flex items-center justify-between bg-[#FFFFF4]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#351E28]/10 flex items-center justify-center text-[#351E28]">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-medium text-[#351E28]">
                    {activeCustomerDetail?.name || "Customer Profile"}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-[#351E28]/60 mt-0.5">
                    <span>{activeCustomerDetail?.email}</span>
                    {activeCustomerDetail?.phone && <span>• {activeCustomerDetail.phone}</span>}
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveCustomerId(null);
                  setActiveCustomerDetail(null);
                }}
                className="text-neutral-400 hover:text-neutral-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {isLoadingDetail ? (
                <div className="py-16 text-center">
                  <RefreshCw className="w-6 h-6 animate-spin text-[#B99558] mx-auto mb-2" />
                  <p className="text-xs text-[#351E28]/60">{t.customers.loading}</p>
                </div>
              ) : activeCustomerDetail ? (
                <>
                  {/* Summary Metric Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-[#FFFFF4] p-4 rounded-xl border border-[#351E28]/10 text-center">
                      <div className="text-xs text-[#351E28]/60 font-medium">
                        {t.customers.totalOrders}
                      </div>
                      <div className="text-2xl font-serif font-bold text-[#351E28] mt-1">
                        {activeCustomerDetail.total_orders}
                      </div>
                    </div>

                    <div className="bg-[#FFFFF4] p-4 rounded-xl border border-[#351E28]/10 text-center">
                      <div className="text-xs text-[#351E28]/60 font-medium">
                        {t.customers.totalSpend}
                      </div>
                      <div className="text-2xl font-serif font-bold text-[#B99558] mt-1">
                        {activeCustomerDetail.total_spend.toLocaleString()} TRY
                      </div>
                    </div>

                    <div className="bg-[#FFFFF4] p-4 rounded-xl border border-[#351E28]/10 text-center">
                      <div className="text-xs text-[#351E28]/60 font-medium">
                        {t.customers.memberSince}
                      </div>
                      <div className="text-sm font-medium text-[#351E28] mt-2">
                        {new Date(activeCustomerDetail.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {/* Primary Address & Shipping Details */}
                  <div className="bg-white p-4 rounded-xl border border-[#351E28]/10 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#351E28] uppercase tracking-wider">
                      <MapPin className="w-3.5 h-3.5 text-[#B99558]" />
                      <span>{t.customers.shippingAddress}</span>
                    </div>

                    <div className="text-xs text-[#351E28] space-y-1 bg-[#FFFFF4]/50 p-3 rounded-lg border border-[#351E28]/5 leading-relaxed">
                      <div>
                        <strong>{t.customers.address}:</strong>{" "}
                        {activeCustomerDetail.address || "—"}
                      </div>
                      <div>
                        <strong>{t.customers.cityState}:</strong>{" "}
                        {activeCustomerDetail.city || "—"},{" "}
                        {activeCustomerDetail.state || "—"}
                      </div>
                      <div>
                        <strong>{t.customers.postalCode}:</strong>{" "}
                        {activeCustomerDetail.postal_code || "—"}
                      </div>
                      <div>
                        <strong>{t.customers.country}:</strong>{" "}
                        {activeCustomerDetail.country || "—"}
                      </div>
                    </div>
                  </div>

                  {/* Order History */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#351E28] uppercase tracking-wider">
                        <ShoppingBag className="w-3.5 h-3.5 text-[#B99558]" />
                        <span>{t.customers.orderHistory}</span>
                      </div>
                      <span className="text-[11px] text-[#351E28]/60">
                        {activeCustomerDetail.orders.length} {t.customers.ordersCount}
                      </span>
                    </div>

                    {activeCustomerDetail.orders.length === 0 ? (
                      <div className="p-8 text-center bg-[#FFFFF4]/40 rounded-xl border border-[#351E28]/10 text-xs text-[#351E28]/60">
                        {t.customers.noOrdersFound}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-[#351E28]/10 overflow-hidden">
                        <table className="w-full text-left text-xs text-[#351E28]">
                          <thead className="bg-[#FFFFF4] text-[#351E28]/70 border-b border-[#351E28]/10">
                            <tr>
                              <th className="py-2.5 px-3">{t.customers.orderNumber}</th>
                              <th className="py-2.5 px-3">{t.customers.date}</th>
                              <th className="py-2.5 px-3">{t.customers.orderStatus}</th>
                              <th className="py-2.5 px-3">{t.customers.paymentStatus}</th>
                              <th className="py-2.5 px-3 text-right">{t.customers.amount}</th>
                              <th className="py-2.5 px-3 text-right">{t.customers.action}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#351E28]/5">
                            {activeCustomerDetail.orders.map((order) => (
                              <tr key={order.id} className="hover:bg-[#FFFFF4]/50">
                                <td className="py-2.5 px-3 font-mono font-medium text-[#351E28]">
                                  {order.order_number}
                                </td>
                                <td className="py-2.5 px-3 text-neutral-500 whitespace-nowrap">
                                  {new Date(order.created_at).toLocaleDateString()}
                                </td>
                                <td className="py-2.5 px-3 whitespace-nowrap">
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-neutral-100 text-[#351E28] uppercase">
                                    {order.order_status}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 whitespace-nowrap">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                      order.payment_status === "paid"
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                        : "bg-amber-50 text-amber-700 border border-amber-200"
                                    }`}
                                  >
                                    {order.payment_status}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 text-right font-medium text-[#351E28] whitespace-nowrap">
                                  {order.total_amount.toLocaleString()} {order.currency_code}
                                </td>
                                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                  <Link
                                    href={`/admin/orders/${order.id}`}
                                    className="inline-flex items-center gap-1 text-[#B99558] hover:underline font-medium"
                                  >
                                    <span>{t.customers.viewOrder}</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </Link>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Safety / Read-Only Notice */}
                  <div className="flex items-center gap-2 p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs text-neutral-500">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{t.customers.readOnlyNotice}</span>
                  </div>
                </>
              ) : null}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[#351E28]/10 bg-[#FFFFF4] flex items-center justify-end">
              <button
                type="button"
                onClick={() => {
                  setActiveCustomerId(null);
                  setActiveCustomerDetail(null);
                }}
                className="px-5 py-2 rounded-lg bg-[#351E28] hover:bg-[#4a2b39] text-white text-xs font-medium tracking-wide transition-colors"
              >
                {t.customers.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
