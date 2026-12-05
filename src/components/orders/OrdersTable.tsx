import { Eye, Search } from "lucide-react";
import type { Order } from "../../types/order";
interface OrdersTableProps {
  orders: Order[];
  onViewOrder: (order: Order) => void;
}
export default function OrdersTable({
  orders,
  onViewOrder,
}: OrdersTableProps) {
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
  if (orders.length === 0) {
    return (
      <div className="orders-empty">
        <Search size={30} />
        <h3>No matching orders</h3>
        <p>Try changing your search or status filter.</p>
      </div>
    );
  }
  return (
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
            <th>Order Status</th>
            <th>Shipping Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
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
              <td>
                <span
                  className={`order-status-badge shipping-${
                    order.shipping_status?.toLowerCase() || "pending"
                  }`}
                >
                  {order.shipping_status || "Not shipped"}
                </span>
              </td>
              <td>
                <button
                  className="view-order"
                  onClick={() => onViewOrder(order)}
                >
                  <Eye size={15} />
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}