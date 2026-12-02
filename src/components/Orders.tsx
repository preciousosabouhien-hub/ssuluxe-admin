import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";

import { useOrders } from "../hooks/useOrders";
import type { Order } from "../types/order";

import OrderStats from "./orders/OrderStats";
import OrdersToolbar from "./orders/OrdersToolbar";
import OrdersTable from "./orders/OrdersTable";
import OrderDetailsModal from "./orders/OrderDetailsModal";

export default function Orders() {
  const { orders, loading, error, fetchOrders, updateOrderStatus, } = useOrders();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        order.order_number.toLowerCase().includes(search) ||
        `${order.first_name} ${order.last_name}`
          .toLowerCase()
          .includes(search) ||
        order.customer_email.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        order.order_status.toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, statusFilter]);

  if (loading) {
    return <div className="orders-loading">Loading orders...</div>;
  }

  if (error) {
    return (
      <div className="orders-error">
        <p>Error loading orders: {error}</p>
        <button onClick={fetchOrders}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="orders-page">

      {/* PAGE HEADER */}
      <div className="orders-header">
        <div>
          <h1>Orders Management</h1>
          <p>Track, manage and monitor customer orders.</p>
        </div>

        <button
          className="orders-refresh-btn"
          onClick={fetchOrders}
        >
          <RefreshCw size={16} />
          Refresh Orders
        </button>
      </div>

      {/* ORDER STATISTICS */}
      <OrderStats orders={orders} />

      {/* ALL ORDERS */}
      <div className="orders-content">

        <div className="orders-content-header">
          <div>
            <h2>All Orders</h2>
            <p>View and manage all customer purchases.</p>
          </div>
        </div>

        {/* SEARCH AND FILTER */}
        <OrdersToolbar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
        />

        {/* ORDERS TABLE */}
        {orders.length === 0 ? (
          <div className="orders-empty">
            <h3>No orders yet</h3>
            <p>Customer orders will appear here when received.</p>
          </div>
        ) : (
          <OrdersTable
            orders={filteredOrders}
            onViewOrder={setSelectedOrder}
          />
        )}

        <div className="orders-table-footer">
          Showing {filteredOrders.length} of {orders.length} orders
        </div>

      </div>

      {/* ORDER DETAILS */}
   {selectedOrder && (
  <OrderDetailsModal
    order={selectedOrder}
    onClose={() => setSelectedOrder(null)}
    onUpdateStatus={async (orderId, status) => {
      await updateOrderStatus(orderId, status);

      setSelectedOrder((current) =>
        current
          ? { ...current, order_status: status }
          : null
      );
    }}
  />
)}
    </div>
  );
}