"use client"
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import { Package, X, Clock } from 'lucide-react';

interface Order {
  id: string;
  orderNumber: number;
  status: string;
  delivered: boolean;
}

const PendingOrdersBanner = () => {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
  if (!session) return;

  const fetchInitialOrders = async () => {
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const orders: Order[] = await res.json();
        setPendingOrders(orders.filter(o =>
          ['PENDING', 'CONFIRMED', 'IN_TRANSIT'].includes(o.status)
        ));
      }
    } catch (err) {
      console.error("Initial fetch error:", err);
    }
  };

  fetchInitialOrders();


  // Open an SSE connection
  const eventSource = new EventSource(`/api/order-events?cb=${Date.now()}`);


  eventSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);

      // Expecting something like { type: "NEW_ORDER", order: {...} }
      if (data.type === "PENDING_ORDERS") {
        setPendingOrders(data.orders);
      }

      if (data.type === "NEW_ORDER") {
        setPendingOrders(prev => [...prev, data.order]);
      }

      if (data.type === "ORDER_STATUS_UPDATE") {
        setPendingOrders(prev => {
          // Remove order if it's no longer pending
          if (!['PENDING', 'CONFIRMED', 'IN_TRANSIT'].includes(data.order.status)) {
            return prev.filter(o => o.id !== data.order.id);
          }
          // Update order if it's still pending
          return prev.map(o => o.id === data.order.id ? data.order : o);
        });
      }
    } catch (err) {
      console.error("SSE parse error:", err);
    }
  };

  eventSource.onerror = (err) => {
    console.error("SSE error:", err);
    eventSource.close();
  };

  // Cleanup
  return () => {
    eventSource.close();
  };
}, [session]);


  // Don't show banner on orders page or checkout page
  if (!isVisible || pendingOrders.length === 0 || pathname === '/orders' || pathname === '/checkout') {
    return null;
  }

  const handleViewOrders = () => {
    router.push('/orders');
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 md:bottom-4 md:left-4 md:right-auto md:max-w-md">
      <div className="bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-2xl rounded-t-xl md:rounded-xl p-4 border-t-2 border-blue-600">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-white/20 rounded-lg flex-shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Package className="w-4 h-4" />
              <p className="font-bold font-brasika text-lg">
                {pendingOrders.length} Pending {pendingOrders.length === 1 ? 'Order' : 'Orders'}
              </p>
            </div>
            <p className="text-sm text-white/90 mb-3">
              You have {pendingOrders.length} {pendingOrders.length === 1 ? 'order' : 'orders'} waiting to be delivered
            </p>
            <button
              onClick={handleViewOrders}
              className="bg-white text-primary hover:bg-amber-50 font-bold py-2 px-4 rounded-lg text-sm transition-colors font-sifonn"
            >
              View Orders
            </button>
          </div>
          <button
            onClick={() => setIsVisible(false)}
            className="p-1 hover:bg-white/20 rounded-lg transition-colors flex-shrink-0"
            aria-label="Close banner"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PendingOrdersBanner;

