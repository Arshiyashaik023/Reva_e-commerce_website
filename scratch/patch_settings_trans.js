const fs = require('fs');

const path = 'src/lib/adminTranslations.ts';
let content = fs.readFileSync(path, 'utf8');

const interfaceSnippet = `  storeSettings: {
    pageTitle: string;
    pageSubtitle: string;
    tabs: {
      countries: string;
      exchangeRates: string;
      shippingRates: string;
    };
    countries: {
      title: string;
      subtitle: string;
      searchPlaceholder: string;
      addCountry: string;
      editCountry: string;
      deleteCountry: string;
      totalCountries: string;
      activeCountries: string;
      withShipping: string;
      table: {
        flag: string;
        name: string;
        code: string;
        currency: string;
        displayOrder: string;
        status: string;
        shippingStatus: string;
        actions: string;
      };
      form: {
        codeLabel: string;
        codeHelp: string;
        nameLabel: string;
        namePlaceholder: string;
        currencyCodeLabel: string;
        currencySymbolLabel: string;
        flagLabel: string;
        displayOrderLabel: string;
        activeLabel: string;
        save: string;
        saving: string;
        cancel: string;
      };
      deleteConfirm: {
        title: string;
        message: string;
        confirm: string;
        cancel: string;
        deleting: string;
      };
      active: string;
      inactive: string;
      hasShipping: string;
      noShipping: string;
      emptyState: string;
    };
    exchangeRates: {
      title: string;
      subtitle: string;
      baseBannerTitle: string;
      baseBannerDescription: string;
      syncButton: string;
      syncing: string;
      searchPlaceholder: string;
      totalRates: string;
      activeRates: string;
      manualRates: string;
      lastSync: string;
      never: string;
      filterAll: string;
      filterActive: string;
      filterInactive: string;
      filterManual: string;
      filterAutomated: string;
      table: {
        currency: string;
        rate: string;
        equivalent: string;
        source: string;
        rateDate: string;
        lastUpdated: string;
        status: string;
        actions: string;
      };
      sourceAutomated: string;
      sourceManual: string;
      editRate: string;
      resetToAutomated: string;
      resetting: string;
      form: {
        title: string;
        currencyLabel: string;
        rateLabel: string;
        rateHelp: string;
        activeLabel: string;
        manualNotice: string;
        save: string;
        saving: string;
        cancel: string;
      };
      emptyState: string;
      syncSuccess: string;
      syncError: string;
    };
    shippingRates: {
      title: string;
      subtitle: string;
      addRate: string;
      editRate: string;
      deleteRate: string;
      searchPlaceholder: string;
      configuredDestinations: string;
      activeRates: string;
      unconfiguredCount: string;
      tabConfigured: string;
      tabUnconfigured: string;
      table: {
        destination: string;
        shippingPrice: string;
        baseEquivalent: string;
        status: string;
        lastUpdated: string;
        actions: string;
      };
      form: {
        countryLabel: string;
        countrySelectPlaceholder: string;
        priceLabel: string;
        currencyLabel: string;
        activeLabel: string;
        save: string;
        saving: string;
        cancel: string;
      };
      deleteConfirm: {
        title: string;
        message: string;
        confirm: string;
        cancel: string;
        deleting: string;
      };
      unconfiguredNotice: string;
      configureRateButton: string;
      active: string;
      inactive: string;
      emptyState: string;
      emptyUnconfigured: string;
    };
    common: {
      filterAll: string;
      filterActive: string;
      filterInactive: string;
      active: string;
      inactive: string;
      error: string;
      success: string;
    };
  };
`;

const enSnippet = `    storeSettings: {
      pageTitle: "Store Settings & Operations",
      pageSubtitle: "Manage international destinations, active currency exchange rates against TRY, and country-level shipping tariffs.",
      tabs: {
        countries: "Countries & Destinations",
        exchangeRates: "Currency Exchange Rates",
        shippingRates: "Shipping Tariffs",
      },
      countries: {
        title: "International Destinations",
        subtitle: "Manage supported shopping destinations, localized currency bindings, and storefront ordering priority.",
        searchPlaceholder: "Search by country name, code, or currency...",
        addCountry: "Add Country",
        editCountry: "Edit Country",
        deleteCountry: "Delete Country",
        totalCountries: "Total Countries",
        activeCountries: "Active on Storefront",
        withShipping: "With Shipping Tariffs",
        table: {
          flag: "Flag",
          name: "Country Name",
          code: "Code",
          currency: "Currency",
          displayOrder: "Order",
          status: "Status",
          shippingStatus: "Shipping Tariff",
          actions: "Actions",
        },
        form: {
          codeLabel: "Country Code (ISO 2-4)",
          codeHelp: "2 uppercase letters matching ISO 3166-1 (e.g. TR, AE, SA, US).",
          nameLabel: "Country Name (English)",
          namePlaceholder: "e.g., United Arab Emirates",
          currencyCodeLabel: "Currency Code (ISO 3-letter)",
          currencySymbolLabel: "Currency Symbol",
          flagLabel: "Flag / Badge Code",
          displayOrderLabel: "Display Order",
          activeLabel: "Active (Visible in Storefront Selectors)",
          save: "Save Country",
          saving: "Saving Country...",
          cancel: "Cancel",
        },
        deleteConfirm: {
          title: "Delete Destination Country",
          message: "Are you sure you want to remove this country? Countries with active shipping rates or past customer orders cannot be deleted and must be deactivated instead.",
          confirm: "Delete Permanently",
          cancel: "Cancel",
          deleting: "Deleting...",
        },
        active: "Active",
        inactive: "Inactive",
        hasShipping: "Tariff Configured",
        noShipping: "No Tariff Set",
        emptyState: "No countries found matching your criteria.",
      },
      exchangeRates: {
        title: "Currency Conversion & Base Rates",
        subtitle: "Live conversion multipliers anchored to Turkish Lira (TRY). Automated updates run via Frankfurter V2 API.",
        baseBannerTitle: "Base Currency: Turkish Lira (TRY ₺)",
        baseBannerDescription: "All product catalog prices and backend financial accounting are stored in TRY. Conversion rates convert from base TRY into customer-selected display currencies.",
        syncButton: "Sync from Frankfurter",
        syncing: "Synchronizing Rates...",
        searchPlaceholder: "Search currencies (USD, EUR, SAR, AED...)",
        totalRates: "Supported Currencies",
        activeRates: "Active Rates",
        manualRates: "Manual Overrides",
        lastSync: "Last Synced",
        never: "Never",
        filterAll: "All Currencies",
        filterActive: "Active",
        filterInactive: "Inactive",
        filterManual: "Manual Override",
        filterAutomated: "Frankfurter Auto",
        table: {
          currency: "Currency Code",
          rate: "Rate per 1 TRY",
          equivalent: "Base Conversion (1 Unit)",
          source: "Source",
          rateDate: "Rate Date",
          lastUpdated: "Last Updated",
          status: "Status",
          actions: "Actions",
        },
        sourceAutomated: "Frankfurter V2",
        sourceManual: "Manual Override",
        editRate: "Edit Rate",
        resetToAutomated: "Reset to Frankfurter",
        resetting: "Resetting...",
        form: {
          title: "Manual Exchange Rate Override",
          currencyLabel: "Currency Code",
          rateLabel: "Rate per 1 TRY (Multiplier)",
          rateHelp: "Example: If 1 TRY = 0.029 USD, enter 0.029.",
          activeLabel: "Active (Available in Storefront Currency Selector)",
          manualNotice: "Setting a manual rate protects it from being overwritten during automated Frankfurter synchronizations.",
          save: "Save Rate Override",
          saving: "Saving...",
          cancel: "Cancel",
        },
        emptyState: "No exchange rates found matching your filter.",
        syncSuccess: "Exchange rates updated successfully from Frankfurter.",
        syncError: "Failed to synchronize exchange rates.",
      },
      shippingRates: {
        title: "International Shipping Tariffs",
        subtitle: "Flat-rate shipping charges applied during customer checkout per destination country.",
        addRate: "Add Shipping Tariff",
        editRate: "Edit Shipping Tariff",
        deleteRate: "Delete Tariff",
        searchPlaceholder: "Search by destination country or code...",
        configuredDestinations: "Configured Countries",
        activeRates: "Active Tariffs",
        unconfiguredCount: "Unconfigured Countries",
        tabConfigured: "Configured Tariffs",
        tabUnconfigured: "Missing Shipping Tariffs",
        table: {
          destination: "Destination Country",
          shippingPrice: "Shipping Price",
          baseEquivalent: "Est. TRY Equivalent",
          status: "Status",
          lastUpdated: "Last Updated",
          actions: "Actions",
        },
        form: {
          countryLabel: "Destination Country",
          countrySelectPlaceholder: "Select a country...",
          priceLabel: "Shipping Fee (Fixed Amount)",
          currencyLabel: "Fee Currency Code (e.g. USD, TRY)",
          activeLabel: "Active (Chargeable at Checkout)",
          save: "Save Tariff",
          saving: "Saving Tariff...",
          cancel: "Cancel",
        },
        deleteConfirm: {
          title: "Delete Shipping Tariff",
          message: "Are you sure you want to remove this shipping tariff? Customers selecting this destination will not be able to checkout until a new rate is configured.",
          confirm: "Remove Tariff",
          cancel: "Cancel",
          deleting: "Removing...",
        },
        unconfiguredNotice: "These countries are present in your destination directory but have no shipping tariff configured. Customers selecting them will see 'Shipping Unavailable' at checkout.",
        configureRateButton: "Configure Tariff",
        active: "Active",
        inactive: "Inactive",
        emptyState: "No shipping tariffs found matching your search.",
        emptyUnconfigured: "All registered countries currently have shipping tariffs configured.",
      },
      common: {
        filterAll: "All",
        filterActive: "Active",
        filterInactive: "Inactive",
        active: "Active",
        inactive: "Inactive",
        error: "An error occurred while saving changes.",
        success: "Settings saved successfully.",
      },
    },
`;

const arSnippet = `    storeSettings: {
      pageTitle: "إعدادات المتجر والعمليات",
      pageSubtitle: "إدارة وجهات الشحن الدولية، أسعار صرف العملات مقابل الليرة التركية، وتعريفات الشحن للدول.",
      tabs: {
        countries: "الدول والوجهات",
        exchangeRates: "أسعار صرف العملات",
        shippingRates: "تعريفات الشحن",
      },
      countries: {
        title: "وجهات التسوق الدولية",
        subtitle: "إدارة الوجهات المدعومة للشراء، ربط العملات المحلية، وترتيب العرض في المتجر.",
        searchPlaceholder: "البحث باسم الدولة، الرمز، أو العملة...",
        addCountry: "إضافة دولة",
        editCountry: "تعديل الدولة",
        deleteCountry: "حذف الدولة",
        totalCountries: "إجمالي الدول",
        activeCountries: "مفعّلة بالمتجر",
        withShipping: "بتعريفة شحن",
        table: {
          flag: "العلم",
          name: "اسم الدولة",
          code: "الرمز",
          currency: "العملة",
          displayOrder: "الترتيب",
          status: "الحالة",
          shippingStatus: "حالة الشحن",
          actions: "إجراءات",
        },
        form: {
          codeLabel: "رمز الدولة (ISO 2-4)",
          codeHelp: "حرفان كبيران حسب معيار ISO 3166-1 (مثل TR، AE، SA، US).",
          nameLabel: "اسم الدولة (بالإنجليزية)",
          namePlaceholder: "مثال: United Arab Emirates",
          currencyCodeLabel: "رمز العملة (3 أحرف)",
          currencySymbolLabel: "رمز العملة النقدي",
          flagLabel: "رمز العلم أو الشارة",
          displayOrderLabel: "ترتيب الظهور",
          activeLabel: "مفعّلة (ظاهرة في قوائم المتجر)",
          save: "حفظ الدولة",
          saving: "جارٍ الحفظ...",
          cancel: "إلغاء",
        },
        deleteConfirm: {
          title: "حذف الدولة",
          message: "هل أنت متأكد من حذف هذه الدولة؟ الدول المرتبطة بأسعار شحن أو طلبات سابقة لا يمكن حذفها ويجب تعطيلها بدلاً من ذلك.",
          confirm: "تأكيد الحذف",
          cancel: "إلغاء",
          deleting: "جارٍ الحذف...",
        },
        active: "مفعّلة",
        inactive: "معطّلة",
        hasShipping: "تم تعيين سعر شحن",
        noShipping: "بدون سعر شحن",
        emptyState: "لم يتم العثور على أي دول مطابقة.",
      },
      exchangeRates: {
        title: "تحويل العملات وأسعار الصرف الأساسية",
        subtitle: "معاملات التحويل الحية المرتبطة بالليرة التركية (TRY). تتم المزامنة الآلية عبر واجهة Frankfurter V2.",
        baseBannerTitle: "العملة الأساسية للمتجر: الليرة التركية (TRY ₺)",
        baseBannerDescription: "جميع أسعار المنتجات والحسابات المحاسبية مخزنة بالليرة التركية. تُستخدم أسعار الصرف لتحويل المبالغ لعملات العرض التي يختارها العميل.",
        syncButton: "مزامنة من Frankfurter",
        syncing: "جارٍ مزامنة الأسعار...",
        searchPlaceholder: "البحث في العملات (USD, EUR, SAR, AED...)",
        totalRates: "العملات المدعومة",
        activeRates: "أسعار مفعّلة",
        manualRates: "تعديلات يدوية",
        lastSync: "آخر مزامنة",
        never: "أبداً",
        filterAll: "كافة العملات",
        filterActive: "مفعّلة",
        filterInactive: "معطّلة",
        filterManual: "تعديل يدوي",
        filterAutomated: "آلي (Frankfurter)",
        table: {
          currency: "رمز العملة",
          rate: "السعر مقابل 1 ليرة",
          equivalent: "التحويل الأساسي (1 وحدة)",
          source: "المصدر",
          rateDate: "تاريخ السعر",
          lastUpdated: "آخر تحديث",
          status: "الحالة",
          actions: "إجراءات",
        },
        sourceAutomated: "Frankfurter V2",
        sourceManual: "تعديل يدوي",
        editRate: "تعديل السعر",
        resetToAutomated: "إعادة للتحديث الآلي",
        resetting: "جارٍ الإعادة...",
        form: {
          title: "تعديل سعر الصرف يدوياً",
          currencyLabel: "رمز العملة",
          rateLabel: "السعر مقابل 1 ليرة تركية",
          rateHelp: "مثال: إذا كانت 1 ليرة = 0.029 دولار، أدخل 0.029.",
          activeLabel: "مفعّلة (متاحة في محدد العملات بالمتجر)",
          manualNotice: "تحديد سعر يدوي يحميه من الاستبدال أثناء عمليات المزامنة الآلية القادمة.",
          save: "حفظ السعر اليدوي",
          saving: "جارٍ الحفظ...",
          cancel: "إلغاء",
        },
        emptyState: "لم يتم العثور على عملات مطابقة للتصفية.",
        syncSuccess: "تم تحديث أسعار الصرف بنجاح من مزود Frankfurter.",
        syncError: "تعذر تحديث أسعار الصرف.",
      },
      shippingRates: {
        title: "تعريفات الشحن الدولي",
        subtitle: "رسوم الشحن الثابتة المطبقة عند الدفع لكل دولة وصول.",
        addRate: "إضافة تعريفة شحن",
        editRate: "تعديل تعريفة الشحن",
        deleteRate: "حذف التعريفة",
        searchPlaceholder: "البحث بالدولة أو رمزها...",
        configuredDestinations: "الدول المحددة",
        activeRates: "تعريفات مفعّلة",
        unconfiguredCount: "دول بدون تعريفة",
        tabConfigured: "التعريفات المعرّفة",
        tabUnconfigured: "دول غير محددة الشحن",
        table: {
          destination: "دولة الوصول",
          shippingPrice: "سعر الشحن",
          baseEquivalent: "المعادل التقريبي بالليرة",
          status: "الحالة",
          lastUpdated: "آخر تحديث",
          actions: "إجراءات",
        },
        form: {
          countryLabel: "دولة الوصول",
          countrySelectPlaceholder: "اختر دولة...",
          priceLabel: "رسوم الشحن (مبلغ ثابت)",
          currencyLabel: "عملة الرسوم (مثل USD، TRY)",
          activeLabel: "مفعّلة (تُطبّق عند الدفع)",
          save: "حفظ التعريفة",
          saving: "جارٍ الحفظ...",
          cancel: "إلغاء",
        },
        deleteConfirm: {
          title: "حذف تعريفة الشحن",
          message: "هل أنت متأكد من حذف تعريفة الشحن لهذه الدولة؟ لن يتمكن العملاء في هذه الوجهة من إتمام الطلب حتى يتم تحديد سعر شحن جديد.",
          confirm: "حذف التعريفة",
          cancel: "إلغاء",
          deleting: "جارٍ الحذف...",
        },
        unconfiguredNotice: "هذه الدول مسجلة في دليل الوجهات لكنها تفتقر إلى تعريفة شحن. سيظهر للعملاء في هذه الدول 'الشحن غير متاح' عند الدفع.",
        configureRateButton: "تعيين سعر شحن",
        active: "مفعّلة",
        inactive: "معطّلة",
        emptyState: "لا توجد تعريفات شحن مطابقة لبحثك.",
        emptyUnconfigured: "جميع الدول المسجلة لديها تعريفات شحن محددة حالياً.",
      },
      common: {
        filterAll: "الكل",
        filterActive: "مفعّلة",
        filterInactive: "معطّلة",
        active: "مفعّلة",
        inactive: "معطّلة",
        error: "حدث خطأ أثناء حفظ التغييرات.",
        success: "تم حفظ الإعدادات بنجاح.",
      },
    },
`;

// 1. Insert into interface AdminTranslations before `footer: {`
const ifaceMarker = '  footer: {\n    copyright: string;\n    confidential: string;\n  };\n}';
if (!content.includes(ifaceMarker)) {
  console.error("Could not find interface footer marker");
  process.exit(1);
}
content = content.replace(ifaceMarker, interfaceSnippet + '\n' + ifaceMarker);

// 2. Insert into en: before footer:
const enFooterMarker = `    footer: {\n      copyright: "REVA Haute Couture. All rights reserved.",\n      confidential: "Internal administrative system — authorized access only.",\n    },\n  },`;
if (!content.includes(enFooterMarker)) {
  console.error("Could not find en footer marker");
  process.exit(1);
}
content = content.replace(enFooterMarker, enSnippet + '\n' + enFooterMarker);

// 3. Insert into ar: before footer:
const arFooterMarker = `    footer: {\n      copyright: "ريفا للأزياء الراقية. جميع الحقوق محفوظة.",\n      confidential: "نظام إداري داخلي — الدخول للمصرح لهم فقط.",\n    },\n  },\n};`;
if (!content.includes(arFooterMarker)) {
  console.error("Could not find ar footer marker");
  process.exit(1);
}
content = content.replace(arFooterMarker, arSnippet + '\n' + arFooterMarker);

fs.writeFileSync(path, content, 'utf8');
console.log("Successfully patched adminTranslations.ts!");
