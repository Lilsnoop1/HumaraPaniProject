"use client"
import { useCartContext } from '@/app/context/CartContext';
import { useProductModal } from '@/app/context/ProductModalContext';
import { Plus } from 'lucide-react';
import { Product } from '@/app/Data/database'; 

const ProductCard = ({product, dest}: { product: Product; dest:string}) => {
    // Client-side hooks live here
    const {isOpen,setProduct} = useProductModal();
    const {cartProduct, setCartProduct} = useCartContext(); 

    const isDiscounted = product.originalPrice && product.originalPrice > product.price;

    return (
     <div
        className="group flex-shrink-0 w-[120px] h-[300px] md:w-[150px] snap-start" style={dest=="company"?{width:"200px"}:{width:"150px"}}
        >
        <div className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
            <div className="relative mb-4">
            <div className="relative overflow-hidden rounded-xl bg-slate-100 aspect-square">
                <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                onClick={()=>{setProduct(product);isOpen(true)}}
                />
                
                {product.originalPrice?<div className="absolute top-2 left-2 bg-red-500 text-white font-sifonn font-bold px-2 py-1 rounded-lg text-xs shadow-md">
                {"Save $"+(product.originalPrice - product.price).toFixed(2)}
                </div>:null}
                
            </div>
            <button className="absolute bottom-2 right-2 w-7 h-7 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-amber-500 hover:text-white transition-all duration-300 transform hover:scale-110">
                <Plus className="w-4 h-4" onClick={()=>{
                if(cartProduct.some((p:Product)=>p.id === product.id)){
                    null
                }else{
                    setCartProduct((prev:Product[])=>[...prev,product])
                }
                }}/>
            </button>
            </div>

            <div className="space-y-2">
            <div className="flex items-baseline gap-2">
                <span className="font-sifonn text-sm font-bold text-red-600">
                ${product.price}
                </span>
                {product.originalPrice?<span className="font-sifonn text-sm text-slate-400 line-through">
                ${product.originalPrice}
                </span>:null}
            </div>

            {/* {product.originalPrice?<div className="bg-red-50 text-red-600 font-sifonn font-bold text-sm px-2 py-1 rounded-full w-fit">
                {Math.floor(((product.originalPrice/product.price)*100))+"% off"}
            </div>:null} */}

            <h3 className="font-sifonn text-xs font-semibold text-slate-700 line-clamp-2 min-h-[2.5rem]">
                {product.name}
            </h3>
            </div>
        </div>
        </div>
  );
};

export default ProductCard;