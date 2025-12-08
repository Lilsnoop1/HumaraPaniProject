"use client"
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { X, Plus, ChevronLeft, ChevronRight, Star, MessageSquare } from 'lucide-react';
import { useProductModal } from '../context/ProductModalContext';
import { useCartContext } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';

import type { Product as ProductType } from '../Data/database';

interface Review {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user: {
    id: string;
    name?: string;
    email: string;
  };
}

// Move scrollCarousel outside component to prevent recreation
const scrollCarousel = (containerId: string, direction: 'left' | 'right') => {
  const container = document.getElementById(containerId);
  if (container) {
    const scrollAmount = 200;
    container.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    });
  }
};

const ProductModal = React.memo(function ProductModal() {
  const {Open,isOpen,Product} = useProductModal();
  const {cartProduct,setCartProduct} = useCartContext();
  const { products } = useProducts();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  // Memoize similar products to avoid recalculation
  const similarProducts = useMemo(() => {
    if (!Product || !products) return [];
    return products
      .filter(item => item.id !== Product.id) // Exclude current product
      .slice(0, 8); // Limit to 8 items for performance
  }, [products, Product]);

  // Memoize the add to cart handler
  const handleAddToCart = useCallback(() => {
    if (Product) {
      setCartProduct((prev: ProductType[]) => [...prev, Product]);
      isOpen(false);
    }
  }, [Product, setCartProduct, isOpen]);

  // Memoize close handler
  const handleClose = useCallback(() => {
    isOpen(false);
  }, [isOpen]);

  // Fetch reviews when modal opens with optimized dependencies
  useEffect(() => {
    if (!Open || !Product) return;

    const fetchReviews = async () => {
      setLoadingReviews(true);
      try {
        const response = await fetch(`/api/reviews?productId=${Product.id}`);
        if (response.ok) {
          const data = await response.json();
          setReviews(data);
        }
      } catch (error) {
        console.error('Error fetching reviews:', error);
      } finally {
        setLoadingReviews(false);
      }
    };

    fetchReviews();
  }, [Open, Product?.id, Product]); // Include Product for completeness

  if (!Open || !Product) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative my-8">
        <button
          onClick={handleClose}
          className="absolute top-6 right-6 z-10 w-10 h-10 flex items-center justify-center bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:rotate-90"
        >
          <X className="w-6 h-6 text-slate-700" />
        </button>

        <div className="p-8">
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div className="relative overflow-hidden rounded-2xl bg-slate-100 aspect-square">
              <img
                src={Product.image}
                alt={Product.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-center space-y-4">
              <div>
                <h2 className="font-brasika text-2xl md:text-3xl font-bold text-slate-800 mb-1">
                  {Product.name}
                </h2>
                {Product.company && (
                  <p className="font-sifonn text-slate-600 text-sm">
                    {Product.company}
                  </p>
                )}
              </div>

              <div className="flex items-baseline gap-3">
                <span className="font-sifonn text-3xl font-bold text-red-600">
                  ${Product.price}
                </span>
                {Product.originalPrice && (
                  <span className="font-sifonn text-xl text-slate-400 line-through">
                    ${Product.originalPrice}
                  </span>
                )}
              </div>

              <button className="w-full bg-slate-800 hover:bg-slate-900 text-white font-sifonn font-bold py-4
              rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
              onClick={() => handleAddToCart()}
              >
                Add To Cart
              </button>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-8 mb-8">
            <h3 className="font-brasika text-xl font-bold text-slate-800 mb-4">
              Product Information
            </h3>
            <p className="font-sifonn text-slate-600 leading-relaxed">
              {Product.description || 'Premium quality snack made with the finest ingredients. Perfect for a quick energy boost or satisfying your cravings. Carefully crafted to deliver exceptional taste and nutritional value in every bite.'}
            </p>
          </div>

          {/* Tanker Information Section */}
          {(Product.capacity || Product.vehicleType || Product.driverName || Product.operationalStatus) && (
            <div className="border-t border-slate-200 pt-8 mb-8">
              <h3 className="font-brasika text-xl font-bold text-slate-800 mb-4">
                Tanker Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Product.capacity && (
                  <div className="bg-blue-50 rounded-lg p-4">
                    <p className="font-sifonn text-sm text-slate-600 mb-1">Capacity</p>
                    <p className="font-brasika text-lg font-bold text-slate-800">{Product.capacity}L</p>
                  </div>
                )}
                {Product.vehicleType && (
                  <div className="bg-green-50 rounded-lg p-4">
                    <p className="font-sifonn text-sm text-slate-600 mb-1">Vehicle Type</p>
                    <p className="font-brasika text-lg font-bold text-slate-800">
                      {Product.vehicleType.replace('_', ' ')}
                    </p>
                  </div>
                )}
                {Product.driverName && (
                  <div className="bg-purple-50 rounded-lg p-4">
                    <p className="font-sifonn text-sm text-slate-600 mb-1">Driver Name</p>
                    <p className="font-brasika text-lg font-bold text-slate-800">{Product.driverName}</p>
                  </div>
                )}
                {Product.driverPhone && (
                  <div className="bg-orange-50 rounded-lg p-4">
                    <p className="font-sifonn text-sm text-slate-600 mb-1">Driver Contact</p>
                    <p className="font-brasika text-lg font-bold text-slate-800">{Product.driverPhone}</p>
                  </div>
                )}
                {Product.operationalStatus && (
                  <div className={`rounded-lg p-4 md:col-span-2 ${
                    Product.operationalStatus === 'AVAILABLE' ? 'bg-green-50' :
                    Product.operationalStatus === 'IN_TRANSIT' ? 'bg-blue-50' :
                    Product.operationalStatus === 'MAINTENANCE' ? 'bg-yellow-50' :
                    'bg-red-50'
                  }`}>
                    <p className="font-sifonn text-sm text-slate-600 mb-1">Status</p>
                    <p className={`font-brasika text-lg font-bold ${
                      Product.operationalStatus === 'AVAILABLE' ? 'text-green-800' :
                      Product.operationalStatus === 'IN_TRANSIT' ? 'text-blue-800' :
                      Product.operationalStatus === 'MAINTENANCE' ? 'text-yellow-800' :
                      'text-red-800'
                    }`}>
                      {Product.operationalStatus.replace('_', ' ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Reviews Section */}
          <div className="border-t border-slate-200 pt-8 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <MessageSquare className="w-6 h-6 text-slate-700" />
              <h3 className="font-brasika text-xl font-bold text-slate-800">
                Customer Reviews ({reviews.length})
              </h3>
            </div>

            {loadingReviews ? (
              <div className="text-center py-8">
                <p className="font-sifonn text-slate-600">Loading reviews...</p>
              </div>
            ) : reviews.length === 0 ? (
              <div className="bg-slate-50 rounded-lg p-6 text-center">
                <Star className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="font-sifonn text-slate-600">No reviews yet</p>
                <p className="font-sifonn text-sm text-slate-500 mt-1">Be the first to review this product!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="bg-slate-50 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
                          <span className="font-sifonn text-sm font-bold text-slate-700">
                            {review.user.name ? review.user.name.charAt(0).toUpperCase() : review.user.email.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-sifonn text-sm font-bold text-slate-800">
                            {review.user.name || review.user.email}
                          </p>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${
                                  star <= review.rating
                                    ? 'text-yellow-400 fill-current'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <p className="font-sifonn text-xs text-slate-500">
                        {new Date(review.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                    {review.comment && (
                      <p className="font-sifonn text-slate-700 leading-relaxed">{review.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-amber-50 rounded-2xl p-6 mb-6">
            <h3 className="font-brasika text-xl font-bold text-slate-800 mb-6 text-center">
              More Like This
            </h3>

            <div className="relative group/carousel">
              <button
                onClick={() => scrollCarousel('similar-products', 'left')}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 z-10 w-10 h-10 flex items-center justify-center bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 opacity-0 group-hover/carousel:opacity-100"
              >
                <ChevronLeft className="w-5 h-5 text-slate-700" />
              </button>

              <div
                id="similar-products"
                className="flex gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-2"
              >
                {similarProducts.map((item) => (
                  <div
                    key={item.id}
                    className="group flex-shrink-0 w-36 snap-start"
                  >
                    <div className="bg-white rounded-xl p-3 shadow-sm hover:shadow-md transition-all duration-300">
                      <div className="relative mb-3">
                        <div className="relative overflow-hidden rounded-lg bg-slate-100 aspect-square">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>
                        <button className="absolute bottom-2 right-2 w-8 h-8 bg-slate-800 rounded-full shadow-lg flex items-center justify-center hover:bg-slate-900 transition-all duration-300">
                          <Plus className="w-4 h-4 text-white" />
                        </button>
                      </div>
                      <p className="font-sifonn text-sm font-bold text-slate-800 mb-1">
                        ${item.price}
                      </p>
                      <p className="font-sifonn text-xs text-slate-600 line-clamp-2">
                        {item.name}
                      </p>
                      <p className="font-sifonn text-xs text-slate-500 mt-1">
                        {item.company}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => scrollCarousel('similar-products', 'right')}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 z-10 w-10 h-10 flex items-center justify-center bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 opacity-0 group-hover/carousel:opacity-100"
              >
                <ChevronRight className="w-5 h-5 text-slate-700" />
              </button>
            </div>
          </div>

          <div className="bg-orange-50 rounded-2xl p-6">
            <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white font-brasika text-lg font-bold py-2 px-6 rounded-full w-fit mx-auto mb-6 shadow-lg">
              People Also Bought
            </div>

            <div className="relative group/carousel">
              <button
                onClick={() => scrollCarousel('also-bought', 'left')}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 z-10 w-10 h-10 flex items-center justify-center bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 opacity-0 group-hover/carousel:opacity-100"
              >
                <ChevronLeft className="w-5 h-5 text-slate-700" />
              </button>

              <div
                id="also-bought"
                className="flex gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-2"
              >
                {similarProducts.slice(0, 6).map((item) => (
                  <div
                    key={`also-bought-${item.id}`}
                    className="group flex-shrink-0 w-36 snap-start"
                  >
                    <div className="bg-white rounded-xl p-3 shadow-sm hover:shadow-md transition-all duration-300">
                      <div className="relative mb-3">
                        <div className="relative overflow-hidden rounded-lg bg-slate-100 aspect-square">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>
                        <button className="absolute bottom-2 right-2 w-8 h-8 bg-slate-800 rounded-full shadow-lg flex items-center justify-center hover:bg-slate-900 transition-all duration-300">
                          <Plus className="w-4 h-4 text-white" />
                        </button>
                      </div>
                      <p className="font-sifonn text-sm font-bold text-slate-800 mb-1">
                        ${item.price}
                      </p>
                      <p className="font-sifonn text-xs text-slate-600 line-clamp-2">
                        {item.name}
                      </p>
                      <p className="font-sifonn text-xs text-slate-500 mt-1">
                        {item.company}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => scrollCarousel('also-bought', 'right')}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 z-10 w-10 h-10 flex items-center justify-center bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 opacity-0 group-hover/carousel:opacity-100"
              >
                <ChevronRight className="w-5 h-5 text-slate-700" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

ProductModal.displayName = 'ProductModal';

export default ProductModal;
