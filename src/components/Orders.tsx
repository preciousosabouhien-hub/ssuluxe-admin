import { useMemo, useState } from "react";
import { RefreshCw, Download } from "lucide-react";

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
function exportOrdersToCSV(orders: Order[]) {
  if (orders.length === 0) return;

  const headers = [
    "Order Number",
    "Customer Name",
    "Customer Email",
    "Phone",
    "Order Date",
    "Products",
    "Subtotal",
    "Shipping Fee",
    "Total",
    "Currency",
    "Payment Status",
    "Order Status",
    "Shipping Address",
    "Shipping Method",
  ];

  const escapeCSV = (value: unknown) => {
    const text = String(value ?? "");
    return `"${text.replace(/"/g, '""')}"`;
  };

  const rows = orders.map((order) => [
    order.order_number,
    `${order.first_name} ${order.last_name}`,
    order.customer_email,
    order.phone,
    new Date(order.created_at).toLocaleDateString(),
    order.order_items
      ?.map((item) => `${item.product_name} (Qty: ${item.quantity})`)
      .join("; "),
    order.subtotal,
    order.shipping_fee,
    order.total,
    order.currency,
    order.payment_status,
    order.order_status,
    `${order.shipping_address}, ${order.shipping_city}, ${order.shipping_state}, ${order.shipping_country}`,
    order.shipping_method,
  ]);

  const csvContent = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) => row.map(escapeCSV).join(",")),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `ssuxuluxe-orders-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
export default function Orders() {
  const { orders, loading, error, fetchOrders, updateOrderStatus, updateShippingStatus, } = useOrders();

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

    if (datePreset === "last30"){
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
    <div className="orders-header-actions">

  <button
    className="orders-export-btn"
    onClick={() => exportOrdersToCSV(filteredOrders)}
    disabled={filteredOrders.length === 0}
  >
    <Download size={16} />
    Export CSV
  </button>

  <button
    className="orders-refresh-btn"
    onClick={fetchOrders}
  >
    <RefreshCw size={16} />
    Refresh Orders
  </button></div>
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
    onUpdateShippingStatus={async (orderId, shippingStatus) => {
      if (!shippingStatus) return;
      
      await updateShippingStatus(orderId, shippingStatus);

      setSelectedOrder((current) =>
      current 
    ? { ...current, shipping_status: shippingStatus } : null );
    }}
  />
)}
    </div>
  );
}