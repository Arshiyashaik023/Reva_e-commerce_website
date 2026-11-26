const fs = require('fs');

const path = 'src/lib/adminTranslations.ts';
let code = fs.readFileSync(path, 'utf8');

const interfaceContent = `  messages: {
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
`;

const enContent = `    messages: {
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
`;

const arContent = `    messages: {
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
`;

// 1. Insert into AdminTranslations interface before `  footer: {`
code = code.replace(/(\n  footer: \{)/, '\n' + interfaceContent + '$1');

// 2. Insert into en: before `    footer: {`
const enFooterIdx = code.indexOf('    footer: {');
code = code.substring(0, enFooterIdx) + enContent + code.substring(enFooterIdx);

// 3. Insert into ar: before the second `    footer: {`
const arFooterIdx = code.lastIndexOf('    footer: {');
code = code.substring(0, arFooterIdx) + arContent + code.substring(arFooterIdx);

fs.writeFileSync(path, code, 'utf8');
console.log("Successfully updated adminTranslations.ts for Phase 8");
