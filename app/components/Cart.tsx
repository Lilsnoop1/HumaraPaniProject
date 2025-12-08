"use client"
import { Clock, Plus, Minus, Trash2, ShoppingBag, X } from 'lucide-react';
import { useCartContext } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';
import { useEffect, useState, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Product } from '@/generated/prisma/client';
import { useLocation } from '../context/LocationContext';
import { useUserInfo } from '../context/UserInfoContext';
import { useSession } from 'next-auth/react';
import { useLoginModal } from "@/app/context/LoginModalContext";


const Cart: React.FC = () => {
  const {cartProduct,setCartProduct, CartOpen, isCartOpen} = useCartContext();
  const { products } = useProducts();
  const [subTotal,setSubTotal] = useState<number>(0);

  // Memoize popular products to avoid recalculation
  const popularProducts = useMemo(() => {
    return products?.slice(0, 3) || [];
  }, [products]);
  const router = useRouter();
  const pathname = usePathname();
  const { selectedAddress } = useLocation();
  const { phoneNumber, city, street, building } = useUserInfo();
  const {data:session} = useSession();
  const { setIsOpen } = useLoginModal();

  useEffect(()=>{
    let price = 0;
    cartProduct.map((item:Product)=>{
      price += item.price;
    })
    setSubTotal(price);

  },[cartProduct])

  // Hide cart on checkout page
  if (pathname === '/checkout') {
    return null;
  }

  // Don't show cart if empty or closed
if (cartProduct.length === 0) return null;

  // Shared cart content component
  const CartContent = () => (
    <>
      <div className="p-4 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-amber-600" />
          <span className="text-sm font-semibold text-slate-700 font-sifonn">
            Standard Delivery (15 - 30 mins)
          </span>
        </div>
        <h2 className="text-xl font-bold text-primary font-brasika text-center">Your Order</h2>
      </div>

      <div className="max-h-96 overflow-y-auto p-4 space-y-4">
        {cartProduct.map((item:Product, index:number) => (
          <div key={index} className="group flex gap-4 p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border border-slate-100">
            <div className="relative overflow-hidden rounded-lg w-24 h-24 flex-shrink-0">
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
            </div>
            <div className="flex-1 flex flex-col justify-between min-w-0">
              <div>
                <h3 className="font-semibold text-slate-800 mb-1 truncate">{item.name}</h3>
                <p className="text-amber-600 font-bold text-lg">${item.price}</p>
              </div>
              <div className="flex items-center gap-3 mt-2">
                <div className="flex items-center gap-2 bg-slate-100 rounded-full px-3 py-1.5">
                  <button className="p-0.5 hover:bg-white rounded-full transition-colors">
                    <Minus className="w-3.5 h-3.5 text-slate-600" />
                  </button>
                  <span className="w-6 text-center text-sm font-semibold text-slate-700">1</span>
                  <button className="p-0.5 hover:bg-white rounded-full transition-colors">
                    <Plus className="w-3.5 h-3.5 text-slate-600"/>
                  </button>
                </div>
                <button className="ml-auto p-2 hover:bg-red-50 rounded-full transition-colors group/delete">
                  <Trash2 className="w-4 h-4 text-slate-400 group-hover/delete:text-red-500 transition-colors"
                  onClick={()=>setCartProduct((prev:Product[])=>prev.filter(p=>p.id!==item.id))}
                  />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {cartProduct.length > 0 && (
        <div className="pt-6 border-t border-slate-200">
          <h3 className="font-bold text-slate-800 mb-4 text-lg px-4">Popular with your order</h3>
          <div className="grid grid-cols-3 gap-3 px-4">
            {popularProducts.map((item, index:number) => (
              <div
                key={index}
                className="group/item cursor-pointer flex flex-col gap-2 p-3 bg-white rounded-xl border border-slate-100 hover:border-amber-300 hover:shadow-lg transition-all duration-300"
              >
                <div className="relative overflow-hidden rounded-lg aspect-square">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover/item:bg-black/10 transition-colors duration-300 flex items-center justify-center">
                    <div className="bg-amber-500 rounded-full p-1.5 opacity-0 group-hover/item:opacity-100 transform scale-0 group-hover/item:scale-100 transition-all duration-300 shadow-lg">
                      <Plus className="w-4 h-4 text-white" onClick={()=>{
                      if(cartProduct.some((p:Product)=>p.id === item.id)){
                        null
                      }else{
                        setCartProduct((prev:Product[])=>[...prev,item])
                      }
                      }}/>
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold text-slate-700 line-clamp-2 mb-1">{item.name}</p>
                  <p className="text-sm font-bold text-amber-600">${item.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-slate-200 p-4 bg-white">
        <div className="space-y-2.5 text-sm mb-4">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="font-medium">${subTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Tax (8%)</span>
            <span className="font-medium">${(subTotal * 0.08).toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-lg text-slate-800 pt-3 border-t border-slate-200">
            <span>Total</span>
            <span className="text-amber-600">${(subTotal + subTotal * 0.08).toFixed(2)}</span>
          </div>
        </div>

        <button
          disabled={cartProduct.length === 0}
          className="w-full disabled:cursor-not-allowed disabled:bg-gray-500 bg-primary text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
          onClick={() => {
            if(!session){
              setIsOpen(true);
            }
            else if (!selectedAddress || !phoneNumber || !city || !building || !street ) {
              router.push('/user-info');
            } else {
              router.push('/checkout');
            }
          }}
        >
          Proceed to Checkout
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Cart - Bottom Fixed */}
      <aside className={`fixed bottom-0 left-0 right-0 bg-white shadow-2xl z-40 transition-transform duration-300 md:hidden`}>
        {/* Cart Header */}
        <div className="bg-primary text-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-5 h-5" />
              <span className="font-sifonn font-bold">
                {cartProduct.length} {cartProduct.length === 1 ? 'item' : 'items'} in cart
              </span>
            </div>
            <button
              onClick={() => isCartOpen(false)}
              className="p-2 hover:bg-black/20 rounded-lg transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cart Content */}
        <CartContent />
      </aside>

      {/* Desktop Cart - Sidebar */}
      {CartOpen && <aside className='hidden md:flex md:flex-col sticky top-0 right-0 h-screen w-[420px] bg-white shadow-2xl z-50'>
        {/* Desktop Cart Header */}
        <div className="bg-primary text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-6 h-6" />
              <div>
                <h3 className="font-brasika font-bold text-lg">Your Cart</h3>
                <p className="text-sm text-primary-foreground/80">
                  {cartProduct.length} {cartProduct.length === 1 ? 'item' : 'items'}
                </p>
              </div>
            </div>
            <button
              onClick={(e)=>{e.preventDefault();isCartOpen(false)}}
              className="p-2 hover:bg-black/20 rounded-lg transition-colors"
              aria-label="Close cart"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Desktop Cart Content */}
        <CartContent />
      </aside>}
    </>
  );
};

export default Cart;
