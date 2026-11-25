"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  MapPin,
  ShieldAlert,
  CreditCard,
  FileText,
  Save,
  CheckCircle2,
  AlertCircle,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
  ExternalLink,
} from "lucide-react";
import type {
  AdminOrderRecord,
  AdminOrderItemRecord,
  AdminCustomerInfoRecord,
  OrderStatus,
} from "@/types/adminOrders";
import { useAdminLanguage } from "@/components/admin/AdminLanguageContext";
import OrderStatusBadge from "./OrderStatusBadge";
import PaymentStatusBadge from "./PaymentStatusBadge";

interface OrderDetailClientProps {
  order: AdminOrderRecord;
  items: AdminOrderItemRecord[];
  customer: AdminCustomerInfoRecord | null;
}

export default function OrderDetailClient({
  order,
  items,
  customer,
}: OrderDetailClientProps) {
  const router = useRouter();
  const { t, isRtl, language } = useAdminLanguage();

  // Status management state
  const [currentStatus, setCurrentStatus] = useState<OrderStatus>(
    order.order_status || "pending"
  );
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(
    order.order_status || "pending"
  );
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Admin notes state
  const [notes, setNotes] = useState<string>(order.admin_notes || "");
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [notesMessage, setNotesMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Timestamp tracking
  const [updatedAt, setUpdatedAt] = useState<string>(order.updated_at);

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

  // Status update handler
  const handleUpdateStatus = async () => {
    if (selectedStatus === currentStatus) return;

    setIsUpdatingStatus(true);
    setStatusMessage(null);

    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_status: selectedStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || t.orders.details.statusUpdateError);
      }

      setCurrentStatus(selectedStatus);
      if (data.order?.updated_at) {
        setUpdatedAt(data.order.updated_at);
      }
      setStatusMessage({
        type: "success",
        text: t.orders.details.statusUpdatedSuccess,
      });
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t.orders.details.statusUpdateError;
      setStatusMessage({ type: "error", text: msg });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Admin notes handler
  const handleSaveNotes = async () => {
    setIsSavingNotes(true);
    setNotesMessage(null);

    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ admin_notes: notes.trim() || null }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || t.orders.details.notesSaveError);
      }

      if (data.order?.updated_at) {
        setUpdatedAt(data.order.updated_at);
      }
      setNotesMessage({
        type: "success",
        text: t.orders.details.notesSavedSuccess,
      });
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t.orders.details.notesSaveError;
      setNotesMessage({ type: "error", text: msg });
    } finally {
      setIsSavingNotes(false);
    }
  };

  // Resolved Customer & Delivery Info (respects case-sensitive customer_info["Address"])
  const customerName = order.customer_name || customer?.name || "—";
  const customerEmail = order.customer_email || customer?.e_mail || "—";
  const customerPhone = order.customer_phone || customer?.phone_no || "—";
  const shippingAddress = order.shipping_address || customer?.Address || "—";
  const shippingCity = order.shipping_city || customer?.city || "—";
  const shippingState = order.shipping_state || customer?.state || null;
  const shippingPostalCode = order.shipping_postal_code || customer?.postal_code || "—";
  const shippingCountry = order.shipping_country || customer?.country || "—";

  return (
    <div className="space-y-8">
      {/* Back Link & Header */}
      <div className="space-y-4">
        <div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#351E28]/60 hover:text-[#B99558] transition-colors"
          >
            <ArrowLeft className={`w-3.5 h-3.5 ${isRtl ? "rotate-180" : ""}`} />
            <span>{t.orders.backToOrders}</span>
          </Link>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#351E28]/10">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-serif text-2xl sm:text-3xl font-normal text-[#351E28]">
                {order.order_number}
              </h1>
              <OrderStatusBadge status={currentStatus} size="md" />
              <PaymentStatusBadge status={order.payment_status} size="md" />
            </div>

            <div className="flex items-center gap-4 text-xs text-[#351E28]/60 mt-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#B99558]" />
                <span>
                  {t.orders.details.orderDate}: {formatDate(order.created_at)}
                </span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#B99558]" />
                <span>
                  {t.orders.details.lastUpdated}: {formatDate(updatedAt)}
                </span>
              </span>
            </div>
          </div>

          <div className="text-start md:text-end">
            <span className="text-xs text-[#351E28]/50 block">
              {t.orders.details.totalAmount}
            </span>
            <span className="font-serif text-2xl font-normal text-[#351E28]">
              {formatCurrency(order.total_amount, order.currency_code)}
            </span>
          </div>
        </div>
      </div>

      {/* Grid Layout: Main Details + Sidebar Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 cols): Items & Customer Info */}
        <div className="lg:col-span-2 space-y-8">
          {/* Purchased Items Card (Historical Snapshots) */}
          <div className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 shadow-sm p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#B99558]" />
                <h2 className="font-serif text-lg font-normal text-[#351E28]">
                  {t.orders.details.orderItems}
                </h2>
              </div>
              <span className="text-xs font-mono text-[#351E28]/60">
                {items.length} {items.length === 1 ? "item" : "items"}
              </span>
            </div>

            <p className="text-xs text-[#351E28]/60 bg-[#351E28]/[0.02] p-3 rounded-lg border border-[#351E28]/5">
              {t.orders.details.historicalSnapshotNotice}
            </p>

            {/* Items List */}
            <div className="divide-y divide-[#351E28]/5">
              {items.map((item) => {
                const displayName =
                  language === "ar"
                    ? item.product_name_ar || item.product_name_en
                    : item.product_name_en;

                const hasDiscount =
                  Number(item.discount_amount) > 0 ||
                  (item.original_unit_price &&
                    Number(item.original_unit_price) > Number(item.unit_price));

                return (
                  <div
                    key={item.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* Product Thumbnail */}
                      <div className="w-16 h-20 rounded-md bg-[#351E28]/5 border border-[#351E28]/10 overflow-hidden shrink-0 flex items-center justify-center">
                        {item.product_image_url ? (
                          <img
                            src={item.product_image_url}
                            alt={displayName}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            onError={(e) => {
                              // Fallback on broken image
                              (e.currentTarget as HTMLElement).style.display =
                                "none";
                            }}
                          />
                        ) : (
                          <ShoppingBag className="w-6 h-6 text-[#351E28]/20" />
                        )}
                      </div>

                      {/* Product Meta */}
                      <div className="min-w-0 space-y-1">
                        <h3 className="font-medium text-sm text-[#351E28] leading-tight">
                          {displayName}
                        </h3>

                        {/* Variant Attributes: Size & Color */}
                        <div className="flex items-center gap-3 text-xs text-[#351E28]/60 flex-wrap">
                          {item.size_name && (
                            <span className="inline-flex items-center gap-1">
                              <span className="text-[#351E28]/40">
                                {t.orders.details.size}:
                              </span>
                              <strong className="text-[#351E28] font-normal">
                                {item.size_name}
                              </strong>
                            </span>
                          )}

                          {item.color_name && (
                            <span className="inline-flex items-center gap-1.5">
                              <span className="text-[#351E28]/40">
                                {t.orders.details.color}:
                              </span>
                              {item.color_hex && (
                                <span
                                  className="w-3 h-3 rounded-full border border-[#351E28]/20 inline-block shadow-2xs"
                                  style={{ backgroundColor: item.color_hex }}
                                />
                              )}
                              <strong className="text-[#351E28] font-normal">
                                {item.color_name}
                              </strong>
                            </span>
                          )}

                          <span className="text-[#351E28]/40">
                            {t.orders.details.quantity}:{" "}
                            <strong className="text-[#351E28] font-normal">
                              {item.quantity}
                            </strong>
                          </span>
                        </div>

                        {/* Discount Label */}
                        {item.discount_label && (
                          <span className="inline-block text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            {item.discount_label}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Price and Line Total */}
                    <div className="text-start sm:text-end shrink-0 sm:self-center">
                      <div className="text-xs text-[#351E28]/60">
                        {item.quantity} ×{" "}
                        {formatCurrency(item.unit_price, order.currency_code)}
                        {hasDiscount && item.original_unit_price && (
                          <span className="line-through text-[#351E28]/35 mx-1.5">
                            {formatCurrency(
                              item.original_unit_price,
                              order.currency_code
                            )}
                          </span>
                        )}
                      </div>
                      <div className="font-semibold text-sm text-[#351E28] mt-0.5">
                        {formatCurrency(item.line_total, order.currency_code)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Financial Summary Breakdown */}
            <div className="pt-4 border-t border-[#351E28]/10 space-y-2 text-xs">
              <div className="flex justify-between text-[#351E28]/70">
                <span>{t.orders.details.subtotal}</span>
                <span>
                  {formatCurrency(order.subtotal, order.currency_code)}
                </span>
              </div>

              {Number(order.discount_amount) > 0 && (
                <div className="flex justify-between text-emerald-800 font-medium">
                  <span>{t.orders.details.discountTotal}</span>
                  <span>
                    -{" "}
                    {formatCurrency(
                      order.discount_amount,
                      order.currency_code
                    )}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-[#351E28]/70">
                <span>{t.orders.details.shippingFee}</span>
                <span>
                  {Number(order.shipping_amount) === 0
                    ? "Free"
                    : formatCurrency(
                        order.shipping_amount,
                        order.currency_code
                      )}
                </span>
              </div>

              <div className="flex justify-between text-base font-semibold text-[#351E28] pt-2 border-t border-[#351E28]/10">
                <span>{t.orders.details.totalAmount}</span>
                <span>
                  {formatCurrency(order.total_amount, order.currency_code)}
                </span>
              </div>
            </div>
          </div>

          {/* Customer & Shipping Destination Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Customer Profile Card */}
            <div className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 shadow-sm p-6 space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-[#351E28]/5">
                <User className="w-4 h-4 text-[#B99558]" />
                <h3 className="font-serif text-base font-normal text-[#351E28]">
                  {t.orders.details.customerInfo}
                </h3>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[11px] text-[#351E28]/50 block">
                    {t.orders.details.customerName}
                  </span>
                  <p className="font-medium text-[#351E28] mt-0.5">
                    {customerName}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] text-[#351E28]/50 block">
                    {t.orders.details.customerEmail}
                  </span>
                  <a
                    href={`mailto:${customerEmail}`}
                    className="font-medium text-[#B99558] hover:underline mt-0.5 inline-flex items-center gap-1"
                  >
                    <Mail className="w-3 h-3" />
                    <span>{customerEmail}</span>
                  </a>
                </div>

                <div>
                  <span className="text-[11px] text-[#351E28]/50 block">
                    {t.orders.details.customerPhone}
                  </span>
                  <a
                    href={`tel:${customerPhone}`}
                    className="font-mono text-[#351E28] mt-0.5 inline-flex items-center gap-1 hover:text-[#B99558]"
                  >
                    <Phone className="w-3 h-3 text-[#351E28]/40" />
                    <span dir="ltr">{customerPhone}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Shipping & Delivery Address Card */}
            <div className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 shadow-sm p-6 space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-[#351E28]/5">
                <MapPin className="w-4 h-4 text-[#B99558]" />
                <h3 className="font-serif text-base font-normal text-[#351E28]">
                  {t.orders.details.shippingDestination}
                </h3>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[11px] text-[#351E28]/50 block">
                    {t.orders.details.deliveryAddress}
                  </span>
                  <p className="font-medium text-[#351E28] mt-0.5">
                    {shippingAddress}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[11px] text-[#351E28]/50 block">
                      {t.orders.details.city}
                    </span>
                    <p className="text-[#351E28] font-medium mt-0.5">
                      {shippingCity}
                    </p>
                  </div>

                  {shippingState && (
                    <div>
                      <span className="text-[11px] text-[#351E28]/50 block">
                        {t.orders.details.state}
                      </span>
                      <p className="text-[#351E28] font-medium mt-0.5">
                        {shippingState}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[11px] text-[#351E28]/50 block">
                      {t.orders.details.postalCode}
                    </span>
                    <p className="font-mono text-[#351E28] mt-0.5">
                      {shippingPostalCode}
                    </p>
                  </div>

                  <div>
                    <span className="text-[11px] text-[#351E28]/50 block">
                      {t.orders.details.country}
                    </span>
                    <p className="font-medium text-[#351E28] mt-0.5">
                      {shippingCountry}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (1 col): Status Management & Admin Notes */}
        <div className="space-y-8">
          {/* Order Status Management Card */}
          <div className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 shadow-sm p-6 space-y-5">
            <div className="flex items-center gap-2 pb-2 border-b border-[#351E28]/5">
              <PackageCheck className="w-5 h-5 text-[#B99558]" />
              <h2 className="font-serif text-lg font-normal text-[#351E28]">
                {t.orders.details.statusManagement}
              </h2>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-medium text-[#351E28]/70 block">
                {t.orders.filterStatusLabel}
              </label>
              <select
                value={selectedStatus}
                onChange={(e) =>
                  setSelectedStatus(e.target.value as OrderStatus)
                }
                className="w-full py-2.5 px-3 bg-white border border-[#351E28]/20 rounded-lg text-sm text-[#351E28] focus:outline-none focus:border-[#B99558] focus:ring-1 focus:ring-[#B99558] cursor-pointer"
              >
                <option value="pending">{t.orders.statuses.pending}</option>
                <option value="processing">{t.orders.statuses.processing}</option>
                <option value="shipped">{t.orders.statuses.shipped}</option>
                <option value="delivered">{t.orders.statuses.delivered}</option>
                <option value="cancelled">{t.orders.statuses.cancelled}</option>
              </select>

              <button
                type="button"
                onClick={handleUpdateStatus}
                disabled={isUpdatingStatus || selectedStatus === currentStatus}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#351E28] text-[#FFFFF4] rounded-lg text-xs font-medium tracking-wider uppercase hover:bg-[#351E28]/90 disabled:opacity-40 disabled:pointer-events-none transition-all shadow-sm"
              >
                {isUpdatingStatus ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>{t.orders.details.updatingStatus}</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>{t.orders.details.updateStatus}</span>
                  </>
                )}
              </button>

              {/* Status Message Feedback */}
              {statusMessage && (
                <div
                  className={`p-3 rounded-lg text-xs flex items-center gap-2 border ${
                    statusMessage.type === "success"
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-rose-50 text-rose-800 border-rose-200"
                  }`}
                >
                  {statusMessage.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  )}
                  <span>{statusMessage.text}</span>
                </div>
              )}
            </div>

            {/* Read-Only Payment Status Notice */}
            <div className="pt-4 border-t border-[#351E28]/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#351E28]/50">
                  {t.orders.payment}
                </span>
                <PaymentStatusBadge status={order.payment_status} size="sm" />
              </div>

              {order.payment_method && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#351E28]/50">
                    {t.orders.details.paymentMethod}
                  </span>
                  <span className="font-mono uppercase text-[#351E28]">
                    {order.payment_method}
                  </span>
                </div>
              )}

              <div className="bg-amber-50/70 border border-amber-200/80 rounded-lg p-3 text-xs text-amber-900 flex items-start gap-2 mt-2">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-medium">
                    {t.orders.details.paymentStatusNotice}
                  </p>
                  <p className="text-[11px] text-amber-800/80">
                    {t.orders.details.paymentStatusNoticeDesc}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Internal Admin Notes Card */}
          <div className="bg-[#FFFFF4] rounded-xl border border-[#351E28]/10 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#351E28]/5">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#B99558]" />
                <h2 className="font-serif text-base font-normal text-[#351E28]">
                  {t.orders.details.adminNotes}
                </h2>
              </div>
              <span className="text-[11px] font-mono text-[#351E28]/40">
                {notes.length}/5000
              </span>
            </div>

            <p className="text-xs text-[#351E28]/60">
              {t.orders.details.adminNotesSubtitle}
            </p>

            <div className="space-y-3">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={5000}
                rows={5}
                placeholder={t.orders.details.adminNotesPlaceholder}
                className="w-full p-3 bg-white border border-[#351E28]/20 rounded-lg text-xs text-[#351E28] placeholder-[#351E28]/40 focus:outline-none focus:border-[#B99558] focus:ring-1 focus:ring-[#B99558] transition-all resize-y leading-relaxed"
              />

              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] text-[#351E28]/40">
                  {t.orders.details.confidentialNotice}
                </span>

                <button
                  type="button"
                  onClick={handleSaveNotes}
                  disabled={isSavingNotes || notes === (order.admin_notes || "")}
                  className="inline-flex items-center gap-1.5 py-2 px-3.5 bg-[#351E28] text-[#FFFFF4] rounded-lg text-xs font-medium tracking-wider uppercase hover:bg-[#351E28]/90 disabled:opacity-40 disabled:pointer-events-none transition-all shadow-xs"
                >
                  {isSavingNotes ? (
                    <>
                      <RefreshCw className="w-3 h-3 animate-spin" />
                      <span>{t.orders.details.savingNotes}</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3 h-3" />
                      <span>{t.orders.details.saveNotes}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Notes Message Feedback */}
              {notesMessage && (
                <div
                  className={`p-3 rounded-lg text-xs flex items-center gap-2 border ${
                    notesMessage.type === "success"
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-rose-50 text-rose-800 border-rose-200"
                  }`}
                >
                  {notesMessage.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  )}
                  <span>{notesMessage.text}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
