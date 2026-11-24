"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export interface SearchProduct {
  id: number;
  name_en: string;
  name_tr: string;
  name_ar: string;
  slug: string;
  price: number;
  category_id: number;
  discount_price?: number | null;
  discount_active?: boolean | null;
  discount_label?: string | null;
  discount_start_at?: string | null;
  discount_end_at?: string | null;
  image_url: string | null;
}

export function useProductSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const cleanQuery = query.trim();
    if (!cleanQuery) {
      setResults([]);
      setLoading(false);
      setError(null);
      setHasSearched(false);
      return;
    }

    setLoading(true);
    setError(null);

    const timer = setTimeout(async () => {
      try {
        // 1. Find matching active categories (case-insensitive across languages and slug)
        const { data: matchedCategories, error: catErr } = await supabase
          .from("categories")
          .select("id")
          .eq("is_active", true)
          .or(`name_en.ilike.%${cleanQuery}%,name_tr.ilike.%${cleanQuery}%,name_ar.ilike.%${cleanQuery}%,slug.ilike.%${cleanQuery}%`);

        if (catErr) {
          console.error("Error searching categories:", catErr);
        }

        const categoryIds = (matchedCategories || []).map((c) => c.id);

        // 2. Query products by name OR matching category IDs
        let productFilter = `name_en.ilike.%${cleanQuery}%,name_tr.ilike.%${cleanQuery}%,name_ar.ilike.%${cleanQuery}%,slug.ilike.%${cleanQuery}%`;
        if (categoryIds.length > 0) {
          productFilter += `,category_id.in.(${categoryIds.join(",")})`;
        }

        const { data: products, error: prodErr } = await supabase
          .from("products")
          .select("id, name_en, name_tr, name_ar, slug, price, category_id, discount_price, discount_active, discount_label, discount_start_at, discount_end_at")
          .eq("active", true)
          .or(productFilter)
          .order("display_order", { ascending: true })
          .limit(10);

        if (prodErr) throw prodErr;

        if (!products || products.length === 0) {
          setResults([]);
          setHasSearched(true);
          setLoading(false);
          return;
        }

        // 3. Fetch primary images for matching products
        const productIds = products.map((p) => p.id);
        const { data: images, error: imgErr } = await supabase
          .from("product_images")
          .select("product_id, image_url")
          .in("product_id", productIds)
          .order("display_order", { ascending: true });

        if (imgErr) {
          console.error("Error fetching product images for search:", imgErr);
        }

        const imageMap: Record<number, string> = {};
        (images || []).forEach((img) => {
          if (!imageMap[img.product_id]) {
            imageMap[img.product_id] = img.image_url;
          }
        });

        const productsWithImages: SearchProduct[] = products.map((p) => ({
          ...p,
          image_url: imageMap[p.id] || null,
        }));

        setResults(productsWithImages);
        setHasSearched(true);
      } catch (err: any) {
        console.error("Error executing product search:", err);
        setError(err.message || "Failed to search products");
        setResults([]);
        setHasSearched(true);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const clearSearch = () => {
    setQuery("");
    setResults([]);
    setHasSearched(false);
    setError(null);
  };

  return {
    query,
    setQuery,
    results,
    loading,
    error,
    hasSearched,
    clearSearch,
  };
}

