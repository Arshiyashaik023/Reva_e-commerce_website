export interface CategoriesTranslation {
  shopNow: string;
  sections: {
    section1: {
      heading: string;
      subheading: string;
      categories: {
        blackAbayas: string;
        brideAbayas: string;
        colorfulAbayas: string;
        blazerAbayas: string;
        summerAbayas: string;
        winterAbayas: string;
        traditionalAbayas: string;
        dresses: string;
        suits: string;
        sportsSuits: string;
        coupleSuits: string;
      };
    };
    section2: {
      heading: string;
      subheading: string;
      categories: {
        shoes: string;
        bags: string;
        perfumes: string;
        accessories: string;
      };
    };
  };
}

export const CATEGORIES_TRANSLATIONS: Record<string, CategoriesTranslation> = {
  en: {
    shopNow: "SHOP NOW",
    sections: {
      section1: {
        heading: "Explore our abayas and suits collections",
        subheading: "Elegant designs crafted for every occasion.",
        categories: {
          blackAbayas: "Black Abayas",
          brideAbayas: "Bride Abayas",
          colorfulAbayas: "Colorful Abayas",
          blazerAbayas: "Blazer Abayas",
          summerAbayas: "Summer Abayas",
          winterAbayas: "Winter Abayas",
          traditionalAbayas: "Traditional Abayas",
          dresses: "Dresses",
          suits: "Suits",
          sportsSuits: "Sports Suits",
          coupleSuits: "Couple Suits",
        },
      },
      section2: {
        heading: "Lifestyle Collection",
        subheading: "Complete your modest wardrobe.",
        categories: {
          shoes: "Shoes",
          bags: "Bags",
          perfumes: "Perfumes",
          accessories: "Accessories",
        },
      },
    },
  },
  tr: {
    shopNow: "ŞİMDİ SATIN AL",
    sections: {
      section1: {
        heading: "Abaya ve takım elbise koleksiyonlarımızı keşfedin",
        subheading: "Her durum için özenle tasarlanmış şık tasarımlar.",
        categories: {
          blackAbayas: "Siyah Abayalar",
          brideAbayas: "Gelin Abayaları",
          colorfulAbayas: "Renkli Abayalar",
          blazerAbayas: "Blazer Abayalar",
          summerAbayas: "Yazlık Abayalar",
          winterAbayas: "Kışlık Abayalar",
          traditionalAbayas: "Geleneksel Abayalar",
          dresses: "Elbiseler",
          suits: "Takım Elbiseler",
          sportsSuits: "Spor Takımlar",
          coupleSuits: "Çift Takımları",
        },
      },
      section2: {
        heading: "Yaşam Tarzı Koleksiyonu",
        subheading: "Muhafazakar gardırobunuzu tamamlayın.",
        categories: {
          shoes: "Ayakkabılar",
          bags: "Çantalar",
          perfumes: "Parfümler",
          accessories: "Aksesuarlar",
        },
      },
    },
  },
  ar: {
    shopNow: "تسوقي الآن",
    sections: {
      section1: {
        heading: "استكشف مجموعات العبايات والبدلات",
        subheading: "تصاميم أنيقة صممت لكل مناسبة.",
        categories: {
          blackAbayas: "عبايات سوداء",
          brideAbayas: "عبايات العروس",
          colorfulAbayas: "عبايات ملونة",
          blazerAbayas: "عبايات بليزر",
          summerAbayas: "عبايات صيفية",
          winterAbayas: "عبايات شتوية",
          traditionalAbayas: "عبايات تقليدية",
          dresses: "فساتين",
          suits: "بدلات",
          sportsSuits: "بدلات رياضية",
          coupleSuits: "بدلات ثنائية",
        },
      },
      section2: {
        heading: "مجموعة لايف ستايل",
        subheading: "أكملي خزانة ملابسك المحتشمة.",
        categories: {
          shoes: "أحذية",
          bags: "حقائب",
          perfumes: "عطور",
          accessories: "إكسسوارات",
        },
      },
    },
  },
};
