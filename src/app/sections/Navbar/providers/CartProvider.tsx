"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export interface CartItem {
  productId: number;
  variantId: string;
  nameEn: string;
  nameTr: string;
  nameAr: string;
  slug: string;
  colorName: string;
  sizeName: string;
  quantity: number;
  priceTry: number;
  originalPriceTry?: number;
  discountAmountTry?: number;
  discountLabel?: string | null;
  weightKg: number;
  imageUrl: string;
  stock: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => { success: boolean; message?: string };
  removeFromCart: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => { success: boolean; message?: string };
  clearCart: () => void;
  cartCount: number;
  cartSubtotalTry: number;
  cartOriginalSubtotalTry: number;
  cartDiscountTotalTry: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load cart from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("reva-cart");
      if (saved) {
        setCartItems(JSON.parse(saved));
      }
    } catch (e) {
      console.warn("Failed to load cart from localStorage", e);
    }
    setIsLoaded(true);
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem("reva-cart", JSON.stringify(cartItems));
    } catch (e) {
      console.warn("Failed to save cart to localStorage", e);
    }
  }, [cartItems, isLoaded]);

  const addToCart = (item: CartItem): { success: boolean; message?: string } => {
    // Validate stock
    if (item.stock <= 0) {
      return { success: false, message: "Out of Stock" };
    }

    const existingIndex = cartItems.findIndex((i) => i.variantId === item.variantId);
    if (existingIndex > -1) {
      const newQty = cartItems[existingIndex].quantity + item.quantity;
      if (newQty > item.stock) {
        return { 
          success: false, 
          message: `Cannot add more items. Maximum available stock is ${item.stock}.` 
        };
      }
      const updated = [...cartItems];
      updated[existingIndex] = {
        ...updated[existingIndex],
        ...item,
        quantity: newQty,
      };
      setCartItems(updated);
    } else {
      if (item.quantity > item.stock) {
        return { 
          success: false, 
          message: `Cannot add items. Maximum available stock is ${item.stock}.` 
        };
      }
      setCartItems((prev) => [...prev, item]);
    }
    return { success: true };
  };

  const removeFromCart = (variantId: string) => {
    setCartItems((prev) => prev.filter((item) => item.variantId !== variantId));
  };

  const updateQuantity = (variantId: string, quantity: number): { success: boolean; message?: string } => {
    if (quantity <= 0) {
      removeFromCart(variantId);
      return { success: true };
    }

    const existingIndex = cartItems.findIndex((i) => i.variantId === variantId);
    if (existingIndex > -1) {
      const item = cartItems[existingIndex];
      if (quantity > item.stock) {
        return { 
          success: false, 
          message: `Cannot update quantity. Maximum available stock is ${item.stock}.` 
        };
      }
      const updated = [...cartItems];
      updated[existingIndex].quantity = quantity;
      setCartItems(updated);
      return { success: true };
    }
    return { success: false, message: "Item not found in cart" };
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotalTry = cartItems.reduce((acc, item) => acc + (item.priceTry * item.quantity), 0);
  const cartOriginalSubtotalTry = cartItems.reduce(
    (acc, item) => acc + ((item.originalPriceTry ?? item.priceTry) * item.quantity),
    0
  );
  const cartDiscountTotalTry = Math.max(0, cartOriginalSubtotalTry - cartSubtotalTry);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartSubtotalTry,
        cartOriginalSubtotalTry,
        cartDiscountTotalTry,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
