"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  Globe,
  Coins,
  Truck,
  RefreshCw,
  Plus,
  Search,
  Edit2,
  Trash2,
  Check,
  X,
  AlertCircle,
  Info,
  Layers,
  ArrowRight,
  Sliders,
  DollarSign,
} from "lucide-react";
import { useAdminLanguage } from "../AdminLanguageContext";
import type {
  AdminCountry,
  AdminExchangeRate,
  AdminShippingRate,
} from "@/types/adminSettings";

type TabType = "countries" | "rates" | "shipping";

export default function StoreSettingsClient() {
  const { t, isRtl } = useAdminLanguage();
  const s = t.storeSettings;

  // Active Tab
  const [activeTab, setActiveTab] = useState<TabType>("countries");

  // Notifications
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const showToast = (type: "success" | "error" | "info", message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  // =========================================================================
  // 1. COUNTRIES STATE & LOGIC
  // =========================================================================
  const [countries, setCountries] = useState<AdminCountry[]>([]);
  const [loadingCountries, setLoadingCountries] = useState<boolean>(true);
  const [countrySearch, setCountrySearch] = useState<string>("");
  const [countryStatusFilter, setCountryStatusFilter] = useState<"all" | "active" | "inactive">("all");

  // Country Modal
  const [countryModalOpen, setCountryModalOpen] = useState<boolean>(false);
  const [editingCountry, setEditingCountry] = useState<AdminCountry | null>(null);
  const [countryFormCode, setCountryFormCode] = useState<string>("");
  const [countryFormName, setCountryFormName] = useState<string>("");
  const [countryFormCurrCode, setCountryFormCurrCode] = useState<string>("");
  const [countryFormCurrSym, setCountryFormCurrSym] = useState<string>("");
  const [countryFormFlag, setCountryFormFlag] = useState<string>("");
  const [countryFormOrder, setCountryFormOrder] = useState<number>(0);
  const [countryFormActive, setCountryFormActive] = useState<boolean>(true);
  const [savingCountry, setSavingCountry] = useState<boolean>(false);
  const [countryError, setCountryError] = useState<string | null>(null);

  // Country Delete Modal
  const [deletingCountry, setDeletingCountry] = useState<AdminCountry | null>(null);
  const [deletingCountryLoading, setDeletingCountryLoading] = useState<boolean>(false);

  const fetchCountries = async () => {
    try {
      setLoadingCountries(true);
      const res = await fetch("/api/admin/settings/countries");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch countries.");
      setCountries(data.countries || []);
    } catch (err: any) {
      showToast("error", err.message || "Failed to load countries.");
    } finally {
      setLoadingCountries(false);
    }
  };

  const handleOpenAddCountry = () => {
    setEditingCountry(null);
    setCountryFormCode("");
    setCountryFormName("");
    setCountryFormCurrCode("");
    setCountryFormCurrSym("");
    setCountryFormFlag("");
    const maxOrder = countries.reduce((max, c) => Math.max(max, c.display_order), 0);
    setCountryFormOrder(maxOrder + 1);
    setCountryFormActive(true);
    setCountryError(null);
    setCountryModalOpen(true);
  };

  const handleOpenEditCountry = (c: AdminCountry) => {
    setEditingCountry(c);
    setCountryFormCode(c.code);
    setCountryFormName(c.name);
    setCountryFormCurrCode(c.currency_code);
    setCountryFormCurrSym(c.currency_symbol);
    setCountryFormFlag(c.flag);
    setCountryFormOrder(c.display_order);
    setCountryFormActive(c.active);
    setCountryError(null);
    setCountryModalOpen(true);
  };

  const handleSaveCountry = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingCountry(true);
      setCountryError(null);

      const payload = {
        code: countryFormCode.trim().toUpperCase(),
        name: countryFormName.trim(),
        currency_code: countryFormCurrCode.trim().toUpperCase(),
        currency_symbol: countryFormCurrSym.trim(),
        flag: countryFormFlag.trim() || countryFormCode.trim().toUpperCase(),
        display_order: Number(countryFormOrder),
        active: countryFormActive,
      };

      const url = editingCountry
        ? `/api/admin/settings/countries/${editingCountry.id}`
        : "/api/admin/settings/countries";
      const method = editingCountry ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to save country.");
      }

      showToast("success", s.common.success);
      setCountryModalOpen(false);
      fetchCountries();
    } catch (err: any) {
      setCountryError(err.message || "Failed to save country.");
    } finally {
      setSavingCountry(false);
    }
  };

  const handleToggleCountryActive = async (c: AdminCountry) => {
    try {
      const res = await fetch(`/api/admin/settings/countries/${c.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !c.active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to toggle status.");
      setCountries((prev) =>
        prev.map((item) => (item.id === c.id ? { ...item, active: !c.active } : item))
      );
      showToast("success", s.common.success);
    } catch (err: any) {
      showToast("error", err.message || "Failed to toggle country status.");
    }
  };

  const handleDeleteCountryConfirm = async () => {
    if (!deletingCountry) return;
    try {
      setDeletingCountryLoading(true);
      const res = await fetch(`/api/admin/settings/countries/${deletingCountry.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete country.");
      showToast("success", data.message || "Country deleted.");
      setDeletingCountry(null);
      fetchCountries();
    } catch (err: any) {
      showToast("error", err.message || "Failed to delete country.");
      setDeletingCountry(null);
    } finally {
      setDeletingCountryLoading(false);
    }
  };

  const filteredCountries = useMemo(() => {
    return countries.filter((c) => {
      const matchSearch =
        c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
        c.code.toLowerCase().includes(countrySearch.toLowerCase()) ||
        c.currency_code.toLowerCase().includes(countrySearch.toLowerCase());
      const matchStatus =
        countryStatusFilter === "all" ||
        (countryStatusFilter === "active" ? c.active : !c.active);
      return matchSearch && matchStatus;
    });
  }, [countries, countrySearch, countryStatusFilter]);

  // =========================================================================
  // 2. EXCHANGE RATES STATE & LOGIC
  // =========================================================================
  const [rates, setRates] = useState<AdminExchangeRate[]>([]);
  const [baseCurrency, setBaseCurrency] = useState<string>("TRY");
  const [loadingRates, setLoadingRates] = useState<boolean>(true);
  const [ratesSearch, setRatesSearch] = useState<string>("");
  const [ratesFilter, setRatesFilter] = useState<"all" | "active" | "inactive" | "manual" | "frankfurter">("all");
  const [lastSyncDate, setLastSyncDate] = useState<string | null>(null);
  const [syncingRates, setSyncingRates] = useState<boolean>(false);

  // Rate Edit Modal
  const [editingRate, setEditingRate] = useState<AdminExchangeRate | null>(null);
  const [rateFormValue, setRateFormValue] = useState<string>("");
  const [rateFormActive, setRateFormActive] = useState<boolean>(true);
  const [savingRate, setSavingRate] = useState<boolean>(false);
  const [rateError, setRateError] = useState<string | null>(null);

  const fetchRates = async () => {
    try {
      setLoadingRates(true);
      const res = await fetch("/api/admin/settings/rates");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch exchange rates.");
      setRates(data.rates || []);
      setBaseCurrency(data.base_currency || "TRY");
      setLastSyncDate(data.last_updated || null);
    } catch (err: any) {
      showToast("error", err.message || "Failed to load exchange rates.");
    } finally {
      setLoadingRates(false);
    }
  };

  const handleSyncRates = async () => {
    try {
      setSyncingRates(true);
      const res = await fetch("/api/admin/settings/rates/refresh", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || s.exchangeRates.syncError);
      showToast("success", data.message || s.exchangeRates.syncSuccess);
      fetchRates();
    } catch (err: any) {
      showToast("error", err.message || s.exchangeRates.syncError);
    } finally {
      setSyncingRates(false);
    }
  };

  const handleOpenEditRate = (r: AdminExchangeRate) => {
    setEditingRate(r);
    setRateFormValue(r.rate.toString());
    setRateFormActive(r.active);
    setRateError(null);
  };

  const handleSaveRate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRate) return;
    try {
      setSavingRate(true);
      setRateError(null);

      const num = parseFloat(rateFormValue);
      if (isNaN(num) || num <= 0) {
        throw new Error("Exchange rate must be a valid positive number.");
      }

      const res = await fetch(`/api/admin/settings/rates/${editingRate.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rate: num,
          active: rateFormActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save exchange rate.");

      showToast("success", s.common.success);
      setEditingRate(null);
      fetchRates();
    } catch (err: any) {
      setRateError(err.message || "Failed to save exchange rate.");
    } finally {
      setSavingRate(false);
    }
  };

  const handleToggleRateActive = async (r: AdminExchangeRate) => {
    if (r.currency_code === "TRY") {
      showToast("error", "The base currency (TRY) cannot be deactivated.");
      return;
    }
    try {
      const res = await fetch(`/api/admin/settings/rates/${r.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !r.active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to toggle rate status.");
      setRates((prev) =>
        prev.map((item) => (item.id === r.id ? { ...item, active: !r.active } : item))
      );
      showToast("success", s.common.success);
    } catch (err: any) {
      showToast("error", err.message || "Failed to toggle status.");
    }
  };

  const handleResetRateToAutomated = async (r: AdminExchangeRate) => {
    try {
      const res = await fetch(`/api/admin/settings/rates/${r.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset_to_automated: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reset rate.");
      showToast("success", "Rate marked for automated Frankfurter synchronizations.");
      fetchRates();
    } catch (err: any) {
      showToast("error", err.message || "Failed to reset rate.");
    }
  };

  const filteredRates = useMemo(() => {
    return rates.filter((r) => {
      const matchSearch = r.currency_code.toUpperCase().includes(ratesSearch.toUpperCase());
      let matchFilter = true;
      if (ratesFilter === "active") matchFilter = r.active;
      else if (ratesFilter === "inactive") matchFilter = !r.active;
      else if (ratesFilter === "manual") matchFilter = r.source === "manual";
      else if (ratesFilter === "frankfurter") matchFilter = r.source === "frankfurter";
      return matchSearch && matchFilter;
    });
  }, [rates, ratesSearch, ratesFilter]);

  // =========================================================================
  // 3. SHIPPING RATES STATE & LOGIC
  // =========================================================================
  const [shippingRates, setShippingRates] = useState<AdminShippingRate[]>([]);
  const [unconfiguredCountries, setUnconfiguredCountries] = useState<AdminCountry[]>([]);
  const [loadingShipping, setLoadingShipping] = useState<boolean>(true);
  const [shippingSearch, setShippingSearch] = useState<string>("");
  const [shippingViewMode, setShippingViewMode] = useState<"configured" | "unconfigured">("configured");
  const [shippingStatusFilter, setShippingStatusFilter] = useState<"all" | "active" | "inactive">("all");

  // Shipping Modal
  const [shippingModalOpen, setShippingModalOpen] = useState<boolean>(false);
  const [editingShipping, setEditingShipping] = useState<AdminShippingRate | null>(null);
  const [shippingFormCountryId, setShippingFormCountryId] = useState<string>("");
  const [shippingFormPrice, setShippingFormPrice] = useState<string>("");
  const [shippingFormCurrency, setShippingFormCurrency] = useState<string>("USD");
  const [shippingFormActive, setShippingFormActive] = useState<boolean>(true);
  const [savingShipping, setSavingShipping] = useState<boolean>(false);
  const [shippingError, setShippingError] = useState<string | null>(null);

  // Shipping Delete Modal
  const [deletingShipping, setDeletingShipping] = useState<AdminShippingRate | null>(null);
  const [deletingShippingLoading, setDeletingShippingLoading] = useState<boolean>(false);

  const fetchShipping = async () => {
    try {
      setLoadingShipping(true);
      const res = await fetch("/api/admin/settings/shipping");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch shipping rates.");
      setShippingRates(data.shipping_rates || []);
      setUnconfiguredCountries(data.unconfigured_countries || []);
    } catch (err: any) {
      showToast("error", err.message || "Failed to load shipping tariffs.");
    } finally {
      setLoadingShipping(false);
    }
  };

  const handleOpenAddShipping = (preselectedCountryId?: string) => {
    setEditingShipping(null);
    setShippingFormCountryId(preselectedCountryId || (unconfiguredCountries[0]?.id || ""));
    setShippingFormPrice("");
    setShippingFormCurrency("USD");
    setShippingFormActive(true);
    setShippingError(null);
    setShippingModalOpen(true);
  };

  const handleOpenEditShipping = (sRate: AdminShippingRate) => {
    setEditingShipping(sRate);
    setShippingFormCountryId(sRate.country_id);
    setShippingFormPrice(sRate.shipping_price.toString());
    setShippingFormCurrency(sRate.currency_code);
    setShippingFormActive(sRate.active);
    setShippingError(null);
    setShippingModalOpen(true);
  };

  const handleSaveShipping = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingShipping(true);
      setShippingError(null);

      const price = parseFloat(shippingFormPrice);
      if (isNaN(price) || price < 0) {
        throw new Error("Shipping price must be a valid non-negative number.");
      }

      if (!editingShipping && !shippingFormCountryId) {
        throw new Error("Destination country is required.");
      }

      const url = editingShipping
        ? `/api/admin/settings/shipping/${editingShipping.id}`
        : "/api/admin/settings/shipping";
      const method = editingShipping ? "PATCH" : "POST";
      const payload: Record<string, any> = {
        shipping_price: price,
        currency_code: shippingFormCurrency.trim().toUpperCase() || "USD",
        active: shippingFormActive,
      };

      if (!editingShipping) {
        payload.country_id = shippingFormCountryId;
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save shipping rate.");

      showToast("success", s.common.success);
      setShippingModalOpen(false);
      fetchShipping();
      fetchCountries();
    } catch (err: any) {
      setShippingError(err.message || "Failed to save shipping rate.");
    } finally {
      setSavingShipping(false);
    }
  };

  const handleToggleShippingActive = async (sRate: AdminShippingRate) => {
    try {
      const res = await fetch(`/api/admin/settings/shipping/${sRate.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !sRate.active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to toggle status.");
      setShippingRates((prev) =>
        prev.map((item) => (item.id === sRate.id ? { ...item, active: !sRate.active } : item))
      );
      showToast("success", s.common.success);
    } catch (err: any) {
      showToast("error", err.message || "Failed to toggle status.");
    }
  };

  const handleDeleteShippingConfirm = async () => {
    if (!deletingShipping) return;
    try {
      setDeletingShippingLoading(true);
      const res = await fetch(`/api/admin/settings/shipping/${deletingShipping.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete tariff.");
      showToast("success", data.message || "Shipping tariff removed.");
      setDeletingShipping(null);
      fetchShipping();
      fetchCountries();
    } catch (err: any) {
      showToast("error", err.message || "Failed to delete tariff.");
      setDeletingShipping(null);
    } finally {
      setDeletingShippingLoading(false);
    }
  };

  const filteredShipping = useMemo(() => {
    return shippingRates.filter((sRate) => {
      const name = sRate.country?.name || "";
      const code = sRate.country?.code || "";
      const curr = sRate.currency_code || "";
      const matchSearch =
        name.toLowerCase().includes(shippingSearch.toLowerCase()) ||
        code.toLowerCase().includes(shippingSearch.toLowerCase()) ||
        curr.toLowerCase().includes(shippingSearch.toLowerCase());
      const matchStatus =
        shippingStatusFilter === "all" ||
        (shippingStatusFilter === "active" ? sRate.active : !sRate.active);
      return matchSearch && matchStatus;
    });
  }, [shippingRates, shippingSearch, shippingStatusFilter]);

  const filteredUnconfigured = useMemo(() => {
    return unconfiguredCountries.filter((c) => {
      return (
        c.name.toLowerCase().includes(shippingSearch.toLowerCase()) ||
        c.code.toLowerCase().includes(shippingSearch.toLowerCase()) ||
        c.currency_code.toLowerCase().includes(shippingSearch.toLowerCase())
      );
    });
  }, [unconfiguredCountries, shippingSearch]);

  // Initial Data Fetch
  useEffect(() => {
    fetchCountries();
    fetchRates();
    fetchShipping();
  }, []);

  return (
    <div className="space-y-8" dir={isRtl ? "rtl" : "ltr"}>
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed top-6 ${isRtl ? "left-6" : "right-6"} z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl text-sm font-medium shadow-xl transition-all border ${
            notification.type === "success"
              ? "bg-[#FFFFF4] border-emerald-500/30 text-emerald-900"
              : notification.type === "error"
              ? "bg-[#FFFFF4] border-rose-500/30 text-rose-900"
              : "bg-[#FFFFF4] border-[#B99558]/30 text-[#351E28]"
          }`}
        >
          {notification.type === "success" ? (
            <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl md:text-4xl text-[#351E28] tracking-tight">
          {s.pageTitle}
        </h1>
        <p className="mt-2 text-sm text-[#351E28]/70 max-w-3xl leading-relaxed">
          {s.pageSubtitle}
        </p>
      </div>

      {/* Tabs Row */}
      <div className="flex border-b border-[#351E28]/10 overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab("countries")}
          className={`flex items-center gap-2.5 px-5 py-3.5 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
            activeTab === "countries"
              ? "border-[#B99558] text-[#351E28]"
              : "border-transparent text-[#351E28]/60 hover:text-[#351E28] hover:border-[#351E28]/20"
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>{s.tabs.countries}</span>
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-xs bg-[#351E28]/5 text-[#351E28]/70">
            {countries.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("rates")}
          className={`flex items-center gap-2.5 px-5 py-3.5 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
            activeTab === "rates"
              ? "border-[#B99558] text-[#351E28]"
              : "border-transparent text-[#351E28]/60 hover:text-[#351E28] hover:border-[#351E28]/20"
          }`}
        >
          <Coins className="w-4 h-4" />
          <span>{s.tabs.exchangeRates}</span>
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-xs bg-[#351E28]/5 text-[#351E28]/70">
            {rates.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("shipping")}
          className={`flex items-center gap-2.5 px-5 py-3.5 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
            activeTab === "shipping"
              ? "border-[#B99558] text-[#351E28]"
              : "border-transparent text-[#351E28]/60 hover:text-[#351E28] hover:border-[#351E28]/20"
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>{s.tabs.shippingRates}</span>
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-xs bg-[#351E28]/5 text-[#351E28]/70">
            {shippingRates.length}
          </span>
          {unconfiguredCountries.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-800">
              {unconfiguredCountries.length}
            </span>
          )}
        </button>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: COUNTRIES */}
      {/* ===================================================================== */}
      {activeTab === "countries" && (
        <div className="space-y-6">
          {/* Countries Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-medium tracking-wider text-[#351E28]/60">
                  {s.countries.totalCountries}
                </span>
                <Globe className="w-4 h-4 text-[#B99558]" />
              </div>
              <div className="mt-3 font-serif text-3xl text-[#351E28]">{countries.length}</div>
            </div>

            <div className="p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-medium tracking-wider text-[#351E28]/60">
                  {s.countries.activeCountries}
                </span>
                <Check className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="mt-3 font-serif text-3xl text-[#351E28]">
                {countries.filter((c) => c.active).length}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-medium tracking-wider text-[#351E28]/60">
                  {s.countries.withShipping}
                </span>
                <Truck className="w-4 h-4 text-[#B99558]" />
              </div>
              <div className="mt-3 font-serif text-3xl text-[#351E28]">
                {countries.filter((c) => c.has_shipping_rate).length}
              </div>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative w-full md:w-80">
                <Search
                  className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-[#351E28]/40 ${
                    isRtl ? "right-3.5" : "left-3.5"
                  }`}
                />
                <input
                  type="text"
                  placeholder={s.countries.searchPlaceholder}
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  className={`w-full py-2.5 text-sm rounded-xl bg-[#FFFFF4] border border-[#351E28]/15 focus:outline-none focus:border-[#B99558] text-[#351E28] ${
                    isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
                  }`}
                />
              </div>

              {/* Status Filter Pills */}
              <div className="inline-flex rounded-xl bg-[#351E28]/5 p-1 text-xs">
                {(["all", "active", "inactive"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setCountryStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all capitalize ${
                      countryStatusFilter === st
                        ? "bg-[#FFFFF4] text-[#351E28] shadow-sm"
                        : "text-[#351E28]/60 hover:text-[#351E28]"
                    }`}
                  >
                    {st === "all"
                      ? s.common.filterAll
                      : st === "active"
                      ? s.common.filterActive
                      : s.common.filterInactive}
                  </button>
                ))}
              </div>
            </div>

            {/* Add Country Button */}
            <button
              onClick={handleOpenAddCountry}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#351E28] text-[#FFFFF4] hover:bg-[#351E28]/90 transition-all text-sm font-medium shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>{s.countries.addCountry}</span>
            </button>
          </div>

          {/* Countries Table */}
          <div className="rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-[#351E28]">
                <thead className="bg-[#351E28]/5 text-xs uppercase tracking-wider text-[#351E28]/60 font-semibold border-b border-[#351E28]/10">
                  <tr>
                    <th className="py-3.5 px-4">{s.countries.table.flag}</th>
                    <th className="py-3.5 px-4">{s.countries.table.name}</th>
                    <th className="py-3.5 px-4">{s.countries.table.code}</th>
                    <th className="py-3.5 px-4">{s.countries.table.currency}</th>
                    <th className="py-3.5 px-4">{s.countries.table.displayOrder}</th>
                    <th className="py-3.5 px-4">{s.countries.table.status}</th>
                    <th className="py-3.5 px-4">{s.countries.table.shippingStatus}</th>
                    <th className="py-3.5 px-4 text-right">{s.countries.table.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#351E28]/5">
                  {loadingCountries ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-[#351E28]/50">
                        <RefreshCw className="w-5 h-5 mx-auto animate-spin mb-2 text-[#B99558]" />
                        Loading destination countries...
                      </td>
                    </tr>
                  ) : filteredCountries.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-[#351E28]/60">
                        {s.countries.emptyState}
                      </td>
                    </tr>
                  ) : (
                    filteredCountries.map((c) => (
                      <tr key={c.id} className="hover:bg-[#351E28]/[0.02] transition-colors">
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#351E28]/5 font-mono text-xs font-semibold text-[#351E28]">
                            {c.flag || c.code}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-medium">{c.name}</td>
                        <td className="py-3.5 px-4 font-mono text-xs uppercase text-[#351E28]/70">
                          {c.code}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold">{c.currency_symbol}</span>
                            <span className="text-xs text-[#351E28]/60">({c.currency_code})</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs">{c.display_order}</td>
                        <td className="py-3.5 px-4">
                          <button
                            onClick={() => handleToggleCountryActive(c)}
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                              c.active
                                ? "bg-emerald-500/10 text-emerald-800 hover:bg-emerald-500/20"
                                : "bg-rose-500/10 text-rose-800 hover:bg-rose-500/20"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                                c.active ? "bg-emerald-600" : "bg-rose-600"
                              }`}
                            />
                            {c.active ? s.countries.active : s.countries.inactive}
                          </button>
                        </td>
                        <td className="py-3.5 px-4">
                          {c.has_shipping_rate ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800">
                              <Check className="w-3 h-3" />
                              {s.countries.hasShipping}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800">
                              <AlertCircle className="w-3 h-3" />
                              {s.countries.noShipping}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => handleOpenEditCountry(c)}
                              className="p-1.5 rounded-lg text-[#351E28]/60 hover:text-[#351E28] hover:bg-[#351E28]/10 transition-all"
                              title={s.countries.editCountry}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeletingCountry(c)}
                              className="p-1.5 rounded-lg text-rose-600/70 hover:text-rose-700 hover:bg-rose-50 transition-all"
                              title={s.countries.deleteCountry}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: EXCHANGE RATES */}
      {/* ===================================================================== */}
      {activeTab === "rates" && (
        <div className="space-y-6">
          {/* Base Currency Anchor Banner */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#351E28] to-[#452835] text-[#FFFFF4] shadow-sm relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="max-w-2xl space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#B99558]/30 text-[#FFFFF4] border border-[#B99558]/40">
                  <Coins className="w-3.5 h-3.5 text-[#B99558]" />
                  <span>{s.exchangeRates.baseBannerTitle}</span>
                </div>
                <h3 className="font-serif text-2xl tracking-tight">
                  Base Anchored Currency: Turkish Lira (TRY)
                </h3>
                <p className="text-xs md:text-sm text-[#FFFFF4]/80 leading-relaxed">
                  {s.exchangeRates.baseBannerDescription}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  onClick={handleSyncRates}
                  disabled={syncingRates}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#B99558] hover:bg-[#B99558]/90 text-[#FFFFF4] text-sm font-semibold transition-all shadow-md disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${syncingRates ? "animate-spin" : ""}`} />
                  <span>{syncingRates ? s.exchangeRates.syncing : s.exchangeRates.syncButton}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Rates Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-sm">
              <span className="text-xs uppercase font-medium tracking-wider text-[#351E28]/60">
                {s.exchangeRates.totalRates}
              </span>
              <div className="mt-3 font-serif text-3xl text-[#351E28]">{rates.length}</div>
            </div>

            <div className="p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-sm">
              <span className="text-xs uppercase font-medium tracking-wider text-[#351E28]/60">
                {s.exchangeRates.activeRates}
              </span>
              <div className="mt-3 font-serif text-3xl text-[#351E28]">
                {rates.filter((r) => r.active).length}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-sm">
              <span className="text-xs uppercase font-medium tracking-wider text-[#351E28]/60">
                {s.exchangeRates.manualRates}
              </span>
              <div className="mt-3 font-serif text-3xl text-[#351E28]">
                {rates.filter((r) => r.source === "manual").length}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-sm">
              <span className="text-xs uppercase font-medium tracking-wider text-[#351E28]/60">
                {s.exchangeRates.lastSync}
              </span>
              <div className="mt-3 text-sm font-medium text-[#351E28]">
                {lastSyncDate ? new Date(lastSyncDate).toLocaleDateString() : s.exchangeRates.never}
              </div>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative w-full md:w-80">
                <Search
                  className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-[#351E28]/40 ${
                    isRtl ? "right-3.5" : "left-3.5"
                  }`}
                />
                <input
                  type="text"
                  placeholder={s.exchangeRates.searchPlaceholder}
                  value={ratesSearch}
                  onChange={(e) => setRatesSearch(e.target.value)}
                  className={`w-full py-2.5 text-sm rounded-xl bg-[#FFFFF4] border border-[#351E28]/15 focus:outline-none focus:border-[#B99558] text-[#351E28] ${
                    isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
                  }`}
                />
              </div>

              {/* Source/Status Filters */}
              <div className="inline-flex rounded-xl bg-[#351E28]/5 p-1 text-xs">
                {(
                  [
                    { key: "all", label: s.exchangeRates.filterAll },
                    { key: "active", label: s.exchangeRates.filterActive },
                    { key: "inactive", label: s.exchangeRates.filterInactive },
                    { key: "manual", label: s.exchangeRates.filterManual },
                    { key: "frankfurter", label: s.exchangeRates.filterAutomated },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setRatesFilter(f.key)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                      ratesFilter === f.key
                        ? "bg-[#FFFFF4] text-[#351E28] shadow-sm"
                        : "text-[#351E28]/60 hover:text-[#351E28]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Rates Table */}
          <div className="rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-[#351E28]">
                <thead className="bg-[#351E28]/5 text-xs uppercase tracking-wider text-[#351E28]/60 font-semibold border-b border-[#351E28]/10">
                  <tr>
                    <th className="py-3.5 px-4">{s.exchangeRates.table.currency}</th>
                    <th className="py-3.5 px-4">{s.exchangeRates.table.rate}</th>
                    <th className="py-3.5 px-4">{s.exchangeRates.table.equivalent}</th>
                    <th className="py-3.5 px-4">{s.exchangeRates.table.source}</th>
                    <th className="py-3.5 px-4">{s.exchangeRates.table.rateDate}</th>
                    <th className="py-3.5 px-4">{s.exchangeRates.table.status}</th>
                    <th className="py-3.5 px-4 text-right">{s.exchangeRates.table.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#351E28]/5">
                  {loadingRates ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[#351E28]/50">
                        <RefreshCw className="w-5 h-5 mx-auto animate-spin mb-2 text-[#B99558]" />
                        Loading exchange rates...
                      </td>
                    </tr>
                  ) : filteredRates.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[#351E28]/60">
                        {s.exchangeRates.emptyState}
                      </td>
                    </tr>
                  ) : (
                    filteredRates.map((r) => {
                      const isBase = r.currency_code === "TRY";
                      const invRate = r.rate > 0 ? (1 / r.rate).toFixed(2) : "--";

                      return (
                        <tr key={r.id} className="hover:bg-[#351E28]/[0.02] transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-sm">{r.currency_code}</span>
                              {isBase && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#B99558]/20 text-[#351E28]">
                                  Base
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs">{r.rate}</td>
                          <td className="py-3.5 px-4 text-xs text-[#351E28]/70">
                            {isBase ? "1 TRY = 1.00 TRY" : `1 ${r.currency_code} ≈ ${invRate} TRY`}
                          </td>
                          <td className="py-3.5 px-4">
                            {r.source === "manual" ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/15 text-amber-900 border border-amber-500/20">
                                <Edit2 className="w-3 h-3 text-amber-700" />
                                {s.exchangeRates.sourceManual}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#351E28]/5 text-[#351E28]/70">
                                {s.exchangeRates.sourceAutomated}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#351E28]/60">{r.rate_date}</td>
                          <td className="py-3.5 px-4">
                            <button
                              onClick={() => handleToggleRateActive(r)}
                              disabled={isBase}
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                                isBase
                                  ? "bg-emerald-500/10 text-emerald-800 cursor-default"
                                  : r.active
                                  ? "bg-emerald-500/10 text-emerald-800 hover:bg-emerald-500/20"
                                  : "bg-rose-500/10 text-rose-800 hover:bg-rose-500/20"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                                  r.active ? "bg-emerald-600" : "bg-rose-600"
                                }`}
                              />
                              {r.active ? s.countries.active : s.countries.inactive}
                            </button>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              {!isBase && (
                                <button
                                  onClick={() => handleOpenEditRate(r)}
                                  className="p-1.5 rounded-lg text-[#351E28]/60 hover:text-[#351E28] hover:bg-[#351E28]/10 transition-all"
                                  title={s.exchangeRates.editRate}
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                              )}
                              {r.source === "manual" && !isBase && (
                                <button
                                  onClick={() => handleResetRateToAutomated(r)}
                                  className="text-xs px-2.5 py-1 rounded-lg bg-[#351E28]/5 hover:bg-[#351E28]/10 text-[#351E28] font-medium transition-all"
                                  title={s.exchangeRates.resetToAutomated}
                                >
                                  {s.exchangeRates.resetToAutomated}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: SHIPPING RATES */}
      {/* ===================================================================== */}
      {activeTab === "shipping" && (
        <div className="space-y-6">
          {/* Shipping Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-sm">
              <span className="text-xs uppercase font-medium tracking-wider text-[#351E28]/60">
                {s.shippingRates.configuredDestinations}
              </span>
              <div className="mt-3 font-serif text-3xl text-[#351E28]">
                {shippingRates.length}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-sm">
              <span className="text-xs uppercase font-medium tracking-wider text-[#351E28]/60">
                {s.shippingRates.activeRates}
              </span>
              <div className="mt-3 font-serif text-3xl text-[#351E28]">
                {shippingRates.filter((r) => r.active).length}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-sm">
              <span className="text-xs uppercase font-medium tracking-wider text-[#351E28]/60">
                {s.shippingRates.unconfiguredCount}
              </span>
              <div className="mt-3 font-serif text-3xl text-[#351E28]">
                {unconfiguredCountries.length}
              </div>
            </div>
          </div>

          {/* Sub Navigation: Configured vs Unconfigured */}
          <div className="flex border-b border-[#351E28]/10 gap-2">
            <button
              onClick={() => setShippingViewMode("configured")}
              className={`pb-3 text-sm font-semibold border-b-2 transition-all ${
                shippingViewMode === "configured"
                  ? "border-[#B99558] text-[#351E28]"
                  : "border-transparent text-[#351E28]/50 hover:text-[#351E28]"
              }`}
            >
              {s.shippingRates.tabConfigured} ({shippingRates.length})
            </button>
            <button
              onClick={() => setShippingViewMode("unconfigured")}
              className={`pb-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                shippingViewMode === "unconfigured"
                  ? "border-[#B99558] text-[#351E28]"
                  : "border-transparent text-[#351E28]/50 hover:text-[#351E28]"
              }`}
            >
              <span>{s.shippingRates.tabUnconfigured}</span>
              <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/15 text-amber-900 font-bold">
                {unconfiguredCountries.length}
              </span>
            </button>
          </div>

          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative w-full md:w-80">
                <Search
                  className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-[#351E28]/40 ${
                    isRtl ? "right-3.5" : "left-3.5"
                  }`}
                />
                <input
                  type="text"
                  placeholder={s.shippingRates.searchPlaceholder}
                  value={shippingSearch}
                  onChange={(e) => setShippingSearch(e.target.value)}
                  className={`w-full py-2.5 text-sm rounded-xl bg-[#FFFFF4] border border-[#351E28]/15 focus:outline-none focus:border-[#B99558] text-[#351E28] ${
                    isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
                  }`}
                />
              </div>

              {shippingViewMode === "configured" && (
                <div className="inline-flex rounded-xl bg-[#351E28]/5 p-1 text-xs">
                  {(["all", "active", "inactive"] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setShippingStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg font-medium transition-all capitalize ${
                        shippingStatusFilter === st
                          ? "bg-[#FFFFF4] text-[#351E28] shadow-sm"
                          : "text-[#351E28]/60 hover:text-[#351E28]"
                      }`}
                    >
                      {st === "all"
                        ? s.common.filterAll
                        : st === "active"
                        ? s.common.filterActive
                        : s.common.filterInactive}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {unconfiguredCountries.length > 0 && shippingViewMode === "configured" && (
              <button
                onClick={() => handleOpenAddShipping()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#351E28] text-[#FFFFF4] hover:bg-[#351E28]/90 transition-all text-sm font-medium shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>{s.shippingRates.addRate}</span>
              </button>
            )}
          </div>

          {/* VIEW: CONFIGURED TARIFFS */}
          {shippingViewMode === "configured" && (
            <div className="rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-[#351E28]">
                  <thead className="bg-[#351E28]/5 text-xs uppercase tracking-wider text-[#351E28]/60 font-semibold border-b border-[#351E28]/10">
                    <tr>
                      <th className="py-3.5 px-4">{s.shippingRates.table.destination}</th>
                      <th className="py-3.5 px-4">{s.shippingRates.table.shippingPrice}</th>
                      <th className="py-3.5 px-4">{s.shippingRates.table.status}</th>
                      <th className="py-3.5 px-4">{s.shippingRates.table.lastUpdated}</th>
                      <th className="py-3.5 px-4 text-right">{s.shippingRates.table.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#351E28]/5">
                    {loadingShipping ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-[#351E28]/50">
                          <RefreshCw className="w-5 h-5 mx-auto animate-spin mb-2 text-[#B99558]" />
                          Loading shipping tariffs...
                        </td>
                      </tr>
                    ) : filteredShipping.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-[#351E28]/60">
                          {s.shippingRates.emptyState}
                        </td>
                      </tr>
                    ) : (
                      filteredShipping.map((sRate) => (
                        <tr key={sRate.id} className="hover:bg-[#351E28]/[0.02] transition-colors">
                          <td className="py-3.5 px-4 font-medium">
                            <div className="flex items-center gap-2.5">
                              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#351E28]/5 font-mono text-xs font-semibold text-[#351E28]">
                                {sRate.country?.flag || sRate.country?.code || "🌐"}
                              </span>
                              <span>{sRate.country?.name || "Unknown Country"}</span>
                              <span className="font-mono text-xs text-[#351E28]/50 uppercase">
                                ({sRate.country?.code})
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-semibold">
                            {sRate.shipping_price.toFixed(2)} {sRate.currency_code}
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              onClick={() => handleToggleShippingActive(sRate)}
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                                sRate.active
                                  ? "bg-emerald-500/10 text-emerald-800 hover:bg-emerald-500/20"
                                  : "bg-rose-500/10 text-rose-800 hover:bg-rose-500/20"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                                  sRate.active ? "bg-emerald-600" : "bg-rose-600"
                                }`}
                              />
                              {sRate.active ? s.shippingRates.active : s.shippingRates.inactive}
                            </button>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#351E28]/60">
                            {sRate.updated_at
                              ? new Date(sRate.updated_at).toLocaleDateString()
                              : sRate.created_at
                              ? new Date(sRate.created_at).toLocaleDateString()
                              : "--"}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                onClick={() => handleOpenEditShipping(sRate)}
                                className="p-1.5 rounded-lg text-[#351E28]/60 hover:text-[#351E28] hover:bg-[#351E28]/10 transition-all"
                                title={s.shippingRates.editRate}
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeletingShipping(sRate)}
                                className="p-1.5 rounded-lg text-rose-600/70 hover:text-rose-700 hover:bg-rose-50 transition-all"
                                title={s.shippingRates.deleteRate}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: UNCONFIGURED COUNTRIES */}
          {shippingViewMode === "unconfigured" && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs md:text-sm text-amber-950 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="leading-relaxed">{s.shippingRates.unconfiguredNotice}</p>
              </div>

              <div className="rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-[#351E28]">
                    <thead className="bg-[#351E28]/5 text-xs uppercase tracking-wider text-[#351E28]/60 font-semibold border-b border-[#351E28]/10">
                      <tr>
                        <th className="py-3.5 px-4">{s.countries.table.flag}</th>
                        <th className="py-3.5 px-4">{s.countries.table.name}</th>
                        <th className="py-3.5 px-4">{s.countries.table.code}</th>
                        <th className="py-3.5 px-4">{s.countries.table.currency}</th>
                        <th className="py-3.5 px-4">{s.countries.table.status}</th>
                        <th className="py-3.5 px-4 text-right">{s.countries.table.actions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#351E28]/5">
                      {filteredUnconfigured.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-[#351E28]/60">
                            {s.shippingRates.emptyUnconfigured}
                          </td>
                        </tr>
                      ) : (
                        filteredUnconfigured.map((c) => (
                          <tr key={c.id} className="hover:bg-[#351E28]/[0.02] transition-colors">
                            <td className="py-3.5 px-4">
                              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#351E28]/5 font-mono text-xs font-semibold text-[#351E28]">
                                {c.flag || c.code}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-medium">{c.name}</td>
                            <td className="py-3.5 px-4 font-mono text-xs uppercase text-[#351E28]/70">
                              {c.code}
                            </td>
                            <td className="py-3.5 px-4">
                              {c.currency_symbol} ({c.currency_code})
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                  c.active
                                    ? "bg-emerald-50 text-emerald-800"
                                    : "bg-rose-50 text-rose-800"
                                }`}
                              >
                                {c.active ? s.countries.active : s.countries.inactive}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                onClick={() => handleOpenAddShipping(c.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#351E28] hover:bg-[#351E28]/90 text-[#FFFFF4] text-xs font-medium transition-all shadow-sm"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>{s.shippingRates.configureRateButton}</span>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: ADD / EDIT COUNTRY */}
      {/* ===================================================================== */}
      {countryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-[#FFFFF4] rounded-2xl max-w-lg w-full p-6 border border-[#351E28]/15 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#351E28]/10 pb-4">
              <h3 className="font-serif text-xl text-[#351E28]">
                {editingCountry ? s.countries.editCountry : s.countries.addCountry}
              </h3>
              <button
                onClick={() => setCountryModalOpen(false)}
                className="p-1.5 rounded-lg text-[#351E28]/60 hover:text-[#351E28] hover:bg-[#351E28]/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {countryError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{countryError}</span>
              </div>
            )}

            <form onSubmit={handleSaveCountry} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#351E28]/70 uppercase tracking-wider mb-1.5">
                    {s.countries.form.codeLabel}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={4}
                    placeholder="TR"
                    value={countryFormCode}
                    onChange={(e) => setCountryFormCode(e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#351E28]/15 bg-white text-[#351E28] focus:outline-none focus:border-[#B99558]"
                  />
                  <p className="mt-1 text-[11px] text-[#351E28]/50">{s.countries.form.codeHelp}</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#351E28]/70 uppercase tracking-wider mb-1.5">
                    {s.countries.form.flagLabel}
                  </label>
                  <input
                    type="text"
                    placeholder="TR or 🇹🇷"
                    value={countryFormFlag}
                    onChange={(e) => setCountryFormFlag(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#351E28]/15 bg-white text-[#351E28] focus:outline-none focus:border-[#B99558]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#351E28]/70 uppercase tracking-wider mb-1.5">
                  {s.countries.form.nameLabel}
                </label>
                <input
                  type="text"
                  required
                  placeholder={s.countries.form.namePlaceholder}
                  value={countryFormName}
                  onChange={(e) => setCountryFormName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#351E28]/15 bg-white text-[#351E28] focus:outline-none focus:border-[#B99558]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#351E28]/70 uppercase tracking-wider mb-1.5">
                    {s.countries.form.currencyCodeLabel}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={3}
                    placeholder="TRY"
                    value={countryFormCurrCode}
                    onChange={(e) => setCountryFormCurrCode(e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#351E28]/15 bg-white text-[#351E28] focus:outline-none focus:border-[#B99558]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#351E28]/70 uppercase tracking-wider mb-1.5">
                    {s.countries.form.currencySymbolLabel}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="₺"
                    value={countryFormCurrSym}
                    onChange={(e) => setCountryFormCurrSym(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#351E28]/15 bg-white text-[#351E28] focus:outline-none focus:border-[#B99558]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#351E28]/70 uppercase tracking-wider mb-1.5">
                  {s.countries.form.displayOrderLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  value={countryFormOrder}
                  onChange={(e) => setCountryFormOrder(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#351E28]/15 bg-white text-[#351E28] focus:outline-none focus:border-[#B99558]"
                />
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <input
                  type="checkbox"
                  id="countryActiveCheck"
                  checked={countryFormActive}
                  onChange={(e) => setCountryFormActive(e.target.checked)}
                  className="w-4 h-4 rounded text-[#B99558] focus:ring-[#B99558] border-[#351E28]/20"
                />
                <label htmlFor="countryActiveCheck" className="text-sm font-medium text-[#351E28]">
                  {s.countries.form.activeLabel}
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#351E28]/10">
                <button
                  type="button"
                  onClick={() => setCountryModalOpen(false)}
                  className="px-4 py-2 text-sm rounded-xl border border-[#351E28]/20 text-[#351E28] hover:bg-[#351E28]/5"
                >
                  {s.countries.form.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingCountry}
                  className="px-5 py-2 text-sm font-semibold rounded-xl bg-[#351E28] text-[#FFFFF4] hover:bg-[#351E28]/90 disabled:opacity-50"
                >
                  {savingCountry ? s.countries.form.saving : s.countries.form.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: DELETE COUNTRY CONFIRMATION */}
      {/* ===================================================================== */}
      {deletingCountry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-[#FFFFF4] rounded-2xl max-w-md w-full p-6 border border-[#351E28]/15 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-700">
              <AlertCircle className="w-6 h-6 flex-shrink-0" />
              <h3 className="font-serif text-lg font-bold text-[#351E28]">
                {s.countries.deleteConfirm.title}
              </h3>
            </div>
            <p className="text-sm text-[#351E28]/70 leading-relaxed">
              {s.countries.deleteConfirm.message}
            </p>
            <div className="p-3 rounded-xl bg-[#351E28]/5 text-xs text-[#351E28]/80 font-mono">
              Country: <span className="font-bold">{deletingCountry.name}</span> ({deletingCountry.code})
            </div>
            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setDeletingCountry(null)}
                className="px-4 py-2 text-sm rounded-xl border border-[#351E28]/20 text-[#351E28] hover:bg-[#351E28]/5"
              >
                {s.countries.deleteConfirm.cancel}
              </button>
              <button
                type="button"
                onClick={handleDeleteCountryConfirm}
                disabled={deletingCountryLoading}
                className="px-4 py-2 text-sm font-semibold rounded-xl bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {deletingCountryLoading
                  ? s.countries.deleteConfirm.deleting
                  : s.countries.deleteConfirm.confirm}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: MANUAL RATE ADJUSTMENT */}
      {/* ===================================================================== */}
      {editingRate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-[#FFFFF4] rounded-2xl max-w-md w-full p-6 border border-[#351E28]/15 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#351E28]/10 pb-4">
              <h3 className="font-serif text-xl text-[#351E28]">
                {s.exchangeRates.form.title}
              </h3>
              <button
                onClick={() => setEditingRate(null)}
                className="p-1.5 rounded-lg text-[#351E28]/60 hover:text-[#351E28] hover:bg-[#351E28]/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {rateError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{rateError}</span>
              </div>
            )}

            <form onSubmit={handleSaveRate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#351E28]/70 uppercase tracking-wider mb-1.5">
                  {s.exchangeRates.form.currencyLabel}
                </label>
                <div className="font-mono text-lg font-bold text-[#351E28] px-3.5 py-2 rounded-xl bg-[#351E28]/5">
                  {editingRate.currency_code} (Base: {editingRate.base_currency})
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#351E28]/70 uppercase tracking-wider mb-1.5">
                  {s.exchangeRates.form.rateLabel}
                </label>
                <input
                  type="number"
                  step="0.000001"
                  min="0.000001"
                  required
                  value={rateFormValue}
                  onChange={(e) => setRateFormValue(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm font-mono rounded-xl border border-[#351E28]/15 bg-white text-[#351E28] focus:outline-none focus:border-[#B99558]"
                />
                <p className="mt-1 text-[11px] text-[#351E28]/50">{s.exchangeRates.form.rateHelp}</p>
                {parseFloat(rateFormValue) > 0 && (
                  <p className="mt-1 text-xs text-[#B99558] font-medium">
                    1 {editingRate.currency_code} ≈{" "}
                    {(1 / parseFloat(rateFormValue)).toFixed(2)} TRY
                  </p>
                )}
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-950 flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                <span>{s.exchangeRates.form.manualNotice}</span>
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <input
                  type="checkbox"
                  id="rateActiveCheck"
                  checked={rateFormActive}
                  onChange={(e) => setRateFormActive(e.target.checked)}
                  className="w-4 h-4 rounded text-[#B99558] focus:ring-[#B99558] border-[#351E28]/20"
                />
                <label htmlFor="rateActiveCheck" className="text-sm font-medium text-[#351E28]">
                  {s.exchangeRates.form.activeLabel}
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#351E28]/10">
                <button
                  type="button"
                  onClick={() => setEditingRate(null)}
                  className="px-4 py-2 text-sm rounded-xl border border-[#351E28]/20 text-[#351E28] hover:bg-[#351E28]/5"
                >
                  {s.exchangeRates.form.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingRate}
                  className="px-5 py-2 text-sm font-semibold rounded-xl bg-[#351E28] text-[#FFFFF4] hover:bg-[#351E28]/90 disabled:opacity-50"
                >
                  {savingRate ? s.exchangeRates.form.saving : s.exchangeRates.form.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: ADD / EDIT SHIPPING TARIFF */}
      {/* ===================================================================== */}
      {shippingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-[#FFFFF4] rounded-2xl max-w-md w-full p-6 border border-[#351E28]/15 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#351E28]/10 pb-4">
              <h3 className="font-serif text-xl text-[#351E28]">
                {editingShipping ? s.shippingRates.editRate : s.shippingRates.addRate}
              </h3>
              <button
                onClick={() => setShippingModalOpen(false)}
                className="p-1.5 rounded-lg text-[#351E28]/60 hover:text-[#351E28] hover:bg-[#351E28]/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {shippingError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{shippingError}</span>
              </div>
            )}

            <form onSubmit={handleSaveShipping} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#351E28]/70 uppercase tracking-wider mb-1.5">
                  {s.shippingRates.form.countryLabel}
                </label>
                {editingShipping ? (
                  <div className="px-3.5 py-2 text-sm font-medium rounded-xl bg-[#351E28]/5 text-[#351E28]">
                    {editingShipping.country?.name} ({editingShipping.country?.code})
                  </div>
                ) : (
                  <select
                    required
                    value={shippingFormCountryId}
                    onChange={(e) => setShippingFormCountryId(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#351E28]/15 bg-white text-[#351E28] focus:outline-none focus:border-[#B99558]"
                  >
                    <option value="" disabled>
                      {s.shippingRates.form.countrySelectPlaceholder}
                    </option>
                    {unconfiguredCountries.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.code}) — {c.currency_code}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#351E28]/70 uppercase tracking-wider mb-1.5">
                    {s.shippingRates.form.priceLabel}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="14.00"
                    value={shippingFormPrice}
                    onChange={(e) => setShippingFormPrice(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#351E28]/15 bg-white text-[#351E28] focus:outline-none focus:border-[#B99558]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#351E28]/70 uppercase tracking-wider mb-1.5">
                    {s.shippingRates.form.currencyLabel}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={3}
                    placeholder="USD"
                    value={shippingFormCurrency}
                    onChange={(e) => setShippingFormCurrency(e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#351E28]/15 bg-white text-[#351E28] focus:outline-none focus:border-[#B99558]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <input
                  type="checkbox"
                  id="shippingActiveCheck"
                  checked={shippingFormActive}
                  onChange={(e) => setShippingFormActive(e.target.checked)}
                  className="w-4 h-4 rounded text-[#B99558] focus:ring-[#B99558] border-[#351E28]/20"
                />
                <label htmlFor="shippingActiveCheck" className="text-sm font-medium text-[#351E28]">
                  {s.shippingRates.form.activeLabel}
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#351E28]/10">
                <button
                  type="button"
                  onClick={() => setShippingModalOpen(false)}
                  className="px-4 py-2 text-sm rounded-xl border border-[#351E28]/20 text-[#351E28] hover:bg-[#351E28]/5"
                >
                  {s.shippingRates.form.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingShipping}
                  className="px-5 py-2 text-sm font-semibold rounded-xl bg-[#351E28] text-[#FFFFF4] hover:bg-[#351E28]/90 disabled:opacity-50"
                >
                  {savingShipping ? s.shippingRates.form.saving : s.shippingRates.form.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: DELETE SHIPPING TARIFF CONFIRMATION */}
      {/* ===================================================================== */}
      {deletingShipping && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-[#FFFFF4] rounded-2xl max-w-md w-full p-6 border border-[#351E28]/15 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-700">
              <AlertCircle className="w-6 h-6 flex-shrink-0" />
              <h3 className="font-serif text-lg font-bold text-[#351E28]">
                {s.shippingRates.deleteConfirm.title}
              </h3>
            </div>
            <p className="text-sm text-[#351E28]/70 leading-relaxed">
              {s.shippingRates.deleteConfirm.message}
            </p>
            <div className="p-3 rounded-xl bg-[#351E28]/5 text-xs text-[#351E28]/80 font-mono">
              Tariff:{" "}
              <span className="font-bold">
                {deletingShipping.country?.name} ({deletingShipping.shipping_price}{" "}
                {deletingShipping.currency_code})
              </span>
            </div>
            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setDeletingShipping(null)}
                className="px-4 py-2 text-sm rounded-xl border border-[#351E28]/20 text-[#351E28] hover:bg-[#351E28]/5"
              >
                {s.shippingRates.deleteConfirm.cancel}
              </button>
              <button
                type="button"
                onClick={handleDeleteShippingConfirm}
                disabled={deletingShippingLoading}
                className="px-4 py-2 text-sm font-semibold rounded-xl bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {deletingShippingLoading
                  ? s.shippingRates.deleteConfirm.deleting
                  : s.shippingRates.deleteConfirm.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
