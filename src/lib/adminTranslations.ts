export type AdminLanguage = "en" | "ar";

export interface NavItemTranslation {
  title: string;
  description: string;
}

export interface AdminTranslations {
  brand: {
    name: string;
    tagline: string;
    portalTag: string;
  };
  navigation: {
    dashboard: string;
    orders: string;
    products: string;
    categories: string;
    content: string;
    heroSlides: string;
    reviews: string;
    instagramReels: string;
    messages: string;
    newsletter: string;
    customers: string;
    settings: string;
    groups: {
      overview: string;
      commerce: string;
      marketing: string;
      inquiries: string;
      system: string;
    };
  };
  header: {
    verifiedBadge: string;
    viewStorefront: string;
    logout: string;
    loggingOut: string;
    languageToggle: string;
    menuOpen: string;
    menuClose: string;
  };
  placeholders: {
    statusBadge: string;
    readyTitle: string;
    architectureNote: string;
    backToDashboard: string;
    sections: {
      orders: NavItemTranslation;
      products: NavItemTranslation;
      categories: NavItemTranslation;
      content: NavItemTranslation;
      heroSlides: NavItemTranslation;
      reviews: NavItemTranslation;
      instagramReels: NavItemTranslation;
      messages: NavItemTranslation;
      newsletter: NavItemTranslation;
      customers: NavItemTranslation;
      settings: NavItemTranslation;
    };
  };
  orders: {
    pageTitle: string;
    pageSubtitle: string;
    searchPlaceholder: string;
    filterStatusAll: string;
    filterPaymentAll: string;
    filterStatusLabel: string;
    filterPaymentLabel: string;
    sortByLabel: string;
    sortNewest: string;
    sortOldest: string;
    sortHighestAmount: string;
    sortLowestAmount: string;
    orderNumber: string;
    date: string;
    customer: string;
    total: string;
    status: string;
    payment: string;
    actions: string;
    viewDetails: string;
    backToOrders: string;
    emptyTitle: string;
    emptySubtitle: string;
    noResultsTitle: string;
    noResultsSubtitle: string;
    clearFilters: string;
    loading: string;
    errorLoading: string;
    paginationShowing: string;
    paginationOf: string;
    paginationOrders: string;
    previous: string;
    next: string;
    totalOrdersCount: string;
    statuses: {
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
    details: {
      orderSummary: string;
      orderDate: string;
      lastUpdated: string;
      statusManagement: string;
      updateStatus: string;
      updatingStatus: string;
      statusUpdatedSuccess: string;
      statusUpdateError: string;
      paymentStatusNotice: string;
      paymentStatusNoticeDesc: string;
      paymentMethod: string;
      customerInfo: string;
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      shippingDestination: string;
      deliveryAddress: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
      orderItems: string;
      item: string;
      size: string;
      color: string;
      quantity: string;
      unitPrice: string;
      originalPrice: string;
      discount: string;
      lineTotal: string;
      historicalSnapshotNotice: string;
      financialSummary: string;
      subtotal: string;
      discountTotal: string;
      shippingFee: string;
      totalAmount: string;
      adminNotes: string;
      adminNotesSubtitle: string;
      adminNotesPlaceholder: string;
      saveNotes: string;
      savingNotes: string;
      notesSavedSuccess: string;
      notesSaveError: string;
      confidentialNotice: string;
      notFoundTitle: string;
      notFoundSubtitle: string;
    };
  };
  footer: {
    copyright: string;
    confidential: string;
  };
}

export const adminTranslations: Record<AdminLanguage, AdminTranslations> = {
  en: {
    brand: {
      name: "REVA",
      tagline: "MODEST HAUTE COUTURE",
      portalTag: "Portal",
    },
    navigation: {
      dashboard: "Dashboard",
      orders: "Orders",
      products: "Products",
      categories: "Categories",
      content: "Homepage Content",
      heroSlides: "Hero Slides",
      reviews: "Customer Reviews",
      instagramReels: "Instagram Reels",
      messages: "Inquiries & Messages",
      newsletter: "Newsletter Subscribers",
      customers: "Customer Directory",
      settings: "Store Settings",
      groups: {
        overview: "Overview",
        commerce: "Commerce & Catalog",
        marketing: "Editorial & Content",
        inquiries: "Customers & Inquiries",
        system: "Configuration",
      },
    },
    header: {
      verifiedBadge: "Verified Admin",
      viewStorefront: "View Storefront",
      logout: "Sign Out",
      loggingOut: "Signing out...",
      languageToggle: "Switch Language",
      menuOpen: "Open Navigation Menu",
      menuClose: "Close Navigation Menu",
    },
    placeholders: {
      statusBadge: "Phase Architecture Ready",
      readyTitle: "Section Architecture Ready",
      architectureNote:
        "This administrative section has been structured in the navigation shell and will be linked to database operations in its designated roadmap phase.",
      backToDashboard: "Return to Dashboard",
      sections: {
        orders: {
          title: "Order Management",
          description:
            "Live order processing, status pipelines (Pending, Processing, Shipped, Delivered), shipping tracking numbers, and administrative notes.",
        },
        products: {
          title: "Product Catalog",
          description:
            "Create, edit, archive editorial garments, configure multi-currency base prices, manage variants, and synchronize inventory quantities.",
        },
        categories: {
          title: "Garment Categories",
          description:
            "Manage category taxonomy (Abayas, Dresses, Sets, Hijabs), multi-lingual metadata (EN, TR, AR), and display ordering.",
        },
        content: {
          title: "Homepage Editorial Content",
          description:
            "Curate the storefront homepage experience, hero banner slides, customer testimonial reviews, and embedded Instagram reels.",
        },
        heroSlides: {
          title: "Hero Banner Carousel",
          description:
            "Upload editorial imagery, configure luxury typography overlays, call-to-action buttons, and slide sequencing.",
        },
        reviews: {
          title: "Testimonial Reviews",
          description:
            "Moderate, approve, and curate authentic customer reviews and ratings displayed on the homepage showcase.",
        },
        instagramReels: {
          title: "Social Instagram Reels",
          description:
            "Manage curated social video reels, video media links, cover thumbnails, captions, and publication status.",
        },
        messages: {
          title: "Customer Inquiries",
          description:
            "Inbox for messages submitted via the storefront contact form. Filter by unread, in-progress, and resolved status.",
        },
        newsletter: {
          title: "Newsletter Subscribers",
          description:
            "View and export subscriber emails collected from the storefront footer subscription portal for marketing campaigns.",
        },
        customers: {
          title: "Customer Directory",
          description:
            "Browse guest checkout profiles, delivery addresses, order counts, and lifetime order values.",
        },
        settings: {
          title: "Store Settings & Rates",
          description:
            "Manage international shipping zones, free shipping thresholds, and inspect real-time automated exchange rate sync.",
        },
      },
    },
    orders: {
      pageTitle: "Order Management",
      pageSubtitle: "Live order processing, status pipelines, customer destinations, and fulfillment tracking.",
      searchPlaceholder: "Search by order #, customer name, or email...",
      filterStatusAll: "All Statuses",
      filterPaymentAll: "All Payment States",
      filterStatusLabel: "Order Status",
      filterPaymentLabel: "Payment Status",
      sortByLabel: "Sort By",
      sortNewest: "Newest First",
      sortOldest: "Oldest First",
      sortHighestAmount: "Highest Amount",
      sortLowestAmount: "Lowest Amount",
      orderNumber: "Order Number",
      date: "Date",
      customer: "Customer",
      total: "Total",
      status: "Order Status",
      payment: "Payment Status",
      actions: "Actions",
      viewDetails: "View Details",
      backToOrders: "Back to Orders",
      emptyTitle: "No Orders Yet",
      emptySubtitle: "Orders placed by customers through the storefront checkout will appear here.",
      noResultsTitle: "No Matching Orders Found",
      noResultsSubtitle: "Try adjusting your search terms or clearing your status filters.",
      clearFilters: "Clear Filters",
      loading: "Loading orders...",
      errorLoading: "Failed to load orders. Please refresh the page.",
      paginationShowing: "Showing",
      paginationOf: "of",
      paginationOrders: "orders",
      previous: "Previous",
      next: "Next",
      totalOrdersCount: "Total Orders",
      statuses: {
        pending: "Pending",
        processing: "Processing",
        shipped: "Shipped",
        delivered: "Delivered",
        cancelled: "Cancelled",
      },
      paymentStatuses: {
        pending: "Pending",
        paid: "Paid",
        failed: "Failed",
        refunded: "Refunded",
      },
      details: {
        orderSummary: "Order Overview",
        orderDate: "Order Placed",
        lastUpdated: "Last Updated",
        statusManagement: "Order Status Pipeline",
        updateStatus: "Update Status",
        updatingStatus: "Updating...",
        statusUpdatedSuccess: "Order status updated successfully",
        statusUpdateError: "Failed to update order status",
        paymentStatusNotice: "Payment Status is Read-Only",
        paymentStatusNoticeDesc: "Payment statuses cannot be manually simulated or modified from the administration console to preserve accounting integrity.",
        paymentMethod: "Payment Method",
        customerInfo: "Customer Details",
        customerName: "Customer Name",
        customerEmail: "Email Address",
        customerPhone: "Phone Number",
        shippingDestination: "Shipping & Delivery Destination",
        deliveryAddress: "Delivery Street Address",
        city: "City",
        state: "State / Province",
        postalCode: "Postal Code",
        country: "Country",
        orderItems: "Purchased Garments",
        item: "Garment",
        size: "Size",
        color: "Color",
        quantity: "Qty",
        unitPrice: "Unit Price",
        originalPrice: "Original Price",
        discount: "Discount",
        lineTotal: "Line Total",
        historicalSnapshotNotice: "Historical order snapshot: Garment specifications, pricing, and discounts are preserved exactly as purchased even if catalog records change.",
        financialSummary: "Financial Breakdown",
        subtotal: "Subtotal",
        discountTotal: "Total Discount",
        shippingFee: "Shipping Fee",
        totalAmount: "Grand Total",
        adminNotes: "Internal Administrative Notes",
        adminNotesSubtitle: "Confidential internal memos for store administrators. Never displayed on the public storefront or visible to customers.",
        adminNotesPlaceholder: "Add internal notes regarding this order (e.g., shipping updates, customer special requests, verification logs)...",
        saveNotes: "Save Notes",
        savingNotes: "Saving...",
        notesSavedSuccess: "Internal notes saved successfully",
        notesSaveError: "Failed to save internal notes",
        confidentialNotice: "Confidential: Authorized administrative team only.",
        notFoundTitle: "Order Not Found",
        notFoundSubtitle: "The requested order could not be located in the database.",
      },
    },
    footer: {
      copyright: "REVA Haute Couture. All rights reserved.",
      confidential: "Internal administrative system — authorized access only.",
    },
  },
  ar: {
    brand: {
      name: "ريفا",
      tagline: "أزياء راقية محتشمة",
      portalTag: "بوابة الإدارة",
    },
    navigation: {
      dashboard: "لوحة التحكم",
      orders: "إدارة الطلبات",
      products: "كتالوج المنتجات",
      categories: "التصنيفات",
      content: "محتوى الصفحة الرئيسية",
      heroSlides: "شرائح البانر الرئيسية",
      reviews: "آراء وتقييمات العملاء",
      instagramReels: "مقاطع إنستغرام",
      messages: "رسائل واستفسارات العملاء",
      newsletter: "مشتركو النشرة البريدية",
      customers: "سجل العملاء",
      settings: "إعدادات المتجر",
      groups: {
        overview: "نظرة عامة",
        commerce: "التجارة والمنتجات",
        marketing: "المحتوى والتحرير",
        inquiries: "العملاء والتواصل",
        system: "النظام والإعدادات",
      },
    },
    header: {
      verifiedBadge: "مسؤول موثّق",
      viewStorefront: "عرض المتجر",
      logout: "تسجيل الخروج",
      loggingOut: "جارٍ الخروج...",
      languageToggle: "تغيير اللغة",
      menuOpen: "فتح القائمة الإدارية",
      menuClose: "إغلاق القائمة الإدارية",
    },
    placeholders: {
      statusBadge: "هيكل القسم مكتمل",
      readyTitle: "القسم مهيأ للمرحلة التالية",
      architectureNote:
        "تم تضمين هذا القسم الإداري في هيكل التنقل وسيتم ربطه بعمليات قاعدة البيانات في مرحلته المخصصة.",
      backToDashboard: "العودة للوحة التحكم",
      sections: {
        orders: {
          title: "إدارة الطلبات",
          description:
            "متابعة الطلبات المباشرة، حالات الشحن (قيد الانتظار، جاري المعالجة، تم الشحن، تم التوصيل)، وأرقام التتبع وملاحظات الإدارة.",
        },
        products: {
          title: "كتالوج المنتجات",
          description:
            "إضافة وتعديل وأرشفة الأزياء، تسعير المنتجات، إدارة المتغيرات (المقاسات والألوان)، ومزامنة المخزون المتاح.",
        },
        categories: {
          title: "تصنيفات الأزياء",
          description:
            "إدارة تصنيفات المتجر (عبايات، فساتين، أطقم، حجابات)، الأسماء متعددة اللغات، وترتيب العرض على الواجهة.",
        },
        content: {
          title: "محتوى الصفحة الرئيسية",
          description:
            "تنسيق تجربة الصفحة الرئيسية، لافتات البداية التحريرية، آراء العملاء المميزة، ومقاطع إنستغرام التفاعلية.",
        },
        heroSlides: {
          title: "شرائح البانر الرئيسية",
          description:
            "رفع الصور التحريرية عالية الدقة، نصوص العناوين الراقية، أزرار الانتقال، وترتيب الشرائح المتحركة.",
        },
        reviews: {
          title: "آراء وتقييمات العملاء",
          description:
            "مراجعة واعتماد وتنسيق تقييمات العملاء الحقيقية المعروضة على واجهة المتجر لتعزيز الموثوقية.",
        },
        instagramReels: {
          title: "مقاطع إنستغرام",
          description:
            "إدارة مقاطع الفيديو التفاعلية، روابط الوسائط، الصور المصغرة، النصوص المصاحبة، وحالة النشر.",
        },
        messages: {
          title: "رسائل واستفسارات العملاء",
          description:
            "صندوق الوارد للرسائل المرسلة من نموذج الاتصال بالمتجر مع تصنيف الرسائل غير المقروءة والمنتهية.",
        },
        newsletter: {
          title: "مشتركو النشرة البريدية",
          description:
            "عرض وتصدير عناوين البريد الإلكتروني المجمعة من واجهة تذييل المتجر للحملات التسويقية والترويجية.",
        },
        customers: {
          title: "سجل العملاء",
          description:
            "تصفح ملفات العملاء وعناوين الشحن المعتمدة وسجل المشتريات وإجمالي قيمة الطلبات السابقة.",
        },
        settings: {
          title: "إعدادات المتجر وأسعار الشحن",
          description:
            "إدارة وجهات وأسعار الشحن الدولي، حد الشحن المجاني، ومتابعة مزامنة أسعار صرف العملات الآلية.",
        },
      },
    },
    orders: {
      pageTitle: "إدارة الطلبات",
      pageSubtitle: "متابعة الطلبات المباشرة، تحديث مسار الشحن، وتفاصيل العملاء والتسليم.",
      searchPlaceholder: "البحث برقم الطلب، اسم العميل، أو البريد الإلكتروني...",
      filterStatusAll: "كافة الحالات",
      filterPaymentAll: "كافة حالات الدفع",
      filterStatusLabel: "حالة الطلب",
      filterPaymentLabel: "حالة الدفع",
      sortByLabel: "الترتيب حسب",
      sortNewest: "الأحدث أولاً",
      sortOldest: "الأقدم أولاً",
      sortHighestAmount: "الأعلى قيمة",
      sortLowestAmount: "الأقل قيمة",
      orderNumber: "رقم الطلب",
      date: "التاريخ",
      customer: "العميل",
      total: "الإجمالي",
      status: "حالة الطلب",
      payment: "حالة الدفع",
      actions: "الإجراءات",
      viewDetails: "عرض التفاصيل",
      backToOrders: "العودة لقائمة الطلبات",
      emptyTitle: "لا توجد طلبات مسجلة",
      emptySubtitle: "الطلبات المسجلة من العملاء عبر واجهة المتجر ستظهر هنا فور إتمامها.",
      noResultsTitle: "لم يتم العثور على نتائج",
      noResultsSubtitle: "جرّب تعديل كلمات البحث أو إلغاء خيارات التصفية المحددة.",
      clearFilters: "إعادة ضبط التصفية",
      loading: "جارٍ تحميل الطلبات...",
      errorLoading: "حدث خطأ أثناء تحميل الطلبات. يرجى تحديث الصفحة.",
      paginationShowing: "عرض",
      paginationOf: "من إجمالي",
      paginationOrders: "طلب",
      previous: "السابق",
      next: "التالي",
      totalOrdersCount: "إجمالي الطلبات",
      statuses: {
        pending: "قيد الانتظار",
        processing: "جاري المعالجة",
        shipped: "تم الشحن",
        delivered: "تم التوصيل",
        cancelled: "ملغي",
      },
      paymentStatuses: {
        pending: "قيد الانتظار",
        paid: "تم الدفع",
        failed: "فشل الدفع",
        refunded: "مسترجع",
      },
      details: {
        orderSummary: "نظرة عامة على الطلب",
        orderDate: "تاريخ الطلب",
        lastUpdated: "آخر تحديث",
        statusManagement: "مسار حالة الطلب",
        updateStatus: "تحديث الحالة",
        updatingStatus: "جارٍ التحديث...",
        statusUpdatedSuccess: "تم تحديث حالة الطلب بنجاح",
        statusUpdateError: "فشل تحديث حالة الطلب",
        paymentStatusNotice: "حالة الدفع للعرض فقط",
        paymentStatusNoticeDesc: "لا يمكن تعديل أو محاكاة حالة الدفع يدويًا من لوحة الإدارة للحفاظ على دقة القيود المالية والمحاسبية.",
        paymentMethod: "طريقة الدفع",
        customerInfo: "بيانات العميل",
        customerName: "اسم العميل",
        customerEmail: "البريد الإلكتروني",
        customerPhone: "رقم الهاتف",
        shippingDestination: "وجهة الشحن وعنوان التوصيل",
        deliveryAddress: "عنوان الشارع والتوصيل",
        city: "المدينة",
        state: "المنطقة / المحافظة",
        postalCode: "الرمز البريدي",
        country: "الدولة",
        orderItems: "القطع المطلوبة",
        item: "القطعة",
        size: "المقاس",
        color: "اللون",
        quantity: "الكمية",
        unitPrice: "سعر القطعة",
        originalPrice: "السعر الأصلي",
        discount: "الخصم",
        lineTotal: "المجموع",
        historicalSnapshotNotice: "سجل تاريخي محفوظ: بيانات القطع والأسعار والخصومات محفوظة بدقة كما كانت وقت الشراء بغض النظر عن أي تعديلات لاحقة في الكتالوج.",
        financialSummary: "الملخص المالي",
        subtotal: "المجموع الفرعي",
        discountTotal: "إجمالي الخصم",
        shippingFee: "رسوم الشحن",
        totalAmount: "المجموع الإجمالي",
        adminNotes: "ملاحظات إدارية داخلية",
        adminNotesSubtitle: "ملاحظات سرية خاصة بفريق إدارة ريفا فقط. لا تظهر إطلاقاً على واجهة المتجر أو للعميل.",
        adminNotesPlaceholder: "أدخل ملاحظات داخلية حول هذا الطلب (مثل: تم التحقق هاتفياً، تغليف خاص للهدايا، ملاحظات الشحن)...",
        saveNotes: "حفظ الملاحظات",
        savingNotes: "جارٍ الحفظ...",
        notesSavedSuccess: "تم حفظ الملاحظات الإدارية بنجاح",
        notesSaveError: "فشل حفظ الملاحظات الإدارية",
        confidentialNotice: "سري: متاح حصرياً للمسؤولين المصرح لهم.",
        notFoundTitle: "الطلب غير موجود",
        notFoundSubtitle: "تعذر العثور على الطلب المطلوب في قاعدة البيانات.",
      },
    },
    footer: {
      copyright: "ريفا للأزياء الراقية. جميع الحقوق محفوظة.",
      confidential: "نظام إداري داخلي — الدخول للمصرح لهم فقط.",
    },
  },
};
