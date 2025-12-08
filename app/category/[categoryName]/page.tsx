"use client"
import { useProducts } from "@/app/context/ProductsContext";
import { useProductModal } from "@/app/context/ProductModalContext";
import { useCartContext } from "@/app/context/CartContext";
import { Plus } from "lucide-react";
import type { Product } from "@/app/Data/database";

// This component will receive 'params' from the URL
// The 'categoryName' matches the folder name [categoryName]
export default function CategoryPage({ params }: { params: { categoryName: string } }) {
  const {isOpen,setProduct} = useProductModal();
  const {cartProduct,setCartProduct} = useCartContext();
  const { products: allProducts } = useProducts();
  // Get the category name from the URL params
  // e.g., "Cookies"
  const { categoryName } = params;

  // It's good practice to decode the URL component in case of spaces (e.g., "Ice Cream")
  const decodedCategoryName = decodeURIComponent(categoryName);

  // Filter your data to get products for this category only
  const products = allProducts.filter(
    (product) => product.category === decodedCategoryName
  );

  return (
    <section className="py-8 px-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 font-brasika" >
          Category: {decodedCategoryName}
        </h1>

        {/* Now, map over the filtered products and display them */}
        {products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((deal) => (
              <div
                key={deal.id}
                className="group flex-shrink-0 w-[200px] md:w-[220px] snap-start"
              >
                <div className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                  <div className="relative mb-4">
                    <div className="relative overflow-hidden rounded-xl bg-slate-100 aspect-square">
                      <img
                        src={deal.image}
                        alt={deal.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        onClick={()=>{setProduct(deal);isOpen(true)}}
                      />
                      
                      <div className="absolute top-2 left-2 bg-red-500 text-white font-sifonn font-bold px-2 py-1 rounded-lg text-xs shadow-md">
                        ${deal.originalPrice?"Save"+(deal.originalPrice - deal.price).toFixed(2):null}
                      </div>
                    </div>
                    <button className="absolute bottom-2 right-2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-amber-500 hover:text-white transition-all duration-300 transform hover:scale-110">
                      <Plus className="w-5 h-5" onClick={()=>{
                        if(cartProduct.some((p:Product)=>p.id === deal.id)){
                          null
                        }else{
                          setCartProduct((prev:Product[])=>[...prev,deal])
                        }
                        }}/>
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-baseline gap-2">
                      <span className="font-sifonn text-lg font-bold text-red-600">
                        ${deal.price}
                      </span>
                      <span className="font-sifonn text-sm text-slate-400 line-through">
                        ${deal.originalPrice}
                      </span>
                    </div>

                    <div className="bg-red-50 text-red-600 font-sifonn font-bold text-xs px-2 py-1 rounded-full w-fit">
                      {deal.originalPrice?Math.floor(((deal.originalPrice/deal.price)*100))+"% off":null}
                    </div>

                    <h3 className="font-sifonn text-sm font-semibold text-slate-700 line-clamp-2 min-h-[2.5rem]">
                      {deal.name}
                    </h3>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No products found in this category.</p>
        )}
      </div>
    </section>
  );
}