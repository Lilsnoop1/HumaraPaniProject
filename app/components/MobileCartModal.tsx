"use client"
import { useCartContext } from '../context/CartContext';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useLocation } from '../context/LocationContext';
import { useUserInfo } from '../context/UserInfoContext';
import { useLoginModal } from '@/app/context/LoginModalContext';
import { X, Plus, Minus, Trash2, Clock, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Product } from '../Data/database';

interface MobileCartModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MobileCartModal = ({ isOpen, onClose }: MobileCartModalProps) => {
  const { cartProduct, setCartProduct } = useCartContext();
  const router = useRouter();
  const { data: session } = useSession();
  const { selectedAddress } = useLocation();
  const { phoneNumber, city, street, building } = useUserInfo();
  const { setIsOpen } = useLoginModal();
  const [subTotal, setSubTotal] = useState<number>(0);

  useEffect(() => {
    let price = 0;
    cartProduct.forEach((item: Product) => {
      price += item.price;
    });
    setSubTotal(price);
  }, [cartProduct]);

  const handleCheckout = () => {
    if (!session) {
      setIsOpen(true);
      onClose();
    } else if (!selectedAddress || !phoneNumber || !city || !building || !street) {
      router.push('/user-info');
      onClose();
    } else {
      router.push('/checkout');
      onClose();
    }
  };

  if (!isOpen) return null;

  const tax = subTotal * 0.08;
  const total = subTotal + tax;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 bg-accents flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold text-primary font-brasika">Your Cart</h2>
            {cartProduct.length > 0 && (
              <span className="bg-primary text-accents rounded-full px-3 py-1 text-sm font-bold">
                {cartProduct.length}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-slate-600" />
          </button>
        </div>

        {/* Delivery Time */}
        <div className="px-6 py-3 bg-primary/10 border-b border-slate-200">
          <div className="flex items-center justify-center gap-2 bg-primary backdrop-blur-sm rounded-full px-4 py-2 w-fit mx-auto shadow-sm">
            <Clock className="w-4 h-4 text-amber-600" />
            <span className="text-sm font-semibold text-accents font-sifonn">
              Standard Delivery (15 - 30 mins)
            </span>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50">
          {cartProduct.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600 font-medium">Your cart is empty</p>
              <p className="text-sm text-slate-500 mt-2">Add items to get started</p>
            </div>
          ) : (
            cartProduct.map((item: Product, index: number) => (
              <div key={index} className="flex gap-4 p-4 bg-white rounded-xl shadow-sm border border-slate-100">
                <div className="relative overflow-hidden rounded-lg w-20 h-20 flex-shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <h3 className="font-semibold text-slate-800 mb-1 truncate text-sm">{item.name}</h3>
                    <p className="text-amber-600 font-bold">${item.price}</p>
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
                    <button 
                      className="ml-auto p-2 hover:bg-red-50 rounded-full transition-colors"
                      onClick={() => setCartProduct((prev: Product[]) => prev.filter(p => p.id !== item.id))}
                    >
                      <Trash2 className="w-4 h-4 text-slate-400 hover:text-red-500 transition-colors" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer with Total and Checkout */}
        {cartProduct.length > 0 && (
          <div className="border-t border-slate-200 p-6 space-y-4 bg-white">
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-medium">${subTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax (8%)</span>
                <span className="font-medium">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg text-slate-800 pt-3 border-t border-slate-200">
                <span>Total</span>
                <span className="text-amber-600">${total.toFixed(2)}</span>
              </div>
            </div>
            <button 
              onClick={handleCheckout}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 font-sifonn"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MobileCartModal;

