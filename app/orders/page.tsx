"use client"
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Package, Clock, CheckCircle, MapPin, Phone, User, X, Star, MessageSquare } from 'lucide-react';
import Loading from '../components/Loading';

interface OrderProduct {
  id: string;
  productId: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    price: number;
    image: string;
  };
}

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

interface Order {
  id: string;
  orderNumber: number;
  accountEmail: string;
  phoneNumber: string;
  orderInfo: string;
  address: string;
  orderPerson: string;
  status: string;
  delivered: boolean;
  cancelledAt?: string;
  createdAt: string;
  orderProducts: OrderProduct[];
  reviews?: Review[];
}

const OrdersPage = () => {
  const { data: session } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [showReviewForm, setShowReviewForm] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    if (!session) {
      router.push('/');
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/orders');
        if (res.ok) {
          const data = await res.json();
          // Fetch reviews for each order
          const ordersWithReviews = await Promise.all(
            data.map(async (order: Order) => {
              try {
                const reviewRes = await fetch(`/api/reviews?orderId=${order.id}`);
                if (reviewRes.ok) {
                  const reviews = await reviewRes.json();
                  return { ...order, reviews };
                }
              } catch (error) {
                console.error('Error fetching reviews for order:', order.id, error);
              }
              return order;
            })
          );
          setOrders(ordersWithReviews);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [session, router]);

  const pendingOrders = orders.filter(order => ['PENDING', 'CONFIRMED', 'IN_TRANSIT'].includes(order.status));
  const deliveredOrders = orders.filter(order => order.status === 'DELIVERED');
  const cancelledOrders = orders.filter(order => order.status === 'CANCELLED');

  const calculateTotal = (orderProducts: OrderProduct[]) => {
    return orderProducts.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to cancel this order?')) return;

    setCancellingOrderId(orderId);
    try {
      const response = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'POST',
      });

      if (response.ok) {
        // Refresh orders
        const res = await fetch('/api/orders');
        if (res.ok) {
          const data = await res.json();
          setOrders(data);
        }
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to cancel order');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Failed to cancel order');
    } finally {
      setCancellingOrderId(null);
    }
  };

  const handleSubmitReview = async (orderId: string) => {
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId,
          rating: reviewRating,
          comment: reviewComment.trim() || undefined,
        }),
      });

      if (response.ok) {
        // Refresh orders to show the new review
        const res = await fetch('/api/orders');
        if (res.ok) {
          const data = await res.json();
          setOrders(data);
        }
        setShowReviewForm(null);
        setReviewRating(5);
        setReviewComment('');
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to submit review');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Failed to submit review');
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return;

    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Refresh orders to remove the deleted review
        const res = await fetch('/api/orders');
        if (res.ok) {
          const data = await res.json();
          setOrders(data);
        }
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to delete review');
      }
    } catch (error) {
      console.error('Error deleting review:', error);
      alert('Failed to delete review');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-amber-500';
      case 'CONFIRMED': return 'bg-blue-500';
      case 'IN_TRANSIT': return 'bg-purple-500';
      case 'DELIVERED': return 'bg-green-500';
      case 'CANCELLED': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING': return 'Pending';
      case 'CONFIRMED': return 'Confirmed';
      case 'IN_TRANSIT': return 'In Transit';
      case 'DELIVERED': return 'Delivered';
      case 'CANCELLED': return 'Cancelled';
      default: return status;
    }
  };

  if (loading) {
    return (
      <Loading/>
    );
  }

  return (
    <div className="w-full bg-gradient-to-br from-slate-50 to-slate-100 pb-20 md:pb-0">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 text-slate-600 hover:text-primary transition-colors">
              <ArrowLeft className="w-5 h-5" />
              <span className="font-sifonn">Back to Menu</span>
            </Link>
            <div className="h-6 w-px bg-slate-300"></div>
            <h1 className="text-2xl font-bold text-primary font-brasika">My Orders</h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Pending Orders Section */}
        {pendingOrders.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 font-brasika">Pending Orders</h2>
              <span className="bg-amber-500 text-white rounded-full px-3 py-1 text-sm font-bold">
                {pendingOrders.length}
              </span>
            </div>

            <div className="space-y-4">
              {pendingOrders.map((order) => {
                const total = calculateTotal(order.orderProducts);
                const tax = total * 0.08;
                const finalTotal = total + tax;

                return (
                  <div key={order.id} className="bg-white rounded-xl shadow-sm border-2 border-amber-200 p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <Package className="w-5 h-5 text-amber-600" />
                          <h3 className="text-xl font-bold text-slate-800 font-brasika">
                            Order #{order.orderNumber}
                          </h3>
                          <span className={`text-white text-xs font-bold px-3 py-1 rounded-full ${getStatusColor(order.status)}`}>
                            {getStatusText(order.status)}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500">Placed on {formatDate(order.createdAt)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-amber-600">${finalTotal.toFixed(2)}</p>
                        <p className="text-xs text-slate-500">Including tax</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                        <MapPin className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs text-slate-500 mb-1">Delivery Address</p>
                          <p className="text-sm font-medium text-slate-800">{order.address}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                        <Phone className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs text-slate-500 mb-1">Contact</p>
                          <p className="text-sm font-medium text-slate-800">{order.phoneNumber}</p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-200 pt-4">
                      <p className="text-sm font-medium text-slate-700 mb-3">Order Items:</p>
                      <div className="space-y-2">
                        {order.orderProducts.map((item) => (
                          <div key={item.id} className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg">
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="w-12 h-12 rounded-lg object-cover"
                            />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-slate-800">{item.product.name}</p>
                              <p className="text-xs text-slate-500">Qty: {item.quantity} × ${item.product.price}</p>
                            </div>
                            <p className="text-sm font-bold text-amber-600">
                              ${(item.product.price * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Cancel Order Button */}
                    {['PENDING', 'CONFIRMED'].includes(order.status) && (
                      <div className="border-t border-slate-200 pt-4">
                        <button
                          onClick={() => handleCancelOrder(order.id)}
                          disabled={cancellingOrderId === order.id}
                          className="flex items-center gap-2 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white px-4 py-2 rounded-lg transition-colors"
                        >
                          <X className="w-4 h-4" />
                          {cancellingOrderId === order.id ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Cancelled Orders Section */}
        {cancelledOrders.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-red-100 rounded-lg">
                <X className="w-6 h-6 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 font-brasika">Cancelled Orders</h2>
              <span className="bg-red-500 text-white rounded-full px-3 py-1 text-sm font-bold">
                {cancelledOrders.length}
              </span>
            </div>

            <div className="space-y-4">
              {cancelledOrders.map((order) => {
                const total = calculateTotal(order.orderProducts);
                const tax = total * 0.08;
                const finalTotal = total + tax;

                return (
                  <div key={order.id} className="bg-white rounded-xl shadow-sm border-2 border-red-200 p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <Package className="w-5 h-5 text-red-600" />
                          <h3 className="text-xl font-bold text-slate-800 font-brasika">
                            Order #{order.orderNumber}
                          </h3>
                          <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                            Cancelled
                          </span>
                        </div>
                        <p className="text-sm text-slate-500">
                          Cancelled on {order.cancelledAt ? formatDate(order.cancelledAt) : formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-red-600">${finalTotal.toFixed(2)}</p>
                        <p className="text-xs text-slate-500">Including tax</p>
                      </div>
                    </div>

                    <div className="border-t border-slate-200 pt-4">
                      <p className="text-sm font-medium text-slate-700 mb-3">Order Items:</p>
                      <div className="space-y-2">
                        {order.orderProducts.map((item) => (
                          <div key={item.id} className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg">
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="w-12 h-12 rounded-lg object-cover"
                            />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-slate-800">{item.product.name}</p>
                              <p className="text-xs text-slate-500">Qty: {item.quantity} × ${item.product.price}</p>
                            </div>
                            <p className="text-sm font-bold text-red-600">
                              ${(item.product.price * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Delivered Orders Section */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 font-brasika">Delivered Orders</h2>
            <span className="bg-green-500 text-white rounded-full px-3 py-1 text-sm font-bold">
              {deliveredOrders.length}
            </span>
          </div>

          {deliveredOrders.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
              <CheckCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600 font-medium mb-2">No delivered orders yet</p>
              <p className="text-sm text-slate-500">Your completed orders will appear here</p>
            </div>
          ) : (
            <div className="space-y-4">
              {deliveredOrders.map((order) => {
                const total = calculateTotal(order.orderProducts);
                const tax = total * 0.08;
                const finalTotal = total + tax;

                return (
                  <div key={order.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <Package className="w-5 h-5 text-green-600" />
                          <h3 className="text-xl font-bold text-slate-800 font-brasika">
                            Order #{order.orderNumber}
                          </h3>
                          <span className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                            Delivered
                          </span>
                        </div>
                        <p className="text-sm text-slate-500">Delivered on {formatDate(order.createdAt)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-slate-800">${finalTotal.toFixed(2)}</p>
                        <p className="text-xs text-slate-500">Including tax</p>
                      </div>
                    </div>

                    <div className="border-t border-slate-200 pt-4">
                      <p className="text-sm font-medium text-slate-700 mb-3">Order Items:</p>
                      <div className="space-y-2">
                        {order.orderProducts.map((item) => (
                          <div key={item.id} className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg">
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="w-12 h-12 rounded-lg object-cover"
                            />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-slate-800">{item.product.name}</p>
                              <p className="text-xs text-slate-500">Qty: {item.quantity} × ${item.product.price}</p>
                            </div>
                            <p className="text-sm font-bold text-amber-600">
                              ${(item.product.price * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Reviews Section */}
                    <div className="border-t border-slate-200 pt-4">
                      {order.reviews && order.reviews.length > 0 ? (
                        <div className="space-y-3">
                          <h4 className="text-sm font-medium text-slate-700 flex items-center gap-2">
                            <MessageSquare className="w-4 h-4" />
                            Your Review
                          </h4>
                          {order.reviews.map((review) => (
                            <div key={review.id} className="bg-slate-50 p-3 rounded-lg">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="flex">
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
                                <span className="text-xs text-slate-500">
                                  {formatDate(review.createdAt)}
                                </span>
                              </div>
                              {review.comment && (
                                <p className="text-sm text-slate-700 mb-2">{review.comment}</p>
                              )}
                              <button
                                onClick={() => handleDeleteReview(review.id)}
                                className="text-xs text-red-600 hover:text-red-800"
                              >
                                Delete Review
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center">
                          {showReviewForm === order.id ? (
                            <div className="bg-slate-50 p-4 rounded-lg">
                              <h4 className="text-sm font-medium text-slate-700 mb-3">Write a Review</h4>
                              <div className="mb-3">
                                <label className="block text-xs text-slate-600 mb-1">Rating</label>
                                <div className="flex gap-1">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      onClick={() => setReviewRating(star)}
                                      className="focus:outline-none"
                                    >
                                      <Star
                                        className={`w-5 h-5 ${
                                          star <= reviewRating
                                            ? 'text-yellow-400 fill-current'
                                            : 'text-gray-300'
                                        }`}
                                      />
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div className="mb-3">
                                <label className="block text-xs text-slate-600 mb-1">Comment (Optional)</label>
                                <textarea
                                  value={reviewComment}
                                  onChange={(e) => setReviewComment(e.target.value)}
                                  className="w-full p-2 border rounded text-sm"
                                  rows={3}
                                  placeholder="Share your experience..."
                                />
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleSubmitReview(order.id)}
                                  className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm"
                                >
                                  Submit Review
                                </button>
                                <button
                                  onClick={() => {
                                    setShowReviewForm(null);
                                    setReviewRating(5);
                                    setReviewComment('');
                                  }}
                                  className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => setShowReviewForm(order.id)}
                              className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                            >
                              <Star className="w-4 h-4" />
                              Write a Review
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {orders.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
            <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 font-medium mb-2">No orders yet</p>
            <p className="text-sm text-slate-500 mb-6">Start shopping to see your orders here</p>
            <Link
              href="/"
              className="inline-block bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 font-sifonn"
            >
              Browse Products
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;

