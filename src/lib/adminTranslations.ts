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
  products: {
    pageTitle: string;
    pageSubtitle: string;
    addProduct: string;
    searchPlaceholder: string;
    filterStatusAll: string;
    filterStatusActive: string;
    filterStatusArchived: string;
    filterCategoryAll: string;
    filterCategoryLabel: string;
    filterStatusLabel: string;
    sortByLabel: string;
    sortNewest: string;
    sortOldest: string;
    sortPriceHigh: string;
    sortPriceLow: string;
    sortDisplayOrder: string;
    productName: string;
    category: string;
    price: string;
    discountPrice: string;
    status: string;
    createdDate: string;
    actions: string;
    edit: string;
    archive: string;
    unarchive: string;
    delete: string;
    active: string;
    archived: string;
    viewStorefront: string;
    emptyTitle: string;
    emptySubtitle: string;
    noResultsTitle: string;
    noResultsSubtitle: string;
    clearFilters: string;
    loading: string;
    errorLoading: string;
    paginationShowing: string;
    paginationOf: string;
    paginationProducts: string;
    previous: string;
    next: string;
    totalProductsCount: string;

    // Confirmations
    archiveConfirmTitle: string;
    archiveConfirmDesc: string;
    unarchiveConfirmTitle: string;
    unarchiveConfirmDesc: string;
    deleteConfirmTitle: string;
    deleteConfirmDesc: string;
    deleteBlockedHasOrders: string;
    cancel: string;
    confirm: string;

    // Form / Editor
    form: {
      createTitle: string;
      createSubtitle: string;
      editTitle: string;
      editSubtitle: string;
      backToProducts: string;
      saveProduct: string;
      savingProduct: string;
      productSavedSuccess: string;
      productSaveError: string;

      // Section tabs / titles
      sectionBasic: string;
      sectionImages: string;
      sectionColors: string;
      sectionSizes: string;
      sectionVariants: string;
      sectionDiscounts: string;

      // Basic Info
      nameEn: string;
      nameEnPlaceholder: string;
      nameAr: string;
      nameArPlaceholder: string;
      nameTr: string;
      nameTrPlaceholder: string;
      slug: string;
      slugPlaceholder: string;
      slugHelp: string;
      categoryLabel: string;
      selectCategory: string;
      basePrice: string;
      basePricePlaceholder: string;
      displayOrder: string;
      displayOrderPlaceholder: string;
      activeToggle: string;
      activeToggleHelp: string;
      descEn: string;
      descEnPlaceholder: string;
      descAr: string;
      descArPlaceholder: string;
      descTr: string;
      descTrPlaceholder: string;

      // Images
      imagesTitle: string;
      imagesSubtitle: string;
      uploadButton: string;
      uploadingImage: string;
      dragDropHelp: string;
      primaryImageBadge: string;
      makePrimary: string;
      removeImage: string;
      noImagesWarning: string;

      // Colors
      colorsTitle: string;
      colorsSubtitle: string;
      addColor: string;
      colorName: string;
      colorHex: string;
      removeColor: string;
      warnColorInUse: string;

      // Sizes
      sizesTitle: string;
      sizesSubtitle: string;
      addSize: string;
      sizeName: string;
      removeSize: string;
      warnSizeInUse: string;

      // Variants & Stock
      variantsTitle: string;
      variantsSubtitle: string;
      generateCombinations: string;
      variantColor: string;
      variantSize: string;
      stockQuantity: string;
      totalStock: string;
      inStock: string;
      outOfStock: string;
      noVariantsNote: string;

      // Discounts
      discountTitle: string;
      discountSubtitle: string;
      enableDiscount: string;
      discountPriceLabel: string;
      discountPricePlaceholder: string;
      discountLabelText: string;
      discountLabelPlaceholder: string;
      discountStartAt: string;
      discountEndAt: string;
      previewBadge: string;
      percentOff: string;
      invalidPriceError: string;
      invalidDatesError: string;
    };
  };
  categories: {
    pageTitle: string;
    pageSubtitle: string;
    addCategory: string;
    searchPlaceholder: string;
    filterStatusAll: string;
    filterStatusActive: string;
    filterStatusInactive: string;
    sortByLabel: string;
    sortDisplayOrder: string;
    sortDisplayOrderDesc: string;
    sortNameAsc: string;
    sortNameDesc: string;
    sortNewest: string;
    categoryName: string;
    slug: string;
    displayOrder: string;
    productCount: string;
    status: string;
    actions: string;
    edit: string;
    deactivate: string;
    activate: string;
    delete: string;
    active: string;
    inactive: string;
    viewCategoryStorefront: string;
    emptyTitle: string;
    emptySubtitle: string;
    noResultsTitle: string;
    noResultsSubtitle: string;
    clearFilters: string;
    loading: string;
    errorLoading: string;
    paginationShowing: string;
    paginationOf: string;
    paginationCategories: string;
    previous: string;
    next: string;
    totalCategoriesCount: string;

    // Confirmations
    deactivateConfirmTitle: string;
    deactivateConfirmDesc: string;
    activateConfirmTitle: string;
    activateConfirmDesc: string;
    deleteConfirmTitle: string;
    deleteConfirmDesc: string;
    deleteBlockedHasProductsTitle: string;
    deleteBlockedHasProductsDesc: string;
    cancel: string;
    confirm: string;
    understood: string;

    // Quick Reorder
    saveOrder: string;
    savingOrder: string;
    orderSavedSuccess: string;
    orderSaveError: string;

    // Form
    form: {
      createTitle: string;
      createSubtitle: string;
      editTitle: string;
      editSubtitle: string;
      backToCategories: string;
      sectionBasic: string;
      sectionBasicSubtitle: string;
      nameEn: string;
      nameEnPlaceholder: string;
      nameAr: string;
      nameArPlaceholder: string;
      nameTr: string;
      nameTrPlaceholder: string;
      slug: string;
      slugPlaceholder: string;
      slugHelp: string;
      displayOrder: string;
      displayOrderPlaceholder: string;
      displayOrderHelp: string;
      activeToggle: string;
      activeToggleHelp: string;
      saveButton: string;
      savingButton: string;
      categorySavedSuccess: string;
      categorySaveError: string;
      validationNameEnRequired: string;
      validationSlugRequired: string;
      validationSlugInvalid: string;
      validationSlugDuplicate: string;
      validationDisplayOrderInvalid: string;
      productCountNotice: string;
      sectionImage: string;
      sectionImageSubtitle: string;
      coverImage: string;
      uploadCoverImage: string;
      replaceCoverImage: string;
      removeCoverImage: string;
      uploadingImage: string;
      imageHelp: string;
      imageSizeLimitExceeded: string;
      invalidImageFormat: string;
      imageUploadSuccess: string;
      imageUploadError: string;
    };
  };
  content: {
    hub: {
      pageTitle: string;
      pageSubtitle: string;
      heroCardTitle: string;
      heroCardDesc: string;
      reviewsCardTitle: string;
      reviewsCardDesc: string;
      reelsCardTitle: string;
      reelsCardDesc: string;
      manageButton: string;
      activeCount: string;
      totalCount: string;
    };
    heroSlides: {
      pageTitle: string;
      pageSubtitle: string;
      addSlide: string;
      editSlide: string;
      deleteSlide: string;
      titleLabel: string;
      titlePlaceholder: string;
      subtitleLabel: string;
      subtitlePlaceholder: string;
      imageLabel: string;
      uploadImage: string;
      replaceImage: string;
      uploading: string;
      imageHelp: string;
      displayOrder: string;
      status: string;
      active: string;
      inactive: string;
      actions: string;
      moveUp: string;
      moveDown: string;
      saveOrder: string;
      savingOrder: string;
      emptyTitle: string;
      emptySubtitle: string;
      deleteConfirmTitle: string;
      deleteConfirmDesc: string;
      cancel: string;
      confirm: string;
      saveSlide: string;
      savingSlide: string;
      slideSavedSuccess: string;
      slideDeletedSuccess: string;
      orderSavedSuccess: string;
    };
    reviews: {
      pageTitle: string;
      pageSubtitle: string;
      addReview: string;
      editReview: string;
      deleteReview: string;
      imageLabel: string;
      uploadImage: string;
      replaceImage: string;
      uploading: string;
      imageHelp: string;
      displayOrder: string;
      status: string;
      active: string;
      inactive: string;
      actions: string;
      moveUp: string;
      moveDown: string;
      saveOrder: string;
      savingOrder: string;
      emptyTitle: string;
      emptySubtitle: string;
      deleteConfirmTitle: string;
      deleteConfirmDesc: string;
      cancel: string;
      confirm: string;
      saveReview: string;
      savingReview: string;
      reviewSavedSuccess: string;
      reviewDeletedSuccess: string;
      orderSavedSuccess: string;
    };
    instagramReels: {
      pageTitle: string;
      pageSubtitle: string;
      addReel: string;
      editReel: string;
      deleteReel: string;
      urlLabel: string;
      urlPlaceholder: string;
      urlHelp: string;
      uploadVideo: string;
      uploading: string;
      displayOrder: string;
      status: string;
      active: string;
      inactive: string;
      actions: string;
      moveUp: string;
      moveDown: string;
      saveOrder: string;
      savingOrder: string;
      emptyTitle: string;
      emptySubtitle: string;
      deleteConfirmTitle: string;
      deleteConfirmDesc: string;
      cancel: string;
      confirm: string;
      saveReel: string;
      savingReel: string;
      reelSavedSuccess: string;
      reelDeletedSuccess: string;
      orderSavedSuccess: string;
    };
  };

  messages: {
    pageTitle: string;
    pageSubtitle: string;
    filterStatusAll: string;
    statusNew: string;
    statusRead: string;
    statusReplied: string;
    statusArchived: string;
    searchPlaceholder: string;
    sortNewest: string;
    sortOldest: string;
    status: string;
    name: string;
    subject: string;
    receivedDate: string;
    actions: string;
    viewMessage: string;
    deleteMessage: string;
    loading: string;
    emptyTitle: string;
    emptySubtitle: string;
    paginationShowing: string;
    paginationOf: string;
    senderName: string;
    senderEmail: string;
    messageContent: string;
    markAs: string;
    close: string;
    deleteConfirmTitle: string;
    deleteConfirmDesc: string;
    cancel: string;
    confirm: string;
    statusUpdatedSuccess: string;
    messageDeletedSuccess: string;
  };
  newsletter: {
    pageTitle: string;
    pageSubtitle: string;
    totalSubscribers: string;
    searchPlaceholder: string;
    sortNewest: string;
    sortOldest: string;
    email: string;
    subscribedDate: string;
    actions: string;
    removeSubscriber: string;
    loading: string;
    emptyTitle: string;
    emptySubtitle: string;
    paginationShowing: string;
    paginationOf: string;
    removeConfirmTitle: string;
    removeConfirmDesc: string;
    cancel: string;
    confirm: string;
    subscriberRemovedSuccess: string;
  };
  customers: {
    pageTitle: string;
    pageSubtitle: string;
    totalCustomers: string;
    searchPlaceholder: string;
    sortNewest: string;
    sortOldest: string;
    sortOrdersDesc: string;
    sortSpendDesc: string;
    customer: string;
    phone: string;
    location: string;
    totalOrders: string;
    totalSpend: string;
    latestOrder: string;
    actions: string;
    viewDetails: string;
    loading: string;
    emptyTitle: string;
    emptySubtitle: string;
    paginationShowing: string;
    paginationOf: string;
    memberSince: string;
    shippingAddress: string;
    address: string;
    cityState: string;
    postalCode: string;
    country: string;
    orderHistory: string;
    ordersCount: string;
    noOrdersFound: string;
    orderNumber: string;
    date: string;
    orderStatus: string;
    paymentStatus: string;
    amount: string;
    action: string;
    viewOrder: string;
    readOnlyNotice: string;
    close: string;
  };

  storeSettings: {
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

  dashboard: {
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
    products: {
      pageTitle: "Product Catalog",
      pageSubtitle: "Manage haute couture garments, multi-currency base prices, media gallery, and variant inventory quantities.",
      addProduct: "Add New Product",
      searchPlaceholder: "Search by garment name or slug...",
      filterStatusAll: "All Statuses",
      filterStatusActive: "Active in Store",
      filterStatusArchived: "Archived / Inactive",
      filterCategoryAll: "All Categories",
      filterCategoryLabel: "Category",
      filterStatusLabel: "Storefront Status",
      sortByLabel: "Sort By",
      sortNewest: "Newest First",
      sortOldest: "Oldest First",
      sortPriceHigh: "Price: High to Low",
      sortPriceLow: "Price: Low to High",
      sortDisplayOrder: "Display Order",
      productName: "Garment Name",
      category: "Category",
      price: "Base Price",
      discountPrice: "Discount Price",
      status: "Status",
      createdDate: "Created Date",
      actions: "Actions",
      edit: "Edit",
      archive: "Archive",
      unarchive: "Unarchive",
      delete: "Delete",
      active: "Active",
      archived: "Archived",
      viewStorefront: "View in Store",
      emptyTitle: "No Products Found",
      emptySubtitle: "Your haute couture catalog is currently empty. Add your first product to display it on the storefront.",
      noResultsTitle: "No Matching Products",
      noResultsSubtitle: "Try adjusting your search query or reset the active category and status filters.",
      clearFilters: "Clear Filters",
      loading: "Loading product catalog...",
      errorLoading: "Failed to load products. Please refresh the page.",
      paginationShowing: "Showing",
      paginationOf: "of",
      paginationProducts: "products",
      previous: "Previous",
      next: "Next",
      totalProductsCount: "Total Garments",

      archiveConfirmTitle: "Archive this garment?",
      archiveConfirmDesc: "This will deactivate the product and immediately hide it from the storefront catalog and search. Customers will not be able to purchase it. You can reactivate it at any time.",
      unarchiveConfirmTitle: "Reactivate this garment?",
      unarchiveConfirmDesc: "This will make the product visible again in the storefront catalog for customers to view and purchase.",
      deleteConfirmTitle: "Permanently delete product?",
      deleteConfirmDesc: "This action is irreversible and permanently removes the product, its colors, sizes, and associated images from the database.",
      deleteBlockedHasOrders: "This product cannot be deleted because it is referenced by past customer orders. Please archive it instead to preserve financial and historical order integrity.",
      cancel: "Cancel",
      confirm: "Confirm",

      form: {
        createTitle: "Create Haute Couture Garment",
        createSubtitle: "Fill in garment specifications, multilingual descriptions, imagery, and size/color stock matrix.",
        editTitle: "Edit Garment",
        editSubtitle: "Update prices, inventory quantities, images, and promotional campaign discounts.",
        backToProducts: "Back to Products",
        saveProduct: "Save Garment",
        savingProduct: "Saving...",
        productSavedSuccess: "Garment saved successfully",
        productSaveError: "Failed to save garment",

        sectionBasic: "Basic Information",
        sectionImages: "Product Gallery",
        sectionColors: "Color Palette",
        sectionSizes: "Sizing Options",
        sectionVariants: "Variants & Stock",
        sectionDiscounts: "Promotions & Discounts",

        nameEn: "Product Name (English)",
        nameEnPlaceholder: "e.g., Dalal Silk Abaya",
        nameAr: "Product Name (Arabic)",
        nameArPlaceholder: "e.g., عباية دلال حرير",
        nameTr: "Product Name (Turkish)",
        nameTrPlaceholder: "e.g., Dalal İpek Feracesi",
        slug: "Unique URL Slug",
        slugPlaceholder: "e.g., dalal-silk-abaya",
        slugHelp: "Used in storefront URLs (e.g., /products/dalal-silk-abaya). Must be lowercase with hyphens only.",
        categoryLabel: "Garment Category",
        selectCategory: "Select a category...",
        basePrice: "Base Price (TRY)",
        basePricePlaceholder: "2999",
        displayOrder: "Display Priority",
        displayOrderPlaceholder: "1",
        activeToggle: "Publish to Storefront",
        activeToggleHelp: "When enabled, this garment is active and purchasable by storefront visitors.",
        descEn: "Editorial Description (English)",
        descEnPlaceholder: "Fabric details, cut silhouette, styling notes, and care instructions in English...",
        descAr: "Editorial Description (Arabic)",
        descArPlaceholder: "تفاصيل القماش، القصة، وإرشادات العناية بالعربية...",
        descTr: "Editorial Description (Turkish)",
        descTrPlaceholder: "Kumaş detayları, kalıp silueti ve bakım talimatları Türkçe...",

        imagesTitle: "Editorial Imagery",
        imagesSubtitle: "High-resolution editorial garment photography. The first image will be featured as the primary cover thumbnail.",
        uploadButton: "Upload Garment Imagery",
        uploadingImage: "Uploading...",
        dragDropHelp: "Supported formats: PNG, JPG, WEBP up to 5MB each. Stored in public product-images bucket.",
        primaryImageBadge: "Cover Image",
        makePrimary: "Set as Cover",
        removeImage: "Remove",
        noImagesWarning: "At least one editorial image is strongly recommended for the storefront display.",

        colorsTitle: "Colorways",
        colorsSubtitle: "Define color options available for this design along with hex codes for visual swatches.",
        addColor: "Add Colorway",
        colorName: "Color Name",
        colorHex: "Hex Code",
        removeColor: "Remove",
        warnColorInUse: "This color is currently assigned to active variants. Removing it will delete those variants.",

        sizesTitle: "Sizes",
        sizesSubtitle: "Specify the standard or custom sizing options available for this silhouette.",
        addSize: "Add Size",
        sizeName: "Size Label (e.g. S, M, L, 54, 56)",
        removeSize: "Remove",
        warnSizeInUse: "This size is currently assigned to active variants. Removing it will delete those variants.",

        variantsTitle: "Inventory & Stock Matrix",
        variantsSubtitle: "Allocate stock quantities for each valid combination of color and size.",
        generateCombinations: "Generate All Combinations",
        variantColor: "Color",
        variantSize: "Size",
        stockQuantity: "Available Stock Quantity",
        totalStock: "Total Stock Units",
        inStock: "In Stock",
        outOfStock: "Out of Stock",
        noVariantsNote: "Add at least one color and one size above to generate the inventory matrix.",

        discountTitle: "Promotional Pricing & Campaign",
        discountSubtitle: "Configure seasonal discounts, sales events, or promotional price reductions.",
        enableDiscount: "Activate Promotional Discount",
        discountPriceLabel: "Discount Price (TRY)",
        discountPricePlaceholder: "1999",
        discountLabelText: "Campaign Badge / Sale Label",
        discountLabelPlaceholder: "e.g., Eid Haute Sale / Seasonal 30%",
        discountStartAt: "Campaign Start Date (Optional)",
        discountEndAt: "Campaign End Date (Optional)",
        previewBadge: "Storefront Price Preview",
        percentOff: "OFF",
        invalidPriceError: "Discount price must be greater than zero and strictly less than base price.",
        invalidDatesError: "Discount campaign end date must be strictly after the start date.",
      },
    },
    categories: {
      pageTitle: "Garment Categories",
      pageSubtitle: "Manage haute couture taxonomy, multilingual names (EN, AR, TR), display order, and storefront visibility.",
      addCategory: "New Category",
      searchPlaceholder: "Search by English, Arabic, Turkish name or slug...",
      filterStatusAll: "All Statuses",
      filterStatusActive: "Active Only",
      filterStatusInactive: "Inactive Only",
      sortByLabel: "Sort By",
      sortDisplayOrder: "Display Order (Ascending)",
      sortDisplayOrderDesc: "Display Order (Descending)",
      sortNameAsc: "Category Name (A-Z)",
      sortNameDesc: "Category Name (Z-A)",
      sortNewest: "Recently Created",
      categoryName: "Category Name",
      slug: "Slug",
      displayOrder: "Display Order",
      productCount: "Assigned Products",
      status: "Status",
      actions: "Actions",
      edit: "Edit",
      deactivate: "Deactivate",
      activate: "Activate",
      delete: "Delete",
      active: "Active",
      inactive: "Inactive",
      viewCategoryStorefront: "View on Storefront",
      emptyTitle: "No Categories Found",
      emptySubtitle: "No categories currently exist. Create your first category to start organizing your haute couture catalog.",
      noResultsTitle: "No Matching Categories",
      noResultsSubtitle: "Try adjusting your search query or reset the active status filter.",
      clearFilters: "Clear Filters",
      loading: "Loading categories...",
      errorLoading: "Failed to load categories. Please refresh the page.",
      paginationShowing: "Showing",
      paginationOf: "of",
      paginationCategories: "categories",
      previous: "Previous",
      next: "Next",
      totalCategoriesCount: "Total Categories",

      // Confirmations
      deactivateConfirmTitle: "Deactivate Category?",
      deactivateConfirmDesc: "Deactivating this category will hide it from the customer storefront navigation and prevent it from being assigned to new products. Existing products will remain intact.",
      activateConfirmTitle: "Activate Category?",
      activateConfirmDesc: "Activating this category will make it visible in storefront menus and available for new product assignments.",
      deleteConfirmTitle: "Permanently Delete Category?",
      deleteConfirmDesc: "Are you sure you want to permanently delete this category? This action cannot be undone.",
      deleteBlockedHasProductsTitle: "Cannot Delete Category",
      deleteBlockedHasProductsDesc: "This category has assigned products. Categories with assigned products cannot be permanently deleted to prevent orphaned records. Please deactivate the category instead, or reassign its products first.",
      cancel: "Cancel",
      confirm: "Confirm",
      understood: "Understood",

      // Quick Reorder
      saveOrder: "Save Order",
      savingOrder: "Saving...",
      orderSavedSuccess: "Display order updated successfully.",
      orderSaveError: "Failed to update category display order.",

      // Form
      form: {
        createTitle: "Create Category",
        createSubtitle: "Add a new luxury garment category to the REVA taxonomy.",
        editTitle: "Edit Category",
        editSubtitle: "Update multilingual names, slug, display order, or active status.",
        backToCategories: "Back to Categories",
        sectionBasic: "Category Details",
        sectionBasicSubtitle: "Multilingual taxonomy labels and storefront routing slug.",
        nameEn: "English Category Name",
        nameEnPlaceholder: "e.g., Luxury Abayas",
        nameAr: "Arabic Category Name",
        nameArPlaceholder: "مثال: عبايات فاخرة",
        nameTr: "Turkish Category Name",
        nameTrPlaceholder: "Örn: Lüks Abayalar",
        slug: "URL Slug",
        slugPlaceholder: "e.g., luxury-abayas",
        slugHelp: "Unique URL identifier, lowercase with hyphens only. Used in storefront links: /category/[slug]",
        displayOrder: "Display Order",
        displayOrderPlaceholder: "1",
        displayOrderHelp: "Determines the sequence in storefront menus and category listings (lower numbers appear first).",
        activeToggle: "Category Active Status",
        activeToggleHelp: "When active, this category is visible in storefront navigation and available for product assignments.",
        saveButton: "Save Category",
        savingButton: "Saving...",
        categorySavedSuccess: "Category saved successfully.",
        categorySaveError: "Failed to save category. Please check your inputs.",
        validationNameEnRequired: "English category name is required.",
        validationSlugRequired: "Category slug is required.",
        validationSlugInvalid: "Slug must contain only lowercase alphanumeric characters and hyphens (e.g. modest-dresses).",
        validationSlugDuplicate: "A category with this slug already exists. Please choose a unique slug.",
        validationDisplayOrderInvalid: "Display order must be a valid integer.",
        productCountNotice: "This category currently has assigned products. Deactivating or modifying it will safely preserve all existing products.",
        sectionImage: "Category Cover Image",
        sectionImageSubtitle: "Upload a high-resolution cover photo for storefront cards and hero navigation.",
        coverImage: "Cover Image",
        uploadCoverImage: "Upload Cover Image",
        replaceCoverImage: "Replace Image",
        removeCoverImage: "Remove Image",
        uploadingImage: "Uploading cover image...",
        imageHelp: "JPEG, PNG, WEBP, or AVIF up to 5MB. Aspect ratio 1:1 or 4:3 recommended.",
        imageSizeLimitExceeded: "File size exceeds the 5MB upload limit.",
        invalidImageFormat: "Invalid file format. Allowed: JPEG, PNG, WEBP, AVIF.",
        imageUploadSuccess: "Cover image uploaded successfully.",
        imageUploadError: "Failed to upload cover image.",
      },
    },
    content: {
      hub: {
        pageTitle: "Homepage Editorial Content",
        pageSubtitle: "Curate hero banner slides, customer testimonial reviews, and Instagram reels displayed across the REVA storefront.",
        heroCardTitle: "Hero Banner Slides",
        heroCardDesc: "Upload luxury editorial slides with optional headlines and subtitles for the storefront carousel.",
        reviewsCardTitle: "Customer Reviews",
        reviewsCardDesc: "Curate authentic customer review cards and moderation status showcased on the homepage.",
        reelsCardTitle: "Instagram Video Reels",
        reelsCardDesc: "Manage video reel embeds and media links for the storefront social spotlight gallery.",
        manageButton: "Manage Content",
        activeCount: "Active",
        totalCount: "Total",
      },
      heroSlides: {
        pageTitle: "Hero Banner Carousel",
        pageSubtitle: "Manage homepage hero slides, editorial imagery, display order, and active visibility.",
        addSlide: "Add Hero Slide",
        editSlide: "Edit Hero Slide",
        deleteSlide: "Delete Slide",
        titleLabel: "Title (Optional)",
        titlePlaceholder: "e.g., Autumn Haute Couture",
        subtitleLabel: "Subtitle (Optional)",
        subtitlePlaceholder: "e.g., Timeless Modesty Collection",
        imageLabel: "Slide Editorial Image",
        uploadImage: "Upload Image",
        replaceImage: "Replace Image",
        uploading: "Uploading...",
        imageHelp: "Supported: JPEG, PNG, WEBP, AVIF. Max 5MB. Recommended: 1920x1080 or 2560x1440 high-resolution.",
        displayOrder: "Display Order",
        status: "Status",
        active: "Active",
        inactive: "Inactive",
        actions: "Actions",
        moveUp: "Move Up",
        moveDown: "Move Down",
        saveOrder: "Save Order",
        savingOrder: "Saving...",
        emptyTitle: "No Hero Slides Configured",
        emptySubtitle: "Add your first high-resolution editorial slide to showcase on the storefront carousel.",
        deleteConfirmTitle: "Delete Hero Slide",
        deleteConfirmDesc: "Are you sure you want to delete this slide? If its image is not used by other slides, it will be safely removed from storage.",
        cancel: "Cancel",
        confirm: "Confirm Delete",
        saveSlide: "Save Slide",
        savingSlide: "Saving...",
        slideSavedSuccess: "Hero slide saved successfully.",
        slideDeletedSuccess: "Hero slide deleted successfully.",
        orderSavedSuccess: "Slide display order updated successfully.",
      },
      reviews: {
        pageTitle: "Customer Testimonial Reviews",
        pageSubtitle: "Curate authentic customer feedback screenshots displayed on the storefront homepage.",
        addReview: "Add Review Image",
        editReview: "Edit Review",
        deleteReview: "Delete Review",
        imageLabel: "Review Screenshot",
        uploadImage: "Upload Screenshot",
        replaceImage: "Replace Screenshot",
        uploading: "Uploading...",
        imageHelp: "Supported: JPEG, PNG, WEBP, AVIF. Max 5MB.",
        displayOrder: "Display Order",
        status: "Status",
        active: "Active",
        inactive: "Inactive",
        actions: "Actions",
        moveUp: "Move Up",
        moveDown: "Move Down",
        saveOrder: "Save Order",
        savingOrder: "Saving...",
        emptyTitle: "No Customer Reviews Yet",
        emptySubtitle: "Upload customer feedback screenshots to build social proof on the storefront.",
        deleteConfirmTitle: "Delete Review",
        deleteConfirmDesc: "Are you sure you want to delete this review? If its image is not used by other reviews, it will be safely removed from storage.",
        cancel: "Cancel",
        confirm: "Confirm Delete",
        saveReview: "Save Review",
        savingReview: "Saving...",
        reviewSavedSuccess: "Customer review saved successfully.",
        reviewDeletedSuccess: "Customer review deleted successfully.",
        orderSavedSuccess: "Review display order updated successfully.",
      },
      instagramReels: {
        pageTitle: "Instagram Social Reels",
        pageSubtitle: "Manage curated Instagram social video reels displayed on the homepage showcase.",
        addReel: "Add Video Reel",
        editReel: "Edit Reel",
        deleteReel: "Delete Reel",
        urlLabel: "Video Reel URL",
        urlPlaceholder: "https://... or Instagram reel URL",
        urlHelp: "Enter direct MP4 video link or upload an MP4/WebM video file.",
        uploadVideo: "Upload Video File",
        uploading: "Uploading Video...",
        displayOrder: "Display Order",
        status: "Status",
        active: "Active",
        inactive: "Inactive",
        actions: "Actions",
        moveUp: "Move Up",
        moveDown: "Move Down",
        saveOrder: "Save Order",
        savingOrder: "Saving...",
        emptyTitle: "No Instagram Reels Configured",
        emptySubtitle: "Add video URLs to engage visitors with dynamic editorial reels on the homepage.",
        deleteConfirmTitle: "Delete Video Reel",
        deleteConfirmDesc: "Are you sure you want to delete this reel? It will be immediately removed from the homepage carousel.",
        cancel: "Cancel",
        confirm: "Confirm Delete",
        saveReel: "Save Reel",
        savingReel: "Saving...",
        reelSavedSuccess: "Instagram reel saved successfully.",
        reelDeletedSuccess: "Instagram reel deleted successfully.",
        orderSavedSuccess: "Reel display order updated successfully.",
      },
    },
    messages: {
      pageTitle: "Customer Inquiries & Messages",
      pageSubtitle: "Review, filter, and respond to inquiries submitted through the storefront contact portal.",
      filterStatusAll: "All Messages",
      statusNew: "New",
      statusRead: "Read",
      statusReplied: "Replied",
      statusArchived: "Archived",
      searchPlaceholder: "Search by sender name, email, or subject...",
      sortNewest: "Newest First",
      sortOldest: "Oldest First",
      status: "Status",
      name: "Sender",
      subject: "Subject",
      receivedDate: "Received Date",
      actions: "Actions",
      viewMessage: "View Complete Message",
      deleteMessage: "Delete Message",
      loading: "Loading inquiries...",
      emptyTitle: "No Inquiries Found",
      emptySubtitle: "Customer contact messages will appear here once submitted from the contact page.",
      paginationShowing: "Showing",
      paginationOf: "of",
      senderName: "Customer Name",
      senderEmail: "Email Address",
      messageContent: "Message Content",
      markAs: "Mark Status As",
      close: "Close",
      deleteConfirmTitle: "Delete Inquiry Message",
      deleteConfirmDesc: "Are you sure you want to permanently delete this contact enquiry? This action cannot be undone.",
      cancel: "Cancel",
      confirm: "Confirm Delete",
      statusUpdatedSuccess: "Inquiry status updated successfully.",
      messageDeletedSuccess: "Inquiry message deleted successfully.",
    },
    newsletter: {
      pageTitle: "Newsletter Subscribers",
      pageSubtitle: "Export and manage subscriber emails gathered from the storefront newsletter portal.",
      totalSubscribers: "Total Subscribers",
      searchPlaceholder: "Search subscribers by email address...",
      sortNewest: "Newest Subscriptions",
      sortOldest: "Oldest Subscriptions",
      email: "Subscriber Email",
      subscribedDate: "Date Subscribed",
      actions: "Actions",
      removeSubscriber: "Remove Subscriber",
      loading: "Loading subscribers...",
      emptyTitle: "No Subscribers Found",
      emptySubtitle: "Subscribed customer emails will appear here as they register on the storefront.",
      paginationShowing: "Showing",
      paginationOf: "of",
      removeConfirmTitle: "Remove Newsletter Subscriber",
      removeConfirmDesc: "Are you sure you want to remove this email from the newsletter directory? They will no longer receive campaigns.",
      cancel: "Cancel",
      confirm: "Confirm Removal",
      subscriberRemovedSuccess: "Subscriber email removed successfully.",
    },
    customers: {
      pageTitle: "Customer Directory",
      pageSubtitle: "Browse customer order activity, lifetime spending values, and verified shipping profiles.",
      totalCustomers: "Total Customers",
      searchPlaceholder: "Search by customer name, email address, or phone number...",
      sortNewest: "Recent Activity",
      sortOldest: "Oldest Profile",
      sortOrdersDesc: "Most Orders",
      sortSpendDesc: "Highest Total Spend",
      customer: "Customer",
      phone: "Phone Number",
      location: "Location",
      totalOrders: "Orders",
      totalSpend: "Total Spend",
      latestOrder: "Latest Order",
      actions: "Actions",
      viewDetails: "View Profile",
      loading: "Loading customer directory...",
      emptyTitle: "No Customers Found",
      emptySubtitle: "Customer profiles are automatically compiled when customers place orders on the storefront.",
      paginationShowing: "Showing",
      paginationOf: "of",
      memberSince: "First Order Date",
      shippingAddress: "Default Shipping Profile",
      address: "Street Address",
      cityState: "City / State",
      postalCode: "Postal Code",
      country: "Country",
      orderHistory: "Order History",
      ordersCount: "orders placed",
      noOrdersFound: "No orders associated with this customer profile.",
      orderNumber: "Order Number",
      date: "Date",
      orderStatus: "Order Status",
      paymentStatus: "Payment",
      amount: "Amount",
      action: "Action",
      viewOrder: "View Order",
      readOnlyNotice: "Customer personal records are strictly read-only to preserve checkout history integrity.",
      close: "Close Profile",
    },
    storeSettings: {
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

    dashboard: {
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
    products: {
      pageTitle: "كتالوج المنتجات",
      pageSubtitle: "إدارة تشكيلة الأزياء الراقية، التسعير، معرض الصور، وتحديث كميات المخزون.",
      addProduct: "إضافة قطعة جديدة",
      searchPlaceholder: "البحث باسم التصميم أو المعرف (slug)...",
      filterStatusAll: "كافة الحالات",
      filterStatusActive: "نشط في المتجر",
      filterStatusArchived: "مؤرشف / غير معروض",
      filterCategoryAll: "كافة التصنيفات",
      filterCategoryLabel: "التصنيف",
      filterStatusLabel: "حالة العرض بالمتجر",
      sortByLabel: "الترتيب حسب",
      sortNewest: "الأحدث أولاً",
      sortOldest: "الأقدم أولاً",
      sortPriceHigh: "الأعلى سعراً",
      sortPriceLow: "الأقل سعراً",
      sortDisplayOrder: "ترتيب العرض",
      productName: "اسم القطعة",
      category: "التصنيف",
      price: "السعر الأساسي",
      discountPrice: "سعر التخفيض",
      status: "الحالة",
      createdDate: "تاريخ الإضافة",
      actions: "الإجراءات",
      edit: "تعديل",
      archive: "أرشفة",
      unarchive: "إلغاء الأرشفة",
      delete: "حذف",
      active: "نشط",
      archived: "مؤرشف",
      viewStorefront: "عرض بالمتجر",
      emptyTitle: "لا توجد منتجات مسجلة",
      emptySubtitle: "كتالوج الأزياء فارغ حالياً. أضف أول تصميم لبدء عرضه في واجهة المتجر.",
      noResultsTitle: "لم يتم العثور على نتائج",
      noResultsSubtitle: "جرّب تغيير كلمات البحث أو إعادة ضبط خيارات التصنيف وحالة العرض.",
      clearFilters: "إعادة ضبط التصفية",
      loading: "جارٍ تحميل المنتجات...",
      errorLoading: "فشل تحميل المنتجات. يرجى تحديث الصفحة.",
      paginationShowing: "عرض",
      paginationOf: "من إجمالي",
      paginationProducts: "منتج",
      previous: "السابق",
      next: "التالي",
      totalProductsCount: "إجمالي التصاميم",

      archiveConfirmTitle: "أرشفة هذا التصميم؟",
      archiveConfirmDesc: "سيتم إلغاء تفعيل القطعة وإخفاؤها فوراً من واجهة المتجر والبحث. لن يتمكن العملاء من شرائها، ويمكنك إعادة تفعيلها في أي وقت.",
      unarchiveConfirmTitle: "إعادة تفعيل التصميم؟",
      unarchiveConfirmDesc: "سيعود هذا التصميم للظهور مجدداً في واجهة المتجر ليتمكن العملاء من استعراضه وشرائه.",
      deleteConfirmTitle: "حذف التصميم نهائياً؟",
      deleteConfirmDesc: "هذا الإجراء لا يمكن التراجع عنه وسيقوم بحذف التصميم وكافة صوره وألوانه ومقاساته من قاعدة البيانات.",
      deleteBlockedHasOrders: "لا يمكن حذف هذا التصميم نظراً لوجود طلبات سابقة للعملاء تعتمد عليه. يرجى أرشفته بدلاً من حذفه للحفاظ على سجلات الطلبات والمحاسبة.",
      cancel: "إلغاء",
      confirm: "تأكيد",

      form: {
        createTitle: "إضافة تصميم أزياء راقية",
        createSubtitle: "إدخال مواصفات القطعة، الأسماء والوصف متعدد اللغات، الصور، ومصفوفة المقاسات والألوان والمخزون.",
        editTitle: "تعديل بيانات التصميم",
        editSubtitle: "تحديث الأسعار والمخزون المتاح، الصور التحريرية، وتفاصيل حملات التخفيض.",
        backToProducts: "العودة لكتالوج المنتجات",
        saveProduct: "حفظ التصميم",
        savingProduct: "جارٍ الحفظ...",
        productSavedSuccess: "تم حفظ بيانات التصميم بنجاح",
        productSaveError: "حدث خطأ أثناء حفظ التصميم",

        sectionBasic: "المعلومات الأساسية",
        sectionImages: "معرض الصور",
        sectionColors: "خيارات الألوان",
        sectionSizes: "المقاسات",
        sectionVariants: "المخزون والمتغيرات",
        sectionDiscounts: "العروض والتخفيضات",

        nameEn: "الاسم (بالإنجليزية)",
        nameEnPlaceholder: "مثال: Silk Open Abaya",
        nameAr: "الاسم (بالعربية)",
        nameArPlaceholder: "مثال: عباية حرير مفتوحة",
        nameTr: "الاسم (بالتركية)",
        nameTrPlaceholder: "مثال: İpek Açık Ferace",
        slug: "المعرف الدائم (Slug)",
        slugPlaceholder: "مثال: silk-open-abaya",
        slugHelp: "يُستخدم في رابط الصفحة على المتجر (مثل: /products/silk-open-abaya). أحرف إنجليزية صغيرة مع شرطات فقط.",
        categoryLabel: "التصنيف الرئيسي",
        selectCategory: "اختر التصنيف...",
        basePrice: "السعر الأساسي (TRY)",
        basePricePlaceholder: "2999",
        displayOrder: "أولوية الترتيب",
        displayOrderPlaceholder: "1",
        activeToggle: "النشر في واجهة المتجر",
        activeToggleHelp: "عند التفعيل، تظهر القطعة للعملاء وتكون متاحة للشراء.",
        descEn: "الوصف التحريري (بالإنجليزية)",
        descEnPlaceholder: "تفاصيل القماش، القصة، وإرشادات العناية بالإنجليزية...",
        descAr: "الوصف التحريري (بالعربية)",
        descArPlaceholder: "تفاصيل القماش، القصة، وإرشادات العناية بالعربية...",
        descTr: "الوصف التحريري (بالتركية)",
        descTrPlaceholder: "تفاصيل القماش، القصة، وإرشادات العناية بالتركية...",

        imagesTitle: "الصور التحريرية",
        imagesSubtitle: "ارفع صوراً احترافية عالية الدقة. الصورة الأولى تُعتمد كصورة الغلاف الرئيسية للموديل.",
        uploadButton: "رفع صور جديدة",
        uploadingImage: "جارٍ الرفع...",
        dragDropHelp: "الصيغ المدعومة: PNG, JPG, WEBP بحجم أقصى 5 ميغابايت لكل صورة. تُحفظ في سحابة product-images.",
        primaryImageBadge: "صورة الغلاف",
        makePrimary: "تعيين كغلاف",
        removeImage: "حذف",
        noImagesWarning: "يُوصى بإضافة صورة واحدة على الأقل لعرضها للعملاء.",

        colorsTitle: "خيارات الألوان",
        colorsSubtitle: "أضف الألوان المتوفرة لهذا التصميم مع كود اللون لظهور الدوائر اللونية للعملاء.",
        addColor: "إضافة لون",
        colorName: "اسم اللون",
        colorHex: "كود اللون (Hex)",
        removeColor: "حذف",
        warnColorInUse: "هذا اللون مخصص لمتغيرات ومخزون حالي. حذفه سيؤدي لحذف تلك المتغيرات.",

        sizesTitle: "المقاسات المتوفرة",
        sizesSubtitle: "حدد المقاسات المتاحة لهذا الموديل (مثل: S, M, L, 52, 54, 56).",
        addSize: "إضافة مقاس",
        sizeName: "اسم المقاس",
        removeSize: "حذف",
        warnSizeInUse: "هذا المقاس مخصص لمتغيرات ومخزون حالي. حذفه سيؤدي لحذف تلك المتغيرات.",

        variantsTitle: "إدارة المخزون والكميات",
        variantsSubtitle: "حدد الكمية المتوفرة لكل توليفة من المقاسات والألوان المحددة.",
        generateCombinations: "توليد كافة التوليفات تلقائياً",
        variantColor: "اللون",
        variantSize: "المقاس",
        stockQuantity: "الكمية المتاحة",
        totalStock: "إجمالي القطع المتوفرة",
        inStock: "متوفر",
        outOfStock: "نفذت الكمية",
        noVariantsNote: "أضف ألواناً ومقاسات أولاً لتتمكن من تخصيص المخزون لكل متغير.",

        discountTitle: "إعدادات العروض والتخفيضات",
        discountSubtitle: "تفعيل سعر مخفض خاص لفترة محدودة أو لحملة تسويقية ترويجية.",
        enableDiscount: "تفعيل التخفيض لهذا المنتج",
        discountPriceLabel: "سعر التخفيض (TRY)",
        discountPricePlaceholder: "مثال: 1999",
        discountLabelText: "شارة الحملة الترويجية",
        discountLabelPlaceholder: "مثال: خصم العيد / عرض موسمي 30%",
        discountStartAt: "تاريخ بدء الخصم (اختياري)",
        discountEndAt: "تاريخ انتهاء الخصم (اختياري)",
        previewBadge: "معاينة شارة السعر",
        percentOff: "خصم",
        invalidPriceError: "يجب أن يكون سعر التخفيض أكبر من صفر وأقل من السعر الأساسي.",
        invalidDatesError: "يجب أن يكون تاريخ نهاية التخفيض بعد تاريخ البدء.",
      },
    },
    categories: {
      pageTitle: "تصنيفات الأزياء",
      pageSubtitle: "إدارة تصنيفات الأزياء الراقية، المسميات متعددة اللغات (إنجليزي، عربي، تركي)، ترتيب العرض، وحالة الظهور.",
      addCategory: "تصنيف جديد",
      searchPlaceholder: "البحث بالاسم الإنجليزي، العربي، التركي أو المعرف...",
      filterStatusAll: "كافة الحالات",
      filterStatusActive: "النشطة فقط",
      filterStatusInactive: "غير النشطة فقط",
      sortByLabel: "الترتيب حسب",
      sortDisplayOrder: "ترتيب العرض (تصاعدي)",
      sortDisplayOrderDesc: "ترتيب العرض (تنازلي)",
      sortNameAsc: "اسم التصنيف (أ-ي)",
      sortNameDesc: "اسم التصنيف (ي-أ)",
      sortNewest: "الأحدث إضافة",
      categoryName: "اسم التصنيف",
      slug: "المعرف (Slug)",
      displayOrder: "ترتيب العرض",
      productCount: "القطع المرتبطة",
      status: "الحالة",
      actions: "الإجراءات",
      edit: "تعديل",
      deactivate: "تعطيل",
      activate: "تفعيل",
      delete: "حذف",
      active: "نشط",
      inactive: "غير نشط",
      viewCategoryStorefront: "عرض في المتجر",
      emptyTitle: "لا توجد تصنيفات مسجلة",
      emptySubtitle: "لا توجد تصنيفات حالياً. أضف أول تصنيف لبدء تنظيم كتالوج الأزياء الراقية.",
      noResultsTitle: "لم يتم العثور على نتائج",
      noResultsSubtitle: "جرّب تغيير كلمات البحث أو إعادة ضبط خيارات تصفية الحالة.",
      clearFilters: "إعادة ضبط التصفية",
      loading: "جارٍ تحميل التصنيفات...",
      errorLoading: "فشل تحميل التصنيفات. يرجى تحديث الصفحة.",
      paginationShowing: "عرض",
      paginationOf: "من إجمالي",
      paginationCategories: "تصنيفات",
      previous: "السابق",
      next: "التالي",
      totalCategoriesCount: "إجمالي التصنيفات",

      // Confirmations
      deactivateConfirmTitle: "تعطيل التصنيف؟",
      deactivateConfirmDesc: "سيؤدي تعطيل هذا التصنيف إلى إخفائه من قوائم المتجر ومنعه من التعيين لمنتجات جديدة. ستبقى المنتجات الحالية كما هي.",
      activateConfirmTitle: "تفعيل التصنيف؟",
      activateConfirmDesc: "تفعيل التصنيف سيجعله مرئياً في قوائم المتجر ومتاحاً لربط المنتجات الجديدة به.",
      deleteConfirmTitle: "حذف التصنيف نهائياً؟",
      deleteConfirmDesc: "هل أنت متأكد من رغبتك في حذف هذا التصنيف نهائياً؟ لا يمكن التراجع عن هذا الإجراء.",
      deleteBlockedHasProductsTitle: "لا يمكن حذف التصنيف",
      deleteBlockedHasProductsDesc: "هذا التصنيف مرتبط بمنتجات حالية. لمنع فقدان بيانات المنتجات، لا يمكن حذف التصنيف. يرجى تعطيل التصنيف بدلاً من ذلك، أو إعادة تعيين منتجاته أولاً.",
      cancel: "إلغاء",
      confirm: "تأكيد",
      understood: "حسناً، فهمت",

      // Quick Reorder
      saveOrder: "حفظ الترتيب",
      savingOrder: "جارٍ الحفظ...",
      orderSavedSuccess: "تم حفظ ترتيب العرض بنجاح.",
      orderSaveError: "فشل حفظ ترتيب العرض.",

      // Form
      form: {
        createTitle: "إضافة تصنيف جديد",
        createSubtitle: "إضافة تصنيف راقٍ جديد لهيكلية أزياء ريفا.",
        editTitle: "تعديل التصنيف",
        editSubtitle: "تحديث المسميات متعددة اللغات، المعرف، ترتيب العرض، أو حالة التنشيط.",
        backToCategories: "العودة إلى التصنيفات",
        sectionBasic: "تفاصيل التصنيف",
        sectionBasicSubtitle: "المسميات متعددة اللغات ومعرف الرابط الخاص بالمتجر.",
        nameEn: "اسم التصنيف بالإنجليزية",
        nameEnPlaceholder: "مثال: Luxury Abayas",
        nameAr: "اسم التصنيف بالعربية",
        nameArPlaceholder: "مثال: عبايات فاخرة",
        nameTr: "اسم التصنيف بالتركية",
        nameTrPlaceholder: "مثال: Lüks Abayalar",
        slug: "معرف الرابط (Slug)",
        slugPlaceholder: "مثال: luxury-abayas",
        slugHelp: "معرف فريد للرابط، أحرف إنجليزية صغيرة وشرطات فقط. يستخدم في روابط المتجر: /category/[slug]",
        displayOrder: "ترتيب العرض",
        displayOrderPlaceholder: "1",
        displayOrderHelp: "يحدد تسلسل الظهور في قوائم واجهة المتجر (الأرقام الأقل تظهر أولاً).",
        activeToggle: "حالة تفعيل التصنيف",
        activeToggleHelp: "عند التفعيل، يظهر التصنيف في قوائم المتجر ويكون متاحاً لربط المنتجات به.",
        saveButton: "حفظ التصنيف",
        savingButton: "جارٍ الحفظ...",
        categorySavedSuccess: "تم حفظ التصنيف بنجاح.",
        categorySaveError: "فشل حفظ التصنيف. يرجى التحقق من المدخلات.",
        validationNameEnRequired: "اسم التصنيف بالإنجليزية مطلوب.",
        validationSlugRequired: "معرف التصنيف (Slug) مطلوب.",
        validationSlugInvalid: "يجب أن يحتوي المعرف على أحرف إنجليزية صغيرة وأرقام وشرطات فقط.",
        validationSlugDuplicate: "يوجد تصنيف آخر بنفس هذا المعرف مسبقاً. يرجى اختيار معرف فريد.",
        validationDisplayOrderInvalid: "يجب أن يكون ترتيب العرض رقماً صحيحاً.",
        productCountNotice: "هذا التصنيف مرتبط بمنتجات حالياً. تعديل التصنيف أو تعطيله سيحافظ على كافة المنتجات المرتبطة به بأمان.",
        sectionImage: "صورة غلاف التصنيف",
        sectionImageSubtitle: "ارفع صورة غلاف عالية الدقة لبطاقات واجهة المتجر وتصفح التشكيلات.",
        coverImage: "صورة الغلاف",
        uploadCoverImage: "رفع صورة الغلاف",
        replaceCoverImage: "استبدال الصورة",
        removeCoverImage: "إزالة الصورة",
        uploadingImage: "جارٍ رفع صورة الغلاف...",
        imageHelp: "صيغ JPEG، PNG، WEBP، أو AVIF حتى 5 ميغابايت. يفضل نسبة 1:1 أو 4:3.",
        imageSizeLimitExceeded: "حجم الملف يتجاوز الحد الأقصى المسموح به 5 ميغابايت.",
        invalidImageFormat: "صيغة غير صالحة. المسموح به: JPEG، PNG، WEBP، AVIF.",
        imageUploadSuccess: "تم رفع صورة الغلاف بنجاح.",
        imageUploadError: "فشل رفع صورة الغلاف.",
      },
    },
    content: {
      hub: {
        pageTitle: "محتوى الصفحة الرئيسية",
        pageSubtitle: "إدارة شرائح البانر الرئيسية وآراء وتقييمات العملاء ومقاطع إنستغرام المعروضة في متجر ريفا.",
        heroCardTitle: "شرائح البانر الرئيسي",
        heroCardDesc: "رفع شرائح افتتاحية راقية مع عناوين ونصوص فرعية اختيارية لبانر المتجر.",
        reviewsCardTitle: "آراء وتقييمات العملاء",
        reviewsCardDesc: "إدارة بطاقات آراء العملاء وحالة النشر المعروضة على الصفحة الرئيسية.",
        reelsCardTitle: "مقاطع فيديو إنستغرام",
        reelsCardDesc: "إدارة مقاطع الفيديو والروابط لشبكة التواصل المعروضة على الصفحة الرئيسية.",
        manageButton: "إدارة المحتوى",
        activeCount: "نشط",
        totalCount: "الإجمالي",
      },
      heroSlides: {
        pageTitle: "شرائح البانر الرئيسي",
        pageSubtitle: "إدارة شرائح البانر الرئيسي والصور الافتتاحية وترتيب العرض وحالة التفعيل.",
        addSlide: "إضافة شريحة جديدة",
        editSlide: "تعديل الشريحة",
        deleteSlide: "حذف الشريحة",
        titleLabel: "العنوان (اختياري)",
        titlePlaceholder: "مثال: تشكيلة الخريف الفاخرة",
        subtitleLabel: "العنوان الفرعي (اختياري)",
        subtitlePlaceholder: "مثال: تشكيلة الأناقة المحتشمة",
        imageLabel: "صورة الشريحة الافتتاحية",
        uploadImage: "رفع صورة",
        replaceImage: "استبدال الصورة",
        uploading: "جاري الرفع...",
        imageHelp: "الامتدادات المدعومة: JPEG, PNG, WEBP, AVIF. الحجم الأقصى: 5 ميغابايت. المقاس الموصى به: 1920x1080 أو 2560x1440.",
        displayOrder: "ترتيب العرض",
        status: "الحالة",
        active: "نشط",
        inactive: "غير نشط",
        actions: "إجراءات",
        moveUp: "تحريك لأعلى",
        moveDown: "تحريك لأسفل",
        saveOrder: "حفظ الترتيب",
        savingOrder: "جاري الحفظ...",
        emptyTitle: "لا توجد شرائح بانر حالياً",
        emptySubtitle: "أضف شريحتك الافتتاحية الأولى عالية الدقة لعرضها في بانر المتجر.",
        deleteConfirmTitle: "حذف شريحة البانر",
        deleteConfirmDesc: "هل أنت متأكد من حذف هذه الشريحة؟ إذا لم تكن الصورة مستخدمة في شرائح أخرى، فسيتم حذفها بأمان من التخزين السحابي.",
        cancel: "إلغاء",
        confirm: "تأكيد الحذف",
        saveSlide: "حفظ الشريحة",
        savingSlide: "جاري الحفظ...",
        slideSavedSuccess: "تم حفظ شريحة البانر بنجاح.",
        slideDeletedSuccess: "تم حذف الشريحة بنجاح.",
        orderSavedSuccess: "تم تحديث ترتيب الشرائح بنجاح.",
      },
      reviews: {
        pageTitle: "آراء وتقييمات العملاء",
        pageSubtitle: "إدارة لقطات آراء وتقييمات العملاء المعروضة على الصفحة الرئيسية.",
        addReview: "إضافة صورة رأي",
        editReview: "تعديل الرأي",
        deleteReview: "حذف الرأي",
        imageLabel: "لقطة / صورة الرأي",
        uploadImage: "رفع لقطة الرأي",
        replaceImage: "استبدال الصورة",
        uploading: "جاري الرفع...",
        imageHelp: "الامتدادات المدعومة: JPEG, PNG, WEBP, AVIF. الحجم الأقصى 5 ميغابايت.",
        displayOrder: "ترتيب العرض",
        status: "الحالة",
        active: "نشط",
        inactive: "غير نشط",
        actions: "إجراءات",
        moveUp: "تحريك لأعلى",
        moveDown: "تحريك لأسفل",
        saveOrder: "حفظ الترتيب",
        savingOrder: "جاري الحفظ...",
        emptyTitle: "لا توجد آراء عملاء حالياً",
        emptySubtitle: "ارفع لقطات وشواهد تقييمات العملاء لتعزيز ثقة زوار المتجر.",
        deleteConfirmTitle: "حذف صورة الرأي",
        deleteConfirmDesc: "هل أنت متأكد من حذف هذا الرأي؟ إذا لم تكن الصورة مستخدمة في مراجعات أخرى، فسيتم حذفها بأمان.",
        cancel: "إلغاء",
        confirm: "تأكيد الحذف",
        saveReview: "حفظ الرأي",
        savingReview: "جاري الحفظ...",
        reviewSavedSuccess: "تم حفظ صورة الرأي بنجاح.",
        reviewDeletedSuccess: "تم حذف الرأي بنجاح.",
        orderSavedSuccess: "تم تحديث ترتيب الآراء بنجاح.",
      },
      instagramReels: {
        pageTitle: "مقاطع فيديو إنستغرام",
        pageSubtitle: "إدارة مقاطع فيديو إنستغرام المعروضة في واجهة المتجر.",
        addReel: "إضافة مقطع فيديو",
        editReel: "تعديل المقطع",
        deleteReel: "حذف المقطع",
        urlLabel: "رابط مقطع الفيديو",
        urlPlaceholder: "https://... أو رابط إنستغرام",
        urlHelp: "أدخل رابط فيديو MP4 مباشر أو ارفع ملف فيديو (MP4/WebM).",
        uploadVideo: "رفع ملف فيديو",
        uploading: "جاري رفع الفيديو...",
        displayOrder: "ترتيب العرض",
        status: "الحالة",
        active: "نشط",
        inactive: "غير نشط",
        actions: "إجراءات",
        moveUp: "تحريك لأعلى",
        moveDown: "تحريك لأسفل",
        saveOrder: "حفظ الترتيب",
        savingOrder: "جاري الحفظ...",
        emptyTitle: "لا توجد مقاطع إنستغرام حالياً",
        emptySubtitle: "أضف مقاطع فيديو لإضفاء طابع تفاعلي جذاب على الصفحة الرئيسية.",
        deleteConfirmTitle: "حذف مقطع الفيديو",
        deleteConfirmDesc: "هل أنت متأكد من حذف هذا المقطع؟ سيتم إزالته من المتجر فوراً.",
        cancel: "إلغاء",
        confirm: "تأكيد الحذف",
        saveReel: "حفظ المقطع",
        savingReel: "جاري الحفظ...",
        reelSavedSuccess: "تم حفظ مقطع إنستغرام بنجاح.",
        reelDeletedSuccess: "تم حذف مقطع إنستغرام بنجاح.",
        orderSavedSuccess: "تم تحديث ترتيب المقاطع بنجاح.",
      },
    },
    messages: {
      pageTitle: "استفسارات ورسائل العملاء",
      pageSubtitle: "مراجعة وفرز والرد على استفسارات العملاء الواردة عبر نموذج الاتصال بالمتجر.",
      filterStatusAll: "كافة الرسائل",
      statusNew: "جديدة",
      statusRead: "مقروءة",
      statusReplied: "تم الرد",
      statusArchived: "مؤرشفة",
      searchPlaceholder: "البحث باسم المرسل، البريد، أو الموضوع...",
      sortNewest: "الأحدث أولاً",
      sortOldest: "الأقدم أولاً",
      status: "الحالة",
      name: "المرسل",
      subject: "الموضوع",
      receivedDate: "تاريخ الاستلام",
      actions: "إجراءات",
      viewMessage: "عرض الرسالة كاملة",
      deleteMessage: "حذف الرسالة",
      loading: "جاري تحميل الرسائل...",
      emptyTitle: "لا توجد رسائل واردة",
      emptySubtitle: "ستظهر رسائل واستفسارات العملاء هنا بمجرد إرسالها من صفحة التواصل.",
      paginationShowing: "عرض",
      paginationOf: "من أصل",
      senderName: "اسم العميل",
      senderEmail: "البريد الإلكتروني",
      messageContent: "نص الرسالة",
      markAs: "تغيير الحالة إلى",
      close: "إغلاق",
      deleteConfirmTitle: "حذف رسالة الاستفسار",
      deleteConfirmDesc: "هل أنت متأكد من رغبتك في حذف هذا الاستفسار نهائياً؟ لا يمكن التراجع عن هذا الإجراء.",
      cancel: "إلغاء",
      confirm: "تأكيد الحذف",
      statusUpdatedSuccess: "تم تحديث حالة الرسالة بنجاح.",
      messageDeletedSuccess: "تم حذف الرسالة بنجاح.",
    },
    newsletter: {
      pageTitle: "مشتركو النشرة البريدية",
      pageSubtitle: "إدارة وتصدير عناوين البريد الإلكتروني للمشتركين في النشرة الإخبارية للمتجر.",
      totalSubscribers: "إجمالي المشتركين",
      searchPlaceholder: "البحث في المشتركين بالبريد الإلكتروني...",
      sortNewest: "أحدث الاشتراكات",
      sortOldest: "أقدم الاشتراكات",
      email: "البريد الإلكتروني للمشترك",
      subscribedDate: "تاريخ الاشتراك",
      actions: "إجراءات",
      removeSubscriber: "إلغاء الاشتراك",
      loading: "جاري تحميل المشتركين...",
      emptyTitle: "لا يوجد مشتركون حالياً",
      emptySubtitle: "ستظهر عناوين المشتركين هنا فور تسجيلهم من تذييل المتجر.",
      paginationShowing: "عرض",
      paginationOf: "من أصل",
      removeConfirmTitle: "إلغاء اشتراك البريد الإلكتروني",
      removeConfirmDesc: "هل أنت متأكد من إزالة هذا البريد من قائمة المشتركين؟ لن يتلقى العميل حملات بريدية مستقبلية.",
      cancel: "إلغاء",
      confirm: "تأكيد الإزالة",
      subscriberRemovedSuccess: "تم حذف البريد من قائمة المشتركين بنجاح.",
    },
    customers: {
      pageTitle: "دليل العملاء",
      pageSubtitle: "استعراض سجل طلبات العملاء وإجمالي الإنفاق والعناوين المسجلة.",
      totalCustomers: "إجمالي العملاء",
      searchPlaceholder: "البحث باسم العميل أو البريد الإلكتروني أو رقم الهاتف...",
      sortNewest: "أحدث نشاط",
      sortOldest: "أقدم ملف",
      sortOrdersDesc: "الأكثر طلباً",
      sortSpendDesc: "الأعلى إنفاقاً",
      customer: "العميل",
      phone: "رقم الهاتف",
      location: "الموقع",
      totalOrders: "الطلبات",
      totalSpend: "إجمالي الإنفاق",
      latestOrder: "آخر طلب",
      actions: "إجراءات",
      viewDetails: "عرض الملف",
      loading: "جاري تحميل دليل العملاء...",
      emptyTitle: "لا يوجد عملاء مسجلون",
      emptySubtitle: "يتم تجميع ملفات العملاء تلقائياً عند إتمام الطلبات في المتجر.",
      paginationShowing: "عرض",
      paginationOf: "من أصل",
      memberSince: "تاريخ أول طلب",
      shippingAddress: "عنوان الشحن الافتراضي",
      address: "العنوان",
      cityState: "المدينة / المنطقة",
      postalCode: "الرمز البريدي",
      country: "الدولة",
      orderHistory: "سجل الطلبات",
      ordersCount: "طلب مكتمل",
      noOrdersFound: "لا توجد طلبات مرتبطة بملف هذا العميل.",
      orderNumber: "رقم الطلب",
      date: "التاريخ",
      orderStatus: "حالة الطلب",
      paymentStatus: "الدفع",
      amount: "المبلغ",
      action: "إجراء",
      viewOrder: "عرض الطلب",
      readOnlyNotice: "بيانات العملاء الشخصية للقراءة فقط لضمان سلامة السجلات التاريخية.",
      close: "إغلاق الملف",
    },
    storeSettings: {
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

    dashboard: {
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

    footer: {
      copyright: "ريفا للأزياء الراقية. جميع الحقوق محفوظة.",
      confidential: "نظام إداري داخلي — الدخول للمصرح لهم فقط.",
    },
  },
};
