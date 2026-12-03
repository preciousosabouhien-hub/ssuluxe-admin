import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";

import { useOrders } from "../hooks/useOrders";
import type { Order } from "../types/order";

import OrderStats from "./orders/OrderStats";
import OrdersToolbar from "./orders/OrdersToolbar";
import OrdersTable from "./orders/OrdersTable";
import OrderDetailsModal from "./orders/OrderDetailsModal";

function getLocalDateKey(date: Date){
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
export default function Orders() {
  const { orders, loading, error, fetchOrders, updateOrderStatus, } = useOrders();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [datePreset, setDatePreset] = useState("all");
  const [startDate, setStartDate ] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = useMemo(() => {
    const today = new Date ();

    let filterStart = "";
    let filterEnd = getLocalDateKey(today);

    if (datePreset === "today"){
      filterStart = filterEnd;
    }

    if (datePreset === "last7"){
      const date = new Date(today);
      date.setDate(date.getDate() - 6);

      filterStart = getLocalDateKey(date);
    }
    if (datePreset === "custom"){
      filterStart = startDate;
      filterEnd = endDate;
    }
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

      const orderDate = getLocalDateKey(
        new Date(order.created_at)
      );

      const matchesDate = datePreset === "all" || 
      ( 
        (!filterStart  || orderDate >= filterStart) &&
        (!filterEnd || orderDate <= filterEnd)
      );

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [orders, searchTerm, statusFilter, datePreset, startDate, endDate,]);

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
          datePreset={datePreset}
          setDatePreset={setDatePreset}
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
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