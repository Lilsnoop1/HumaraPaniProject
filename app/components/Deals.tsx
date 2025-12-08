"use client"
import { ArrowRight, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import {useEffect, useState } from 'react';
import { useProductModal } from '../context/ProductModalContext';
import { useCartContext } from '../context/CartContext';
import ProductCard from './ProductCard';
import { Product } from '../Data/database';
import Loading from './Loading';

interface DealsCardProps{
    Name: string
}

export default function Deals({Name}:(DealsCardProps)) {
  const [scrollPosition, setScrollPosition] = useState(0);
  const [Products,setProducts] = useState<Product[]>();
  const {Open,isOpen,Product,setProduct} = useProductModal();
  const {cartProduct,setCartProduct} = useCartContext();
  const [loading,setLoading] = useState(true);
  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products"); // GET request
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error("Failed to fetch products", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    const container = document.getElementById(`deals-container${Name}`);
    if (container) {
      const scrollAmount = 300;
      const newPosition = direction === 'left'
        ? Math.max(0, scrollPosition - scrollAmount)
        : Math.min(container.scrollWidth - container.clientWidth, scrollPosition + scrollAmount);

      container.scrollTo({ left: newPosition, behavior: 'smooth' });
      setScrollPosition(newPosition);
    }
  };

  if(!loading){
    return (
      <section className="py-4 px-5">
        <div className="max-w-md lg:max-w-4xl md:max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-danson text-xl md:text-3xl font-bold text-slate-800">
                {Name}
              </h2>
            </div>
            <button className="group flex items-center gap-2 text-slate-700 hover:text-amber-600 font-sifonn font-semibold transition-colors duration-300">
              <span className="text-sm md:text-base">View All</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
            </button>
          </div>

          <div className="relative group/carousel">
            <button
              onClick={() => scroll('left')}
              className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-12 h-12 items-center justify-center bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 opacity-0 group-hover/carousel:opacity-100 hover:scale-110"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-6 h-6 text-slate-700" />
            </button>

            <div
              id={"deals-container"+Name}
              className="flex overflow-x-auto scrollbar-hide snap-x snap-mandatory"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {Products?Products.map((deal, index) => (
                <ProductCard product={deal} key={index} dest="deal"/>
              )):null}
            </div>

            <button
              onClick={() => scroll('right')}
              className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-12 h-12 items-center justify-center bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 opacity-0 group-hover/carousel:opacity-100 hover:scale-110"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-6 h-6 text-slate-700" />
            </button>
          </div>
        </div>
      </section>
    );
  }else{
    return <Loading/>
  }
}
