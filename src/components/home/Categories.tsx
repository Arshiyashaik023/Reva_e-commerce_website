"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/app/sections/Navbar";
import { CATEGORIES_TRANSLATIONS } from "./CategoriesTranslations";

interface CategoryData {
  key: string;
  image: string;
}

const SECTION_1_CATEGORIES: CategoryData[] = [
  { key: "blackAbayas", image: "/images/collection1/black abayas.png" },
  { key: "brideAbayas", image: "/images/collection1/Bridal abayas.png" },
  { key: "colorfulAbayas", image: "/images/collection1/colourful abayas.png" },
  { key: "blazerAbayas", image: "/images/collection1/Blazer abayas.jpg" },
  { key: "summerAbayas", image: "/images/collection1/Summer abayas.jpg" },
  { key: "winterAbayas", image: "/images/collection1/winter abayas.jpg" },
  { key: "traditionalAbayas", image: "/images/collection1/Traditional abayas.jpg" },
  { key: "dresses", image: "/images/collection1/Dresses.jpg" },
  { key: "suits", image: "/images/collection1/Suits.png" },
  { key: "sportsSuits", image: "/images/collection1/sports suits.jpg" },
  { key: "coupleSuits", image: "/images/collection1/couple suits.jpg" },
];

const SECTION_2_CATEGORIES: CategoryData[] = [
  { key: "shoes", image: "/images/collection2/shoes.jpg" },
  { key: "bags", image: "/images/collection2/Bags.jpg" },
  { key: "perfumes", image: "/images/collection2/perfumes.jpg" },
  { key: "accessories", image: "/images/collection2/Acsessories.jpg" },
];

interface CardProps {
  name: string;
  image: string;
  isFeatured: boolean;
  shopNowText: string;
  isAr: boolean;
  slug: string;
}

function CategoryCard({ name, image, isFeatured, shopNowText, isAr, slug }: CardProps) {
  const titleTracking = isAr ? "tracking-normal" : "tracking-[0.07em]";
  const shopTracking = isAr
    ? "tracking-normal group-hover/shop:tracking-[0.02em]"
    : "tracking-[0.2em] group-hover/shop:tracking-[0.25em]";

  return (
    <Link href={`/category/${slug}`} className="block w-full outline-none focus-visible:ring-2 focus-visible:ring-[#B99558]">
      <div className="relative overflow-hidden group cursor-pointer w-full bg-neutral-100 select-none aspect-square">
        <Image
          src={image}
          alt={name}
          fill
          sizes={isFeatured ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"}
          className="object-cover transition-all duration-[850ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.08] group-hover:brightness-[0.88] group-hover:contrast-[1.08]"
        />

        <div className="absolute inset-0 bg-[#351E28]/15 group-hover:bg-[#351E28]/25 transition-colors duration-[850ms] ease-out z-10" />

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 z-20">
          <h3
            className={`text-2xl sm:text-[26px] md:text-[28px] xl:text-[26px] text-[#FFFFF4] font-serif uppercase ${titleTracking} font-extralight mb-4 transition-transform duration-700 ease-out`}
          >
            {name}
          </h3>

          <span
            className={`relative py-1 group/shop text-[15px] md:text-xs text-[#FFFFF4] ${shopTracking} font-light uppercase transition-all duration-500 ease-out`}
          >
            {shopNowText}
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[1px] bg-[#FFFFF4] transition-all duration-500 ease-out group-hover/shop:w-full" />
          </span>
        </div>
      </div>
    </Link>
  );
}

// Convert camelCase to kebab-case
const getSlugFromKey = (key: string) => {
  return key.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`);
};

export default function Categories() {
  const { currentLanguage } = useLanguage();
  const t = CATEGORIES_TRANSLATIONS[currentLanguage.code] || CATEGORIES_TRANSLATIONS.en;
  const isAr = currentLanguage.code === "ar";

  return (
    <section className="bg-white pt-[40px] md:pt-[55px] xl:pt-[75px] pb-[10px] md:pb-[15px] xl:pb-[20px] w-full flex flex-col overflow-hidden">
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 xl:px-16 flex flex-col">
        <div className="text-center mb-8 sm:mb-12 md:mb-14 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] text-[#351E28] font-serif font-extralight leading-tight">
            {t.sections.section1.heading}
          </h2>
          <p className="text-sm md:text-[15px] text-[#351E28]/60 tracking-wider font-light mt-3 sm:mt-4">
            {t.sections.section1.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-[14px] md:gap-[18px] xl:gap-[14px]">
          {/* Mobile & Tablet: First 2 cards as normal items (same size as rest) */}
          <div className="col-span-1 xl:hidden">
            <CategoryCard
              name={t.sections.section1.categories.blackAbayas}
              image={SECTION_1_CATEGORIES[0].image}
              isFeatured={true}
              shopNowText={t.shopNow}
              isAr={isAr}
              slug={getSlugFromKey(SECTION_1_CATEGORIES[0].key)}
            />
          </div>
          <div className="col-span-1 xl:hidden">
            <CategoryCard
              name={t.sections.section1.categories.brideAbayas}
              image={SECTION_1_CATEGORIES[1].image}
              isFeatured={true}
              shopNowText={t.shopNow}
              isAr={isAr}
              slug={getSlugFromKey(SECTION_1_CATEGORIES[1].key)}
            />
          </div>

          {/* Desktop only: First 2 cards in a centered, slightly smaller row */}
          <div className="hidden xl:block xl:col-span-4">
            <div className="grid grid-cols-2 gap-[14px] max-w-[88%] mx-auto">
              <CategoryCard
                name={t.sections.section1.categories.blackAbayas}
                image={SECTION_1_CATEGORIES[0].image}
                isFeatured={true}
                shopNowText={t.shopNow}
                isAr={isAr}
                slug={getSlugFromKey(SECTION_1_CATEGORIES[0].key)}
              />
              <CategoryCard
                name={t.sections.section1.categories.brideAbayas}
                image={SECTION_1_CATEGORIES[1].image}
                isFeatured={true}
                shopNowText={t.shopNow}
                isAr={isAr}
                slug={getSlugFromKey(SECTION_1_CATEGORIES[1].key)}
              />
            </div>
          </div>

          {/* Remaining Section 1 cards (all breakpoints) */}
          {SECTION_1_CATEGORIES.slice(2).map((cat) => (
            <div key={cat.key} className="col-span-1">
              <CategoryCard
                name={t.sections.section1.categories[cat.key as keyof typeof t.sections.section1.categories]}
                image={cat.image}
                isFeatured={false}
                shopNowText={t.shopNow}
                isAr={isAr}
                slug={getSlugFromKey(cat.key)}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 xl:px-16 flex flex-col mt-[50px] md:mt-[70px] xl:mt-[90px]">
        <div className="text-center mb-8 sm:mb-12 md:mb-14 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] text-[#351E28] font-serif font-extralight leading-tight">
            {t.sections.section2.heading}
          </h2>
          <p className="text-sm md:text-[15px] text-[#351E28]/60 tracking-wider font-light mt-3 sm:mt-4">
            {t.sections.section2.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-[14px] md:gap-[18px] xl:gap-[14px]">
          {SECTION_2_CATEGORIES.map((cat) => (
            <div key={cat.key} className="col-span-1">
              <CategoryCard
                name={t.sections.section2.categories[cat.key as keyof typeof t.sections.section2.categories]}
                image={cat.image}
                isFeatured={false}
                shopNowText={t.shopNow}
                isAr={isAr}
                slug={getSlugFromKey(cat.key)}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}