"use client"
import { useContext, useState, createContext, useEffect } from "react";
import { Product } from "../Data/database";

const CartContext = createContext<any>(null);

export function CartProvider({ children }: { children : React.ReactNode }){
    const [CartOpen,isCartOpen] = useState(false);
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
    <CartContext.Provider value={{CartOpen,isCartOpen,cartProduct,setCartProduct}}>
        {children}
    </CartContext.Provider>
    )
}

export const useCartContext = () => useContext(CartContext);
