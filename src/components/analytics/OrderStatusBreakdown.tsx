interface OrderStatus {
  pending: number;
  processing: number;
  shipped: number;
  delivered: number;
  cancelled: number;
}

interface OrderStatusBreakdownProps {
  statuses: OrderStatus;
}

const statusConfig = [
  { key: "pending", label: "Pending", color: "#da9630" },
  { key: "processing", label: "Processing", color: "#2385d4" },
  { key: "shipped", label: "Shipped", color: "#a87850" },
  { key: "delivered", label: "Delivered", color: "#20d15b" },
  { key: "cancelled", label: "Cancelled", color: "#f72c15" },
] as const;

export default function OrderStatusBreakdown({
  statuses,
}: OrderStatusBreakdownProps) {
  const totalOrders = Object.values(statuses).reduce(
    (sum, value) => sum + value,
    0
  );

  return (
    <section className="card order-status-card">
      <div className="order-status-header">
        <h2>Order Status Breakdown</h2>
        <p>Overview of your store's order statuses.</p>
      </div>

      <div className="order-status-list">
        {statusConfig.map((status) => {
          const count = statuses[status.key];
          const percentage =
            totalOrders > 0 ? (count / totalOrders) * 100 : 0;

          return (
            <div className="order-status-item" key={status.key}>
              <div className="order-status-info">
                <span>
                  <i style={{ backgroundColor: status.color }} />
                  {status.label}
                </span>
                <strong>{count}</strong>
              </div>

              <div className="order-status-track">
                <div
                  className="order-status-fill"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: status.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="order-status-total">
        <span>Total Orders</span>
        <strong>{totalOrders}</strong>
      </div>
    </section>
  );
}