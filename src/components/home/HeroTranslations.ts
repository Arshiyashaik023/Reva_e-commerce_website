export interface HeroTranslation {
  title: string;
  subtitle: string;
}

export const HERO_TRANSLATIONS: Record<string, HeroTranslation> = {
  en: {
    title: "Where Elegance Begins",
    subtitle: "We believe true luxury isn't about excess—it's about thoughtful design, lasting quality, and details that stand the test of time.",
  },
  tr: {
    title: "Zarafetin Başladığı Yer.",
    subtitle: "Gerçek lüksün gösterişten değil; özenle tasarlanmış detaylardan, kalıcı kaliteden ve zamana meydan okuyan işçilikten doğduğuna inanıyoruz.",
  },
  ar: {
    title: "حيث تبدأ الأناقة",
    subtitle: "نؤمن بأن الفخامة الحقيقية لا تكمن في المبالغة، بل في التصميم المدروس، والجودة التي تدوم، والتفاصيل التي تصمد أمام اختبار الزمن.",
  },
};
