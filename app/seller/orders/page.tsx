'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Package,
  Clock,
  CheckCircle,
  X,
  Truck,
  Phone,
  Mail,
  User,
  MapPin,
  AlertCircle,
  Loader2
} from 'lucide-react';

interface OrderProduct {
  id: string;
  productId: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    price: number;
    capacity?: number;
    vehicleType?: string;
    driverName?: string;
    driverPhone?: string;
    operationalStatus?: string;
    ownerId?: string;
  };
}

interface Customer {
  id: string;
  name?: string;
  email: string;
  phoneNumber?: string;
}

interface SellerOrder {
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
  updatedAt: string;
  user: Customer;
  orderProducts: OrderProduct[];
}

export default function SellerOrdersPage() {
  const { data: session, status } = useSession();
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'loading') return;
    if (!session) {
      redirect('/');
    }
  }, [session, status]);

  // Fetch seller orders
  useEffect(() => {
    if (session) {
      fetchSellerOrders();
    }
  }, [session]);

  const fetchSellerOrders = async () => {
    try {
      const response = await fetch('/api/seller/orders');
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      } else {
        console.error('Error fetching seller orders:', await response.text());
      }
    } catch (error) {
      console.error('Error fetching seller orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    setUpdatingOrderId(orderId);
    try {
      const response = await fetch(`/api/seller/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        fetchSellerOrders(); // Refresh orders
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to update order status');
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to cancel this order? This action cannot be undone.')) return;

    setCancellingOrderId(orderId);
    try {
      const response = await fetch(`/api/seller/orders/${orderId}/cancel`, {
        method: 'POST',
      });

      if (response.ok) {
        fetchSellerOrders(); // Refresh orders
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

  const getNextStatusOptions = (currentStatus: string) => {
    switch (currentStatus) {
      case 'PENDING': return ['CONFIRMED'];
      case 'CONFIRMED': return ['IN_TRANSIT', 'DELIVERED'];
      case 'IN_TRANSIT': return ['DELIVERED'];
      default: return [];
    }
  };

  // Filter orders based on selected filter
  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true;
    if (filter === 'active') return ['PENDING', 'CONFIRMED', 'IN_TRANSIT'].includes(order.status);
    if (filter === 'completed') return order.status === 'DELIVERED';
    if (filter === 'cancelled') return order.status === 'CANCELLED';
    return order.status === filter;
  });

  const calculateTotal = (orderProducts: OrderProduct[]) => {
    return orderProducts.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  };

  if (status === 'loading' || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-slate-600 hover:text-primary transition-colors mb-4">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-sifonn">Back to Home</span>
          </Link>
          <h1 className="text-3xl font-bold text-slate-800 font-brasika">Manage My Orders</h1>
          <p className="text-slate-600 mt-2">Track and manage orders for your products</p>
        </div>

        {/* Filter Tabs */}
        <div className="mb-8 bg-white rounded-xl shadow-sm p-4">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'All Orders', count: orders.length },
              { key: 'active', label: 'Active', count: orders.filter(o => ['PENDING', 'CONFIRMED', 'IN_TRANSIT'].includes(o.status)).length },
              { key: 'completed', label: 'Completed', count: orders.filter(o => o.status === 'DELIVERED').length },
              { key: 'cancelled', label: 'Cancelled', count: orders.filter(o => o.status === 'CANCELLED').length },
            ].map(({ key, label, count }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === key
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {label} ({count})
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
            <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-800 font-brasika mb-2">No orders found</h3>
            <p className="text-slate-600">
              {filter === 'all'
                ? "You haven't received any orders for your products yet."
                : `No ${filter} orders found.`
              }
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => {
              const total = calculateTotal(order.orderProducts);
              const tax = total * 0.08;
              const finalTotal = total + tax;

              return (
                <div key={order.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  {/* Order Header */}
                  <div className="p-6 border-b border-slate-200">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <Package className="w-5 h-5 text-slate-600" />
                          <h3 className="text-xl font-bold text-slate-800 font-brasika">
                            Order #{order.orderNumber}
                          </h3>
                          <span className={`text-white text-xs font-bold px-3 py-1 rounded-full ${getStatusColor(order.status)}`}>
                            {getStatusText(order.status)}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500">
                          Placed on {formatDate(order.createdAt)}
                          {order.cancelledAt && (
                            <span className="text-red-600 ml-2">
                              • Cancelled on {formatDate(order.cancelledAt)}
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-slate-800">PKR {finalTotal.toFixed(2)}</p>
                        <p className="text-xs text-slate-500">Including tax</p>
                      </div>
                    </div>

                    {/* Customer Info */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                        <User className="w-5 h-5 text-slate-400" />
                        <div>
                          <p className="text-xs text-slate-500">Customer</p>
                          <p className="text-sm font-medium text-slate-800">
                            {order.user.name || order.user.email}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                        <Phone className="w-5 h-5 text-slate-400" />
                        <div>
                          <p className="text-xs text-slate-500">Phone</p>
                          <p className="text-sm font-medium text-slate-800">
                            {order.phoneNumber || order.user.phoneNumber || 'Not provided'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                        <MapPin className="w-5 h-5 text-slate-400" />
                        <div>
                          <p className="text-xs text-slate-500">Delivery Address</p>
                          <p className="text-sm font-medium text-slate-800 truncate">
                            {order.address}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Order Products */}
                  <div className="p-6">
                    <h4 className="font-brasika text-lg font-bold text-slate-800 mb-4">Your Products in This Order</h4>
                    <div className="space-y-3 mb-6">
                      {order.orderProducts.map((item) => (
                        <div key={item.id} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
                          <div className="flex-1">
                            <p className="font-medium text-slate-800">{item.product.name}</p>
                            <div className="flex flex-wrap gap-4 text-xs text-slate-600 mt-1">
                              <span>Qty: {item.quantity}</span>
                              <span>Price: PKR {item.product.price}</span>
                              {item.product.capacity && <span>Capacity: {item.product.capacity}L</span>}
                              {item.product.vehicleType && <span>Type: {item.product.vehicleType.replace('_', ' ')}</span>}
                            </div>
                            {item.product.driverName && (
                              <div className="flex items-center gap-2 mt-2 text-xs text-slate-600">
                                <Truck className="w-3 h-3" />
                                <span>Driver: {item.product.driverName}</span>
                                {item.product.driverPhone && <span>• {item.product.driverPhone}</span>}
                              </div>
                            )}
                          </div>
                          <p className="font-bold text-slate-800">
                            PKR {(item.product.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Action Buttons */}
                    {order.status !== 'CANCELLED' && order.status !== 'DELIVERED' && (
                      <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-200">
                        {getNextStatusOptions(order.status).map((nextStatus) => (
                          <button
                            key={nextStatus}
                            onClick={() => handleStatusUpdate(order.id, nextStatus)}
                            disabled={updatingOrderId === order.id}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-4 py-2 rounded-lg transition-colors text-sm"
                          >
                            {updatingOrderId === order.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <CheckCircle className="w-4 h-4" />
                            )}
                            Mark as {getStatusText(nextStatus)}
                          </button>
                        ))}

                        {['PENDING', 'CONFIRMED', 'IN_TRANSIT'].includes(order.status) && (
                          <button
                            onClick={() => handleCancelOrder(order.id)}
                            disabled={cancellingOrderId === order.id}
                            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white px-4 py-2 rounded-lg transition-colors text-sm"
                          >
                            {cancellingOrderId === order.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <X className="w-4 h-4" />
                            )}
                            Cancel Order
                          </button>
                        )}
                      </div>
                    )}

                    {order.status === 'CANCELLED' && (
                      <div className="pt-4 border-t border-slate-200">
                        <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg">
                          <AlertCircle className="w-5 h-5" />
                          <span className="text-sm font-medium">This order has been cancelled</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
