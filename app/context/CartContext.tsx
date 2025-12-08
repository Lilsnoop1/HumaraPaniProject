
"use client"
import { useContext, useState, createContext, useEffect, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { Product } from "../Data/database";

type CartContextValue = {
  CartOpen: boolean;
  isCartOpen: Dispatch<SetStateAction<boolean>>;
  cartProduct: Product[];
  setCartProduct: Dispatch<SetStateAction<Product[]>>;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [CartOpen, isCartOpen] = useState(false);
  const [cartProduct, setCartProduct] = useState<Product[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("cartProduct");
    if (stored) {
      const parsed = JSON.parse(stored);
      setCartProduct(parsed);
      // Auto-open cart if there are items
      if (parsed.length > 0) {
        isCartOpen(true);
      }
    }
  }, []);

  // Persist cart whenever it changes
  useEffect(() => {
    localStorage.setItem("cartProduct", JSON.stringify(cartProduct));
  }, [cartProduct]);

  // Auto-open cart when items are added
  useEffect(() => {
    if (cartProduct.length > 0) {
      isCartOpen(true);
    }
  }, [cartProduct]);
  return (
    <CartContext.Provider value={{ CartOpen, isCartOpen, cartProduct, setCartProduct }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCartContext = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCartContext must be used within CartProvider");
  }
  return context;
};
