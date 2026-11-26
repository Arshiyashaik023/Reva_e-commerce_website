const fs = require('fs');

const path = 'src/lib/adminTranslations.ts';
let content = fs.readFileSync(path, 'utf8');

const interfaceSnippet = `  dashboard: {
    pageTitle: string;
    pageSubtitle: string;
    refresh: string;
    refreshing: string;
    overviewCards: {
      totalOrders: string;
      paidOrders: string;
      pendingOrders: string;
      paidRevenue: string;
      activeProducts: string;
      lowStock: string;
      outOfStock: string;
      totalProductsNote: string;
      thresholdHelp: string;
      noRevenueYet: string;
    };
    salesSummary: {
      title: string;
      subtitle: string;
      currentMonth: string;
      previousMonth: string;
      paidOrders: string;
      paidRevenue: string;
      comparisonNote: string;
      noSalesInPeriod: string;
    };
    recentOrders: {
      title: string;
      subtitle: string;
      viewAllOrders: string;
      orderNumber: string;
      customer: string;
      date: string;
      status: string;
      payment: string;
      total: string;
      action: string;
      viewDetails: string;
      emptyState: string;
    };
    inventoryAlerts: {
      title: string;
      subtitle: string;
      thresholdBadge: string;
      viewAllProducts: string;
      product: string;
      color: string;
      size: string;
      stock: string;
      status: string;
      editProduct: string;
      unitsLeft: string;
      outOfStockBadge: string;
      healthyInventory: string;
    };
    quickLinks: {
      title: string;
      subtitle: string;
      products: string;
      productsDesc: string;
      orders: string;
      ordersDesc: string;
      categories: string;
      categoriesDesc: string;
      settings: string;
      settingsDesc: string;
      messages: string;
      messagesDesc: string;
      customers: string;
      customersDesc: string;
    };
    orderStatuses: {
      pending: string;
      processing: string;
      shipped: string;
      delivered: string;
      cancelled: string;
    };
    paymentStatuses: {
      pending: string;
      paid: string;
      failed: string;
      refunded: string;
    };
  };
`;

const enSnippet = `    dashboard: {
      pageTitle: "Store Overview & Executive Dashboard",
      pageSubtitle: "Live business metrics, verified order revenues, real-time inventory warnings, and recent activity from real Supabase data.",
      refresh: "Refresh Metrics",
      refreshing: "Refreshing...",
      overviewCards: {
        totalOrders: "Total Orders",
        paidOrders: "Paid Orders",
        pendingOrders: "Pending Orders",
        paidRevenue: "Verified Paid Revenue",
        activeProducts: "Active Catalog Products",
        lowStock: "Low-Stock Variants",
        outOfStock: "Out-of-Stock Variants",
        totalProductsNote: "products registered",
        thresholdHelp: "threshold: ≤ 5 units",
        noRevenueYet: "No paid orders yet",
      },
      salesSummary: {
        title: "Monthly Sales Performance",
        subtitle: "Verified revenue from completed customer payments, grouped strictly by transaction currency.",
        currentMonth: "Current Month",
        previousMonth: "Previous Month",
        paidOrders: "Paid Orders",
        paidRevenue: "Paid Revenue by Currency",
        comparisonNote: "Comparison against previous calendar month",
        noSalesInPeriod: "No paid transactions recorded in this period",
      },
      recentOrders: {
        title: "Recent Orders",
        subtitle: "Latest checkout activity across international destinations.",
        viewAllOrders: "View All Orders",
        orderNumber: "Order Number",
        customer: "Customer",
        date: "Date",
        status: "Fulfillment",
        payment: "Payment",
        total: "Total",
        action: "Action",
        viewDetails: "View Details",
        emptyState: "No customer orders placed yet.",
      },
      inventoryAlerts: {
        title: "Inventory Stock Watch",
        subtitle: "Variants requiring replenishment or currently unavailable.",
        thresholdBadge: "Alert Threshold: ≤ 5 units",
        viewAllProducts: "Manage Catalog",
        product: "Product",
        color: "Color",
        size: "Size",
        stock: "Quantity",
        status: "Status",
        editProduct: "Edit Product",
        unitsLeft: "units left",
        outOfStockBadge: "Out of Stock",
        healthyInventory: "All product variants have healthy stock levels above the alert threshold.",
      },
      quickLinks: {
        title: "Administrative Hub & Shortcuts",
        subtitle: "Quick navigation into dedicated management modules.",
        products: "Product Catalog",
        productsDesc: "Add items, configure variants, adjust pricing & discounts.",
        orders: "Order Processing",
        ordersDesc: "Review checkout details, update fulfillment & shipping statuses.",
        categories: "Catalog Categories",
        categoriesDesc: "Organize taxonomy, cover images & storefront display order.",
        settings: "Store Settings & Tariffs",
        settingsDesc: "Manage destinations, currency rates & international shipping.",
        messages: "Customer Inquiries",
        messagesDesc: "Manage storefront contact submissions and customer requests.",
        customers: "Customer Profiles",
        customersDesc: "Inspect deduplicated customer directory and purchase histories.",
      },
      orderStatuses: {
        pending: "Pending",
        processing: "Processing",
        shipped: "Shipped",
        delivered: "Delivered",
        cancelled: "Cancelled",
      },
      paymentStatuses: {
        pending: "Pending Payment",
        paid: "Paid",
        failed: "Failed",
        refunded: "Refunded",
      },
    },
`;

const arSnippet = `    dashboard: {
      pageTitle: "نظرة عامة على المتجر ولوحة المؤشرات",
      pageSubtitle: "مؤشرات الأعمال الحية، إيرادات الطلبات المكتملة، تنبيهات المخزون الفورية، وأحدث العمليات من قاعدة بيانات ريفا.",
      refresh: "تحديث المؤشرات",
      refreshing: "جارٍ التحديث...",
      overviewCards: {
        totalOrders: "إجمالي الطلبات",
        paidOrders: "الطلبات المدفوعة",
        pendingOrders: "الطلبات المعلقة",
        paidRevenue: "إجمالي الإيرادات المدفوعة",
        activeProducts: "المنتجات المفعّلة",
        lowStock: "خيارات منخفضة المخزون",
        outOfStock: "خيارات نفدت كميتها",
        totalProductsNote: "منتج مسجل بالكتالوج",
        thresholdHelp: "حد التنبيه: 5 قطع أو أقل",
        noRevenueYet: "لا توجد طلبات مدفوعة بعد",
      },
      salesSummary: {
        title: "أداء المبيعات الشهري",
        subtitle: "الإيرادات المحققة من المدفوعات المكتملة، مصنفة بدقة حسب عملة الدفع الفعلية.",
        currentMonth: "الشهر الحالي",
        previousMonth: "الشهر السابق",
        paidOrders: "الطلبات المدفوعة",
        paidRevenue: "الإيرادات المدفوعة حسب العملة",
        comparisonNote: "مقارنة بالشهر التقويمي السابق",
        noSalesInPeriod: "لا توجد معاملات مدفوعة في هذه الفترة",
      },
      recentOrders: {
        title: "أحدث الطلبات",
        subtitle: "آخر عمليات الشراء المباشرة عبر الوجهات الدولية.",
        viewAllOrders: "عرض كافة الطلبات",
        orderNumber: "رقم الطلب",
        customer: "العميل",
        date: "التاريخ",
        status: "التنفيذ",
        payment: "الدفع",
        total: "الإجمالي",
        action: "إجراء",
        viewDetails: "عرض التفاصيل",
        emptyState: "لم يتم تسجيل أي طلبات حتى الآن.",
      },
      inventoryAlerts: {
        title: "مراقبة المخزون والتوريد",
        subtitle: "المقاسات والألوان التي تحتاج إلى إعادة تزويد أو التي نفدت كميتها.",
        thresholdBadge: "حد التنبيه: 5 قطع أو أقل",
        viewAllProducts: "إدارة الكتالوج",
        product: "المنتج",
        color: "اللون",
        size: "المقاس",
        stock: "الكمية",
        status: "الحالة",
        editProduct: "تعديل المنتج",
        unitsLeft: "قطع متبقية",
        outOfStockBadge: "نفد المخزون",
        healthyInventory: "جميع خيارات المنتجات تتمتع بمستويات مخزون آمنة أعلى من حد التنبيه.",
      },
      quickLinks: {
        title: "الوصول السريع للأقسام الإدارية",
        subtitle: "روابط مباشرة لإدارة كافة أقسام المتجر وعملياته.",
        products: "كتالوج المنتجات",
        productsDesc: "إضافة منتجات، تعديل الأسعار، وإدارة التخفيضات والخيارات.",
        orders: "إدارة الطلبات",
        ordersDesc: "متابعة الشحن والتوصيل وتحديث حالات الدفع والطلبات.",
        categories: "التصنيفات والأقسام",
        categoriesDesc: "تنظيم شجرة التصنيفات وصور الأغلفة وترتيب الظهور.",
        settings: "إعدادات المتجر والشحن",
        settingsDesc: "إدارة وجهات الشحن الدولي وأسعار الصرف والتعريفات.",
        messages: "استفسارات العملاء",
        messagesDesc: "متابعة رسائل نموذج التواصل والرد على استفسارات المشترين.",
        customers: "دليل العملاء",
        customersDesc: "استعراض ملفات العملاء الموحدة وسجل مشترياتهم السابقة.",
      },
      orderStatuses: {
        pending: "معلق",
        processing: "قيد المعالجة",
        shipped: "تم الشحن",
        delivered: "تم التسليم",
        cancelled: "ملغي",
      },
      paymentStatuses: {
        pending: "بانتظار الدفع",
        paid: "مدفوع",
        failed: "فشل الدفع",
        refunded: "مسترجع",
      },
    },
`;

// 1. Insert into AdminTranslations interface before footer
const ifaceMarker = '  footer: {\n    copyright: string;\n    confidential: string;\n  };\n}';
content = content.replace(ifaceMarker, interfaceSnippet + '\n' + ifaceMarker);

// 2. Insert into en: before footer
const enFooterMarker = `    footer: {\n      copyright: "REVA Haute Couture. All rights reserved.",\n      confidential: "Internal administrative system — authorized access only.",\n    },\n  },`;
content = content.replace(enFooterMarker, enSnippet + '\n' + enFooterMarker);

// 3. Insert into ar: before footer
const arFooterMarker = `    footer: {\n      copyright: "ريفا للأزياء الراقية. جميع الحقوق محفوظة.",\n      confidential: "نظام إداري داخلي — الدخول للمصرح لهم فقط.",\n    },\n  },\n};`;
content = content.replace(arFooterMarker, arSnippet + '\n' + arFooterMarker);

fs.writeFileSync(path, content, 'utf8');
console.log("Successfully patched dashboard translations in adminTranslations.ts!");
