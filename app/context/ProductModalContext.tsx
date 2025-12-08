"use client"
import { createContext, useContext, useState } from "react";
import { Product } from "../Data/database";

const ProductModalContext = createContext<any>(null);

export function ProductModalProvider({children}:{children:React.ReactNode}) {
    const [Open,isOpen] = useState(false);
    const [Product,setProduct] = useState<Product | null>(null);

  return (
    <ProductModalContext.Provider value={{Open,isOpen,Product,setProduct}}>
        {children}
    </ProductModalContext.Provider>
  )
}

export const useProductModal= ()=> useContext(ProductModalContext);