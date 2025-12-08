
"use client"
import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { Product } from "../Data/database";

type ProductModalContextValue = {
  Open: boolean;
  isOpen: Dispatch<SetStateAction<boolean>>;
  Product: Product | null;
  setProduct: Dispatch<SetStateAction<Product | null>>;
};

const ProductModalContext = createContext<ProductModalContextValue | undefined>(undefined);

export function ProductModalProvider({children}:{children:ReactNode}) {
    const [Open,isOpen] = useState(false);
    const [Product,setProduct] = useState<Product | null>(null);

  return (
    <ProductModalContext.Provider value={{Open,isOpen,Product,setProduct}}>
        {children}
    </ProductModalContext.Provider>
  )
}

export const useProductModal= ()=> {
  const context = useContext(ProductModalContext);
  if(!context){
    throw new Error("useProductModal must be used within ProductModalProvider");
  }
  return context;
}
