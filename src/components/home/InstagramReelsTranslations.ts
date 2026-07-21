export interface InstagramReelsTranslation {
  heading: string;
  subheading: string;
  loading: string;
  error: string;
  empty: string;
}

export const INSTAGRAM_REELS_TRANSLATIONS: Record<string, InstagramReelsTranslation> = {
  en: {
    heading: "REVA in Motion",
    subheading: "Explore our collection highlights and styling inspiration.",
    loading: "Loading dynamic reels...",
    error: "Unable to load reels from the gallery.",
    empty: "No active reels found in the collection.",
  },
  tr: {
    heading: "Hareket Halinde REVA",
    subheading: "Koleksiyonumuzun öne çıkanlarını ve stil ilhamlarını keşfedin.",
    loading: "Dinamik reels yükleniyor...",
    error: "Galeri reels yüklenemedi.",
    empty: "Koleksiyonda aktif reels bulunamadı.",
  },
  ar: {
    heading: "ريفا في حركة",
    subheading: "استكشفي أبرز ملامح مجموعتنا وإلهام الأناقة.",
    loading: "جاري تحميل الريلز...",
    error: "تعذر تحميل الريلز من المعرض.",
    empty: "لم يتم العثور على ريلز نشطة في المجموعة.",
  },
};
