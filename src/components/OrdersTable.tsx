import { useMemo, useState } from "react";
import { useOrders } from "../hooks/useOrders";
import {
  Search,
  RefreshCw,
  ShoppingBag,
  Clock,
  PackageCheck,
  Truck,
} from "lucide-react";

export default function Orders() {
  const { orders, loading, error, fetchOrders } = useOrders();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const formatPrice = (price: number, currency: string) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
    }).format(Number(price));

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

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

  const pendingOrders = orders.filter(
    (order) => order.order_status.toLowerCase() === "pending"
  ).length;

  const processingOrders = orders.filter(
    (order) => order.order_status.toLowerCase() === "processing"
  ).length;

  const completedOrders = orders.filter(
    (order) => order.order_status.toLowerCase() === "delivered"
  ).length;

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

      {/* Page Header */}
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

      {/* Summary Cards */}
      <div className="orders-stats">

        <div className="orders-stat-card">
          <div className="orders-stat-icon">
            <ShoppingBag size={21} />
          </div>
          <div>
            <p>Total Orders</p>
            <h2>{orders.length}</h2>
          </div>
        </div>

        <div className="orders-stat-card">
          <div className="orders-stat-icon pending-icon">
            <Clock size={21} />
          </div>
          <div>
            <p>Pending Orders</p>
            <h2>{pendingOrders}</h2>
          </div>
        </div>

        <div className="orders-stat-card">
          <div className="orders-stat-icon processing-icon">
            <Truck size={21} />
          </div>
          <div>
            <p>Processing</p>
            <h2>{processingOrders}</h2>
          </div>
        </div>

        <div className="orders-stat-card">
          <div className="orders-stat-icon completed-icon">
            <PackageCheck size={21} />
          </div>
          <div>
            <p>Delivered</p>
            <h2>{completedOrders}</h2>
          </div>
        </div>

      </div>

      {/* Orders Table Section */}
      <div className="orders-content">

        <div className="orders-content-header">
          <div>
            <h2>All Orders</h2>
            <p>View and manage all customer purchases.</p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="orders-toolbar">

          <div className="orders-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search order, customer or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="orders-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

        </div>

        {/* Table */}
        {orders.length === 0 ? (
          <div className="orders-empty">
            <ShoppingBag size={35} />
            <h3>No orders yet</h3>
            <p>Customer orders will appear here when received.</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="orders-empty">
            <Search size={30} />
            <h3>No matching orders</h3>
            <p>Try changing your search or status filter.</p>
          </div>
        ) : (

          <div className="orders-table-wrapper">
            <table className="orders-table">

              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>

                    <td>
                      <span className="order-number">
                        {order.order_number}
                      </span>
                    </td>

                    <td>
                      <div className="order-customer">
                        <strong>
                          {order.first_name} {order.last_name}
                        </strong>
                        <span>{order.customer_email}</span>
                      </div>
                    </td>

                    <td>{formatDate(order.created_at)}</td>

                    <td>
                      {order.order_items?.length ?? 0} items
                    </td>

                    <td className="order-total">
                      {formatPrice(order.total, order.currency)}
                    </td>

                    <td>
                      <span
                        className={`order-status-badge ${order.payment_status.toLowerCase()}`}
                      >
                        {order.payment_status}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`order-status-badge ${order.order_status.toLowerCase()}`}
                      >
                        {order.order_status}
                      </span>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>

        )}

        <div className="orders-table-footer">
          Showing {filteredOrders.length} of {orders.length} orders
        </div>

      </div>
    </div>
  );
}