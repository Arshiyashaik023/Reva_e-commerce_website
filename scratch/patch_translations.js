const fs = require('fs');

const path = 'src/lib/adminTranslations.ts';
let code = fs.readFileSync(path, 'utf8');

const interfaceContent = `  content: {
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
`;

const enContent = `    content: {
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
`;

const arContent = `    content: {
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
console.log("Successfully updated adminTranslations.ts");
