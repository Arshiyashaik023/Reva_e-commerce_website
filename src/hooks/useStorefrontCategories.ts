"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export interface StorefrontCategory {
  id: number;
  name_en: string;
  name_ar: string | null;
  name_tr: string | null;
  slug: string;
  display_order: number;
  is_active: boolean;
  image_url?: string | null;
}

export function useStorefrontCategories() {
  const [categories, setCategories] = useState<StorefrontCategory[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchActiveCategories() {
      try {
        setLoading(true);
        setError(null);

        // Attempt select with image_url
        let catData: any[] | null = null;
        let catError: any = null;

        const queryWithImage = await supabase
          .from("categories")
          .select("id, name_en, name_ar, name_tr, slug, display_order, is_active, image_url")
          .eq("is_active", true)
          .order("display_order", { ascending: true })
          .order("id", { ascending: true });

        if (queryWithImage.error && queryWithImage.error.message?.includes("image_url")) {
          // Fallback if migration not yet applied
          const fallbackQuery = await supabase
            .from("categories")
            .select("id, name_en, name_ar, name_tr, slug, display_order, is_active")
            .eq("is_active", true)
            .order("display_order", { ascending: true })
            .order("id", { ascending: true });

          catData = (fallbackQuery.data || []).map((c) => ({ ...c, image_url: null }));
          catError = fallbackQuery.error;
        } else {
          catData = queryWithImage.data;
          catError = queryWithImage.error;
        }

        if (catError) throw catError;

        if (isMounted) {
          setCategories(catData || []);
        }
      } catch (err: unknown) {
        console.error("Error fetching storefront categories:", err);
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Failed to load categories");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchActiveCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  return { categories, loading, error };
}
